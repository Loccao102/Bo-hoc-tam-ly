---
name: bhtl-mindbull-studio
description: Unified v3 production skill for Bò Học Tâm Lý (VI) and MindBull (EN) 16:9 Long-form documentaries and Zero-re-TTS derived / independent 9:16 Shorts using the zero-hardcode Script DSL (.md), Remotion Studio v3, Audio Engine v3 (VieNeu VI / Kokoro EN + ASR + Procedural Music/SFX + LUFS), Automated QA Gate, and Multi-Machine Worker queue.
---

# Bò Học Tâm Lý & MindBull Studio v3 (Unified Skill)

Replaces the legacy `bo-hoc-tam-ly`, `bo-hoc-tam-ly-longform` (v1), and `v2` skills with one **zero-hardcode** pipeline in `https://github.com/Loccao102/Bo-hoc-tam-ly`.

## Non-Negotiable v3 Standards
1. **Zero Per-Episode Code Edits**: Everything lives in `content/episodes/<channel>/<slug>.md` (YAML frontmatter + structured `### beat` blocks + ` ```visual ` YAML). Never edit Python or React per episode.
2. **Zero-Repetition Embedded Short Windows**:
   - Place `<!-- SHORT_START id="..." ... -->` and `<!-- SHORT_END -->` around the **single dramatic experiment core** of a chapter (`50–65s`, 5–7 dynamic beats).
   - **Never repeat** the same experiment explanation right after `<!-- SHORT_END -->` in the Long-form!
3. **Dynamic Shot Grammar & Mobile Legibility**:
   - Alternate across 5 Shot Modes (`chapter_cover`, `evidence_fullscreen`, `host_editorial`, `split_stage`, `focus_quote`) and 100% Data-Driven scenes (`ChapterCoverV3`, `ExperimentStageV3`, `MetricChartV3`, `PaperHighlightV3`, `ArchivalEvidenceV3`, `SummaryBoardV3`, `EditorialCardV3`).
   - Every beat MUST specify an explicit short `headline:` (`<= 58 chars`, never auto-chopped prose).
   - Never keep a single visual beat static `> 8s` (Short) or `> 14s` (Long-form).
4. **Two-Register Voice & Audio Hygiene**:
   - `register: casual` (`[ĐỜI THƯỜNG]`) vs `register: research` (`[NGHIÊN CỨU]`). Precision without repetitive defensive disclaimers.
   - Keep `say` 100% clean (never raw `<en>` tags in captions); declare `english_terms:` in YAML frontmatter so `import_episode_dsl.py` generates `sayTts` automatically.
   - Use natural speech pace (`--pace 0.96`, never `0.67x`), procedural royalty-free music (`zine_documentary` / `mindbull_sleep`), tactile SFX, and two-pass EBU R128 LUFS (`-15.5 LUFS` Long / `-14.0 LUFS` Shorts).

## Production Commands
```powershell
# Local full render (16:9 + Direct-Sliced 9:16 + High-CTR Covers + SRT + QA Contact Sheets)
python pipeline/run_episode.py content/episodes/bhtl/<slug>.md --mode full_pipeline --concurrency 8

# Fast visual check (Covers + 3 sample stills only)
python pipeline/run_episode.py content/episodes/bhtl/<slug>.md --mode stills_qa

# Multi-machine production: commit .md -> push GitHub -> click "Render" on Vercel Dashboard!
# Any online PC running `python worker/media_worker.py` claims the job automatically.
```
