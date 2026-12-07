---
name: bhtl-mindbull-studio
description: Unified v3 production skill for Bò Học Tâm Lý (VI) and MindBull (EN) 16:9 Long-form documentaries and Zero-re-TTS derived / independent 9:16 Shorts using proactive web research + rich authentic archival visuals (Wikimedia Commons), zero-hardcode Script DSL (.md), razor-sharp hand-inked scribbly 1C Professor Bull Paper Zine Remotion Studio (16:9 + 9:16), Velvet Professor voice (VieNeu VI / Kokoro EN) + gentle Felt Piano bed, Automated QA Gate, and Multi-Machine Worker queue.
---

# Bò Học Tâm Lý & MindBull Studio v3 (Unified Skill)

Replaces legacy v1/v2 workflows with one **zero-hardcode Paper Zine Media Factory** in `https://github.com/Loccao102/Bo-hoc-tam-ly`.

## Non-Negotiable Visual, Audio & Content Standards (User-Locked)

1. **Proactive Web Research & Rich Authentic Archival Visuals (MANDATORY)**:
   - Before writing any Long-form or Short episode, **always proactively search online** to verify real primary studies (authors, years, exact sample sizes `N`, findings, modern replications/critiques) and store them in `content/research-packs/<pack_id>/pack.json`.
   - **Always proactively search & download real archival photographs** (real scientists, real experiments, original recruitment ads/documents, real university labs/buildings, real historical scenes) via `pipeline/fetch_archival_media.py` (Wikimedia Commons API) or web sources, **always include clear source attribution / credit on image captions & descriptions**, and **visually verify every image** before use so no mismatched or off-era photo ever slips in!
   - **Visual Density Target**: Every **Long-form episode MUST include ≥5–8 real archival photos** (plus custom hand-inked `StoryWorld` comics & animated `DataStory` charts); every **Short MUST include ≥2–3 real archival photos/visual artifacts** so viewers immediately feel authentic documentary legitimacy and rich visual pacing.

2. **Flagship Mascot — Razor-Sharp Hand-Inked Scribbly `1C` Professor Bull (`studio/src/components/BullHost.tsx` v4.5)**:
   - Pure infinitely crisp vector fineliner ink (`#1E1D1B`), matching the Paper Zine world 100% — **ZERO blurry raster PNGs and ZERO full-screen pixel `feTurbulence` filters**.
   - Soulful hand-inked eyes (rich arched upper lash contour, eyelid crease, dual catchlights, smile cheek-crinkles) across **9 expressive professor moods** (`confident`, `curious`, `thinking`, `skeptical`, `shocked`, `worried`, `excited`, `exhausted`, `angry`) + diagonal wax-crayon hatching, tiny wooden pencil in left hoof, 30fps ASR lip-sync, 3-frame vector Line-Boil, Closeup halo, PiP badge, and crisp white Chalkboard mode.

3. **Authentic Paper Zine Engine (16:9 + 9:16, Zero-Hardcode) & Top HUD**:
   - **16:9 Long-form** uses `studio/src/v3/PaperZineLongform16x9.tsx` + `studio/src/LongformCover.tsx` (warm `#F6F0E4` craft paper, pinned Polaroids, tilted kraft notes, crisp ink borders — NEVER sterile SaaS dark boxes).
   - **Top HUD**: Top-right pill = channel brand (`Bò Học Tâm Lý` / `MindBull`). Top-left pill = concise episode title (`meta.hud_title`) or hidden cleanly when empty.
   - Everything lives in `content/episodes/<channel>/<slug>.md` (YAML frontmatter + `media:` dictionary + `### beat` blocks + ` ```visual ` YAML) using Paper Zine scenes (`HostStage` with archival photo cards, `StoryWorld`, zero-hardcode `DataStory` with `bars:`, `SplitCompare`, `QuoteCard` with archival portraits, `TwistMoment` chalkboard silence, `ConceptDiagram`, `TimelineJourney`).

4. **Two-Register Storytelling Tone (GenZ Street-Smart Insight → Serious Documentary Depth)**:
   - **Casual hooks / transitions (`register: casual`)**: Blend natural, relatable **GenZ / street-smart wit & light roasting** ("câu chợ búa duyên dáng, câu khịa trúng tim đen, nắm insight đời thường của khán giả") to hook attention immediately.
   - **Evidence & reflection (`register: research`)**: Pivot seamlessly into a **calm, gentle, serious, well-cited professor tone** when unpacking real studies, human psychology, and ethical takeaways — never trivializing serious topics and never writing dry Wikipedia summaries.
   - Target pacing: **1m30s–2m20s** for standalone Shorts; **6–12m** for Long-form with crisp 10–18s visual beats.

5. **Locked Export Deliverables & Descriptive Naming Convention (by Episode Title)**:
   - Every exported file is named after the readable episode title (`<Mã tập> - <Tên tập>`) so looking at the filename immediately tells you the caption/topic.
   - **Short-form default (`--mode short_only`)**: `<Tên tập>.mp4` (9:16 có nhạc nhẹ), `<Tên tập>.wav` (48 kHz clean voice WAV), `<Tên tập> - thumb.png` (9:16 cover).
   - **Long-form default (`--mode full_pipeline`)**: `<Tên tập>.mp4` (16:9 có nhạc nhẹ, tự động ghép sẵn **10.0s YouTube End Screen Outro `LongformOutro-16x9`** có sẵn 2 khung 16:9 gắn tập tiếp theo/playlist + vòng tròn Đăng ký kênh), `<Tên tập>.wav`, `<Tên tập>.srt` (+ `- chapters.txt`), `<Tên tập> - thumb.png`, plus **`exports/shorts/`** containing **1 → 3 Zero-re-TTS Derived Shorts**, each automatically ending with a **4.0s YouTube Full-Episode CTA Outro (`ShortOutro-9x16`)** so every sliced Short has a complete Opening → Body → Closing arc (`<Tên Short>.mp4`, `<Tên Short>.wav`, `<Tên Short> - thumb.png`).
   - Internal QA contact sheets & manifests stay cleanly inside `exports/qa/`.

6. **Locked Velvet Professor Audio Standard (VI + EN)**:
   - **VI (`Bò Học Tâm Lý`)**: Local `VieNeu-TTS v3 Turbo` **`--precision fp32`**, warm `tap08` professor voice ref (`assets/voice_ref/bo_hoc_tam_ly_ref.wav`), `temperature=0.48`, **`--pace 1.0`**, **Velvet Professor EQ** (`highpass=65`, `+2.4dB@165Hz`, `-3.4dB@3.2kHz`, `-3.0dB@5.8kHz`, `lowpass=7600`, soft opto comp `1.55:1`), Sherpa-ONNX VI ASR sync, 1 gentle Felt Piano bed underneath (`-14.5 LUFS`, `-1.5 dBTP`).
   - **EN (`MindBull`)**: 100% local free `Kokoro-82M v1.0 ONNX` (`pipeline/tts_kokoro.py`, voice `bm_george` calm British professor, `speed=0.92`), Velvet EQ, calm `mindbull_sleep` felt piano bed (`-15.5 LUFS`, `-1.5 dBTP`).
   - Single clean two-pass linear EBU R128 loudnorm (**NEVER double-loudnorm**, **ZERO harsh SFX**, **ZERO raw `<en>` tags** in captions).

## Production Commands
```powershell
# 1. Fetch & license-clear authentic archival photos from Wikimedia Commons
python pipeline/fetch_archival_media.py "yale_old_campus.jpg=File:YaleOldCAmpus4936.JPG" "eichmann_trial_1961.jpg=Adolf Eichmann trial Jerusalem 1961"

# 2. Standalone 9:16 Short (Velvet Professor voice + gentle Felt Piano + WAV + Thumb + QA)
python pipeline/run_episode.py content/episodes/bhtl/<slug>.md --mode short_only --precision fp32 --pace 1.0 --concurrency 8

# 3. Full 16:9 Long-form + Direct-Sliced 9:16 Shorts + Covers + WAV + SRT + QA (VI or EN)
python pipeline/run_episode.py content/episodes/bhtl/<slug>.md --mode full_pipeline --precision fp32 --pace 1.0 --concurrency 8
python pipeline/run_episode.py content/episodes/mindbull/<slug>.md --mode full_pipeline --pace 1.0 --concurrency 8

# 4. Sync 3-month Excel plan + Research Packs -> backlog.json + DEPLOY_ALL_ONE_SHOT.sql
python scripts/seed_from_workbook.py
```
