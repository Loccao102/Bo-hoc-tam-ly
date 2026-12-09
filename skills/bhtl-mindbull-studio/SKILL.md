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

3. **Authentic Paper Zine Brand Identity (USER-LOCKED — ZERO Dark / Loc-Podcast Drift!)**:
   - **Bò Học Tâm Lý (`channel: bhtl`) MUST ALWAYS stay 100% authentic Paper Zine** (`art_style: paper_zine` or omitted, `hud_style: standard` or omitted, `bg: default` or omitted, `layout: boxed_card` or omitted) — warm cream dot-grid notebook (`#F6F0E4`), hand-drawn black ink outer frame, pastel corner blobs, crisp white/kraft cards taped/pinned onto the notebook, and standard 2-pill Top HUD (`• Tên tập` | `Bò Học Tâm Lý`).
   - **STRICTLY BANNED for `bhtl`:** NEVER use dark/navy/cyan/obsidian/crimson art worlds (`blueprint_lab`, `noir_dossier`, `warm_cinema`, `bold_poster`), `hud_style: minimal`/`cinema`, `bg: navy|dark|teal|crimson|forest`, or unboxed `EditorialLayouts` (`layout: floating | kinetic_type | split_screen | full_bleed_photo | hero_host`) — dark obsidian/navy tech aesthetics belong strictly to **`Loc Cao` (`loc-podcast`)**, NEVER to **Bò Học Tâm Lý**!
   - **The ONLY dark frame allowed in a `bhtl` episode** is **1 dramatic `TwistMoment` chalkboard beat** (`twist_silence: true | min_dur: 1.85`, pure voice-free silence) for narrative contrast — immediately returning to warm cream Paper Zine on the very next beat!
   - **Visual Variety Inside Paper Zine (MANDATORY)**:
     Every episode MUST rotate cleanly across **7–10+ distinct Paper Zine scenes** (NEVER repeat the same `scene` back-to-back!) with varied transitions (`trans: whip | zoom | wipe | bloom | fade`) and exact scene prop contracts:
     1. `HostStage` (Hook/CTA + optional swinging taped Archival Polaroid beside Professor Bull via `media:`, use `shot: closeup` on opening/closing beats)
     2. `ComicStrip` (3-panel sequential animated editorial comic storyboard: `panels: [{tag, title, caption, icon: phone|heart|clock|fire|flag|brain|eye|chat|group|bolt, tone: teal|gold|red|sage}]`)
     3. `EvidenceBoard` (Detective corkboard connecting 1–2 real archival photos via `media:` + `media2:`, `boardTag`, `yearBadge`, `clues: [{title, detail}]`, `source`)
     4. `KineticStatHero` (Giant animated count-up hero stat inside sweeping radial ink ring on PaperNote: `badge`, `statNumber`/`statValue`, `statPrefix?`, `statSuffix?`, `statUnit`, `ringPct`, `tone: red|teal|gold|sage`, `subLabel`, `bullets: [...]`, `source`)
     5. `ScaleBalance` (`mode: seesaw` with `heavySide`, `leftWeight/leftLabel/leftSub`, `rightWeight/rightLabel/rightSub`, `callout` OR `mode: gauge` with `needlePct`, `dialLabel`, `callout`)
     6. `CycleLoop` (Circular 3–4 node animated feedback loop on PaperNote: `variant: negative|positive`, `centerLabel`, `steps/nodes: [{label, sub, tone}]`)
     7. `StoryWorld` (Custom living hand-drawn SVG animation scenes: `world`, `subNote`)
     8. `DataStory` (Animated horizontal bar chart + archival photo + hero metric callout on PaperNote: `media?`, `chartTitle`, `sampleBadge`, `heroStat`, `heroLabel`, `maxValue`, `bars: [{label, value, valueText, tone}]`, `source`)
     9. `QuoteCard` (Archival scientist Polaroid via `media:` + animated highlighter sweep: `quote`, `highlight`, `author`, `journal`)
     10. `SplitCompare` (Animated red-X slash Myth vs green-check Truth duel with Bull in the middle: `leftTitle`, `leftSub`, `leftBad: true`, `rightBadge`, `rightTitle`, `rightSub`)
     11. `ConceptDiagram` (Cascading 1→2→3 actionable steps: `variant: positive|negative`, `nodes: [{label, sub, tone: mint|gold|coral|teal}]`)
     12. `TimelineJourney` (Animated vertical coral historical rail with portraits: `milestones: [{year, title, desc, active?, portrait?}]`)
     13. `TwistMoment` (Dark chalkboard suspense freeze `twist_silence: true | min_dur: 1.85`: **STRICT pure voice-free silence >= 1.6s** — NEVER narrate over lights-off! Paired with warm cinematic emotional build-up swell: sub-drop → double heartbeat + reverse felt-piano swell → golden reveal chime right before lights turn back on & narration resumes!)
   - Everything lives in `content/episodes/<channel>/<slug>.md` (YAML frontmatter + `media:` dictionary + `### beat` blocks + ` ```visual ` YAML).

4. **Content & Storytelling Mastery System (v3.5 — Chống Công Thức Hóa, Chuẩn Gen Z Việt Nam & 100% Chính Xác Khoa Học)**:
   *(Chi tiết đầy đủ khung kể chuyện, ví dụ câu mẫu và bản đồ chủ đề xem tại `references/content_playbook.md` — BẮT BUỘC đọc trước khi viết lô kịch bản mới!)*
   - **Độ chính xác khoa học = 100% BẤT KHẢ XÂM PHẠM + Phản biện & Bản địa hóa Việt Nam**:
     - Mọi thí nghiệm, tác giả, năm, tạp chí, quy mô mẫu `N`, thiết kế thực nghiệm và con số trên biểu đồ (`DataStory` / `KineticStatHero`) đều **BẮT BUỘC** trích từ nghiên cứu gốc đã kiểm chứng — **TUYỆT ĐỐI KHÔNG** tự chế/ước lượng số % minh họa!
     - **Bản địa hóa & Replication Check (Anti-Pop-Psychology):** Khi dẫn thí nghiệm phương Tây, luôn soi thêm 1 góc nhìn bản địa hóa đời sống Á Đông / Việt Nam (sĩ diện, gia đình, mạng xã hội VN) và cập nhật giới hạn/nghiên cứu lặp lại hiện đại nếu có.
   - **Chống Công Thức Hóa — 5 Khung Kể Chuyện (`story_arc:`) & 6 Kiểu Hook Luân Phiên**:
     - **CẤM** lặp cùng một `story_arc` hoặc cùng một kiểu Hook ở 2 tập liên tiếp! Xoay vòng đều 5 khung: `cold_open_experiment` (mở thẳng cảnh thí nghiệm giây đầu), `mini_test_10s` (trắc nghiệm 3 giây cho người xem), `myth_buster` (đập ngược định kiến ngay giây 8), `micro_confession` (độc thoại nội tâm chạm lòng), `vn_case_study` (tình huống đặc sản Việt Nam).
     - **Chống máy móc "3 cách làm" ở `b06` (`takeaway_mode:`):** Luân phiên `micro_action_10s` (1 hành động siêu nhỏ 10 giây), `reframe_question` (1 câu hỏi tự soi / đổi góc nhìn đắt giá), và `steps_3` (chỉ dùng tối đa ~30% số tập cho kỹ năng thực hành rõ ràng).
   - **Ma Trận Tone Giọng 4 Tầng (`tone:`) — Linh Hoạt Theo Chủ Đề**:
     - Khai báo rõ `tone:` trong frontmatter để đồng bộ cảm xúc từ đầu đến cuối:
       1. `satire` (**Châm biếm sắc, mặn mà**): văn hóa mạng, phông bạt *Threads City*, tổng tài TikTok, quẹt app, chiêu làm cao.
       2. `self_roast` (**Hài hước tự trào, gần gũi**): hết pin xã hội, sợ nghe điện thoại, trí khôn cầu thang, trì hoãn.
       3. `sharp_warning` (**Tỉnh táo, sắc lẹm, bảo vệ**): *Love Bombing*, *Gaslighting*, *Guilt-tripping*, cờ đỏ.
       4. `warm_empathy` (**Ấm áp, lắng đọng, sẻ chia thật lòng**): thất tình fMRI, mập mờ tổn thương, sợ bình yên, áp lực gia đình Á Đông.
     - **Evidence & reflection (`register: research`)**: Chuyển mượt sang giọng giáo sư trẻ thông minh, ấm áp, sắc sảo và dẫn chứng chính xác 100%.
     - **Chất riêng Giáo sư Bò & 4 kiểu CTA (`cta_mode:`):** Điểm xuyết 1–2 khoảnh khắc nhân vật Bò tự trào duyên dáng hoặc tương tác trực tiếp với biểu đồ; luân phiên 4 kiểu CTA (`share_trigger`, `two_side_poll`, `series_cliffhanger`, `empathy_prompt`) — cấm lặp mãi *"Bình luận bên dưới nha!"*.
     - **Bản đồ 5 Trụ cột Nội dung VN & `packaging:` Frontmatter:** Bao phủ 5 trụ cột (*Xã hội hiện đại & mạng VN · Tình cảm & hẹn hò · Gia đình Á Đông & Gen Z · Tiền bạc & công sở trẻ · Thao túng tinh vi & ranh giới*), và khai báo sẵn `packaging:` (`title_yt`, `title_tiktok`, `pin_comment`, `next_episode_hook?`) trong frontmatter để tự xuất `packaging.txt` khi biên dịch DSL!
     - Mọi từ tiếng Anh Gen Z trong lời đọc (`peer pressure`, `Threads`, `flex`, `overthinking`, `story`, `vibe`, `ghosting`, `filter`, `brain fog`, `FOMO`, `JOMO`...) phải khai báo sạch trong `english_terms:` (TUYỆT ĐỐI không bỏ từ ngắn đụng tiếng Việt như `ai`/`in`/`on`/`me`/`no` vào `english_terms:` nếu văn bản có chữ tiếng Việt trùng).
   - **Chỉ đạo Ngắt Nghỉ Chuẩn Studio (MANDATORY — KHÔNG ĐỌC LIỀN TÙ TÌ!)**:
     Mọi kịch bản `.md` BẮT BUỘC cài sẵn nhịp ngắt nghỉ có chủ đích cho các đoạn quan trọng (tuyệt đối không để một beat dài > 35–40 từ chạy liền một hơi không có dấu ngắt, khiến TTS đọc gấp và trôi mất câu đinh):
     - **`||` (`0.36s` VI / `0.32s` EN — Nhịp lấy hơi & nhấn vế quan trọng)**: Đặt **ngay trước** vế đối lập (*"... || nhưng thực tế..."*, *"... || ngược lại..."*), **trước** kết quả thí nghiệm / con số gây bất ngờ (*"Kết quả làm ai cũng ngã ngửa: || thực tế chỉ khoảng..."*), **trước** câu khịa / punchline hài hước Gen Z, và để chia các beat dài thành từng cụm hơi tự nhiên (~18–32 từ/hơi).
     - **`|||` (`0.60s` VI / `0.55s` EN — Khoảng lặng sâu tạo sức nặng)**: Dùng tiết chế & đắt giá (1–2 chỗ/Short, 4–6 chỗ/Long-form) ngay **trước câu chốt tim đen**, câu chạm cảm xúc sâu, hoặc câu kết luận đinh sau `TwistMoment` để ý tứ kịp lắng xuống.
     - **`pause_after:` (Nhịp nghỉ giữa từng beat — BẮT BUỘC ghi rõ trên mọi beat có lời)**:
       - Hook mở đầu (`b01`): `pause_after: 0.36` (vào mạch gọn, giữ retention).
       - Beat thí nghiệm / biểu đồ / giải thích (`b02–b04`): `pause_after: 0.44`–`0.48` (đủ thời gian khán giả kịp tiêu hóa hình ảnh & số liệu).
       - Beat đinh / bài học sau Twist (`b06`): `pause_after: 0.54`–`0.58` (cho cảm xúc & thông điệp kịp đọng).
       - Beat kết CTA (`b07`): `pause_after: 0.45`.
     - **`twist_silence: true | min_dur: 1.85`**: 1 nhịp bảng đen im lặng hoàn toàn không lời đọc trước cú bẻ lái chính.
     - *(Engine tự động lọc sạch `||` / `|||` khỏi phụ đề hiển thị và khóa timing từng chữ theo từng nhịp thở trong `audio_v3.py`, bảo đảm phụ đề không bao giờ trôi qua khoảng lặng!)*
   - Target pacing: **1m30s–2m20s** for standalone Shorts; **6–12m** for Long-form with crisp 10–18s visual beats.

5. **Locked Export Deliverables & Descriptive Naming Convention (by Episode Title)**:
   - Every exported file is named after the readable episode title (`<Mã tập> - <Tên tập>`) so looking at the filename immediately tells you the caption/topic.
   - **Short-form default (`--mode short_only`)**: `<Tên tập>.mp4` (9:16 có nhạc nhẹ, **BẮT BUỘC tự động ghép sẵn 4.0s Paper Zine Outro `ShortOutro-9x16`** kèm Felt Piano fadeout ở cuối mọi tập Short độc lập lẫn Short phái sinh), `<Tên tập>.wav` (48 kHz clean voice WAV), `<Tên tập> - thumb.png` (9:16 cover).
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
