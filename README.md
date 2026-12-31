# Media Factory — Multi-Machine Distributed Video Studio (v10)

Hệ thống sản xuất video khép kín, phân tán đa máy cho **6 kênh đang hoạt động** (100% tiếng Việt):
- **Nhóm cốt lõi (Paper Zine v3 / Dark Editorial):** *Bò Học Tâm Lý* (`bhtl`), *Loc Cao · Mùa 3* (`loccao`).
- **Nhóm kể chuyện, thể thao & giả lập 3D (ToonEngine v5 / Sleep Mode v2 / Showrunner v5 / Bob v1.4 3D):** *Bò Học Lịch Sử* (`vn-history`), *Bò Học Văn* (`vn-lit`), *Sa Bàn 90 Phút* (`vn-sport`), *What If 3D* (`what-if-3d`).

*(Đã dừng & gỡ bỏ hoàn toàn khỏi hệ thống: `mindbull`, `global-history` / Chronos & Crown, `global-geo` / Atlas & Ash, `global-biz` / Ledger & Lore, `vn-teardown` / Bò Bóc Giá, và chuyển đổi `vn-geo` / Bò Học Địa Lý sang **What If 3D**.)*

Xem danh mục đầy đủ **152 video đã xuất & kiểm định (`0` lỗi stream, `0` rò rỉ mã nội bộ, `11/11` tập Sleep >= 15 phút)** tại [docs/QA_CATALOG.md](docs/QA_CATALOG.md).

---

## 1. Kiến trúc & Quy chuẩn v9.1

| Thành phần | Vai trò |
|---|---|
| `pipeline/production_ledger.py` & `AGENTS.md` | **Sổ cái sản xuất tập trung đa máy (v10 — Supabase Single Source of Truth):** Tự động khóa atomic (`claim_episode_lock`), chặn render/đăng trùng giữa 2 máy, tự ghi lịch sử `production_events` và đồng bộ YouTube/Facebook/TikTok/Drive xuyên suốt mọi kênh. |
| `ep/<channel>/<short\|long>/<slug>/` | Cấu trúc chuẩn mọi tập (`episode.json`, `toon.json`, `toon_full.json`, `outputs/publish_meta.json`, `outputs/schedule_plan.json`, `outputs/chapters.txt`). MP4/WAV/cache nặng lưu cục bộ/Drive, không push Git. |
| `pipeline/qa_zero_repeat.py` | **Cổng QA Zero-Repeat bắt buộc trước render (v9.1):** Tích hợp vào `render_toon.py`, `render_v5.py`, `render_sleep_v1.py`. Cấm tuyệt đối trùng lặp `sceneVariant`, `worldStage`, `imageSrc`, `cast` blocking, `camera.dolly` kề nhau hay `asset_path` trong cùng 1 video dài. |
| `pipeline/title_sanitizer.py` & `pipeline/sanitize_viewer_titles.py` | Khóa sạch **100% mã tập nội bộ** (`VH-L05`, `MB-S01`, `BHTL-L01`, `GG-S04`, …) khỏi tiêu đề, tên file, HUD, ảnh bìa, thẻ outro, `publish_meta.json` và `visualProps`. |
| `pipeline/render_sleep_v1.py` | **Sleep Mode v2.1:** Tự xuất tập dài 16:9 **`>= 15 phút`** (giọng trầm ấm, mưa stereo + piano/cello nhẹ, quỹ đạo máy quay góc vàng 2D không lặp, icon vector không lỗi tofu `▯`) + **3 Shorts 9:16 ăn theo (Zero re-TTS)**. |
| `pipeline/render_toon.py` & `pipeline/slice_long_to_shorts.py` | **ToonEngine v5.1:** 1 tập dài 16:9 (`ToonLong-16x9`, 100% zero-repeat với `120+` `ToonWorldStages` & `64+` `ToonUniqueCompositions` + diễn xuất 3 hồi trong từng beat) tự cắt & xuất **7 Shorts 9:16 ăn theo** + `schedule_plan.json`. |
| `pipeline/render_whatif_3d.py` | **What If 3D Engine (Bob v1.4):** Render mô phỏng vật lý & hình khối 3D bằng `bndrwe/bob v1.4` (`--fast` hoặc raytrace) + VieNeu-TTS **Hải Đăng** + phụ đề đồng bộ từng câu + âm thanh `-14 LUFS` + Outro 3D & check-in Supabase tự động. |
| `pipeline/render_v5.py` | **Showrunner v4/v5:** Render `vn-sport` & `vn-history` với camera góc vàng 2D không lặp (`BoHocLichSuV5.tsx`), tiêu đề sạch, `publish_meta.json`, High-CTR cover, trộn SFX/BGM `-14 LUFS`, tự dọn WAV staging. |
| `pipeline/run_episode.py` & `pipeline/import_episode_dsl.py` | **Media Factory v3:** Tự định tuyến Sleep/Toon hoặc render Paper Zine v3 (BHTL/MindBull 16:9 Long + 3 Shorts ăn theo, Loc Cao 9:16 Shorts). |
| `studio/src/v5/UnifiedBoOutroCard.tsx` & `LikeSubscribeCtaV6.tsx` | **Hệ thống Outro / CTA đồng bộ không che nhân vật:** Split-stage (Toon 16:9), upper-sky (Toon 9:16), Candlelight card (Sleep 16:9/9:16), và footer dock gọn `bottom: 30px` (Showrunner 9:16 nằm dưới phụ đề & trên thanh tiến trình). |
| `studio/src/toon/` | Bộ nhân vật Chubby Ink 360°, `ToonWorldStages.tsx` (**177+** bối cảnh parallax 3 lớp: 55 Văn + 65 Sử + 57 Địa Lý), `ToonUniqueCompositions.tsx` (66+ bố cục không lặp gồm cả `arch_nautical_brass_frame` & `arch_dual_contact_strip`), `VlL01LoGachKetSuong` (`episodes/VlL01CustomScenes.tsx`). |
| `apps/dashboard/`, `supabase/`, `worker/` | Next.js Dashboard + Supabase backlog/queue + multi-machine daemon. |

---

## 2. Chạy Render Cục bộ

```powershell
# Sleep Mode v2 (16:9 >= 15 phút + 3 Shorts ăn theo)
python pipeline/render_sleep_v1.py <slug>

# ToonEngine v5 (16:9 Long + 7 Shorts ăn theo)
python pipeline/render_toon.py ep/<channel>/long/<slug>/toon_full.json --precision int8 --concurrency 3

# What If 3D (Bob v1.4 3D Physics Engine, 9:16 Short hoặc 16:9 Long)
python pipeline/render_whatif_3d.py ep/what-if-3d/short/<slug>/episode.json --fps 20 --render-scale 0.5 --precision int8

# Showrunner v4/v5 (Sa Bàn 90', Bò Học Lịch Sử)
python pipeline/render_v5.py <slug> --mode short9x16 --concurrency 3

# Paper Zine v3 / Dark Editorial (BHTL, Loc Cao)
python pipeline/run_episode.py content/episodes/<channel>/<file>.md --mode full_pipeline --concurrency 3
```

---

## 3. Bảng Giọng đã Khóa theo Kênh

| Kênh | Mã | Ngôn ngữ | Giọng khóa |
|---|---|---|---|
| **Bò Học Tâm Lý** | `bhtl` | VI | VieNeu clone **Bò Học Tâm Lý** (`0.91x` Sleep / `1.00x` Zine) |
| **Loc Cao · Mùa 3** | `loccao` | VI | VieNeu **Hải Đăng** / clone `loc_cao_ref.wav` |
| **Bò Học Lịch Sử** | `vn-history` | VI | VieNeu **Hải Đăng** (Toon) / **Minh Đức** (`0.94x` Sleep / `1.04x` Showrunner) |
| **Bò Học Văn** | `vn-lit` | VI | VieNeu **Hải Đăng** (Toon) / clone **Bò Học Tâm Lý** (Sleep) |
| **Sa Bàn 90 Phút** | `vn-sport` | VI | VieNeu **Hải Đăng** (`1.10x`, pitch `1.02`) |
| **What If 3D** | `what-if-3d` | VI | VieNeu **Hải Đăng** (`1.10x`) + **Bob v1.4 3D Physics Engine** |

---

## 4. Kết quả Kiểm định & Trạng thái QA (v9.2)

- **152/152 MP4** hợp lệ (`ffprobe` đủ video + audio, `0` lỗi stream), **`0/152` tên file chứa mã nội bộ**, **`11/11` tập Sleep dài `>= 15.0 phút`**.
- **Zero-Repeat 100% cho `13/13` tập Long (`495/495` beats không trùng lặp):** `vn-history` (`7`), `vn-lit` (`2`), `vn-geo` (`2`), `bhtl-sleep-01` (`1`), `gh-sleep-01` (`1`) — tất cả đã vượt [pipeline/qa_zero_repeat.py](pipeline/qa_zero_repeat.py) và soi trực tiếp bằng contact sheet / still QA.
- **Đã xóa sạch toàn bộ lỗi QA đã ghi nhận trước đây trong MP4 render lại:** `VH-L05 b24` (`"Ngô Quyền"`), `vg-l01` cờ outro (`"BÒ HỌC"`), `gg-s03` (sạch pin `Next: GG-S04`), `gh-s01` `b04` (lề phải rộng rãi), `gh-s03` `b04` (tách rõ toàn bộ nhãn mũi tên & khối quân), `gh-sleep-01` (gỡ ảnh cầu hiện đại & bản đồ xanh neon).
- Danh sách chi tiết từng video xem tại [docs/QA_CATALOG.md](docs/QA_CATALOG.md).

---

## 5. Vận hành Thống nhất trên 2 Máy (Supabase Production Ledger v10)

Mọi lệnh render (`run_episode.py`, `render_toon.py`, `render_v5.py`, `render_sleep_v1.py`) và đăng/lên lịch (`run_schedule_bhtl.py`, `publish_dispatcher.py`) đều **bắt buộc check-in** vào Supabase `public.episodes` trước khi chạy:

```powershell
# 1. Đặt tên máy riêng trong .env cục bộ (mỗi máy 1 tên)
#    MEDIA_MACHINE_NAME=PC-Main   (hoặc PC-Laptop)

# 2. Đầu phiên: kéo code mới & xem toàn bộ trạng thái / khóa đang mở ở cả 2 máy
git pull --rebase origin main
python pipeline/production_ledger.py status

# 3. Kiểm tra chi tiết 1 tập trước khi làm (tránh đụng máy kia)
python pipeline/production_ledger.py check LC-42
python pipeline/production_ledger.py claim LC-52 --action script

# 4. Đồng bộ tổng lực toàn bộ ep/, schedule_*.json & drive_links.json lên Supabase
python pipeline/production_ledger.py sync-all
```

Xem quy tắc đầy đủ cho cả người & AI agent trên mọi máy tại [AGENTS.md](AGENTS.md).

### Thiết lập Dashboard + Worker Daemon (Supabase + Vercel)
1. Chạy các migration trong `supabase/migrations/001..004_*.sql` trên Supabase.
2. Deploy `apps/dashboard` lên Vercel với `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_GITHUB_REPO`, `NEXT_PUBLIC_DRIVE_ROOT_URL`.
3. Chạy worker: `python worker/media_worker.py --machine-name "PC-Main" --concurrency 6`.
