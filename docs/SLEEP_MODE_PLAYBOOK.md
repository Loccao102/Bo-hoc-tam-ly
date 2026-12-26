# SLEEP MODE PLAYBOOK — Hệ Sinh Thái "Kể Chậm Để Ngủ" (4 Kênh Bò)

> **Mục tiêu:** Chuyển đổi các kênh video dài sang định dạng **Nghe Chậm Đêm Khuya (*Calm / Sleep Storytelling*)** chuẩn **>15 phút/tập (16–22 phút, 18–22 chương, ~3.100–3.800 từ)** để đẩy Thời lượng xem trung bình lên **15–35 phút/view**, gom nhanh **4.000 giờ xem** bật kiếm tiền YouTube (YPP) mà vẫn sạch bản quyền 100% và **render siêu tốc trên CPU (~3–4 phút cả tập 16+ phút, riêng phần hình <40 giây!)**.

## 1. Quy Chuẩn Giọng Đọc & Âm Thanh Ngủ (`render_sleep_v1.py` — Turbo v2)
- **Tuyệt đối KHÔNG dùng SFX giật mình** (không `boom`, không `whoosh`, không `cash_tick`).
- **Độ dài bắt buộc:** **>= 15 phút/tập** (`18–22 chương`, mỗi chương `160–200 từ`, tổng `3.100–3.800 từ` tiếng Việt với nhịp nghỉ ngủ sâu `--sleep-pauses`).
- **Giọng đọc trầm êm tốc độ cao:**
  - `vn-history`: VieNeu **Minh Đức** `--precision int8 --workers 2 --speed 0.94 --sleep-pauses --cinema-eq --skip-asr` (~3 phút sinh xong 16 phút giọng!)
  - `bhtl` / `vn-lit` / `vn-geo`: VieNeu **Giáo sư Bò** (`bo_hoc_tam_ly_ref.wav`) `--precision int8 --workers 2 --speed 0.95 --sleep-pauses --skip-asr`
  - **Chế độ Turbo 25 giây (`--tts edge`):** Edge Neural `vi-VN-NamMinhNeural` / `en-GB-RyanNeural` (`-10%` rate) + Cinema EQ (khi cần sản xuất hàng loạt siêu tốc).
- **Nền âm thanh ru ngủ:** Tiếng **mưa đêm stereo (`-27 dB`)** + nhạc nền **Cello/Felt Piano cực nhỏ (`-31 dB`)**, lọc cắt dải chói `>8,5 kHz`, chuẩn hóa **`-16 LUFS`** + `12 giây` mưa nhẹ dần ở cuối video.

## 2. Quy Chuẩn Hình Ảnh Dịu Mắt Phòng Tối & Khớp Kịch Bản 100% (YPP-Safe)
- **Bắt buộc khớp nội dung từng chương:** Ưu tiên vẽ tranh minh họa đêm cổ 16:9 đồng nhất phong cách (*Vietnamese nocturnal ink-and-gouache*, nền tối ánh đèn ấm, không chữ, không vật thể hiện đại) khớp đúng đồ vật/bối cảnh lời kể (ví dụ: mâm cơm niêu đất, đồng hồ nước lậu hồ, tuần đinh áo tơi mõ tre, thư phòng mực tàu trà sen...), chỉ dùng ảnh di sản thật khi đúng địa danh (Văn Miếu, Hồ Tây...). Không bao giờ tái chế ảnh chiến trận/xe cộ lạc quẻ cho cảnh đời thường bình yên.
- Nền tối ấm `#0E0C0A`, mọi ảnh/tranh đều qua bộ lọc **Night-Grade ấm ánh nến** (tự động hạ chói ảnh ban ngày, giảm ánh sáng xanh, giữ tông vàng hổ phách dịu mắt, không bao giờ cắt đầu ảnh dọc).
- **Zero-Zoompan Turbo Drift:** Render sẵn plate `2016×1134`, chạy FFmpeg `crop=1920:1080` dịch chuyển êm (`15fps`, `4 luồng song song`, `-preset ultrafast -tune stillimage`) + crossfade `1,4 giây`, tự động tối dịu dần thêm `25%` ở 25% cuối tập -> **render 16–20 phút hình 1080p chỉ mất ~30–45 giây** (nhanh gấp >100 lần bản v1!).
- Xuất kèm phụ đề `.srt` (bật/tắt tùy ý trên YouTube CC) + `chapters.txt` + Thumbnail nền tối chữ lớn (`1280×720`).

## 3. Lệnh Sản Xuất Nhanh 1 Dòng
```powershell
# Render 1 tập dài Sleep Mode (>15 phút -> ~3-4 phút tổng trên CPU!)
python pipeline/render_sleep_v1.py vh-sleep-01-mot-dem-binh-thuong-o-thang-long-600-nam-truoc

# Render chế độ siêu tốc Edge Neural (~1 phút cả giọng + hình cho tập 16+ phút!)
python pipeline/render_sleep_v1.py vh-sleep-01-mot-dem-binh-thuong-o-thang-long-600-nam-truoc --tts edge

# Render lại phần hình khi đã có giọng (<45 giây cho tập 16+ phút!)
python pipeline/render_sleep_v1.py vh-sleep-01-mot-dem-binh-thuong-o-thang-long-600-nam-truoc --skip-tts

# Ghép 3-4 tập (>15p) thành Tuyển Tập Nghe Ngủ 60-90 phút trong 15 giây (gom 4.000 giờ xem!)
python pipeline/render_sleep_v1.py --compile slug1 slug2 slug3 --out-slug vh-sleep-compilation-01
```
