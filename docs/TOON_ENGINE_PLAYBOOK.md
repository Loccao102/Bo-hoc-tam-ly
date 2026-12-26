# TOON ENGINE PLAYBOOK — Option A (`Chubby Ink Clean`)

Tài liệu đóng gói chính thức cho **3 kênh hoạt hình mới**:
- **`vn-history`** — *Bò Học Lịch Sử* (`@BoHocLichSu`)
- **`vn-lit`** — *Bò Học Văn* (`@BoHocVan`)
- **`vn-geo`** — *Bò Học Địa Lý* (`@BoHocDiaLy`)

---

## 1. Công Thức Đã Chốt (2026-12-22)

| Hạng mục | Chuẩn đã chốt |
|---|---|
| **Phong cách vẽ** | **Option A — `Chubby Ink Clean`** (*OverSimplified × ToonFlow*: nét mực dày đều `#1A1411`, thân hạt đậu béo tròn, tay chân Two-Pass Seamless + 2-bone IK, 8 biểu cảm, 7 khẩu hình Rhubarb `X, A–F`) |
| **Bản đồ** | **`ToonAtlas` / `RealCartoonAtlas`** dùng dữ liệu thực **`world-atlas/countries-50m.json` + `d3-geo` + `topojson-client`** (luôn hiển thị chuẩn **Quần đảo Hoàng Sa & Trường Sa (Việt Nam)**, hộp inset phóng to vẽ dải tiêu đề cuối cùng để không đè chữ) |
| **Giọng đọc TTS** | **`VieNeu-TTS` preset `Hải Đăng`** (`--speed 1.09 --pitch 1.015 --temperature 0.54`) — cân bằng *"vừa vui - vừa nghiêm"* |
| **Tỷ lệ giọng văn** | **70% hóm hỉnh Gen Z × OverSimplified** / **30% trang nghiêm ở cao trào & di sản** (`mood: "sad"` tự động khóa khẩu hình `X`, không bao giờ cười toe răng) |
| **Âm thanh** | FFmpeg `loudnorm=I=-14.0:TP=-1.0:LRA=7`, tự động chèn SFX tổng hợp nhẹ (`gong`, `boom`, `whoosh`, `pop`) qua NumPy |
| **Phễu tăng trưởng** | **Short `9:16` (55–60s, mở đầu `Quote-Quiz 3s`) → kéo traffic trực tiếp về Long-Form Hub `16:9` (10–20 phút)** qua `Related Video`, bình luận ghim và `longLinkText` cuối video |

---

## 2. Thành Phần Engine Đã Đóng Gói

- `studio/src/toon/ChubbyStickRig.tsx` — Rig nhân vật Option A + đạo cụ (`orange`, `orange_crushed`, `flag`, `sword`, `spear`, `bowl`, `book`, `globe`, `fan`, `pointer`)
- `studio/src/toon/CartoonStage.tsx` — Bối cảnh `binh_than_dock`, `vu_dai_village`, `atlas_studio`, hiệu ứng comic (`speedLines`, `impactBurst`, `reactions`, `SpeechBubble`)
- `studio/src/toon/VhS11Stages.tsx` — Bối cảnh `quote_night` (Hook đố 3 giây) và `sunset_memorial` (Tri ân / cao trào lắng đọng)
- `studio/src/toon/ToonAtlas.tsx` — Bản đồ địa lý thực tham số hóa (`region`: `"vietnam" | "malacca" | "red_river" | "saigon"`)
- `studio/src/toon/castPresets.ts` — Thư viện tạo hình nhân vật dùng chung cho 3 kênh
- `studio/src/toon/ToonShotLayouts.tsx` — **9 kiểu khung hình hoạt hình**: `wide_stage`, `closeup_bust` (cận cảnh starburst), `ots_left` / `ots_right` (qua vai điện ảnh), `split_vs` (chia đôi chéo comic VS), `map_pip` (bản đồ lớn + MC sticker tròn), `spotlight_stage` (đèn rọi đơn + bụi sáng), `crowd_march` (đám đông 3 lớp parallax), `comic_triptych` (trang truyện 3 khung động bật lần lượt) + **6 kiểu chuyển cảnh**: `cut`, `whip_left`, `whip_right`, `pop_zoom`, `flash`, `iris`.
- `studio/src/toon/ToonEpisodePlayer.tsx` — Player JSON vạn năng hỗ trợ cả **`ToonShort-9x16`** (`1080×1920`) và **`ToonLong-16x9`** (`1920×1080`)
- `studio/src/Root.tsx` — Đã đăng ký `ToonShort-9x16` và `ToonLong-16x9` với `calculateMetadata` tự khớp độ dài audio
- `pipeline/render_toon.py` — CLI một lệnh: **QA Check → VieNeu-TTS `Hải Đăng` → SFX + `-14 LUFS` → 30fps RMS lip-sync → Remotion Render**

---

## 3. Danh Sách Nhân Vật Có Sẵn (`castPresets.ts`)

- **`vn-history`:** `tran_quoc_toan`, `vua_nhan_tong`, `vua_thai_tong`, `tran_thu_do`, `linh_gac`, `gia_no`, `yuan_soldier`, `silhouette_hero`, `su_gia_host`
- **`vn-lit`:** `chi_pheo`, `chi_pheo_young`, `ba_kien`, `thi_no`, `dan_lang`, `bo_van_host`
- **`vn-geo`:** `bo_dia_ly`, `ban_hoc_dia`, `thuyen_truong`

---

## 4. Cấu Trúc File `toon.json` (Chuẩn Sản Xuất)

```json
{
  "id": "VH-S12",
  "channel": "vn-history",
  "format": "short",
  "title": "Tiêu đề tập",
  "longHubId": "VH-L02",
  "sourceCredit": "Nguồn sử liệu / dữ liệu bản đồ",
  "english_terms": [],
  "beats": [
    {
      "id": "b01",
      "startFrame": 0,
      "durationFrames": 180,
      "stage": "quote_night",
      "sfx": "gong",
      "narration": "Câu thoại thuần Việt, KHÔNG chứa chữ số 0-9, mỗi câu tối đa 142 ký tự.",
      "pauseAfter": 0.75,
      "camera": { "mode": "wide" },
      "card": { "type": "quote_quiz", "kicker": "...", "title": "...", "badge": "..." },
      "actors": [
        { "preset": "silhouette_hero", "x": 540, "y": 1445, "scale": 1.68, "mood": "angry", "action": "point_up", "prop": "sword" }
      ],
      "fx": { "reactions": [{ "x": 360, "y": 980, "text": "?", "color": "#F59E0B" }] },
      "ctaButtons": false,
      "longLinkText": "Chỉ bắt buộc ở beat cuối bản Short để kéo về video Long"
    }
  ]
}
```

### Quy Tắc QA Bắt Buộc Trong Kịch Bản (`render_toon.py`)
1. **0 chữ số (`0–9`)** trong `narration` (viết bằng chữ tiếng Việt; số hiển thị đẹp để trong `card` / `map`).
2. **Mỗi câu ≤ 142 ký tự** để `VieNeu-TTS` ngắt hơi tự nhiên, không cắt giữa cụm từ.
3. **Không dùng `<` hoặc `>`** trong lời thoại (ngoài thẻ `<en>...</en>` tự động).
4. **Giải nghĩa ngay mọi thuật ngữ cổ/chuyên môn** bằng tương đương hiện đại (*Thái sư* = đại thần đứng đầu triều ngang Thủ tướng, *canh điền* = người làm thuê cày ruộng, *cảng nước sâu* = đón tàu lớn không lo mắc cạn...).
5. **Chủ quyền bản đồ:** `showVietnamIslands` KHÔNG được đặt `false` với vùng `vietnam` / `malacca`.
6. **CTA 3 phần bắt buộc** ở beat cuối (`thả tim` + `đăng ký` + `bình luận`) + **`longLinkText`** dẫn về video dài (với bản Short).

---

## 5. Lệnh Vận Hành (`pipeline/render_toon.py`)

```powershell
# 1. Chỉ chạy QA kiểm tra kịch bản toon.json
python pipeline/render_toon.py ep/vn-history/short/vh-s12-tran-thu-do-dau-than-chua-roi-xuong-dat/toon.json --qa-only

# 2. Xuất nhanh vài frame PNG kiểm tra bố cục (không cần đợi TTS)
python pipeline/render_toon.py ep/vn-geo/short/vg-s01-eo-bien-malacca-viet-nam/toon.json --skip-tts --still-frames 90,300,1020

# 3. Render trọn gói: VieNeu-TTS (Hải Đăng) + SFX + -14 LUFS + lip-sync + Remotion MP4
python pipeline/render_toon.py ep/vn-lit/short/vl-s01-chi-pheo-nam-cao-ho-so-nan-nhan/toon.json --concurrency 6

# 4. Tái render hình sau khi sửa layout (giữ nguyên audio đã đọc)
python pipeline/render_toon.py ep/vn-lit/short/vl-s01-chi-pheo-nam-cao-ho-so-nan-nhan/toon.json --skip-tts --concurrency 6
```

---

## 6. 3 Kịch Bản Short → Long Đã Đóng Gói Sẵn

| Kênh | Mã Short | Đường dẫn `toon.json` | Kéo về Long Hub |
|---|---|---|---|
| **Bò Học Lịch Sử** | `VH-S12` | `ep/vn-history/short/vh-s12-tran-thu-do-dau-than-chua-roi-xuong-dat/toon.json` | `VH-L02` |
| **Bò Học Văn** | `VL-S01` | `ep/vn-lit/short/vl-s01-chi-pheo-nam-cao-ho-so-nan-nhan/toon.json` | `VL-L01` |
| **Bò Học Địa Lý** | `VG-S01` | `ep/vn-geo/short/vg-s01-eo-bien-malacca-viet-nam/toon.json` | `VG-L01` |


---

## Locked Production Rules (Updated 2026-12-25)

1. **YouTube Long-Form Structure (Mandatory):**
   - **`Mở đầu` (BEFORE `Chương 1`):** `intro01` (Cold Hook + `musicCut`) → `intro02` (Chào kênh + Lộ trình, **no** `1./2./3.` prefix inside bullet strings because UI draws numbered circles) → **all** work/author/source/terminology beats (`archive_desk`, `chalkboard_sketch`, `relation_graph`).
   - **`Chương 1..N`:** Pure storytelling only — zero author/publication/source/glossary detours inside chapters.
   - **`Kết luận` (Dedicated chapter AFTER final story chapter):** Loop/structure insight + key takeaways + full outro CTA (`like`, `thả tim`, `share`, `đăng ký`, `bật chuông`, comment prompt).
2. **Viewer-Facing Naming (Zero Internal Labels):**
   - Never say or display `"long"`, `"short"`, `"bản dài"`, `"video dài"`, `"tập dài"`, or raw episode IDs (`VL-L01`, `VH-L03`) to viewers.
   - Every vertical cut ends with: **`▶ Xem chi tiết ở tập [Tên tập]!`** (and `ctaButtons` positioned directly above the link pill so archival photos stay unobstructed).
3. **Vertical Cut Target:**
   - **60–90 seconds** per cut (complete story arc, sliced via `slice_long_to_shorts.py` with **0 re-TTS**).
4. **Directional Consistency:**
   - `SideScrollChaseShot`: characters run **right → left** (`facing={-1}`, `runner` left `0.30`, `chaser` right `0.70`, background/road/speed-lines scroll left → right).
   - `crowd_march`: both back and front rows drift in the same direction matching `facing`.
   - `PeepholePovOverlay` (`9:16`): circle center `cy = height * 0.65`, `r = min(width, height) * 0.39`.
