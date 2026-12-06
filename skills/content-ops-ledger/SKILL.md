---
name: content-ops-ledger
description: Manages the 252-episode cross-channel backlog, Excel-to-Supabase sync, and semantic anti-duplicate ledger for Loc Cao, Bò Học Tâm Lý, and MindBull EN. Use before choosing a topic, replacing duplicate episodes, or syncing editorial spreadsheets with Supabase.
---

# Content Ops & Anti-Duplicate Ledger Skill

Maintains the single source of truth across `content/backlog.json`, `content/content-ledger.jsonl`, `supabase/seed_episodes.sql`, and the live Supabase `episodes` table.

## Core Rules
1. **Before scripting any episode**: Check `content/content-ledger.jsonl` (or Supabase `episodes`) by **thesis + core experiment/evidence**, not title alone.
2. **Source Type Contract**:
   - `original`: Long-form deep dive (10–18 min).
   - `longform_derived`: Intentional Zero-re-TTS slice from its own parent Long-form (`parent_episode_id` required; never flagged as a duplicate of its parent).
   - `independent`: Standalone 9:16 Short with distinct angle & evidence (never a condensed rewrite or translation of an existing Long-form).
3. **Sync Commands**:
   ```powershell
   python scripts/seed_from_workbook.py --xlsx "path/to/workbook.xlsx"
   python scripts/seed_from_workbook.py --xlsx "path/to/workbook.xlsx" --push-supabase
   ```
4. Never delete status history; distinguish `"approved"` (rendered & QA passed) from `"published"` (actually live on YouTube/TikTok).
