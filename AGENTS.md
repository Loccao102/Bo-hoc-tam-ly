# Media Factory — Mandatory Multi-Machine Production Rules (`AGENTS.md`)

> **BẮT BUỘC cho mọi AI agent và mọi lập trình viên khi làm việc trên 2+ máy tính (PC-1, PC-2, ...).**
> Toàn bộ trạng thái các tập của mọi kênh dùng chung **1 nguồn sự thật duy nhất (Single Source of Truth)** tại **Supabase `public.episodes` + `public.production_events`** thông qua `pipeline/production_ledger.py`.

## 1. Quy trình Bắt buộc Đầu Phiên (Session Start)
Trước khi chọn tập, viết kịch bản, render hoặc lên lịch đăng trên bất kỳ máy nào, **PHẢI** chạy:
```powershell
git pull --rebase origin main
python pipeline/production_ledger.py status --active-locks
```
Nếu máy này chưa đặt tên riêng, thêm 1 dòng vào file `.env` cục bộ (gitignored):
```ini
MEDIA_MACHINE_NAME=PC-Main   # hoặc PC-Laptop / PC-2
```

## 2. Kiểm tra & Check-In Bắt buộc Trước Khi Sản Xuất
1. **Trước khi viết kịch bản / chỉnh sửa tập mới hoặc tập cũ:**
   ```powershell
   python pipeline/production_ledger.py check <EPISODE_ID>
   python pipeline/production_ledger.py claim <EPISODE_ID> --action script
   ```
   Sau khi viết xong:
   ```powershell
   python pipeline/production_ledger.py release <EPISODE_ID> --action script --status scripted
   ```
2. **Khi render video (`run_episode.py`, `render_toon.py`, `render_v5.py`, `render_sleep_v1.py`, `render_whatif_3d.py`):**
   - Cổng check-in **`production_guard()` được bật tự động** trong cả 5 script render.
   - Nếu máy kia đang khóa tập đó (`locked_by_other`) hoặc tập đó đã `published`, script sẽ **tự chặn ngay lập tức** (exit code `2`) để tránh render trùng.
   - Chỉ dùng `--force` khi cố ý render lại bản mới sau khi đã xác nhận với người dùng; không dùng `--no-ledger` trừ trường hợp chạy offline khẩn cấp.
3. **Khi lên lịch / đăng video (`publish_dispatcher.py`, `run_schedule_bhtl.py`):**
   - Trước mỗi upload, script tự gọi `claim_episode_lock(..., action='publish', platform=<plat>)`.
   - Nếu máy kia đã đăng tập đó trên nền tảng đó rồi (`already_published_on_platform`), `run_schedule_bhtl.py` tự động kéo link về `content/schedule_*.json` và bỏ qua — **không bao giờ đăng trùng 2 lần**.
   - Ngay sau khi đăng thành công, URL YouTube / Facebook Reels / trạng thái TikTok được ghi thẳng lên Supabase.

## 3. Quy trình Bắt buộc Cuối Phiên (Session End)
Sau mỗi đợt viết kịch bản, render hoặc lên lịch đăng:
```powershell
python pipeline/production_ledger.py sync-all
git status --short
```
Chỉ commit code, kịch bản (`.md`/`.json`), file lịch (`content/schedule_*.json`) và ảnh nguồn (`studio/public/art/`). **Tuyệt đối không commit** `.env*`, `secrets/`, `.mp4`, `.wav`, `.mp3` hay `content/publish_log.json`.

## 4. Quy chuẩn Chất lượng Khóa Cứng
- **Zero-Repeat Long:** Mọi tập Long của ToonEngine / Showrunner / Sleep Mode phải vượt `pipeline/qa_zero_repeat.py` (`0` lặp).
- **Zero ID Leaks:** Không để mã nội bộ (`VH-L05`, `BHTL-S01`, `LC-42`, `GG-S03`...) trên tên file xuất, HUD, ảnh bìa hay thẻ outro.
- **Sleep Mode:** Mọi tập Sleep dài `>= 15 phút`.
