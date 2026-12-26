# Thư mục mẫu giọng tham chiếu (`assets/voice_ref`)

Thư mục này lưu các tệp WAV **tự thu âm hoặc đã được chủ giọng ủy quyền hợp pháp** để `VieNeu-TTS v3 Turbo` clone trực tiếp cho từng vai diễn trong `pipeline/voice_cast.json`.

> **Quan trọng (An toàn & bản quyền):** Chỉ đặt vào đây giọng nói của chính bạn hoặc giọng đã được cấp phép bằng văn bản. Không sử dụng bản ghi không được phép của người khác.

## Cách hoạt động tự động

Cả `pipeline/render_toon.py` và `pipeline/build_voice_auditions.py` đều tự kiểm tra trường `custom_ref` trong `pipeline/voice_cast.json`.

- **Nếu tệp `e:\Video\assets\voice_ref\<role_id>.wav` tồn tại**: engine tự động nạp giọng clone đó bằng `tts.add_voice(...)` và vẫn giữ nguyên cấu hình DSP (speed, pitch, EQ profile) của vai.
- **Nếu tệp không tồn tại**: engine tự động dùng `base_preset` có sẵn của VieNeu-TTS v3 Turbo — không lỗi, không cần sửa code.

## Chuẩn thu âm khuyến nghị

- Định dạng: **WAV PCM 16-bit** (khuyến nghị `48 kHz` hoặc `24 kHz`, mono).
- Thời lượng: **6–15 giây** lời thoại sạch, tự nhiên, tốc độ đều.
- Môi trường: không nhạc nền, không tiếng vang lớn, không rè hoặc clip.
- Lưu ý: Giữ nguyên hai tệp hiện có (`bo_hoc_tam_ly_ref.wav`, `loc_cao_ref.wav`) vì đang phục vụ các kênh khác.

## Danh sách tên tệp theo vai diễn (`role_id`)

| Tệp WAV tùy chọn | Vai diễn | Preset mặc định (fallback) |
| :--- | :--- | :--- |
| `bo_narrator.wav` | Bò Dẫn Chuyện (khóa mặc định) | `Hải Đăng` |
| `bo_aside.wav` | Bò Nói Nhỏ (Aside) | `Hải Đăng` (+6% pitch, EQ whisper) |
| `tran_thu_do.wav` | Thái sư Trần Thủ Độ | `Thiền Tâm Đức` |
| `ba_kien.wav` | Cụ Bá Kiến | `Xuân Vĩnh` |
| `chi_pheo.wav` | Chí Phèo (Trưởng thành) | `Adam bựa` |
| `chi_young.wav` | Chí Phèo (Tuổi đôi mươi) | `Thanh Bình` |
| `thi_no.wav` | Thị Nở | `Đoan Trang` |
| `ba_co.wav` | Bà Cô Thị Nở | `Mai Anh` |
| `vua_tran.wav` | Vua Trần Thái Tông | `Minh Đức` |
| `quan_nguyen.wav` | Tướng quân Nguyên Mông | `Quang Sơn` |
| `nu_bac.wav` | Nữ Bắc (Tự nhiên) | `Ngọc Huyền` |
| `nu_trung.wav` | Nữ Trung (Tự nhiên) | `Ngọc Trân` |
| `nu_nam.wav` | Nữ Nam (Kể chuyện) | `Thục Đoan` |
| `nam_nam.wav` | Nam Nam (Kể chuyện) | `Thái Sơn` |
| `nam_trung.wav` | Nam Trung (Tự nhiên) | `Quang Sơn` |
| `nam_bac_ke.wav` | Nam Bắc Kể Chuyện / Nam Cao | `Thiện Minh` |

Sau khi thêm hoặc thay tệp WAV, chạy lại bản nghe thử:

```bash
python pipeline/build_voice_auditions.py --roles tran_thu_do,ba_kien
```
