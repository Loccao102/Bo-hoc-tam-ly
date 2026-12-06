---
name: bhtl-mindbull-studio
description: Unified v3 production skill for Bò Học Tâm Lý (VI) and MindBull (EN) 16:9 Long-form documentaries and Zero-re-TTS derived / independent 9:16 Shorts using the zero-hardcode Script DSL (.md), rigged 1C Wax-Pencil Professor Bull Paper Zine Remotion Studio, Audio Engine v3 (VieNeu fp32 1.0x VI / Kokoro EN + ASR + Felt Piano/SFX + -14.5 LUFS), Automated QA Gate, and Multi-Machine Worker queue.
---

# Bò Học Tâm Lý & MindBull Studio v3 (Unified Skill)

Replaces legacy v1/v2 workflows with one **zero-hardcode Paper Zine Media Factory** in `https://github.com/Loccao102/Bo-hoc-tam-ly`.

## Non-Negotiable Visual & Audio Standards (User-Locked)
1. **Flagship Mascot — `1C` Wax-Pencil Professor Bull (`BullHost.tsx` + `studio/public/art/mascot/bull_1c/`)**:
   - Multi-part 2D rigged hand-drawn wax-pencil puppet (body, nodding head, dynamic charcoal eyes + blinking + gaze, 30fps ASR lip-sync mouth, waving arm, wagging tail, bowtie collar seam, ground shadow, plus auto-extracted Chalkboard mode for suspense twists).
   - Never revert to glossy/symmetrical AI renders or rigid SaaS/Tailwind boxes.
2. **Authentic Paper Zine Engine (Zero-Hardcode)**:
   - Everything lives in `content/episodes/<channel>/<slug>.md` (YAML frontmatter + `### beat` blocks + ` ```visual ` YAML).
   - Use warm Paper Zine scenes (`HostStage`, `StoryWorld`, zero-hardcode `DataStory` with `bars:`, `SplitCompare`, `QuoteCard`, `TwistMoment` chalkboard silence + sunburst bloom, `ConceptDiagram`, `TimelineJourney`) over `#F6F0E4` dot-grid paper + `scribble-boil` boiling ink + taped `PaperNote`.
   - Every beat MUST specify an explicit short `headline:` (`<= 58 chars`).
3. **Locked Audio Standard (Audio 01 Pure / Audio 02 Gentle Felt Piano)**:
   - `VieNeu-TTS v3 Turbo` **`--precision fp32`**, cloned `BoHocTamLy` (`assets/voice_ref/bo_hoc_tam_ly_ref.wav`), **`--pace 1.0`** (ZERO `atempo` distortion!), warm broadcast EQ, Sherpa-ONNX VI ASR word-sync, and two-pass EBU R128 **`-14.5 LUFS`**.
   - Always emit BOTH mixes: `*-9x16.mp4` (Audio 02: gentle ducked Felt Piano + subtle Zine SFX) and `*-9x16-khong-nhac.mp4` (Audio 01: pure voice).
   - Keep `say` 100% clean (never raw `<en>` tags in captions); list English terms under `english_terms:` in YAML frontmatter.
4. **Zero-Repetition Embedded Short Windows (for Long-form)**:
   - Wrap the dramatic experiment core (`50–65s`) in `<!-- SHORT_START ... -->` / `<!-- SHORT_END -->` for Zero-re-TTS derived Shorts.

## Production Commands
```powershell
# Standalone 9:16 Short (Audio 01 + Audio 02 + Cover + QA Contact Sheet)
python pipeline/run_episode.py content/episodes/bhtl/<slug>.md --mode short_only --precision fp32 --pace 1.0 --concurrency 8

# Full 16:9 Long-form + Direct-Sliced 9:16 Shorts + High-CTR Covers + SRT + QA
python pipeline/run_episode.py content/episodes/bhtl/<slug>.md --mode full_pipeline --precision fp32 --pace 1.0 --concurrency 8

# Sync 3-month Excel plan + Research Packs -> content/backlog.json + Supabase SQL + Live DB
python scripts/seed_from_workbook.py --push-supabase
```
