---
name: loc-cao-studio
description: Brand & production skill for Loc Cao — Season 3 ("Mùa 3") starring animated mascot Bao ("Tôi là Bao..."). Produces 9:16 high-motion editorial Shorts on practical AI workflows, 2027 career leverage, and contrarian builder insights backed by verifiable Google/Wikipedia/industry reports, rights-cleared Wikimedia Commons photos, Remotion motion scenes (`studio/src/loccao/`), VieNeu-TTS v3 Turbo voice + Sherpa-ONNX lip-sync, and automated QA.
---

# Loc Cao Studio — Season 3 ("Mùa 3") Skill

Canonical production playbook for **Loc Cao (Mùa 3)** in `c:\Users\Admin\.gemini\antigravity\scratch\bo-hoc-tam-ly`, completely distinct in character, visual craft, and editorial voice from Bò Học Tâm Lý (Paper Zine cow) and MindBull (EN sleep essays).

## 1. Brand Identity & Editorial Pillars

- **Channel**: `Loc Cao` (`channel: loccao`, `lang: vi`, `format: short`, `1080×1920`, `30fps`).
- **Season 3 Voice & Locked Opening Formula ("Có bao giờ... Tôi là Bao... cho tới khi...")**:
  - **First-person autobiographical narration** spoken by **Bao** — a sharp, relatable young Vietnamese builder who tests real workflows, reads real reports, and refuses generic AI hype.
  - **LOCKED Exact Opening Formula & Two-Register Rule (User-Mandated for ALL Loc Cao Season 3 episodes)**:
    1. **Opening & Problem (`b01–b02`, ≤ 25–30% thời lượng, ~18–25s) — GIỌNG VĂN ĐỜI THƯỜNG**:
       - **Câu 1 — Question Hook (TRƯỚC khi xưng `"Tôi là Bao"`)**: Mở bằng câu hỏi trực diện đánh trúng nỗi đau đời thường cụ thể (*"Có bao giờ [tình huống đau đời thường] không?"* — vd: *"Có bao giờ team bạn họp hai ba tiếng trời, họp xong không ai nhớ gì cả không?"*).
       - **Câu 2 — Autobiographical Empathy Bridge**: *"Tôi là Bao. Team tôi / Tôi cũng từng bị y hệt như thế..."* kèm 1 chi tiết bẽ bàng/cụ thể đời thật (vd: *5 rưỡi chiều sếp hỏi ai làm việc sáng nay chốt, cả phòng nhìn nhau cười trừ*).
       - **Câu 3 — Pivot (`"...cho tới khi..."`)**: *"...cho tới khi tôi [tìm ra lý do thật / đổi sang quy trình X]"* → kẹp ngắn 1–2 dẫn chứng Google/Wiki (Microsoft 2025, Parkinson 1957) bằng lời kể đời thường → ngắt nhịp bằng `BaoTwistScene` (`twist_silence: true`).
       - **CẤM mở đầu kiểu sách giáo khoa hay đọc thống kê lạnh ngắt.**
    2. **Giải quyết vấn đề ("Phải làm gì", `b04–b08`, ≥ 60–65% thời lượng, ~52–62s) — GIỌNG NGHIÊM TÚC, RÕ RÀNG, CẦM TAY CHỈ VIỆC**:
       - Ngay sau nhịp `twist_silence`, **chuyển tông dứt khoát sang giọng nghiêm túc, điềm tĩnh, kỷ luật và mạch lạc**.
       - Hướng dẫn cụ thể từng bước người xem làm theo được ngay: công cụ thật, bấm gì / nói câu gì, **tại sao** bắt buộc chọn công cụ đó thay vì cách thường, khóa từng mục của câu `Prompt`, rà nhanh đầu ra thế nào, và kết quả trước/sau rõ ràng.
    3. **CTA chốt gọn (`b09`, ≤ 8–10%, ~6–8s)**: Mời bình luận từ khóa nhận template/prompt và hẹn tập sau.
  - Zero generic AI buzzwords ("đột phá kỷ nguyên 4.0", "công cụ thần kỳ" are strictly banned).
- **3 Content Pillars** (synced with `content/backlog.json`):
  1. **Nhánh 1 — Thực chiến AI & Hệ thống 1 người (40%)**: Measurable time-compression workflows (e.g., 60 min → 2 min meeting pipeline, Gmail triage, solo automation) using real, verifiable tools (OpenAI Whisper, Google NotebookLM, Notion, etc.).
  2. **Nhánh 2 — Thị trường & Sự nghiệp 2027 (35%)**: Verifiable workplace, salary, eye-tracking, and automation research translated into career leverage.
  3. **Nhánh 3 — Góc nhìn Ngược dòng & Xây thật (25%)**: Proof-of-work over certificate hoarding, escaping AI tool FOMO, building real artifacts.

## 2. Visual Identity & Flagship Mascot (`Bao`)

- **Palette (`studio/src/loccao/baoTheme.ts`)**: Editorial dark-obsidian canvas (`#0E1117` / `#151A23`), warm cream typography & paper cards, electric amber/coral accents, and crisp cyan/emerald verification highlights — Vox / Kurzgesagt-inspired geometric craft, **ZERO generic neon AI slop**.
- **Protagonist Mascot — `Bao` (`studio/src/loccao/BaoMascot.tsx`)**:
  - Expressive animated steamed-bun / young Vietnamese builder character: soft warm-cream dumpling silhouette with signature top-pleat tuft, charcoal/teal builder hoodie, soulful hand-drawn eyes with blink & `lookAt` pupil physics, 30fps ASR `mouthOpen` lip-sync, breathing squash-and-stretch, and animated gestures.
  - **9 Moods**: `confident`, `curious`, `thinking`, `skeptical`, `shocked`, `worried`, `excited`, `exhausted`, `angry`.
  - **Animated Props**: `laptop`, `coffee`, `checklist`, `lightbulb`, `stopwatch`, `megaphone`, `brain`, `clipboard`, `none`.
  - **Model Sheet**: `BaoModelSheet` (1920×1080 QA showcase displaying all 9 moods, props, and HUD).
- **Locked Top HUD (`LocCao-9x16`)**:
  - **Top-Left pill**: Concise episode title from `meta.hud_title` (e.g., `Mùa 3 · Tập 01 · Họp 1 tiếng thành 2 phút`).
  - **Top-Right pill**: **`Loc Cao`** (`meta.brand: "Loc Cao"`).

## 3. Verifiable Evidence & Archival Photography Gate (MANDATORY)

1. **Verifiable Real-World Evidence**:
   - Every statistic, historical concept, or product workflow MUST be checkable on Google, Wikipedia, or published industry/academic reports (e.g., Microsoft Work Trend Index, Harvard Business Review, Atlassian State of Teams, Cyril Northcote Parkinson's Law of Triviality, OpenAI Whisper, Google NotebookLM).
   - Store verified citations, sample sizes (`N`), years, and URLs in `content/research-packs/rp-lc-s3-XX/pack.json`.
   - Always check `content/backlog.json` and existing `bhtl` scripts to avoid cross-channel narrative overlap.
2. **Authentic Wikimedia Commons Photography (4–5 photos per episode)**:
   - Fetch rights-cleared photos (Public Domain / CC0 / CC-BY / CC-BY-SA) into `studio/public/art/loccao/` via:
     ```powershell
     C:\Users\Admin\.gemini\antigravity\scratch\loc-podcast-shorts\.venv\Scripts\python.exe pipeline\fetch_archival_media.py --out-dir C:\Users\Admin\.gemini\antigravity\scratch\bo-hoc-tam-ly\studio\public\art\loccao "name.jpg=File:..."
     ```
   - **Visually inspect every downloaded image with `read_file`** before marking `cleared: true`.
   - Every `media:` entry in YAML frontmatter MUST declare `photo`, `photoCaption`, `credit`, `rights`, `provenance`, and `cleared: true`.

## 4. Script DSL & Motion Scene Contract (`studio/src/loccao/LocCaoMotionScenes.tsx`)

Write episodes in `content/episodes/loccao/<slug>.md` using YAML frontmatter + `### beat` blocks parsed by `pipeline/import_episode_dsl.py`:
- Required frontmatter: `id`, `slug`, `channel: loccao`, `lang: vi`, `format: short`, `target_lufs: -14.0`, `fps: 30`, `english_terms:` (list English words/brands like `Microsoft`, `Harvard Business Review`, `Atlassian`, `Parkinson`, `Whisper`, `NotebookLM`, `Checklist`, `Email`, `Prompt`, `Deadline` — **never** add bare `AI` to global `english_terms` because case-insensitive matching also wraps Vietnamese `"ai"` ("who"); use beat-level `say_tts:` with `<en>AI</en>` instead), `meta.brand: "Loc Cao"`, `meta.hud_title`, and `media:`.
- **Subtitle Hygiene & Studio Pauses**: NEVER put raw `<en>` tags in spoken beat text (`say`). `import_episode_dsl.py` automatically wraps `english_terms` into `sayTts` for VieNeu-TTS while keeping on-screen captions clean. **ALWAYS direct rhetorical pauses on key lines**: use `||` (`0.36s` emphasis breath before stats, contrasts, or step transitions), `|||` (`0.60s` deep pause before punchlines/thesis turns), and explicit `pause_after:` (`0.34–0.55`) on every spoken beat — never leave a >35-word beat unpaused! Both `||` and `|||` are stripped cleanly from captions while `audio_v3.py` locks word timing per breath segment.
- Every non-`twist_silence` beat MUST include an explicit short `headline:`.
- Target length: **75–105 seconds** across **8–10 punchy visual beats** (~8–12s per beat), strictly following the **≤ 25–30% Problem (~18–24s) / ≥ 60–65% Step-by-Step How-To (~55–65s) / ≤ 10% CTA** ratio.

### Supported Loc Cao Motion Scenes (`scene:` + `sceneProps`)
1. **`BaoStoryStage`**: `{ kicker?, headline?, subline?, badge?, photo?, photoCaption?, photoCredit?, widget?: 'clock'|'ping'|'wave'|'none', widgetLabel? }` — Large animated Bao + optional real archival photo card + live animated context widget.
2. **`WikiEvidenceBoard`**: `{ sourceBadge?, title?, quote?, highlightText?, photo?, photoCredit?, year?, verifiedLabel?, sourceFooter? }` — Wikipedia/report documentary evidence card with slow Ken Burns photo, animated marker highlight, verification checkmark, and citation footer.
3. **`KineticStatMotion`**: `{ kicker?, statValue, statPrefix?, statUnit?, statLabel, deltaBadge?, bars?: [{label, value, max?, accent?}], radialPercent?, source? }` — Animated counter hero stat, spring-grown bars or radial ring, delta badge, and reacting PiP Bao.
4. **`WorkflowTransformScene`**: `{ kicker?, title?, beforeLabel?, beforeTime?, beforeItems?: string[], afterLabel?, afterTime?, afterItems?: string[], steps?: [{num?, title, desc?, badge?}], resultTitle?, resultPreview?: string[], source? }` — Animated time-compression / pipeline transformation diagram (e.g., 60 min → 2 min).
5. **`SplitVsMotion`**: `{ kicker?, title?, leftLabel?, leftItems: string[], rightLabel?, rightItems?: string[], verdict?, source? }` — Animated Old Way vs New Way comparison with kinetic cross-out & checkmark reveal.
6. **`BaoTwistScene`**: `{ kicker?, headline, highlightWord?, subline?, badge? }` — Dramatic contrast pivot beat (`twist_silence: true` or punchy thesis turn) with spotlight rings on Bao.
7. **`ActionChecklistMotion`**: `{ kicker?, title?, items: [{step?, title, detail?, badge?}], footerNote? }` — Sequential pop-in 3-step actionable playbook with animated checkmarks and energetic Bao.

*(Note: `import_episode_dsl.py` automatically injects `photo`, `photoCaption`, `credit`, `rights`, `provenance` from a beat's `media:` id into `sceneProps`.)*

## 5. Audio, Render & QA Commands

```powershell
# 1. Validate Script DSL -> episodes/<slug>/episode.json
C:\Users\Admin\.gemini\antigravity\scratch\loc-podcast-shorts\.venv\Scripts\python.exe pipeline\import_episode_dsl.py content\episodes\loccao\lc-01-bien-buoi-hop-1-tieng-thanh-2-phut.md

# 2. Full Short Render (VieNeu-TTS fp32 + Sherpa-ONNX VI lip-sync + gentle editorial music at -14.0 LUFS + LocCao-9x16 + LocCao-Cover-9x16 + QA Contact Sheet)
C:\Users\Admin\.gemini\antigravity\scratch\loc-podcast-shorts\.venv\Scripts\python.exe pipeline\run_episode.py content\episodes\loccao\lc-01-bien-buoi-hop-1-tieng-thanh-2-phut.md --mode short_only --precision fp32 --pace 1.0 --concurrency 8
```

### QA Gate Checklist
- Audio: Integrated loudness near `-14.0 LUFS`, True Peak `< -1.0 dBTP`, ASR match `>= 85%`, duration ~65–110s.
- Visuals: `Loc Cao` top-right HUD + episode title top-left HUD, crisp Vietnamese diacritics, ZERO raw `<en>` tags, ZERO text clipping, real Wikimedia Commons photos with clear source credits.
- Deliverables: `<Tên tập>.mp4` (9:16), `<Tên tập>.wav` (48 kHz clean voice), `<Tên tập> - thumb.png` (9:16 cover), and `exports/qa/` 12-frame contact sheet + `qa_summary.json`.
