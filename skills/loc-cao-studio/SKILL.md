---
name: loc-cao-studio
description: Brand & production skill (v3.5) for Loc Cao — Season 3 ("Mùa 3") starring animated mascot Bao ("Tôi là Bao...") and Loc Cao's authentic cloned voice (`assets/voice_ref/loc_cao_ref.wav`). Produces BOTH 9:16 high-motion Shorts AND 16:9 Industry/Topic Long-form playbooks (with Zero-re-TTS derived Shorts + 10s YouTube End Screen + auto-exported Prompt Kit & Packaging), backed by verifiable Google/Wikipedia/industry reports, rights-cleared Wikimedia Commons photos, 10 Remotion motion scenes (`studio/src/loccao/`), VieNeu-TTS v3 Turbo + Sherpa-ONNX lip-sync, and automated QA.
---

# Loc Cao Studio — Season 3 ("Mùa 3") Skill v3.5

Canonical production playbook for **Loc Cao (Mùa 3)** in `e:\Video` (`https://github.com/Loccao102/Bo-hoc-tam-ly`), completely distinct in **voice (Loc Cao's real voice)**, **mascot (`Bao`)**, **visual craft (Vox/Kurzgesagt Dark Obsidian)**, and **builder editorial tone** from Bò Học Tâm Lý (Paper Zine cow) and MindBull (EN sleep essays).

> **BẮT BUỘC đọc thêm `references/content_playbook.md`** để lấy đầy đủ 4 khung kể chuyện luân phiên, ma trận gom Long-form theo nhóm ngành, và mẫu `prompt_kit` / `packaging` chuẩn v3.5!

## 1. Brand Identity, Authentic Voice & Storytelling v3.5

- **Channel**: `Loc Cao` (`channel: loccao`, `lang: vi`, `30fps`).
  - **9:16 Shorts (`format: short`, `1080×1920`)**: `LocCao-9x16`, `LocCao-Cover-9x16`, `LocCaoOutro-9x16` (3.5s).
  - **16:9 Long-form gom theo Chủ đề / Nhóm ngành (`format: longform`, `1920×1080`)**: `LocCao-16x9`, `LocCao-Cover-16x9`, `LocCaoOutro-16x9` (10.0s YouTube End Screen) + tự động cắt **1–3 Short 9:16 Zero-re-TTS** từ các chương bên trong!
- **Dedicated Voice Profile (`Hải Đăng` / `loc_cao_ref.wav` — 1.10x speed, +3.5% pitch)**:
  - `pipeline/tts_vieneu.py` tự động nhận diện `channel == "loccao"` và áp tốc độ mặc định **`1.10x`** + nâng cao độ nhẹ **`+3.5%` (`--pitch 1.035`)** giúp giọng đọc nhanh gọn, sáng và giàu năng lượng hơn (tách hoàn toàn khỏi `bo_hoc_tam_ly_ref.wav`), phối cùng nhạc nền Rhodes `loccao_editorial` (92 BPM) ở **`-14.0 LUFS`**.
- **Two-Register Builder Structure & 4 Rotating Story Arcs (`story_arc:`)**:
  - Giữ bản sắc **Bao ("Tôi là Bao")** và tỷ lệ vàng **≤ 25–30% Vấn đề thật / ≥ 60–65% Giải pháp cầm tay chỉ việc nghiêm túc / ≤ 10% CTA**, nhưng **CẤM lặp cùng một kiểu mở bài ở 2 tập liên tiếp** — luân phiên 4 khung:
    1. `result_first_demo` (Nhánh 1 — mở bằng cú nén Before→After ngay giây đầu).
    2. `cold_data_contrarian` (Nhánh 2 — mở bằng 1 con số thực tế phũ phàng về lương/CV/HR).
    3. `anti_hype_roast` (Nhánh 3 — đập thẳng 1 lời khuyên phổ biến sai lầm).
    4. `story_pain_hook` (kiểu *"Có bao giờ... Tôi là Bao... cho tới khi..."* — dùng tối đa ~30% số tập).
  - **3 Tone Giọng (`tone:`):** `builder_direct` (gọn, sắc, chỉ đích danh nút bấm/Prompt), `contrarian_sharp` (ngược dòng sắc bén dựa trên dữ liệu), `mentor_practical` (anh đi trước sửa lỗi thật cho sinh viên/Junior).
  - **CẤM tuyệt đối** buzzword AI rỗng (*"đột phá kỷ nguyên 4.0"*, *"công cụ thần kỳ"*).
- **3 Content Pillars & Industry Long-form Clusters**:
  1. **Nhánh 1 — Thực chiến AI & Hệ thống 1 người (40%)**
  2. **Nhánh 2 — Thị trường & Sự nghiệp 2027 (35%)**
  3. **Nhánh 3 — Góc nhìn Ngược dòng & Xây thật (25%)**
  - **Long-form 16:9** gom 3–4 tập Short liên quan thành 1 chuyên đề sâu theo nhóm ngành (*Dân Văn Phòng & Quản Lý · Sinh viên & Junior IT · Solo Builder & Content 1 Người · Marketing & Sales*).

## 2. Visual Identity & Flagship Mascot (`Bao`)

- **Palette (`studio/src/loccao/baoTheme.ts`)**: Editorial dark-obsidian canvas (`#0D1117` / `#141B26`), warm steamed-bun cream typography, marigold amber (`#F5A623`), electric cyan (`#22D3EE`), and studio emerald (`#10B981`) — Vox / Kurzgesagt geometric craft, **ZERO neon slop**.
- **Protagonist Mascot — `Bao` (`studio/src/loccao/BaoMascot.tsx`)**:
  - **9 Moods**: `confident`, `curious`, `thinking`, `skeptical`, `shocked`, `worried`, `excited`, `exhausted`, `angry`.
  - **9 Props**: `laptop`, `coffee`, `checklist`, `lightbulb`, `stopwatch`, `megaphone`, `brain`, `clipboard`, `none`.
- **Locked Top HUD**:
  - **9:16 Shorts (`LocCao-9x16`)**: Top-Left = `meta.hud_title`, Top-Right = **`Loc Cao`**.
  - **16:9 Long-form (`LocCao-16x9`)**: Top-Left = Active Chapter title, Top-Center = Chapter Progress Rail, Top-Right = **`Loc Cao`**.

## 3. Verifiable Evidence & Archival Photography Gate (MANDATORY)

1. **Verifiable Real-World Evidence (100% Accuracy)**:
   - Every statistic, historical concept, or product workflow MUST be verifiable on Google, Wikipedia, or published industry/academic reports (Microsoft Work Trend Index, HBR, Atlassian, Ladders Eye-Tracking, Parkinson's Law, OpenAI Whisper, Google NotebookLM, etc.).
   - Store verified citations in `content/research-packs/rp-lc-*/pack.json`.
2. **Authentic Wikimedia Commons Photography (3–5 photos per Short, 6–8 per Long-form)**:
   - Fetch cleared photos into `studio/public/art/loccao/` via:
     ```powershell
     python pipeline/fetch_archival_media.py --out-dir studio/public/art/loccao "name.jpg=File:..."
     ```
   - **Visually inspect EVERY downloaded image with `read_file`** before marking `cleared: true`.

## 4. Script DSL, 10 Motion Scenes & Auto-Export (`Prompt Kit` + `Packaging`)

Write episodes in `content/episodes/loccao/<slug>.md` parsed by `pipeline/import_episode_dsl.py`:
- Required frontmatter: `id`, `slug`, `channel: loccao`, `lang: vi`, `format: short|longform`, `story_arc`, `tone`, `cta_mode`, `target_lufs: -14.0`, `fps: 30`, `english_terms:` (**NEVER** add bare `AI` or short VN-colliding words like `in`/`on`/`to`/`me`/`no` — use `say_tts:` with `<en>AI</en>` when needed!), `packaging:` (`title_yt`, `title_tiktok`, `pin_comment`, `next_episode_hook`), optional `prompt_kit:` (`keyword`, `tool`, `title`, `prompt`, `tips`), `meta:`, and `media:`.
- **Studio Rhetorical Pauses (MANDATORY)**:
  - Use `||` (`0.36s` emphasis breath) before stats, contrasts, and step transitions; `|||` (`0.60s` deep pause) before punchlines/thesis turns; and explicit `pause_after:` (`0.34–0.55`) on EVERY spoken beat — NEVER leave a >35-word beat unpaused!
  - `cleanDisplayText` & `import_episode_dsl.py` strip both `||` and `|||` cleanly from captions while locking word timing per breath segment.
- **Target pacing**: **75–110s** (8–10 beats) for standalone Shorts; **7–12m** (3–4 chapters + `=== short` blocks for Zero-re-TTS derived Shorts) for Industry Long-form.

### 10 Supported Loc Cao Motion Scenes (NEVER repeat the same scene back-to-back!)
1. **`BaoStoryStage`**: `{ kicker?, headline?, subline?, badge?, photo?, photoCaption?, photoCredit?, widget?: 'clock'|'ping'|'wave'|'none', widgetLabel? }`
2. **`WikiEvidenceBoard`**: `{ sourceBadge?, title?, quote?, highlightText?, photo?, photoCredit?, year?, verifiedLabel?, sourceFooter? }`
3. **`KineticStatMotion`**: `{ kicker?, statValue, statPrefix?, statUnit?, statLabel, deltaBadge?, bars?: [{label, value, max?, accent?}], radialPercent?, source? }`
4. **`PromptTerminalScene`** *(High-Save)*: `{ kicker?, title?, toolBadge?, promptLines: string[], outputTitle?, outputLines?: string[], source? }` — Use `[VARIABLE]` brackets inside `promptLines` for glowing amber token pills!
5. **`DocXrayScene`** *(CV / Email / Doc Red-Pen Audit)*: `{ kicker?, title?, docType?, scanMetric?, auditPairs: [{bad, good, tag?}], verdict?, source? }`
6. **`AppPipelineScene`** *(Connected Real-Tool Flow)*: `{ kicker?, title?, totalTimeBadge?, nodes: [{app, action, tag?, accent?: 'amber'|'cyan'|'emerald'|'coral'}], outputSummary?, source? }`
7. **`WorkflowTransformScene`**: `{ kicker?, title?, beforeLabel?, beforeTime?, beforeItems?: string[], afterLabel?, afterTime?, afterItems?: string[], steps?: [{num?, title, desc?, badge?}], resultTitle?, resultPreview?: string[], source? }`
8. **`SplitVsMotion`**: `{ kicker?, title?, leftLabel?, leftItems: string[], rightLabel?, rightItems?: string[], verdict?, source? }`
9. **`BaoTwistScene`**: `{ kicker?, headline, highlightWord?, subline?, badge? }` (`twist_silence: true | min_dur: 1.45`–`1.85`)
10. **`ActionChecklistMotion`**: `{ kicker?, title?, items: [{step?, title, detail?, badge?}], footerNote? }`

## 5. Production & QA Commands

```powershell
# 1. Validate Script DSL -> episode.json + packaging.txt + prompt_kit.txt
python pipeline/import_episode_dsl.py content/episodes/loccao/<slug>.md

# 2. Standalone 9:16 Short (Loc Cao real voice + Rhodes 92 BPM + LocCao-9x16 + Cover + 3.5s Outro + Prompt Kit)
python pipeline/run_episode.py content/episodes/loccao/<slug>.md --mode short_only --precision fp32 --pace 1.0 --concurrency 8

# 3. Full 16:9 Industry Long-form + Zero-re-TTS 9:16 Shorts + 10s YouTube End Screen + Prompt Kit
python pipeline/run_episode.py content/episodes/loccao/<slug>.md --mode full_pipeline --precision fp32 --pace 1.0 --concurrency 8
```

### Deliverables & QA Gate
- **Short (`--mode short_only`)**: `<Tên tập>.mp4` (9:16 + 3.5s `LocCaoOutro-9x16`), `<Tên tập>.wav` (48kHz clean voice), `<Tên tập> - thumb.png`, plus `<Tên tập> - Prompt Kit.txt` & `<Tên tập> - Packaging.txt` (when declared in DSL).
- **Long-form (`--mode full_pipeline`)**: `<Tên tập>.mp4` (16:9 + 10s `LocCaoOutro-16x9`), `<Tên tập>.wav`, `<Tên tập>.srt`, `<Tên tập> - chapters.txt`, `<Tên tập> - thumb.png`, `exports/shorts/` (1–3 Zero-re-TTS derived 9:16 Shorts), plus `Prompt Kit.txt` & `Packaging.txt`.
- **Audio QA**: `-14.0 LUFS`, True Peak `< -1.0 dBTP`, ASR match `>= 85%`, authentic Loc Cao voice (`assets/voice_ref/loc_cao_ref.wav`).
