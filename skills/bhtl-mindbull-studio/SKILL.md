---
name: bhtl-mindbull-studio
description: Unified v3 production skill for Bò Học Tâm Lý (VI) and MindBull (EN) 16:9 Long-form documentaries and Zero-re-TTS derived / independent 9:16 Shorts using the zero-hardcode Script DSL (.md), razor-sharp hand-inked scribbly 1C Professor Bull Paper Zine Remotion Studio, Audio 01 + gentle Felt Piano bed (-14.5 LUFS), Automated QA Gate, and Multi-Machine Worker queue.
---

# Bò Học Tâm Lý & MindBull Studio v3 (Unified Skill)

Replaces legacy v1/v2 workflows with one **zero-hardcode Paper Zine Media Factory** in `https://github.com/Loccao102/Bo-hoc-tam-ly`.

## Non-Negotiable Visual, Audio & Content Standards (User-Locked)
1. **Flagship Mascot — Razor-Sharp Hand-Inked Scribbly `1C` Professor Bull (`studio/src/components/BullHost.tsx` v4)**:
   - Pure infinitely crisp vector fineliner ink (`#1E1D1B`), matching the Paper Zine world 100% — **ZERO blurry raster PNGs and ZERO full-screen pixel `feTurbulence` filters** (which both blur artwork and slow renders 5x!).
   - Genuine hand-drawn imperfection: double sketchy contours, asymmetric horns/ears, curly spiral hair tuft, diagonal wax-crayon scribble hatching across the teal sweater vest & pink snout, tiny wooden pencil in left hoof, full dynamic arm poses/props, 30fps ASR lip-sync, 3-frame true vector 6fps Line-Boil, Closeup halo, PiP badge, and crisp white Chalkboard mode.
2. **Authentic Paper Zine Engine (Zero-Hardcode)**:
   - Everything lives in `content/episodes/<channel>/<slug>.md` (YAML frontmatter + `### beat` blocks + ` ```visual ` YAML).
   - Use warm Paper Zine scenes (`HostStage`, `StoryWorld`, zero-hardcode `DataStory` with `bars:`, `SplitCompare`, `QuoteCard`, `TwistMoment` chalkboard silence + sunburst bloom, `ConceptDiagram`, `TimelineJourney`) over `#F6F0E4` dot-grid paper + taped `PaperNote`.
3. **Locked Audio Standard — Audio 01 + 1 Gentle Felt Piano Layer Underneath**:
   - `VieNeu-TTS v3 Turbo` **`--precision fp32`**, cloned `BoHocTamLy` (`assets/voice_ref/bo_hoc_tam_ly_ref.wav`), **`--pace 1.0`** (ZERO `atempo` distortion!), warm broadcast EQ, Sherpa-ONNX VI ASR word-sync.
   - Always layer **1 gentle, unobtrusive warm Felt Piano bed underneath** (`low-pass 2000 Hz`, sidechain ducked `0.095..0.20`, mutes cleanly to `0.000` on `twistSilence`, **ZERO harsh beep/pop SFX**).
   - Single clean two-pass EBU R128 linear loudnorm to **`-14.5 LUFS`**, `-1.5 dBTP` (**NEVER double-loudnorm** when muxing!).
   - Keep `say` 100% clean (never raw `<en>` tags in captions); declare English terms under `english_terms:`.
4. **High-Depth Storytelling Standard (1m30s–2m20s Shorts / 8–12m Long-form)**:
   - Never write dry surface-level Wikipedia summaries or cliché self-help tips!
   - Structure every Short with a **visceral real-world paradox hook** → **concrete experiment/data funnel** (2–4 primary peer-reviewed studies) → **chalkboard plot twist** → **deep psychological mechanism** → **3 sharp, concrete non-cliché practical tests** → **memorable mic-drop quote**.

## Production Commands
```powershell
# Standalone 9:16 Short (Audio 01 + gentle Felt Piano + Pure Voice + Cover + QA Contact Sheet)
python pipeline/run_episode.py content/episodes/bhtl/<slug>.md --mode short_only --precision fp32 --pace 1.0 --concurrency 8

# Full 16:9 Long-form + Direct-Sliced 9:16 Shorts + High-CTR Covers + SRT + QA
python pipeline/run_episode.py content/episodes/bhtl/<slug>.md --mode full_pipeline --precision fp32 --pace 1.0 --concurrency 8

# Sync 3-month Excel plan + Research Packs -> content/backlog.json + DEPLOY_ALL_ONE_SHOT.sql + Live Supabase
python scripts/seed_from_workbook.py --push-supabase
```
