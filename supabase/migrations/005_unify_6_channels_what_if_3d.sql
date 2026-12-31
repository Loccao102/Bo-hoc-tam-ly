-- ============================================================================
-- Migration 005: Unify Media Factory to 6 Active Channels + What If 3D (Bob 3D)
-- Removes dropped channels: mindbull, global-history, global-geo, global-biz,
-- vn-teardown, vn-geo (pivoted to what-if-3d).
-- ============================================================================

insert into public.channels (id, name, language, studio_engine, format_mix, drive_root_folder_id, default_lufs, config)
values (
  'what-if-3d',
  'What If 3D',
  'vi',
  'bob-3d',
  'Shorts 9:16 + Long 16:9 (3D Physics & Simulation)',
  null,
  -14.0,
  '{"renderer":"bob-1.4","mode":"fast_3d_simulation","voice":"HaiDang","speed":1.10,"lufs":-14.0}'::jsonb
)
on conflict (id) do update set
  name = excluded.name,
  language = excluded.language,
  studio_engine = excluded.studio_engine,
  format_mix = excluded.format_mix,
  default_lufs = excluded.default_lufs,
  config = excluded.config;

delete from public.channels
where id in ('mindbull', 'global-history', 'global-geo', 'global-biz', 'vn-teardown', 'vn-geo');
