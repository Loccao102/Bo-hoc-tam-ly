# Bò Học Văn — Playbook Đọc Chậm Đêm Khuya (Sleep Mode v7 — LOCKED)

> **Trạng thái (v7 Pivot):** ĐÃ CHUYỂN HƯỚNG TỪ COMIC SVG SANG **BÒ HỌC VĂN · ĐỌC CHẬM ĐÊM KHUYA (16:9 SLEEP MODE >15 PHÚT)** · **Hình ảnh:** Tranh đêm cổ mực-màu nước & tư liệu văn học 1930–1945 qua bộ lọc Night-Grade (bỏ hoàn toàn comic vector SVG thiếu hồn) · **Giọng đọc:** Giáo sư Bò (`bo_hoc_tam_ly_ref.wav` `--speed 0.95 --sleep-pauses`) + Tiếng mưa đêm `-27 dB` + Felt Piano `-31 dB` · **Tập mẫu chuẩn:** `VL-SLEEP-01` (*Hai Đứa Trẻ — Thạch Lam*).

---

## 1. Visual Identity — Master Fusion (1 + 2 + 3 + 4) · 0-Quota Sản Xuất Vô Hạn

Hợp nhất 4 yếu tố đã duyệt vào `studio/src/v5/engines/comic/DoodleAssets.tsx` + `DoodleComicStage.tsx`:
1. **Kiểu 1 (Trung tính):** Tỉ lệ chibi-bean hài hòa, nền giấy kem chấm bi (`#FAF4E6`), nét mực kép sắc lẹm (*không mờ nhòe*) + màu nước lệch viền nhẹ (`+3px`) đồng bộ 100% với Mascot Bò Học.
2. **Kiểu 2 (Năng lượng `@VuiVe`):** Mắt trắng/mắt long lanh biểu cảm cực mạnh, tay uốn dẻo linh hoạt, hiệu ứng comic (`bóng đèn`, `lấp lánh`, `gân tức giận`, `?!`, `giọt mồ hôi`, `trái tim`) + vector 6fps Line-Boil sắc nét.
3. **Kiểu 3 (Nét vẽ & Quần áo):** Nét mảnh duyên dáng (`2.8–3.2px`), trang phục Việt chảy mềm (*áo tứ thân*, *yếm đào*, *áo cánh nâu*, *áo the cụ Bá*, *khăn vấn*).
4. **Kiểu 4 (Cá tính nhân vật):** **Mỗi nhân vật trong truyện là một tạo hình riêng biệt** (*Thị Nở, Bà Cô, Bà Ba, Chí Phèo tuổi 20, Chí Phèo ra tù, Bá Kiến, Lão Hạc...*), nhân vật phụ tùy biến qua `appearance` (*14 kiểu tóc/mũ · 5 kiểu râu · 4 vóc dáng · 9 phụ kiện*) — tuyệt đối không dùng nhân vật giống hệt nhau.

- **Bảng màu nhận diện riêng Bò Học Văn:** Xanh mực bút máy `#172554` · Đỏ đô `#881337` · Vàng giấy sách cũ `#B45309`.
- **Tỷ lệ Visual Mix (~30 beats / 12 phút):** `60%` `DoodleComic` (1–3 khung hoạt họa + camera lướt khung) · `15%` `ChapterCard` · `15%` `NewspaperZoom` (trích nguyên tác) · `10%` `BarChart`/`LineChart` & ảnh bìa sách cổ.

---

## 2. Storytelling & Voice DNA (Chuẩn từ `VL-L01`)

- **Giọng đọc:** Giọng **Giáo sư Bò (`bo_hoc_tam_ly_ref.wav` · `--speed 1.05`)** — mềm mại, sâu lắng, tâm tình khi đọc lại văn học ở tuổi trưởng thành.
- **Cấu trúc 4 nhịp mở + 5 hồi + cầu nối:**
  1. **B01:** Câu thoại kinh điển (*"Tao muốn làm người lương thiện... Ai cho tao lương thiện?"*) → Đố nhanh 3 giây.
  2. **B02:** Lộ diện tác phẩm + phá định kiến văn mẫu cấp 3 + câu hỏi trung tâm + *"hôm nay, cùng Bò..."*.
  3. **B03–B29:** Kể trọn vẹn câu chuyện theo đúng dòng đời nhân vật trong nguyên tác (0 từ AI sáo rỗng, 0 slang lố).
  4. **B30:** Đúc kết nhân văn + **Câu cầu nối mượt sang tác phẩm tiếp theo** + CTA nhẹ.

---

## 3. Lộ Trình Mùa 1 Liên Hoàn (Hiện Thực Phê Phán Trước 1945)

1. **`VL-L01` — Chí Phèo (Nam Cao, 1941)** *(đã hoàn thiện)* → móc cuối `B30` sang:
2. **`VL-L02` — Lão Hạc (Nam Cao, 1943)** → móc sang:
3. **`VL-L03` — Tắt Đèn / Chị Dậu (Ngô Tất Tố, 1939)** → móc sang:
4. **`VL-L04` — Số Đỏ / Xuân Tóc Đỏ (Vũ Trọng Phụng, 1936)** → móc sang:
5. **`VL-L05` — Vợ Nhặt (Kim Lân, 1945)** *(từ bóng tối đói nghèo bật lên ánh sáng niềm tin sự sống)*.

---

## Quy Tắc Kết Tập Bắt Buộc (Toàn Hệ Thống)
- **Lời thoại cuối tập (TTS):** Luôn kết thúc bằng lời kêu gọi tự nhiên **"Hãy like và subscribe kênh..."** (hoặc *"Please like and subscribe..."* cho kênh tiếng Anh); `pipeline/tts_vieneu.py` đã gắn IPA chuẩn cho `like` và `subscribe`. Chạy `python pipeline/ensure_like_subscribe_cta.py` để tự đồng bộ hàng loạt.
- **Đồ họa cuối tập (Remotion):** `LikeSubscribeCtaV6` tự động hiển thị nút **LIKE + SUBSCRIBE + CHUÔNG** động trong 4,5 giây cuối ở mọi kênh (`9:16` và `16:9`).
