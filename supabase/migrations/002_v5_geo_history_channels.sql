-- ============================================================================
-- Migration 002: Register All 7 Expansion & v5 Geo/History Channels in Supabase
-- Safe & Idempotent (ON CONFLICT DO UPDATE) — does not touch core channels
-- ============================================================================

insert into public.channels (id, name, language, studio_engine, format_mix, drive_root_folder_id, default_lufs, config)
values
  ('global-biz', 'Ledger & Lore', 'en', 'v4-biz', '8 Long + 18 Shorts', null, -14.5, '{"engine_group": "ENGINE_E_BIZ_SPORT_TEARDOWN", "voice": "kokoro_am_michael", "mascot": null, "music_preset": "cinematic_piano"}'::jsonb),
  ('global-geo', 'Atlas & Ash', 'en', 'v5-geo', '8 Long + 18 Shorts', null, -14.5, '{"engine_group": "ENGINE_C_GEO_CARTOGRAPHY", "voice": "kokoro_bm_george", "mascot": null, "libraries": ["d3-geo", "maplibre-gl", "@remotion/paths"]}'::jsonb),
  ('vn-geo', 'Bò Học Địa Lý', 'vi', 'v5-geo', '6 Long + 20 Shorts', null, -14.0, '{"engine_group": "ENGINE_C_GEO_CARTOGRAPHY", "voice": "BoHocTamLy", "mascot": "BullHost", "libraries": ["d3-geo", "maplibre-gl", "@remotion/paths"]}'::jsonb),
  ('vn-history', 'Bò Học Lịch Sử', 'vi', 'v5-history', '6 Long + 20 Shorts', null, -14.0, '{"engine_group": "ENGINE_D_HISTORY_WAR_ROOM", "voice": "BoHocTamLy", "mascot": "BullHost", "font": "NotoSerif", "libraries": ["d3-geo", "@remotion/paths", "rembg"]}'::jsonb),
  ('global-history', 'Chronos & Crown', 'en', 'v5-history', '6 Long + 20 Shorts', null, -14.5, '{"engine_group": "ENGINE_D_HISTORY_WAR_ROOM", "voice": "kokoro_bm_lewis", "mascot": null, "font": "PlayfairDisplay", "libraries": ["d3-geo", "maplibre-gl", "@remotion/paths"]}'::jsonb),
  ('vn-sport', 'Sa Bàn 90''', 'vi', 'v4-sport', '24 Shorts', null, -13.5, '{"engine_group": "ENGINE_E_BIZ_SPORT_TEARDOWN", "voice": "LocCao", "pace": 1.05, "mascot": null}'::jsonb),
  ('vn-teardown', 'Bò Bóc Giá', 'vi', 'v4-teardown', '24 Shorts', null, -14.0, '{"engine_group": "ENGINE_E_BIZ_SPORT_TEARDOWN", "voice": "BoHocTamLy", "mascot": "BullHost"}'::jsonb)
on conflict (id) do update set
  name = excluded.name,
  language = excluded.language,
  studio_engine = excluded.studio_engine,
  format_mix = excluded.format_mix,
  default_lufs = excluded.default_lufs,
  config = excluded.config;
