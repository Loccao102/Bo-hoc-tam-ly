# BÒ HỌC LỊCH SỬ (`vn-history`) — Master Playbook & README

> **Kênh:** **Bò Học Lịch Sử** (`@BoHocLichSu`)  
> **Engine:** `ENGINE_D_HISTORY_WAR_ROOM` (`BoHocLichSuV5.tsx` · Media Factory v6.0)  
> **Định dạng mũi nhọn:** `SHORT` 9:16 (`55–65 giây` · `150–175 từ` VieNeu-TTS 1.0x) + `LONG` 16:9 (từ tuần 4)  
> **Sứ mệnh biên tập:** Biến lịch sử Việt Nam từ những dòng sách giáo khoa khô khan thành **câu chuyện con người chạm cảm xúc, câu đố mở màn gây tò mò 3 giây, và sa bàn chiến lược chuẩn chính sử**.

---

## 1. Hệ Thống 4 Trụ Cột Nội Dung & Chiến Lược Khai Kênh Mới

| Trụ cột | Tên tiếng Việt | Trọng tâm kể chuyện | Vai trò tăng trưởng |
|---|---|---|---|
| **Pillar 1** | **Nhân vật** (*Characters*) | Chân dung danh nhân bằng xương bằng thịt: nỗi sợ, thế lưỡng nan, bản lĩnh tuổi trẻ, góc nhìn công bằng đa chiều. | Kéo cảm xúc, đồng cảm và bình luận tranh luận văn minh. |
| **Pillar 2** | **Câu chuyện** (*Untold Stories*) | Lát cắt đời thường, bước ngoặt số phận, án oan, luật xưa, lương bổng, thương cảng khiến người xem ngỡ ngàng. | Kéo tỷ lệ xem hết (*Completion Rate* > 75%) và lưu video (*Save*). |
| **Pillar 3** | **Trận chiến** (*Battles*) | Sa bàn chiến thuật `TacticalBattleV5`, thủy văn, hậu cần, tâm lý chiến cổ đại. | Khẳng định chuyên môn, kéo *Replay* và chuyển đổi sang video dài 16:9. |
| **Pillar 4** | **Hào khí Yêu nước** (*Patriotism & Spirit*) | Khoảnh khắc toàn dân đồng lòng, lời thề giữ nước, khí phách bất khuất ngàn năm. | Kéo tỷ lệ chia sẻ (*Share*) và lòng trung thành cộng đồng mạnh nhất. |

### Chiến Lược Khai Kênh 4 Tuần Đầu (Launch Strategy)
- **Tuần 1–2 (Khởi động bằng Nhân vật & Câu chuyện):** **75% Nhân vật & Câu chuyện** + **25% Hào khí Yêu nước** (6/8 tập là Nhân vật & Câu chuyện; 2/8 tập là Hào khí; **0% sa bàn nặng**). Mục tiêu là khiến khán giả *yêu con người và nhớ thương hiệu Bò Sử Gia* trước khi xem bản đồ chiến trận.
- **Tuần 3–4 (Mở khóa Trận chiến):** Đưa **Trụ cột 3 — Trận chiến** (`TacticalBattleV5`) vào lịch đăng, nối trực tiếp từ các nhân vật khán giả vừa xem ở Tuần 1–2 (ví dụ: *Trần Quốc Toản* & *Diên Hồng* → *Vườn không nhà trống 1285*; *Nguyễn Trãi* → *Chi Lăng 1427*; *Bùi Thị Xuân* → *Quang Trung 1789*).
- **Tần suất xuất bản:** **4 Shorts/tuần** (Thứ 2, Thứ 4, Thứ 6, Chủ Nhật · `20:00` GMT+7) đồng bộ YouTube Shorts, TikTok, Facebook Reels.

---

## 2. Công Thức Mở Đầu Độc Quyền: `HistoricalQuoteIntro` + Quote-Quiz 3–5 Giây

Mọi tập của **Bò Học Lịch Sử** bắt buộc mở màn bằng **Interactive Quote-Quiz Opener (0:00–0:05)** để kích hoạt **Active Recall** (não người xem tự động dừng lướt để thử đoán) và kéo bình luận khoe kết quả (*"Đoán ra ngay giây thứ 2!"*):

1. **`0:00 – 0:05` — Beat 1 (`HistoricalQuoteIntro` · Ẩn danh nhân/sự kiện):**
   - Đọc nguyên văn câu nói bất hủ, câu thơ hoặc ca dao **KHÔNG nêu tên nhân vật / sự kiện**.
   - Hỏi ngay: *"Trong ba giây, đố bạn biết câu nói / câu thơ này của ai (hoặc nói về ai)?"*
   - Trên màn hình (`visualProps`): ẩn tác giả thành `quoteAuthor: "— ??? · BẠN CÓ ĐOÁN RA TRONG 3 GIÂY?"`, nền sơn mài tối `#0E0906` + ánh đuốc vàng + tàn lửa bay + triện son `SỬ VIỆT` / `SÁT THÁT`. **Không đặt cameo mascot ở Beat 1.**
   - Ngắt nhịp `[pause 0.8s]` kèm hiệu ứng âm thanh `sfx_cue: "gong_reveal"` hoặc `"boom_subtle"`.
2. **`0:05 – 0:20` — Beat 2–3 (Reveal + Thế lưỡng nan con người):**
   - Lật mở nhân vật/sự kiện ngay giây thứ 5 và đặt họ vào mâu thuẫn sinh tử hoặc định kiến lịch sử.
3. **`0:20 – 0:52` — Beat 4–7 (Bước ngoặt & Sự thật chính sử):**
   - Phân tích bước ngoặt hành động, đối chiếu minh bạch **chính sử vs dã sử** qua trích lục `NewspaperZoom`, bản đồ `GeoMapV5` / `TacticalBattleV5`, và biểu đồ `BarChart`.
4. **`0:52 – 1:05` — Beat 8 (Dư âm cảm xúc & CTA thảo luận):**
   - Kết đọng giá trị vượt thời gian + 1 câu hỏi mở 2 vế văn minh kéo bình luận.

### Ví Dụ Chuẩn Quote-Quiz Cho Cả 4 Trụ Cột

| Trụ cột | Câu mở đầu (`0:00–0:05`, ẩn tên) | Màn hình `quoteAuthor` | Cú lật mở tại Beat 2 (`0:05`) |
|---|---|---|---|
| **1. Nhân vật** (`VH-S11`) | *"Phá cường địch, báo hoàng ân! Trong ba giây, bạn có biết sáu chữ trên lá cờ này là của vị thiếu niên nào không?"* `[pause 0.8s]` | `— ??? · BẠN CÓ ĐOÁN RA TRONG 3 GIÂY?` | `sfx_cue: "gong_reveal"` → **Hoài Văn hầu Trần Quốc Toản (16 tuổi, 1282)** |
| **2. Câu chuyện** (`VH-S13`) | *"Tôi muốn đi ra ngoài, xem họ làm thế nào, rồi trở về giúp đồng bào chúng ta. Trong ba giây, bạn có nhớ câu nói này gắn với bước ngoặt nào không?"* `[pause 0.8s]` | `— ??? · BẠN CÓ ĐOÁN RA TRONG 3 GIÂY?` | `sfx_cue: "boom_subtle"` → **Chàng trai 21 tuổi Nguyễn Tất Thành rời Bến Nhà Rồng (5/6/1911)** |
| **3. Trận chiến** (`VH-S05`) | *"Ngày mười tám trận Chi Lăng thất thế, ngày hai mươi trận Mã Yên cụt đầu. Trong ba giây, bạn có biết danh tướng nào mất mạng ngay ngày đầu vượt biên giới không?"* `[pause 0.8s]` | `— ??? · BẠN CÓ ĐOÁN RA TRONG 3 GIÂY?` | `sfx_cue: "gong_reveal"` → **Tổng chỉ huy nhà Minh Liễu Thăng (Ải Chi Lăng, 1427)** |
| **4. Hào khí Yêu nước** (`VH-S15`) | *"Nên hòa hay nên đánh? Đánh! Muôn người cùng hô một lời, như từ một miệng phát ra. Trong ba giây, bạn có biết tiếng hô ấy vang lên ở hội nghị nào không?"* `[pause 0.8s]` | `— ??? · BẠN CÓ ĐOÁN RA TRONG 3 GIÂY?` | `sfx_cue: "gong_reveal"` → **Hội nghị Diên Hồng (Thăng Long, 1284)** |

---

## 3. Ngữ Pháp Thị Giác (Anti-AI 3-Shot Rhythm) & Định Danh Kênh

Để giữ chất lượng tài liệu điện ảnh (phong cách Vox / Johnny Harris bản sắc Việt), tuyệt đối tránh cảm giác "video AI đại trà":

1. **Nhịp 3 Khung Hình (Anti-AI 3-Shot Rhythm):**
   - **Shot A — Ảnh tư liệu thật toàn màn hình (`ParallaxArchive25D`):** Ảnh di tích, tượng đài, hiện vật Wikimedia Commons tràn viền với Ken Burns chậm + dòng ghi chú nhỏ góc dưới `Nguồn: ...` (khi chưa tải ảnh vẫn tự fallback mượt về nền bản đồ sơn mài qua `visualProps.center`).
   - **Shot B — Bản đồ & Sa bàn sạch (`GeoMapV5` / `TacticalBattleV5`):** Luôn dùng tọa độ kinh vĩ độ thật `[lon, lat]`, **bắt buộc `"showVietnamIslands": true`** hiển thị đầy đủ **Quần đảo Hoàng Sa & Quần đảo Trường Sa**, nhãn 2D giãn cách chống đè chữ (*anti-collision*).
   - **Shot C — Điểm nhấn Hybrid tại Beat cao trào (`NewspaperZoom` / `BarChart` / `storyTakeaway`):** Chỉ dùng trích lục giấy dó *Đại Việt Sử Ký Toàn Thư*, biểu đồ tương quan lực lượng hoặc thanh `storyTakeaway` ở các nút thắt cao trào.
2. **Hệ chữ tiếng Việt chuẩn biên tập:**
   - **Tiêu đề & Câu nói bất hủ:** `Noto Serif` (đậm, trang nghiêm, hỗ trợ trọn bộ dấu tiếng Việt).
   - **Phụ đề động (`KineticCaptionV5`) & Thẻ nội dung:** `Be Vietnam Pro` (rõ nét trên màn hình điện thoại 9:16).
3. **Mascot `BullHost` (`BÒ SỬ GIA`):** Xuất hiện dạng huy hiệu giấy dó viền vàng đồng góc phải từ Beat 2 trở đi với 8 `cow_mood` hợp lệ (`strategist`, `amazed`, `explaining`, `solemn`, `shocked`, `detective`, `calculating`, `skeptical`).
4. **Cấm tuyệt đối:** Không dùng `SplitCompare`, không dùng `annotations` dạng `circle`, không để ký tự `< >` trong caption đăng tải.

---

## 4. Quy Tắc Kiểm Chứng Sử Liệu (Primary-Source Fact-Checking)

1. **Ưu tiên tuyệt đối chính sử & hồ sơ gốc:**
   - Thời Lý – Trần – Lê sơ: ***Đại Việt Sử Ký Toàn Thư*** (Ngô Sĩ Liên & sử thần nhà Lê), ***Khâm Định Việt Sử Thông Giám Cương Mục***.
   - Thời Tây Sơn – Nguyễn: ***Đại Nam Thực Lục***, ***Đại Nam Chính Biên Liệt Truyện***, ***Hoàng Lê Nhất Thống Chí***.
   - Lịch sử cận – hiện đại: Hồ sơ lưu trữ quốc gia (như *Archives Nationales d'Outre-Mer* — sổ lương tàu *Amiral Latouche-Tréville*, tư liệu Bảo tàng Hồ Chí Minh).
2. **Rạch ròi Chính sử vs Dã sử / Giai thoại:**
   - Mọi kịch bản phải có mục **Verified Evidence & Sources (Chính sử vs Dã sử)**.
   - Nếu trích chi tiết truyền thuyết (ví dụ: tuổi đúng 16 của Trần Quốc Toản từ ngọc phả, danh xưng *Tây Sơn Ngũ Phụng Thư* của Bùi Thị Xuân, hay giai thoại *rắn báo oán* quanh án Lệ Chi Viên), **bắt buộc gọi đúng tên là dã sử/truyền thuyết/nhận định sử học**, không bao giờ đánh đồng với chính sử.
   - Đính chính kịp thời các nhầm lẫn phổ biến (ví dụ: *"Đầu thần chưa rơi xuống đất, xin bệ hạ đừng lo!"* là của **Thái sư Trần Thủ Độ năm 1258**, không phải Trần Hưng Đạo năm 1285).
3. **Chuẩn lời đọc TTS (`VieNeu-TTS`):** 150–175 từ tiếng Việt, **100% số đếm, năm tháng, đơn vị viết bằng chữ** (ví dụ: *năm một nghìn hai trăm tám mươi hai*, *mười sáu tuổi*).

---

## 5. Lộ Trình 24 Tập (6 Tập / Trụ Cột — Gắn Trạng Thái Thực Tế)

| Trụ cột | Mã tập | Tiêu đề | Trạng thái |
|---|---|---|---|
| **1. Nhân vật** | `VH-S11` | **Trần Quốc Toản (16 tuổi):** *"Phá cường địch, báo hoàng ân"* & quả cam nát bến Bình Than (1282) | **Launch Wave · Bundle QA PASS** |
| **1. Nhân vật** | `VH-S12` | **Thái sư Trần Thủ Độ:** *"Đầu thần chưa rơi xuống đất"* — Kiến trúc sư 175 năm triều Trần | **Launch Wave · Bundle QA PASS** |
| **1. Nhân vật** | `VH-S14` | **Nữ tướng Bùi Thị Xuân:** Câu ca đất võ & đội tượng binh Tây Sơn bất khuất | **Launch Wave · Scripted** |
| **1. Nhân vật** | `VH-S16` | **Nguyễn Trãi & Án oan Lệ Chi Viên (1442):** *"Đem đại nghĩa để thắng hung tàn"* & 22 năm minh oan | **Launch Wave · Scripted** |
| **1. Nhân vật** | `VH-S17` | **Trạng Trình Nguyễn Bỉnh Khiêm:** Ba lời sấm & chữ "Nhàn" giữa thời loạn | `planned` |
| **1. Nhân vật** | `VH-S18` | **Chu Văn An & Thất Trảm Sớ:** Người thầy dám xin chém bảy quyền thần | `planned` |
| **2. Câu chuyện** | `VH-S13` | **Bến Nhà Rồng (5/6/1911):** Chàng trai 21 tuổi & hai bàn tay phụ bếp tàu Pháp | **Launch Wave · Scripted** |
| **2. Câu chuyện** | `VH-S03` | **Bộ luật Hồng Đức (1483):** Phụ nữ Đại Việt thế kỷ 15 hưởng quyền thừa kế ngang nam giới | `scripted` (đã có) |
| **2. Câu chuyện** | `VH-S08` | **Lương quan triều Nguyễn mua được bao nhiêu vàng?** So với Gen Z hôm nay | `scripted` (đã có) |
| **2. Câu chuyện** | `VH-S09` | **Hội An thế kỷ 17:** Từ "Singapore Đông Nam Á" đến giấc ngủ trăm năm | `scripted` (đã có) |
| **2. Câu chuyện** | `VH-S19` | **Thi Hương – Thi Hội thời xưa:** Tỷ lệ chọi khắc nghiệt hơn cả đại học top đầu | `planned` |
| **2. Câu chuyện** | `VH-S20` | **Trạm dịch hỏa tốc thời Nguyễn:** Mật thư Huế – Hà Nội trong 4 ngày không động cơ | `planned` |
| **3. Trận chiến** | `VH-S01` | **Bạch Đằng (938):** Cú tính thủy triều của Ngô Quyền trong 1 buổi chiều | `ready` (đã có bundle) |
| **3. Trận chiến** | `VH-S05` | **Chi Lăng (1427):** Cái bẫy thung lũng 20 km chém tướng Liễu Thăng | `ready` (đã có bundle) |
| **3. Trận chiến** | `VH-S06` | **Phòng tuyến Như Nguyệt (1077):** Lý Thường Kiệt chặn 30 vạn quân Tống | `scripted` (đã có) |
| **3. Trận chiến** | `VH-S07` | **Quang Trung Tết Kỷ Dậu (1789):** Kỷ luật hành quân thần tốc 5 ngày | `scripted` (đã có) |
| **3. Trận chiến** | `VH-S10` | **Vườn không nhà trống (1285):** Đánh vào dạ dày 50 vạn quân Nguyên Mông | `scripted` (đã có) |
| **3. Trận chiến** | `VH-S02` | **Lý Thường Kiệt (1075):** Đòn đánh phủ đầu sang tận Ung Châu | `scripted` (đã có) |
| **4. Hào khí Yêu nước** | `VH-S15` | **Hội nghị Diên Hồng (1284):** Tiếng hô *"Đánh!"* đồng thanh của các bô lão | **Launch Wave · Scripted** |
| **4. Hào khí Yêu nước** | `VH-S04` | **Vân Đồn – Bạch Đằng (1288):** Trần Khánh Dư & lòng dân đóng cọc giữ nước | `scripted` (đã có) |
| **4. Hào khí Yêu nước** | `VH-S21` | **Bình Ngô Đại Cáo (1428):** Bản tuyên ngôn độc lập vang danh ngàn năm | `planned` |
| **4. Hào khí Yêu nước** | `VH-S22` | **Hai Bà Trưng (40 SCN):** Lời thề sông Hát & ngọn cờ độc lập đầu tiên | `planned` |
| **4. Hào khí Yêu nước** | `VH-S23` | **Trần Bình Trọng (1285):** *"Ta thà làm quỷ nước Nam"* trước lưỡi đao giặc | `planned` |
| **4. Hào khí Yêu nước** | `VH-S24` | **Hịch Tướng Sĩ (1284):** Cú đánh tâm lý khiến cả nước khắc hai chữ "Sát Thát" | `planned` |

> Chi tiết lịch đăng từng ngày trong 4 tuần đầu xem thêm tại [SERIES_PLAN_BO_LICH_SU_4_PILLARS.md](SERIES_PLAN_BO_LICH_SU_4_PILLARS.md).

---

## 6. Lệnh CLI Sản Xuất & Xuất Bản Chuẩn Hóa

Chạy từ thư mục gốc `e:\Video`:

```powershell
# 1. Kiểm duyệt cách ly kênh & schema trước khi render (bắt buộc exit 0)
python pipeline/qa_gate_v5.py ep/vn-history/short/vh-s11-tran-quoc-toan-bop-nat-qua-cam/episode.json
python pipeline/qa_gate_v5.py ep/vn-history/short/vh-s12-tran-thu-do-dau-than-chua-roi-xuong-dat/episode.json

# 2. Render Short 9:16 (tự chạy qa_gate_v5 + VieNeu-TTS + SFX + Cover 9:16)
python pipeline/render_v5.py vh-s11-tran-quoc-toan-bop-nat-qua-cam --mode short9x16 --concurrency 6
python pipeline/render_v5.py vh-s12-tran-thu-do-dau-than-chua-roi-xuong-dat --mode short9x16 --concurrency 6

# 3. Xuất bản đa nền tảng (YouTube Shorts + Facebook Reels + TikTok)
python pipeline/publish_dispatcher.py --channel vn-history --slug vh-s11-tran-quoc-toan-bop-nat-qua-cam
python pipeline/publish_dispatcher.py --channel vn-history --slug vh-s12-tran-thu-do-dau-than-chua-roi-xuong-dat
```
