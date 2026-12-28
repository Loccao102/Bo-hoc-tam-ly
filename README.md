# Media Factory — Multi-Machine Distributed Video Studio (v9.1)

Hệ thống sản xuất video khép kín, phân tán đa máy cho **9 kênh đang hoạt động**:
- **Nhóm cốt lõi (Paper Zine v3 / Dark Editorial):** *Bò Học Tâm Lý* (`bhtl`), *MindBull* (`mindbull`), *Loc Cao · Mùa 3* (`loccao`).
- **Nhóm kể chuyện & tài liệu (ToonEngine v5 / Sleep Mode v2 / Showrunner v4–v5):** *Bò Học Lịch Sử* (`vn-history`), *Bò Học Văn* (`vn-lit`), *Bò Học Địa Lý* (`vn-geo`), *Sa Bàn 90 Phút* (`vn-sport`), *Chronos & Crown* (`global-history`), *Atlas & Ash* (`global-geo`).

*(Hai kênh `vn-teardown` / Bò Bóc Giá và `global-biz` / Ledger & Lore đã được dừng và loại bỏ khỏi pipeline sản xuất.)*

Xem danh mục đầy đủ **152 video đã xuất & kiểm định (`0` lỗi stream, `0` rò rỉ mã nội bộ, `11/11` tập Sleep >= 15 phút)** tại [docs/QA_CATALOG.md](docs/QA_CATALOG.md).

---

## 1. Kiến trúc & Quy chuẩn v9.1

| Thành phần | Vai trò |
|---|---|
| `ep/<channel>/<short\|long>/<slug>/` | Cấu trúc chuẩn mọi tập (`episode.json`, `toon.json`, `toon_full.json`, `outputs/publish_meta.json`, `outputs/schedule_plan.json`, `outputs/chapters.txt`). MP4/WAV/cache nặng lưu cục bộ/Drive, không push Git. |
| `pipeline/qa_zero_repeat.py` | **Cổng QA Zero-Repeat bắt buộc trước render (v9.1):** Tích hợp vào `render_toon.py`, `render_v5.py`, `render_sleep_v1.py`. Cấm tuyệt đối trùng lặp `sceneVariant`, `worldStage`, `imageSrc`, `cast` blocking, `camera.dolly` kề nhau hay `asset_path` trong cùng 1 video dài. |
| `pipeline/title_sanitizer.py` & `pipeline/sanitize_viewer_titles.py` | Khóa sạch **100% mã tập nội bộ** (`VH-L05`, `MB-S01`, `BHTL-L01`, `GG-S04`, …) khỏi tiêu đề, tên file, HUD, ảnh bìa, thẻ outro, `publish_meta.json` và `visualProps`. |
| `pipeline/render_sleep_v1.py` | **Sleep Mode v2.1:** Tự xuất tập dài 16:9 **`>= 15 phút`** (giọng trầm ấm, mưa stereo + piano/cello nhẹ, quỹ đạo máy quay góc vàng 2D không lặp, icon vector không lỗi tofu `▯`) + **3 Shorts 9:16 ăn theo (Zero re-TTS)**. |
| `pipeline/render_toon.py` & `pipeline/slice_long_to_shorts.py` | **ToonEngine v5.1:** 1 tập dài 16:9 (`ToonLong-16x9`, 100% zero-repeat với `120+` `ToonWorldStages` & `64+` `ToonUniqueCompositions` + diễn xuất 3 hồi trong từng beat) tự cắt & xuất **7 Shorts 9:16 ăn theo** + `schedule_plan.json`. |
| `pipeline/render_v5.py` | **Showrunner v4/v5:** Render `vn-sport`, `global-history`, `global-geo`, `vn-history`, `vn-geo` với camera góc vàng 2D không lặp (`BoHocLichSuV5.tsx`), tiêu đề sạch, `publish_meta.json`, High-CTR cover, trộn SFX/BGM `-14 LUFS`, tự dọn WAV staging. |
| `pipeline/run_episode.py` & `pipeline/import_episode_dsl.py` | **Media Factory v3:** Tự định tuyến Sleep/Toon hoặc render Paper Zine v3 (BHTL/MindBull 16:9 Long + 3 Shorts ăn theo, Loc Cao 9:16 Shorts). |
| `studio/src/v5/UnifiedBoOutroCard.tsx` & `LikeSubscribeCtaV6.tsx` | **Hệ thống Outro / CTA đồng bộ không che nhân vật:** Split-stage (Toon 16:9), upper-sky (Toon 9:16), Candlelight card (Sleep 16:9/9:16), và footer dock gọn `bottom: 30px` (Showrunner 9:16 nằm dưới phụ đề & trên thanh tiến trình). |
| `studio/src/toon/` | Bộ nhân vật Chubby Ink 360°, `ToonWorldStages.tsx` (120+ bối cảnh parallax 3 lớp), `ToonUniqueCompositions.tsx` (64+ bố cục không lặp), `VlL01LoGachKetSuong` (`episodes/VlL01CustomScenes.tsx`). |
| `apps/dashboard/`, `supabase/`, `worker/` | Next.js Dashboard + Supabase backlog/queue + multi-machine daemon. |

---

## 2. Chạy Render Cục bộ

```powershell
# Sleep Mode v2 (16:9 >= 15 phút + 3 Shorts ăn theo)
python pipeline/render_sleep_v1.py <slug>

# ToonEngine v5 (16:9 Long + 7 Shorts ăn theo)
python pipeline/render_toon.py ep/<channel>/long/<slug>/toon_full.json --precision int8 --concurrency 3

# Showrunner v4/v5 (Sa Bàn 90', Chronos & Crown, Atlas & Ash, VN Geo/History)
python pipeline/render_v5.py <slug> --mode short9x16 --concurrency 3

# Paper Zine v3 / Dark Editorial (BHTL, MindBull, Loc Cao)
python pipeline/run_episode.py content/episodes/<channel>/<file>.md --mode full_pipeline --concurrency 3
```

---

## 3. Bảng Giọng đã Khóa theo Kênh

| Kênh | Mã | Ngôn ngữ | Giọng khóa |
|---|---|---|---|
| **Bò Học Lịch Sử** | `vn-history` | VI | VieNeu **Minh Đức** (`--cinema-eq`, `0.94x` Sleep / `1.04x` Showrunner) |
| **Bò Học Văn** | `vn-lit` | VI | VieNeu clone **Bò Học Tâm Lý** (`1.05x` / calm Sleep) |
| **Bò Học Địa Lý** | `vn-geo` | VI | VieNeu clone **Bò Học Tâm Lý** (`0.91x` Sleep / `1.12x` Short) |
| **Sa Bàn 90 Phút** | `vn-sport` | VI | VieNeu **Hải Đăng** (`1.10x`, pitch `1.02`) |
| **Bò Học Tâm Lý** | `bhtl` | VI | VieNeu clone **Bò Học Tâm Lý** (`0.91x` Sleep / `1.00x` Zine) |
| **Loc Cao · Mùa 3** | `loccao` | VI | VieNeu **Hải Đăng** / clone `loc_cao_ref.wav` |
| **MindBull** | `mindbull` | EN | Kokoro-82M `bm_george` (Zine) / Edge `en-US-AndrewMultilingualNeural` (Sleep) |
| **Chronos & Crown** | `global-history` | EN | Edge `en-GB-RyanNeural` (Kokoro `bm_lewis` fallback) |
| **Atlas & Ash** | `global-geo` | EN | Edge `en-US-AndrewMultilingualNeural` (Kokoro `bm_george` fallback) |

---

## 4. Kết quả Kiểm định & Điểm cần lưu ý khi QA (v9.1)

- **152/152 MP4** hợp lệ (`ffprobe` đủ video + audio, `0` lỗi stream), **`0/152` tên file chứa mã nội bộ**, **`11/11` tập Sleep dài `>= 15.0 phút`**.
- **Zero-Repeat 100% cho toàn bộ 9 tập Long của Bò Học Lịch Sử (`7`) & Bò Học Văn (`2`) — `372/372` beats không trùng lặp**, đã vượt `pipeline/qa_zero_repeat.py` và soi contact sheet từng beat (`vl-l01`, `vh-l05`, `vh-l03`, `vh-l01`). Lỗi nhãn `VH-L05 b24` cũ đã được sửa và xuất lại hoàn chỉnh thành `"Ngô Quyền"`.
- Danh sách chi tiết từng video và ghi chú nhỏ từng tập xem tại [docs/QA_CATALOG.md](docs/QA_CATALOG.md).
- Các điểm cần theo dõi ở các đợt sản xuất kế tiếp (nhóm kênh quốc tế):
  - Một số sa bàn chiến thuật `global-history` (`gh-s01`, `gh-s03`) có nhãn khối quân hơi sát nhau trên khung dọc 9:16.
  - File MP4 `gg-s03` (đã render trước bản vá JSON) còn nhãn pin `Next: GG-S04`; JSON gốc đã sạch cho lần render kế tiếp.

---

## 5. Thiết lập Multi-Machine (Supabase + Vercel)

1. Tạo project tại [supabase.com](https://supabase.com) → chạy `supabase/migrations/001_media_factory.sql` và `supabase/seed_episodes.sql`.
2. Deploy `apps/dashboard` lên Vercel với `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_GITHUB_REPO`, `NEXT_PUBLIC_DRIVE_ROOT_URL`.
3. Chạy worker: `python worker/media_worker.py --machine-name "PC-Main" --concurrency 6`.
