-- ============================================================================
-- Migration 004: Unified Multi-Machine Production Ledger & Atomic Check-In Gate
-- Project: Media Factory (2+ PCs sharing 1 Supabase Single Source of Truth)
-- ============================================================================

-- 1. Additive columns on public.episodes for cross-machine locking & publish tracking
alter table public.episodes
  add column if not exists slug text,
  add column if not exists lock_machine_id text,
  add column if not exists lock_action text,
  add column if not exists lock_expires_at timestamptz,
  add column if not exists rendered_by_machine text,
  add column if not exists rendered_at timestamptz,
  add column if not exists facebook_url text,
  add column if not exists tiktok_status text,
  add column if not exists scheduled_at timestamptz,
  add column if not exists platform_state jsonb not null default '{}'::jsonb;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'episodes_lock_action_check'
      and conrelid = 'public.episodes'::regclass
  ) then
    alter table public.episodes
      add constraint episodes_lock_action_check
      check (lock_action is null or lock_action in ('script', 'render', 'publish'));
  end if;
end $$;

create index if not exists idx_episodes_slug on public.episodes(slug);
create index if not exists idx_episodes_active_lock
  on public.episodes(lock_expires_at)
  where lock_machine_id is not null;

-- 2. Append-only audit log of every check-in / claim / render / publish across all machines
create table if not exists public.production_events (
  id bigint generated always as identity primary key,
  episode_id text not null references public.episodes(id) on delete cascade,
  machine_id text not null,
  action text not null,
  status text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_production_events_ep_time
  on public.production_events(episode_id, created_at desc);
create index if not exists idx_production_events_time
  on public.production_events(created_at desc);

alter table public.production_events enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'production_events'
      and policyname = 'dashboard_all_production_events'
  ) then
    create policy "dashboard_all_production_events"
      on public.production_events for all using (true) with check (true);
  end if;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.production_events;
exception when duplicate_object then null;
end $$;

grant select, insert, update, delete on table public.production_events to anon, authenticated, service_role;
grant usage, select on sequence public.production_events_id_seq to anon, authenticated, service_role;

-- 3. Atomic helper: reap expired episode locks
create or replace function public.reap_expired_episode_locks()
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reaped int := 0;
begin
  with cleared as (
    update public.episodes
    set lock_machine_id = null,
        lock_action = null,
        lock_expires_at = null,
        status = case when status = 'rendering' then 'scripted' else status end,
        updated_at = now()
    where lock_machine_id is not null
      and lock_expires_at is not null
      and lock_expires_at < now()
    returning id
  )
  select count(*) into v_reaped from cleared;

  return v_reaped;
end;
$$;

-- 4. Atomic pre-flight check-in & lock claim (FOR UPDATE prevents 2-PC race conditions)
create or replace function public.claim_episode_lock(
  p_episode_id text,
  p_machine_id text,
  p_action text,
  p_ttl_minutes int default 90,
  p_force boolean default false,
  p_platform text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ep public.episodes%rowtype;
  v_plat_entry jsonb;
  v_expires timestamptz;
begin
  perform public.reap_expired_episode_locks();

  select *
  into v_ep
  from public.episodes
  where id = p_episode_id
  for update;

  if not found then
    return jsonb_build_object(
      'ok', false,
      'reason', 'not_found',
      'episode_id', p_episode_id
    );
  end if;

  -- Check 1: Active lock held by another machine
  if v_ep.lock_machine_id is not null
     and v_ep.lock_machine_id <> p_machine_id
     and (v_ep.lock_expires_at is null or v_ep.lock_expires_at > now())
     and not p_force then
    return jsonb_build_object(
      'ok', false,
      'reason', 'locked_by_other',
      'episode_id', v_ep.id,
      'lock_machine_id', v_ep.lock_machine_id,
      'lock_action', v_ep.lock_action,
      'lock_expires_at', v_ep.lock_expires_at
    );
  end if;

  -- Check 2: Block accidental re-render of already published episode unless --force
  if p_action = 'render' and v_ep.status = 'published' and not p_force then
    return jsonb_build_object(
      'ok', false,
      'reason', 'already_published',
      'episode_id', v_ep.id,
      'status', v_ep.status,
      'youtube_url', v_ep.youtube_url,
      'facebook_url', v_ep.facebook_url,
      'rendered_by_machine', v_ep.rendered_by_machine
    );
  end if;

  -- Check 3: Block duplicate platform publish if another machine already uploaded it
  if p_action = 'publish' and p_platform is not null and not p_force then
    v_plat_entry := coalesce(v_ep.platform_state, '{}'::jsonb) -> p_platform;
    if v_plat_entry is not null and coalesce((v_plat_entry ->> 'ok')::boolean, false) = true then
      return jsonb_build_object(
        'ok', false,
        'reason', 'already_published_on_platform',
        'episode_id', v_ep.id,
        'platform', p_platform,
        'platform_entry', v_plat_entry
      );
    end if;
  end if;

  v_expires := now() + make_interval(mins => greatest(5, p_ttl_minutes));

  update public.episodes
  set lock_machine_id = p_machine_id,
      lock_action = p_action,
      lock_expires_at = v_expires,
      status = case
        when p_action = 'render' and status not in ('approved', 'published') then 'rendering'
        else status
      end,
      updated_at = now()
  where id = v_ep.id;

  insert into public.production_events (episode_id, machine_id, action, status, details)
  values (
    v_ep.id,
    p_machine_id,
    p_action,
    'claimed',
    jsonb_build_object(
      'force', p_force,
      'platform', p_platform,
      'ttl_minutes', p_ttl_minutes,
      'expires_at', v_expires
    )
  );

  return jsonb_build_object(
    'ok', true,
    'episode_id', v_ep.id,
    'status', v_ep.status,
    'lock_machine_id', p_machine_id,
    'lock_action', p_action,
    'lock_expires_at', v_expires
  );
end;
$$;

-- 5. Atomic post-flight check-in & lock release
create or replace function public.complete_episode_checkin(
  p_episode_id text,
  p_machine_id text,
  p_action text,
  p_success boolean,
  p_new_status text default null,
  p_publish_status text default null,
  p_drive_url text default null,
  p_youtube_url text default null,
  p_facebook_url text default null,
  p_tiktok_status text default null,
  p_scheduled_at timestamptz default null,
  p_platform_state jsonb default null,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ep public.episodes%rowtype;
begin
  select *
  into v_ep
  from public.episodes
  where id = p_episode_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found', 'episode_id', p_episode_id);
  end if;

  if p_success then
    update public.episodes
    set lock_machine_id = case when lock_machine_id = p_machine_id or lock_expires_at < now() then null else lock_machine_id end,
        lock_action = case when lock_machine_id = p_machine_id or lock_expires_at < now() then null else lock_action end,
        lock_expires_at = case when lock_machine_id = p_machine_id or lock_expires_at < now() then null else lock_expires_at end,
        status = case
          when p_new_status is null then status
          when status = 'published' and p_new_status <> 'published' then status
          else p_new_status
        end,
        publish_status = coalesce(p_publish_status, publish_status),
        rendered_by_machine = case when p_action = 'render' then p_machine_id else rendered_by_machine end,
        rendered_at = case when p_action = 'render' then now() else rendered_at end,
        drive_folder_url = coalesce(p_drive_url, drive_folder_url),
        youtube_url = coalesce(p_youtube_url, youtube_url),
        facebook_url = coalesce(p_facebook_url, facebook_url),
        tiktok_status = coalesce(p_tiktok_status, tiktok_status),
        scheduled_at = coalesce(p_scheduled_at, scheduled_at),
        platform_state = coalesce(platform_state, '{}'::jsonb) || coalesce(p_platform_state, '{}'::jsonb),
        production_note = case
          when p_note is not null and p_note <> '' then p_note
          else production_note
        end,
        updated_at = now()
    where id = v_ep.id;
  else
    update public.episodes
    set lock_machine_id = case when lock_machine_id = p_machine_id or lock_expires_at < now() then null else lock_machine_id end,
        lock_action = case when lock_machine_id = p_machine_id or lock_expires_at < now() then null else lock_action end,
        lock_expires_at = case when lock_machine_id = p_machine_id or lock_expires_at < now() then null else lock_expires_at end,
        status = case when status = 'rendering' then 'scripted' else status end,
        updated_at = now()
    where id = v_ep.id;
  end if;

  insert into public.production_events (episode_id, machine_id, action, status, details)
  values (
    v_ep.id,
    p_machine_id,
    p_action,
    case when p_success then 'completed' else 'failed' end,
    jsonb_strip_nulls(jsonb_build_object(
      'new_status', p_new_status,
      'publish_status', p_publish_status,
      'youtube_url', p_youtube_url,
      'facebook_url', p_facebook_url,
      'tiktok_status', p_tiktok_status,
      'drive_url', p_drive_url,
      'note', p_note
    ))
  );

  return jsonb_build_object('ok', true, 'episode_id', v_ep.id, 'success', p_success);
end;
$$;

grant execute on function public.reap_expired_episode_locks() to anon, authenticated, service_role;
grant execute on function public.claim_episode_lock(text, text, text, int, boolean, text) to anon, authenticated, service_role;
grant execute on function public.complete_episode_checkin(text, text, text, boolean, text, text, text, text, text, text, timestamptz, jsonb, text) to anon, authenticated, service_role;
