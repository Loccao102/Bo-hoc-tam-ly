# R&D Report: Anti-AI Mixed-Media Visuals, `fframes`, and `HyperFrames`

**Branch:** `exp/mixed-media-anti-ai`  
**Scope:** Architectural research & working Remotion prototype to eliminate the "synthetic / AI-generated" look across our video channels and achieve a **Vox / Johnny Harris / Fern / NYT Editorial** mixed-media aesthetic.

---

## 1. Executive Summary

Our current videos look "AI-generated" **not** because of Remotion as a renderer, but because of **visual composition and motion habits**: over-reliance on all-vector SVG illustrations (`StoryWorld.tsx`), flat digital paper cards (`HostStage.tsx`, `EvidenceBoard.tsx`), robotic linear Ken Burns camera moves, uniform spring curves, and static/absent photographic texture.

We evaluated two emerging programmatic video engines alongside our current **Remotion 4.0** stack:

1. **`fframes` (`github.com/dmtrKovalenko/fframes`)** — Rust + `svgr!` SVG trees + Skia GPU/`tiny-skia` CPU + native FFmpeg + SkSL/GLSL shaders. MIT-licensed, up to ~30× faster than browser-based rendering for vector motion graphics, but high Windows native toolchain friction (`LLVM/Clang`, `FFMPEG_DIR`, Rust compile loop) and zero React/MapLibre/CSS typography ecosystem.
2. **`HyperFrames` (`github.com/heygen-com/hyperframes`)** — HeyGen's Apache 2.0 HTML/CSS/JS + paused GSAP timelines + Headless Chrome deterministic frame stepping (`window.__hf.seek(time)` / `beginFrame`) + FFmpeg + automated `lint`/`check` QA. Same headless-Chrome rendering ceiling as Remotion, stronger LLM-native plain-HTML authoring and built-in visual linting, but weaker typed component reuse for our 7-channel data-driven bundle architecture.

**Bottom-Line Recommendation:**  
**Do NOT rip out Remotion for our production 7-channel pipeline.** Switching renderers alone will not make synthetic vector cartoons look like Vox or Johnny Harris. Instead, adopt a **Hybrid Mixed-Media Architecture**:
- **Keep Remotion** as our primary typed multi-channel compositor (leveraging our existing `activeBundle.json`, `@remotion/paths`, MapLibre, Three.js, and Google Fonts).
- **Overhaul the visual language immediately** via the **6 Anti-AI Mixed-Media Techniques** (prototyped in `studio/src/experimental/MixedMediaStage.tsx`), pushing real archival photography & real footage to **60–70% of screen time** with tactile paper cutouts and hand-drawn ink annotations layered *directly over* real photos.
- **Steal the best ideas from both engines:**
  - From **HyperFrames**: automated pre-render layout/contrast/overflow linting (`lint` gate) and GSAP-style staggered micro-choreography curves; optionally use HyperFrames as a zero-license-fee sandbox for bespoke one-off HTML/GSAP promo experiments.
  - From **`fframes`**: adopt its `strip` / `onion` frame-sheet visual QA diagnostics in our Python QA pipeline immediately, and evaluate `fframes` (Rust + SkSL shaders) in Phase 4 *only* if render throughput becomes a bottleneck for high-volume vector/shader B-roll passes.

---

## 2. Executive Comparison Matrix

| Dimension | **Remotion 4.x (Current)** | **`fframes` (`dmtrKovalenko/fframes`)** | **`HyperFrames` (`heygen-com/hyperframes`)** | **Recommended Hybrid (Remotion + Mixed-Media Archival Pipeline + QA Borrowings)** |
| :--- | :--- | :--- | :--- | :--- |
| **Core Stack** | React 19 + TypeScript + Headless Chrome + FFmpeg | Rust (Ed. 2024) + `svgr!` SVG trees + Skia (GPU) / `tiny-skia` (CPU) + FFmpeg | Plain HTML/CSS/JS + GSAP (paused timelines) + Headless Chrome + FFmpeg | Remotion 4.x + `@remotion/paths` + Archival Media Pipeline + Python `strip` QA + optional HyperFrames/fframes B-roll |
| **License** | Free for ≤3-person teams; paid commercial seat license at scale | **MIT** (Note: FFmpeg x264/GPL codec caveats if redistributing binaries) | **Apache 2.0** (Free commercially at any team size) | Keeps current Remotion license; Apache 2.0 HyperFrames available as escape hatch if team >3 |
| **Render Speed (1080p 60s)** | Baseline (1×) — bottlenecked by Chromium DOM + React reconciliation | **~10×–30× faster** — native Rust + Skia GPU/multi-core CPU, zero browser | ~1×–1.4× (similar Chromium ceiling; skips JSX bundler overhead) | 1×–1.5× (fast enough for daily Shorts/Longform; offload heavy shader/batch passes only if needed) |
| **Photo / Real Footage Compositing** | **Excellent** (`<Img>`, `<OffthreadVideo>`, CSS filters, `mix-blend-mode`, `clip-path`, SVG masks) | **Moderate** (`<image>` in SVG + SkSL/GLSL shaders for video/color grading; weaker rich layout/CSS text wrapping) | **Excellent** (native HTML `<video>`, `<img>`, CSS filters, WebGL/Three.js, Lottie) | **Best-in-class** — full CSS/SVG photographic compositing + real archival library already in `studio/public/art/` |
| **Typography & Vietnamese Diacritics** | **Excellent** (`@remotion/google-fonts` Newsreader, Be Vietnam Pro, IBM Plex Mono, complex wrapping) | **Basic/Manual** (SVG `<text>` lacks native rich multi-line auto-wrapping & CSS flex/grid layout) | **Excellent** (full Chromium CSS typography & Flexbox/Grid) | **Excellent** — keeps our verified Vietnamese Newsreader + Be Vietnam Pro + IBM Plex Mono stack |
| **Motion & Natural Physics** | Good (`spring()`, `interpolate()`, `@remotion/paths` `evolvePath`, `@remotion/transitions`) | Strong (`timeline!` macro, springs, easing, SkSL/Shadertoy GPU camera/lens shaders) | **Very Strong** (full GSAP timeline choreography, stagger, custom eases, `fromTo` seeking) | **Very Strong** — custom optical drift, multi-harmonic handheld shake, varied spring presets, `evolvePath` ink |
| **Audio Sync & Mixing** | Good (`<Audio>`, word-level alignment JSON from our TTS pipeline) | Strong (`AudioMap` track summing, automatic ducking, fades, master limiter) | Good (HTML `<audio>` orchestration + FFmpeg muxing + `check` asset verifier) | Keeps existing `pipeline/audio_v3.py` + exact word-timestamp sync |
| **Windows Dev & Build Friction** | **Low** (Node.js + npm; already running smoothly on Windows 11) | **High** (Requires Rustup, LLVM/Clang + `LIBCLANG_PATH`, shared BtbN FFmpeg + `FFMPEG_DIR`, `nasm`, potential Vulkan/GPU driver quirks) | **Low–Medium** (Node.js + FFmpeg; Windows headless GPU software-fallback "slow path" & file-lock retries noted in repo) | **Zero migration risk** on our current Windows 11 production workstation |
| **AI-Agent Ergonomics & QA** | High with typed TS schemas; no built-in layout overflow linter | High for LLMs via `npx skills add`; verbose for humans; built-in `strip` / `onion` frame diagnostics | **Highest for one-off prompts**; built-in `hyperframes lint` (overflow, WCAG contrast, transform conflicts) | Combines typed episode bundles with automated visual QA gates & contact-sheet (`strip`) checks |
| **Migration Cost from Our v8 Repo** | 0 days | **4–8 weeks** (rewrite 7 channels, MapLibre, Three.js, Vietnamese text wrapping, React components in Rust) | **2–3 weeks** (port React templates & typed episode bundles to HTML/GSAP) | **1–3 days** to roll out `MixedMediaStage` + anti-AI motion tokens into existing channels |

---

## 3. Deep-Dive Technical Findings

### 3.1 `dmtrKovalenko/fframes` (Rust + Skia Programmatic Video Engine)

**What it is:**  
An open-source (MIT) Rust framework (Edition 2024) built explicitly to escape headless-browser video rendering bottlenecks and serve as a deterministic target for AI coding agents.

**Core Capabilities:**
- **Pure-Function SVG Architecture (`svgr!`):** Each video implements the `Video` trait (`FPS`, `duration`, `render_frame(&Frame, &FFramesContext) -> Svgr`). Frames are declarative SVG trees constructed via the `svgr!` macro with inline Rust expressions.
- **Skia GPU + `tiny-skia` CPU Backends:** Rasterizes SVG trees directly via Skia on GPU (or `--backend cpu` using `tiny-skia` across all CPU cores), completely bypassing Chromium DOM layout and JS garbage collection — yielding claimed **~30× faster renders** than browser-based engines.
- **Animation & Shaders:** Ships with a declarative `timeline!` macro, easing curves, spring physics, a Three.js-style 3D scene graph (`fframes::three_d`), and **`fframes::Shader`** supporting **SkSL and Shadertoy-style GLSL** (allowing real-time GPU chromatic aberration, depth-of-field, bloom, chroma keying, and film-grain shaders bound via `iChannel0` textures).
- **Audio & FFmpeg:** Native FFmpeg encoding (`.mp4`/`.webm`) paired with an `AudioMap` supporting track summing, automatic ducking, fades, and master limiting.
- **Agent-First Diagnostics:** Provides CLI frame contact sheets (`strip`), onion-skin motion inspection (`onion`), and JSON diagnostics (detecting text cutoffs, missing assets, invalid SVGs), plus a WASM-powered preview studio.

**Limitations & Tradeoffs for Our Studio:**
- **Poor Ergonomics for Editorial Photo/Text Layouts:** Because every frame is an SVG tree without HTML/CSS Flexbox/Grid, laying out dynamic Vietnamese multi-line newspaper clippings, responsive typography captions, and MapLibre GIS maps requires manual coordinate math and text-line measurement.
- **Windows Toolchain Complexity:** Unlike Linux/macOS, Windows requires installing LLVM/Clang (`LIBCLANG_PATH`), downloading shared FFmpeg binaries (`FFMPEG_DIR` + `PATH`), `nasm`, and dealing with Skia/Vulkan GPU driver edge cases.
- **Rewrite Cost:** We would lose our entire React + TypeScript ecosystem (`studio/src/v4`, `v5`, `d3-geo`, `maplibre-gl`, `@react-three/fiber`, `@remotion/google-fonts`).

**Verdict on `fframes`:**  
Impressive engineering for pure vector/shader explainers or high-throughput SaaS rendering servers, **not** the right primary engine for a Vietnamese/English documentary editorial channel network heavily dependent on CSS typography, torn-paper layouts, and MapLibre maps. Worth stealing its **`strip` / `onion` QA diagnostics** now, and revisiting `fframes::Shader` later if we ever build a standalone GPU B-roll/grain micro-renderer.

---

### 3.2 `HyperFrames` (`heygen-com/hyperframes`)

**What it is:**  
Open-sourced by **HeyGen** under the **Apache 2.0** license, HyperFrames is an agent-native **HTML-to-video** composition engine ("Write HTML, Render Video") designed for AI coding agents (Claude Code, Codex, Cursor) and deterministic CI/CD video rendering.

**Core Capabilities:**
- **HTML-Native Timeline:** Compositions are plain HTML/CSS/JS files using declarative data attributes (`data-start`, `data-duration`, `data-track-index`) for clip sequencing — zero JSX compilation or webpack/esbuild bundling step.
- **First-Class GSAP Integration:** Uses paused **GSAP** timelines (`gsap.timeline({ paused: true })`) registered on `window.__timelines`, driven deterministically frame-by-frame by `@hyperframes/engine`'s `window.__hf.seek(time)` protocol (`frame = floor(time * fps)`) paired with headless Chrome frame stepping (`beginFrame`) and FFmpeg muxing.
- **Pre-Flight Visual Linting & QA:** Its standout developer feature is `npx hyperframes lint` / `inspect` / `check`, which automatically flags text overflow, WCAG contrast failures, missing/unreadable audio/media streams, and CSS/GSAP transform collisions (`translate(-50%, -50%)` clashing with GSAP `x`/`y`) *before* spending render minutes.
- **Zero Commercial Licensing Friction:** Apache 2.0 with no per-seat fees regardless of team size or render volume.

**Limitations & Tradeoffs for Our Studio:**
- **Same Browser Rendering Bottleneck as Remotion:** Still drives headless Chrome + FFmpeg, and on Windows can hit the software-GPU "slow path" or file-locking edge cases when running concurrent workers.
- **Less Typed Component Reuse:** Plain HTML + imperative GSAP timelines are awesome for one-off prompt-generated promos, but harder to maintain cleanly across **7 distinct channels** sharing typed `ActiveEpisodeBundle` schemas, reusable hooks, and strict TypeScript checks (`tsc --noEmit`).
- **Ecosystem Maturity:** Younger (2026 open-source release, `0.10.x` series) compared to Remotion's mature `@remotion/paths`, `@remotion/transitions`, `<OffthreadVideo>`, and React 19 ecosystem.

**Verdict on `HyperFrames`:**  
A genuinely great Apache 2.0 alternative to Remotion for **one-off agent-generated HTML/GSAP promo clips** or as a future license escape hatch if our team scales past Remotion's free tier. For our active production channels, the highest-ROI move is adopting its **design discipline** (GSAP-grade staggered choreography, pre-render layout/contrast linting) inside our existing Remotion studio rather than rewriting 7 channels in raw HTML.

---

## 4. Forensic Diagnosis: Why Our Current Videos Look "AI-Generated"

Inspecting `studio/src/` reveals **6 exact structural patterns** that immediately trigger viewers' "AI-slop / coded template" detector:

1. **Synthetic All-SVG Drawings Replacing Real Historical Evidence (`studio/src/scenes/StoryWorld.tsx`):**  
   Even for iconic photographed historical moments like the **1961 Yale Milgram Experiment** — when we *already have* real archival assets (`studio/public/art/experiments/milgram_ad_1961.png`, `eichmann_trial_1961.jpg`, `arendt_jerusalem_1961.jpg`) committed in `studio/public/art/experiments/` — `StoryWorld.tsx` renders stick figures (`<circle>` + `<path>`) inside flat `#FAF5EA` rounded boxes. Viewers instantly read flat geometric stick-figure boxes as synthetic/automated content.
2. **Shrinking Real Photos Into Tiny Symmetrical Boxes (`studio/src/scenes/HostStage.tsx`, `EvidenceBoard.tsx`):**  
   `HostStage.tsx` devotes ~75% of the frame to a flat procedural backdrop (`DynamicBackdrop.tsx`), a centered symmetrical `<PaperNote>`, and a flat vector `BullHost`, relegating any real photo to a tiny side polaroid. Even `EvidenceBoard.tsx` shrinks archival photography into `365×280` boxes inside a solid kraft card.
3. **Robotic Linear Camera Motion (`studio/src/EpisodeVideo.tsx`, `studio/src/v5/engines/history/ParallaxArchive25D.tsx`):**  
   Camera moves use pure linear interpolation (`scale(1 + 0.028 * prog)` and `interpolate(frame, [0, 220], [-14, 14])`). Real cameras have acceleration, organic micro-breathing, and subtle angular drift; pure linear translation reads immediately as a PowerPoint Ken Burns effect.
4. **Uniform Spring Physics Across Every Layer:**  
   Almost every scene uses the exact same `spring({ frame, fps, config: { damping: 16, stiffness: 165 } })` (e.g. `HostStage.tsx`, `EvidenceBoard.tsx`, `EditorialLayouts.tsx`). When headlines, photos, cards, and callouts all move with the same velocity profile, motion feels procedurally generated rather than physically weighted (heavy paper card vs. snappy ink pen stroke).
5. **Missing or Frozen Optical Imperfections:**  
   Most scenes have zero optical film grain, vignette, or chromatic separation — resulting in razor-clean `#FFFFFF` / `#F6F0E4` vector pixels that never exist in real documentary footage. Worse, static `<feTurbulence seed="17" />` grain never changes between frames, reading like a frozen frosted-glass filter instead of moving 24fps celluloid grain.
6. **Centered Symmetrical "SaaS Slide" Typography:**  
   Centered badges (`borderRadius: 999`), centered headlines, and evenly spaced boxes mimic Pitch/Canva/AI-slide generators. Top documentary channels (Vox, Johnny Harris, Fern) use **asymmetric editorial grids** (left-aligned serif headlines, monospace archival datelines, negative space allowing the photograph to breathe).

---

## 5. Six Concrete Anti-AI Mixed-Media Techniques (Adopt Immediately)

### Technique 1: Real Archival Photography / Footage as Primary Canvas (60–70% of Frames)
- Flip the hierarchy: **real photography or real archival footage fills 100% of the viewport** on 60–70% of beats, with vector/drawn elements acting as *editorial annotations on top*, never replacing reality.
- Apply restrained documentary color grading (`contrast(1.12) saturate(0.72) sepia(0.16)`) and directional dark scrims so the middle/subject of the photograph stays luminous and legible while typography sits in natural shadow.

### Technique 2: Hand-Drawn Ink, Marker & Highlighter Annotations Drawn *Directly Over* Real Photos
- Replace rigid hardcoded `strokeDasharray="900"` lines with **`@remotion/paths` `evolvePath(progress, d)`** using multi-segment imperfect Bézier paths (slightly asymmetric double-looped red-ink circles, organic hand-drawn curved arrows, double underlines, and translucent `mix-blend-mode: multiply` yellow highlighter sweeps).
- Add subtle **6fps 2-frame vector line-boil** (`Math.floor(frame / 5) % 3`) to the hand-drawn ink strokes so they feel physically inked on acetate layered above the photograph.

### Technique 3: Physical Torn-Paper Cutouts, Newspaper Clippings & Masking Tape Parallax
- Present supporting archival documents (e.g. the real 1961 Milgram recruitment newspaper ad) as **physical torn-paper cutouts** using jagged multi-point `clip-path: polygon(...)` edges, multi-layer physical cast shadows (`drop-shadow` + ambient contact shadow), slightly askew translucent masking tape (`rotate(-11deg)` / `rotate(9deg)`), and subtle halftone/fiber overlays.
- Move the cutout on a **separate parallax depth plane** from the background photo (foreground shifts `1.6×` camera drift) so the frame feels like a real multi-plane animation stand (rostrum camera).

### Technique 4: Real Optical Camera Drift + Micro-Jitter + Live 24fps-Stepped 35mm Grain
- Replace linear Ken Burns with **multi-harmonic organic handheld drift**: sum two non-commensurate low-frequency sinusoids (`sin(t * 0.63)` + `cos(t * 1.17)`) for X/Y breathing, subtle roll (`±0.35°`), and eased exponential lens push-in (`1 - Math.pow(1 - prog, 2.2)`).
- Drive SVG `<feTurbulence>` grain `seed` at **12–15fps stepped cadence** (`seed={1 + (Math.floor(frame / 2) % 12)}`) blended via `mix-blend-mode: overlay` at `0.09–0.14` opacity, paired with a subtle radial lens vignette. This instantly breaks sterile digital flatness.

### Technique 5: Asymmetric Editorial Typography (Kill Symmetrical Centered Boxes)
- Anchor headlines **left-aligned** in an editorial column using **Newsreader** (true serif + italic emphasis) paired with **IBM Plex Mono** archival datelines (`ARCHIVE // JERUSALEM · 1961 · FILE 04B`) and **Be Vietnam Pro** clean lower-third editorial captions.
- Keep `BullHost` (when used) as a **small editorial corner cameo / marginalia stamp** (~10–14% of frame area) rather than dominating center stage on documentary beats.

### Technique 6: Varied Pacing Cuts & Material-Weighted Motion Curves
- Match physics to physical material weight:
  - **Heavy paper cutout / newspaper clipping:** slower, authoritative settle (`mass: 1.4, damping: 20, stiffness: 120`).
  - **Ink pen stroke / highlighter sweep:** crisp, swift flick (`0.45s–0.7s` ease-out cubic via `evolvePath`).
  - **Tape slap / archival stamp:** snappy percussive impact (`mass: 0.6, damping: 14, stiffness: 260`).
- Break uniform crossfades: alternate **hard cuts on narration peaks**, **quick 6-frame scale punch-ins (1.0 → 1.07)**, and **paper-slide reveals** so the viewer's brain stays engaged.

---

## 6. Strategic Adoption Roadmap

### Phase 1 (Done in This Branch — Immediate Prototype)
- Shipped `studio/src/experimental/MixedMediaStage.tsx` and registered `ExperimentalMixedMedia` (9:16, 1080×1920, 8s / 240 frames) in `studio/src/Root.tsx`.
- Demonstrates all 6 Anti-AI techniques live using committed real archival assets (`art/experiments/eichmann_trial_1961.jpg` + `art/experiments/milgram_ad_1961.png` with automatic Wikimedia Commons fallbacks), `@remotion/paths` `evolvePath` red-ink annotations, torn-paper newspaper clipping with masking tape, optical handheld drift, live-stepped 35mm film grain, asymmetric editorial typography, and an optional subtle `BullHost` corner cameo.

### Phase 2 (Week 1 — Production Integration Into Existing Remotion Channels)
- Promote `MixedMediaStage` primitives (`useOpticalCameraDrift`, `LiveFilmGrain`, `TornPaperClipping`, `HandDrawnInkOverlay`) into a shared `studio/src/v6/mixedMedia/` kit.
- Upgrade `EpisodeVideo.tsx`, `ParallaxArchive25D.tsx`, and `BoHocLichSuV5.tsx` / `BoHocDiaLyV5.tsx` so **≥65% of beats** default to real archival photo/video + hand-drawn ink overlays instead of `StoryWorld.tsx` stick-figure cards.
- Require every script in `content/episodes/**` to specify at least 3 verified real archival photos/clips (Wikimedia Commons / Library of Congress / Pexels / Unsplash) per Short.

### Phase 3 (Week 2 — Borrow `HyperFrames` & `fframes` QA Patterns)
- Add a **contact-sheet (`strip`) generator** (inspired by `fframes strip`) to `pipeline/qa_gate_v5.py`: render 6–8 key frames per episode into a single PNG grid for rapid visual inspection before final MP4 encoding.
- Add an automated **pre-render layout & contrast linter** (inspired by `hyperframes lint`) checking caption character budget, safe-zone collision, missing local media files, and minimum photo-coverage ratio (`>= 60%` real media beats).

### Phase 4 (Optional / Scale-Driven — Selective Engine Offload)
- **HyperFrames (`Apache 2.0`):** Keep as a fast standalone HTML/GSAP sandbox for experimental promos or if team size grows past Remotion's free-tier limit.
- **`fframes` (`MIT` Rust + Skia):** Evaluate only if we scale to >50 renders/day and need a dedicated GPU shader/vector B-roll microservice (e.g., high-speed data charts or SkSL lens-effect plates composited into Remotion/FFmpeg).
