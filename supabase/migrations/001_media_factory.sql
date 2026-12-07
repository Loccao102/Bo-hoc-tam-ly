-- ============================================================================
-- Media Factory — Multi-Machine Distributed Video Production Schema (Supabase)
-- Supports: Loc Cao (Shorts), Bò Học Tâm Lý (Long+Shorts), MindBull EN (Long+Shorts)
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Channels
create table if not exists public.channels (
  id text primary key,
  name text not null,
  language text not null default 'vi',
  studio_engine text not null default 'studio-zine',
  format_mix text not null default 'mixed',
  drive_root_folder_id text,
  default_lufs numeric(4,1) not null default -14.0,
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

insert into public.channels (id, name, language, studio_engine, format_mix, drive_root_folder_id, default_lufs, config)
values
  ('bhtl', 'Bò Học Tâm Lý', 'vi', 'studio-zine', '12 Long + 84 Shorts', '1om9KqEZx3oDT8n5fHDmf20kJm59ehjVS', -14.5, '{"longform_lufs": -14.5, "short_lufs": -14.5, "voice": "BoHocTamLy", "precision": "fp32", "pace": 1.0, "mascot": "bull_1c_wax_pencil", "music_preset": "zine_documentary"}'::jsonb),
  ('mindbull', 'MindBull EN', 'en', 'studio-zine', '24 Long + 48 Derived Shorts', null, -15.5, '{"longform_lufs": -15.5, "short_lufs": -14.5, "voice": "kokoro_am_michael", "mascot": "bull_1c_wax_pencil", "music_preset": "mindbull_sleep"}'::jsonb),
  ('loccao', 'Loc Cao', 'vi', 'studio-editorial', '84 Shorts (100%)', null, -14.0, '{"short_lufs": -14.0, "voice": "LocCao", "music_preset": "cinematic_piano"}'::jsonb)
on conflict (id) do update set
  name = excluded.name,
  studio_engine = excluded.studio_engine,
  format_mix = excluded.format_mix,
  config = excluded.config;

-- 2. Shared Research Packs (reused across BHTL VI & MindBull EN)
create table if not exists public.research_packs (
  id text primary key,
  topic_slug text not null unique,
  title text not null,
  lane text not null default 'classic_soc_psych',
  studies jsonb not null default '[]'::jsonb,
  media_kit jsonb not null default '[]'::jsonb,
  rights_verified boolean not null default false,
  git_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Episodes (Single Source of Truth for 252+ episodes & anti-duplicate ledger)
create table if not exists public.episodes (
  id text primary key,
  channel_id text not null references public.channels(id) on delete cascade,
  format text not null check (format in ('longform', 'short')),
  source_type text not null check (source_type in ('original', 'longform_derived', 'independent')),
  parent_episode_id text references public.episodes(id) on delete set null,
  research_pack_id text references public.research_packs(id) on delete set null,
  month_bucket text,
  week_label text,
  pillar text,
  title text not null,
  hook_angle text,
  evidence_summary text,
  thesis text,
  cta_asset text,
  narrative_fingerprint text,
  language text not null default 'vi',
  status text not null default 'idea' check (status in (
    'idea', 'duplicate_blocked', 'researched', 'scripted',
    'queued', 'rendering', 'qa_review', 'approved', 'published'
  )),
  overlap_note text,
  production_note text,
  publish_status text,
  script_git_path text,
  drive_folder_url text,
  youtube_url text,
  metrics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_episodes_channel_status on public.episodes(channel_id, status);
create index if not exists idx_episodes_parent on public.episodes(parent_episode_id);
create index if not exists idx_episodes_research_pack on public.episodes(research_pack_id);

-- 4. Multi-Machine Worker Fleet Registry
create table if not exists public.worker_machines (
  id text primary key,
  name text not null,
  hostname text,
  os text,
  cpu_cores int,
  ram_gb numeric(6,1),
  capabilities text[] not null default array['remotion', 'vieneu_vi', 'ffmpeg'],
  status text not null default 'online' check (status in ('online', 'busy', 'offline', 'paused')),
  current_job_id uuid,
  current_episode_id text,
  current_stage text,
  current_progress int not null default 0,
  git_sha text,
  last_heartbeat_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 5. Distributed Render Jobs Queue
create table if not exists public.render_jobs (
  id uuid primary key default gen_random_uuid(),
  episode_id text not null references public.episodes(id) on delete cascade,
  channel_id text not null references public.channels(id) on delete cascade,
  job_type text not null default 'full_pipeline' check (job_type in (
    'full_pipeline', 'short_only', 'stills_qa', 're_slice_shorts', 'audio_only'
  )),
  priority int not null default 50,
  status text not null default 'queued' check (status in (
    'queued', 'claimed', 'running', 'qa_failed', 'done', 'failed', 'cancelled'
  )),
  required_capabilities text[] not null default array['remotion', 'ffmpeg'],
  assigned_machine_id text references public.worker_machines(id) on delete set null,
  stage text not null default 'queued',
  progress_pct int not null default 0 check (progress_pct between 0 and 100),
  eta_sec int,
  checkpoint jsonb not null default '{}'::jsonb,
  log_tail text,
  error_message text,
  script_git_path text,
  lease_expires_at timestamptz,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz
);

create index if not exists idx_render_jobs_queue on public.render_jobs(status, priority desc, created_at asc);
create index if not exists idx_render_jobs_machine on public.render_jobs(assigned_machine_id, status);

-- 6. Automated QA Reports & Visual Review Records
create table if not exists public.qa_reports (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.render_jobs(id) on delete cascade,
  episode_id text not null references public.episodes(id) on delete cascade,
  passed boolean not null default false,
  lufs numeric(5,2),
  true_peak_db numeric(5,2),
  duration_sec numeric(8,2),
  asr_match_pct numeric(5,2),
  max_static_sec numeric(6,2),
  contact_sheet_url text,
  cover_16x9_url text,
  cover_9x16_url text,
  drive_links jsonb not null default '[]'::jsonb,
  warnings jsonb not null default '[]'::jsonb,
  reviewer_decision text not null default 'pending' check (reviewer_decision in ('pending', 'approved', 'rejected')),
  reviewer_notes text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create index if not exists idx_qa_reports_episode on public.qa_reports(episode_id, created_at desc);

-- ============================================================================
-- ATOMIC MULTI-MACHINE RPC FUNCTIONS (Zero-Collision Job Orchestration)
-- ============================================================================

-- Mark offline machines & release expired job leases automatically
create or replace function public.reap_stale_workers_and_jobs(p_offline_seconds int default 120)
returns int
language plpgsql
security definer
as $$
declare
  v_released int := 0;
begin
  -- Mark machines silent > p_offline_seconds as offline
  update public.worker_machines
  set status = 'offline'
  where status in ('online', 'busy')
    and last_heartbeat_at < now() - make_interval(secs => p_offline_seconds);

  -- Re-queue jobs whose lease expired (worker crashed/powered off)
  with expired as (
    update public.render_jobs
    set status = 'queued',
        assigned_machine_id = null,
        stage = 'requeued_after_lease_timeout',
        lease_expires_at = null,
        error_message = coalesce(error_message, '') || ' [Auto-requeued: worker lease expired]'
    where status in ('claimed', 'running')
      and lease_expires_at is not null
      and lease_expires_at < now()
    returning id, episode_id
  )
  select count(*) into v_released from expired;

  return v_released;
end;
$$;

-- Atomically claim the next eligible job for a worker node (SKIP LOCKED!)
create or replace function public.claim_next_render_job(
  p_machine_id text,
  p_capabilities text[] default array['remotion', 'vieneu_vi', 'ffmpeg'],
  p_lease_minutes int default 30
)
returns table (
  job_id uuid,
  episode_id text,
  channel_id text,
  job_type text,
  script_git_path text,
  episode_title text,
  episode_format text,
  episode_language text,
  checkpoint jsonb
)
language plpgsql
security definer
as $$
declare
  v_job public.render_jobs%rowtype;
begin
  perform public.reap_stale_workers_and_jobs(120);

  select r.*
  into v_job
  from public.render_jobs r
  where r.status = 'queued'
    and (r.required_capabilities <@ p_capabilities)
  order by r.priority desc, r.created_at asc
  for update skip locked
  limit 1;

  if not found then
    return;
  end if;

  update public.render_jobs
  set status = 'claimed',
      assigned_machine_id = p_machine_id,
      stage = 'claimed',
      progress_pct = 2,
      started_at = coalesce(started_at, now()),
      lease_expires_at = now() + make_interval(mins => p_lease_minutes)
  where id = v_job.id;

  update public.worker_machines
  set status = 'busy',
      current_job_id = v_job.id,
      current_episode_id = v_job.episode_id,
      current_stage = 'claimed',
      current_progress = 2,
      last_heartbeat_at = now()
  where id = p_machine_id;

  update public.episodes
  set status = 'rendering',
      updated_at = now()
  where id = v_job.episode_id;

  return query
  select
    v_job.id,
    v_job.episode_id,
    v_job.channel_id,
    v_job.job_type,
    coalesce(v_job.script_git_path, e.script_git_path),
    e.title,
    e.format,
    e.language,
    v_job.checkpoint
  from public.episodes e
  where e.id = v_job.episode_id;
end;
$$;

-- Heartbeat + live progress streamer from worker node
create or replace function public.worker_heartbeat(
  p_machine_id text,
  p_name text,
  p_hostname text default null,
  p_os text default null,
  p_cpu_cores int default null,
  p_ram_gb numeric default null,
  p_capabilities text[] default array['remotion', 'vieneu_vi', 'ffmpeg'],
  p_git_sha text default null,
  p_job_id uuid default null,
  p_stage text default null,
  p_progress int default null,
  p_eta_sec int default null,
  p_log_tail text default null,
  p_checkpoint jsonb default null
)
returns void
language plpgsql
security definer
as $$
begin
  insert into public.worker_machines (
    id, name, hostname, os, cpu_cores, ram_gb, capabilities,
    status, current_job_id, current_stage, current_progress, git_sha, last_heartbeat_at
  )
  values (
    p_machine_id, p_name, p_hostname, p_os, p_cpu_cores, p_ram_gb, p_capabilities,
    case when p_job_id is not null then 'busy' else 'online' end,
    p_job_id, coalesce(p_stage, 'idle'), coalesce(p_progress, 0), p_git_sha, now()
  )
  on conflict (id) do update set
    name = excluded.name,
    hostname = coalesce(excluded.hostname, public.worker_machines.hostname),
    os = coalesce(excluded.os, public.worker_machines.os),
    cpu_cores = coalesce(excluded.cpu_cores, public.worker_machines.cpu_cores),
    ram_gb = coalesce(excluded.ram_gb, public.worker_machines.ram_gb),
    capabilities = excluded.capabilities,
    status = case when p_job_id is not null then 'busy' else 'online' end,
    current_job_id = p_job_id,
    current_stage = coalesce(p_stage, case when p_job_id is null then 'idle' else public.worker_machines.current_stage end),
    current_progress = coalesce(p_progress, case when p_job_id is null then 0 else public.worker_machines.current_progress end),
    git_sha = coalesce(p_git_sha, public.worker_machines.git_sha),
    last_heartbeat_at = now();

  if p_job_id is not null then
    update public.render_jobs
    set status = 'running',
        stage = coalesce(p_stage, stage),
        progress_pct = coalesce(p_progress, progress_pct),
        eta_sec = coalesce(p_eta_sec, eta_sec),
        log_tail = coalesce(p_log_tail, log_tail),
        checkpoint = coalesce(p_checkpoint, checkpoint),
        lease_expires_at = now() + interval '30 minutes'
    where id = p_job_id;
  end if;
end;
$$;

-- Complete or fail a job atomically and write QA report
create or replace function public.complete_render_job(
  p_job_id uuid,
  p_machine_id text,
  p_success boolean,
  p_error text default null,
  p_drive_folder_url text default null,
  p_qa_payload jsonb default null
)
returns void
language plpgsql
security definer
as $$
declare
  v_ep_id text;
  v_qa_passed boolean := true;
begin
  select episode_id into v_ep_id from public.render_jobs where id = p_job_id;

  if p_qa_payload is not null then
    v_qa_passed := coalesce((p_qa_payload->>'passed')::boolean, true);
    insert into public.qa_reports (
      job_id, episode_id, passed, lufs, true_peak_db, duration_sec,
      asr_match_pct, max_static_sec, contact_sheet_url, cover_16x9_url,
      cover_9x16_url, drive_links, warnings
    )
    values (
      p_job_id, v_ep_id, v_qa_passed,
      (p_qa_payload->>'lufs')::numeric,
      (p_qa_payload->>'true_peak_db')::numeric,
      (p_qa_payload->>'duration_sec')::numeric,
      (p_qa_payload->>'asr_match_pct')::numeric,
      (p_qa_payload->>'max_static_sec')::numeric,
      p_qa_payload->>'contact_sheet_url',
      p_qa_payload->>'cover_16x9_url',
      p_qa_payload->>'cover_9x16_url',
      coalesce(p_qa_payload->'drive_links', '[]'::jsonb),
      coalesce(p_qa_payload->'warnings', '[]'::jsonb)
    );
  end if;

  update public.render_jobs
  set status = case
        when not p_success then 'failed'
        when not v_qa_passed then 'qa_failed'
        else 'done'
      end,
      stage = case when p_success then 'completed' else 'failed' end,
      progress_pct = case when p_success then 100 else progress_pct end,
      error_message = p_error,
      lease_expires_at = null,
      finished_at = now()
  where id = p_job_id;

  update public.worker_machines
  set status = 'online',
      current_job_id = null,
      current_episode_id = null,
      current_stage = 'idle',
      current_progress = 0,
      last_heartbeat_at = now()
  where id = p_machine_id;

  if v_ep_id is not null then
    update public.episodes
    set status = case when p_success then 'qa_review' else 'scripted' end,
        drive_folder_url = coalesce(p_drive_folder_url, drive_folder_url),
        updated_at = now()
    where id = v_ep_id;
  end if;
end;
$$;

-- ============================================================================
-- REALTIME & STORAGE SETUP
-- ============================================================================

do $$
begin
  alter publication supabase_realtime add table public.worker_machines;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.render_jobs;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.episodes;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.qa_reports;
exception when duplicate_object then null;
end $$;

-- Storage bucket for lightweight QA contact sheets & cover previews
insert into storage.buckets (id, name, public)
values ('qa-assets', 'qa-assets', true)
on conflict (id) do nothing;

-- ============================================================================
-- ROW LEVEL SECURITY (Open for authenticated dashboard + service role workers)
-- Note: For quick personal dashboard start, anon read/write policies can be
-- tightened to authenticated-only once Supabase Auth login is turned on.
-- ============================================================================

alter table public.channels enable row level security;
alter table public.research_packs enable row level security;
alter table public.episodes enable row level security;
alter table public.worker_machines enable row level security;
alter table public.render_jobs enable row level security;
alter table public.qa_reports enable row level security;

create policy "dashboard_all_channels" on public.channels for all using (true) with check (true);
create policy "dashboard_all_research_packs" on public.research_packs for all using (true) with check (true);
create policy "dashboard_all_episodes" on public.episodes for all using (true) with check (true);
create policy "dashboard_all_workers" on public.worker_machines for all using (true) with check (true);
create policy "dashboard_all_jobs" on public.render_jobs for all using (true) with check (true);
create policy "dashboard_all_qa" on public.qa_reports for all using (true) with check (true);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant execute on all functions in schema public to anon, authenticated;
