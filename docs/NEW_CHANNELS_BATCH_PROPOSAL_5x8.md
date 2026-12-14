# Đề Xuất Lô Kịch Bản Sơ Bộ — 8 Kênh Mới × 5 Tập = 40 Chủ Đề

> **Nguyên tắc:**
> - **Không trùng lặp** với toàn bộ kịch bản đã viết trên `origin/main` (`vs-s01..s05`, `vh-s01..s16`, `vl-s01..s06`, `vg-s01..s10`, `vt-s01..s10`, `gh-s01`, `gg-s01..s04`, `gb-s01..s04`).
> - **Đồng bộ câu Hook Sử – Văn:** Cả **`vn-history`** và **`vn-lit`** đều mở đầu Beat 1 (`0:00–0:05`) bằng công thức **Quote-Quiz 3–5 giây (Active Recall)** — đọc trích dẫn kinh điển, ẩn tên tác giả/tác phẩm thành `— ??? · BẠN CÓ ĐOÁN RA TRONG 3 GIÂY?`, rồi lật mở đáp án ở Beat 2.
> - **Cách ly tuyệt đối (`qa_gate_v5.py`):** Cấm `SplitCompare` và `circle` annotations trên mọi kênh; `vn-sport` và 3 kênh Global tuyệt đối không dùng mascot; `vn-teardown` 100% giá vốn/BoM/chuỗi cung ứng (0% tâm lý học).

---

## 1. Sa Bàn 90' (`vn-sport` · Short 9:16 · Giọng Hải Đăng 1.15x · Không Mascot)

### `VS-S06` · Tại sao Chelsea chi hơn 1 tỷ bảng nhưng càng mua càng loạn? Bóc mô hình hợp đồng 8 năm của Todd Boehly
- **Hook (0–5s):** *"Chi hơn một phẩy hai tỷ bảng chỉ trong hai năm nhưng vẫn có giai đoạn trôi tuột khỏi top bốn — rốt cuộc chủ Mỹ Chelsea đang chơi trò chơi gì mà cả Premier League phải báo động?"*
- **Kịch bản sơ bộ:**
  - **Mở:** Nêu nghịch lý chi kỷ lục từ 2022–2024 dưới thời Clearlake Capital / Todd Boehly nhưng đội hình thiếu trục kinh nghiệm.
  - **Thân:** Giải mã luật **khấu hao chuyển nhượng (Amortisation)**: mua cầu thủ 80 triệu bảng ký hợp đồng 8 năm chỉ hạch toán 10 triệu bảng/năm vào sổ sách PSR (trước khi UEFA & PL khóa trần 5 năm); hệ quả là quỹ lương trẻ phình to, phòng thay đồ 40+ cầu thủ và sa bàn thiếu ổn định.
  - **Kết + CTA:** Canh bạc tài chính này là thiên tài lách luật hay quả bom nổ chậm cho 5 năm tới? Bình luận nhé.
- **Khung hình chủ đạo:** `BreakingNews` (Stamford Bridge + Boehly) → `CostBreakdown` (Amortisation 8 năm vs 5 năm) → `BarChart` (Chi tiêu ròng các CLB PL) → `TacticalPitch` (Đội hình xoay tua thiếu trục xương sống) → `SocialBuzz`.

### `VS-S07` · Tại sao Man City mất Rodri là gãy cả hệ thống? Giải mã "tử huyệt số 6" trên sa bàn
- **Hook (0–5s):** *"Một cầu thủ chấn thương mà tỷ lệ thua của nhà vô địch vọt từ chưa tới ba phần trăm lên hơn ba mươi phần trăm — điều gì khiến Rodri không thể thay thế tại Man City?"*
- **Kịch bản sơ bộ:**
  - **Mở:** Đặt số liệu Opta Man City có vs không có Rodri cạnh nhau để tạo cú sốc dữ liệu.
  - **Thân:** Phân tích 3 chức năng chỉ mình Rodri gánh được cùng lúc: (1) thoát pressing một chạm xoay hông 360 độ, (2) kéo Rest-Defense bịt nửa khoảng trống trước 3 trung vệ khi Stones/Akanji dâng cao, (3) chuyền xuyên tuyến phá khối Low Block và dứt điểm tuyến hai.
  - **Kết + CTA:** Một "số 6" hiện đại có quan trọng hơn cả tiền đạo ghi 30 bàn một mùa? Để lại ý kiến bên dưới.
- **Khung hình chủ đạo:** `PlayerStatCard` (Rodri Opta Radar) → `BarChart` (Win% / Losses With vs Without Rodri) → `TacticalPitch` (So sánh Rest-Defense có Rodri vs khoảng trống khi thiếu Rodri) → `LineChart` → `SocialBuzz`.

### `VS-S08` · Lamine Yamal đang phá vỡ đường cong phát triển bóng đá ra sao? So với Messi & Mbappé cùng tuổi
- **Hook (0–5s):** *"Ở tuổi mười bảy, khi đa số cầu thủ còn đá đội trẻ, Lamine Yamal đã nâng cúp Euro và thống trị hành lang phải Barcelona — nhưng đằng sau kỳ tích đó là một rủi ro lịch sử."*
- **Kịch bản sơ bộ:**
  - **Mở:** Đặt cột mốc Euro 2024 (16–17 tuổi) và số phút thi đấu đỉnh cao của Yamal lên bàn cân.
  - **Thân:** Biểu đồ so sánh số phút & đóng góp bàn thắng (G+A) tuổi 17 của Yamal vs Lionel Messi vs Kylian Mbappé; mổ xẻ trên sa bàn cách Yamal nhận bóng sát biên phải rồi ngoặt lòng chân trái vào half-space; cảnh báo bài học quá tải phút thi đấu từ Pedri & Ansu Fati.
  - **Kết + CTA:** Yamal sẽ chạm đỉnh Messi hay Barcelona cần phanh lại để bảo vệ đôi chân này?
- **Khung hình chủ đạo:** `BreakingNews` (Yamal) → `BarChart` (So sánh phút đá & G+A ở tuổi 17) → `TacticalPitch` (Bản đồ nhiệt & đường chạy cắt trong hành lang phải) → `DramaQuote` (Áp lực lịch thi đấu 60+ trận/năm) → `SocialBuzz`.

### `VS-S09` · Nghịch lý VAR & Việt vị bán tự động: Vì sao càng công nghệ cao, Ngoại hạng Anh càng tranh cãi?
- **Hook (0–5s):** *"Có gần hai mươi máy quay, có trí tuệ nhân tạo vẽ vạch từng milimét, vậy mà cuối tuần nào Ngoại hạng Anh cũng nổ ra bão chỉ trích trọng tài — vấn đề nằm ở đâu?"*
- **Kịch bản sơ bộ:**
  - **Mở:** Dẫn lại các pha hủy bàn thắng vì việt vị "móng tay / đầu vai" 2cm và các lỗi bàn tay gây ức chế.
  - **Thân:** Giải thích nút thắt kỹ thuật: tốc độ khung hình 50fps tạo sai số điểm chạm bóng (~10–15cm di chuyển giữa 2 frame), trong khi tiêu chuẩn *"rõ ràng và hiển nhiên"* (clear & obvious) lại giao cho cảm tính con người trong phòng Stockley Park. So sánh quy trình minh bạch của Semi-Automated Offside (SAOT).
  - **Kết + CTA:** Bạn muốn giữ VAR chặt từng milimét hay chỉ dùng VAR cho lỗi nghiêm trọng trên 10cm?
- **Khung hình chủ đạo:** `NewspaperZoom` (Biên bản Stockley Park / PGMOL) → `LineChart` (Thời gian trễ trung bình mỗi pha check VAR) → `TacticalPitch` (Minh họa sai số 1 frame khi chuyền bóng) → `SocialBuzz`.

### `VS-S10` · Real Madrid & "Ma thuật Champions League": Ăn may hay công thức lạnh máu?
- **Hook (0–5s):** *"Bị ép sân suốt tám mươi lăm phút, chỉ số bàn thắng kỳ vọng thua một nửa đối thủ, vậy mà Real Madrid vẫn lội ngược dòng hết năm này qua năm khác — đó không phải ăn may."*
- **Kịch bản sơ bộ:**
  - **Mở:** Phá định kiến "Real Madrid chỉ nhờ rùa C1" bằng chuỗi lội ngược dòng liên tiếp trước PSG, Chelsea, Man City, Bayern.
  - **Thân:** Mổ xẻ 3 trụ cột chiến thuật: (1) cấu trúc *"Relationism"* thả tự do tam giác cánh trái + trung lộ thay vì đóng khung vị trí cứng nhắc, (2) thể lực & nhân sự dự bị tốc độ cao tung vào phút 65–75 đánh vào sự mất tập trung chuyển trạng thái của đối thủ, (3) tâm lý không sụp đổ khi bị dẫn trước (*"90 minutes at the Bernabéu is a very long time"*).
  - **Kết + CTA:** Trong bóng đá đỉnh cao, hệ thống chặt chẽ kiểu Pep hay bản lĩnh thích nghi kiểu Ancelotti/Real đáng sợ hơn?
- **Khung hình chủ đạo:** `DramaQuote` (Juanito / Bernabéu quote) → `ParallaxArchive25D` (Santiago Bernabéu) → `TacticalPitch` (Tam giác hoán đổi cánh trái + đòn kết liễu phút 80+) → `BarChart` (Tỷ lệ chuyển hóa xG knockout C1) → `SocialBuzz`.

---

## 2. Bò Học Lịch Sử (`vn-history` · Short 9:16 · Minh Đức 1.04x · Quote-Quiz 3–5s + BullHost Cameo)

### `VH-S17` · Trạng Trình Nguyễn Bỉnh Khiêm: Ba lời sấm thay đổi cục diện Trịnh – Nguyễn và chữ "Nhàn" giữa thời loạn
- **Hook Quote-Quiz (0–5s):** *"Hoành Sơn nhất đái, vạn đại dung thân! Trong ba giây, đố bạn câu sấm truyền bốn chữ mở đường cho cả dải đất Đàng Trong này là của ai? [pause 0.8s]"* (Màn hình ẩn tác giả `— ???`).
- **Kịch bản sơ bộ:**
  - **Mở (Reveal):** Lật mở Trạng Trình Nguyễn Bỉnh Khiêm (1491–1585) và lời khuyên gửi Nguyễn Hoàng năm 1558.
  - **Thân:** Dẫn chính sử (*Đại Việt Sử Ký Toàn Thư*, *Đại Nam Thực Lục*): Vì sao một Trạng nguyên làm quan triều Mạc xin về ở ẩn ở Am Bạch Vân lại được cả nhà Lê, Mạc, Trịnh, Nguyễn hỏi kế? Giải mã góc nhìn địa chính trị phía sau câu *"Hoành Sơn nhất đái"* (dựa dãy Hoành Sơn tiến vào Thuận Hóa – Quảng Nam) vs truyền thuyết dân gian *"Sấm Trạng Trình"*.
  - **Kết + CTA:** Theo bạn, điều gì khiến một trí thức chọn lui về ở ẩn vẫn có ảnh hưởng xuyên suốt trăm năm?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (`HistoricalQuoteIntro`) → `GeoMapV5` (Dãy Hoành Sơn → Thuận Hóa, `showVietnamIslands: true`) → `NewspaperZoom` (Chính sử) → `ParallaxArchive25D` (Đền Trạng Trình Hải Phòng).

### `VH-S18` · Chu Văn An & Thất Trảm Sớ: Người thầy dám xin chém bảy quyền thần giữa triều nhà Trần
- **Hook Quote-Quiz (0–5s):** *"Dâng sớ xin chém đầu bảy kẻ quyền thần nịnh hót ngay trước mặt vua, bất chấp tính mạng. Trong ba giây, bạn có nhớ vị Quốc tử giám Tư nghiệp ấy là ai không? [pause 0.8s]"*
- **Kịch bản sơ bộ:**
  - **Mở (Reveal):** Lật mở Chu Văn An (1292–1370) thời vua Trần Dụ Tông giữa giai đoạn triều Trần bắt đầu suy thoái.
  - **Thân:** Nêu bối cảnh chính sử (*Toàn Thư*): Khi vua ăn chơi xa xỉ, nịnh thần lộng hành, Chu Văn An từng dạy học ở làng Huỳnh Cung rồi giữ chức Tư nghiệp Quốc Tử Giám dám dâng *Thất Trảm Sớ*; vua không nỡ giết nhưng cũng không nghe → ông lập tức cởi mũ từ quan về núi Phượng Hoàng (Chí Linh).
  - **Kết + CTA:** Hành động từ quan của Chu Văn An là bất lực hay là bài học khí tiết đắt giá nhất của người làm thầy?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (`HistoricalQuoteIntro`) → `GeoMapV5` (Thăng Long → Núi Phượng Hoàng, Chí Linh) → `NewspaperZoom` (*Đại Việt Sử Ký Toàn Thư* — Thất Trảm Sớ) → `ParallaxArchive25D` (Văn Miếu Quốc Tử Giám).

### `VH-S22` · Hai Bà Trưng (40 SCN): Lời thề sông Hát và cuộc khởi nghĩa giành độc lập đầu tiên sau Bắc thuộc
- **Hook Quote-Quiz (0–5s):** *"Một xin rửa sạch nước thù, hai xin đem lại nghiệp xưa họ Hùng! Trong ba giây, bạn có biết lời thề vang vọng từ cửa sông Hát năm bốn mươi sau Công nguyên là của ai không? [pause 0.8s]"*
- **Kịch bản sơ bộ:**
  - **Mở (Reveal):** Lật mở Hai Bà Trưng (Trưng Trắc – Trưng Nhị) tại Hát Môn năm 40 SCN.
  - **Thân:** Đối chiếu chính sử (*Hậu Hán Thư*, *Toàn Thư*): Từ vụ Thái thú Tô Định hà khắc giết Thi Sách, Hai Bà Trưng dựng cờ đánh chiếm 65 thành trì vùng Lĩnh Nam, xưng Vương đóng đô tại Mê Linh suốt 3 năm (40–43 SCN); phân biệt rõ chính sử về 65 thành vs sử thi dân gian *Thiên Nam Ngữ Lục*.
  - **Kết + CTA:** Vì sao suốt gần hai nghìn năm, Hai Bà Trưng vẫn là biểu tượng đầu tiên mỗi khi nhắc tới chủ quyền dân tộc?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (`HistoricalQuoteIntro`) → `GeoMapV5` (Sông Hát → Mê Linh & phạm vi 65 thành) → `TacticalBattleV5` (Mũi tiến công qua Luy Lâu) → `NewspaperZoom` (Sử liệu đối chiếu).

### `VH-S23` · Trần Bình Trọng (1285): "Ta thà làm quỷ nước Nam" trước lưỡi đao quân Nguyên
- **Hook Quote-Quiz (0–5s):** *"Ta thà làm quỷ nước Nam, chứ không thèm làm vương đất Bắc! Trong ba giây, bạn có biết vị danh tướng bị giặc bắt năm một nghìn hai trăm tám mươi lăm đã thốt lên câu này là ai không? [pause 0.8s]"*
- **Kịch bản sơ bộ:**
  - **Mở (Reveal):** Lật mở Bảo Nghĩa hầu Trần Bình Trọng — người chặn hậu cho vua Trần rút quân đầu năm 1285.
  - **Thân:** Trình bày diễn biến trận bãi Thiên Mạc (sông Hồng): giữ vững chốt chặn giúp triều đình bảo toàn lực lượng rút về Thiên Trường – Thanh Hóa, rồi sa vào tay Thoát Hoan; kẻ địch dùng tước vương đất Bắc mua chuộc nhưng ông khước từ dứt khoát và hy sinh, được truy phong Bảo Nghĩa vương (*Toàn Thư*).
  - **Kết + CTA:** Một trận chặn hậu đổi lấy sinh mệnh cả triều đình — theo bạn sức nặng của câu nói ấy nằm ở lời chữ hay ở hành động?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (`HistoricalQuoteIntro`) → `TacticalBattleV5` (Bãi Thiên Mạc — Sông Hồng 1285) → `NewspaperZoom` (*Toàn Thư* 1285) → `ParallaxArchive25D` (Đền thờ & triện son).

### `VH-S24` · Hịch Tướng Sĩ (1284): Cú đánh tâm lý học vĩ đại khiến cả dân tộc khắc hai chữ "Sát Thát"
- **Hook Quote-Quiz (0–5s):** *"Dẫu cho trăm thân này phơi ngoài nội cỏ, nghìn xác này gói trong da ngựa, ta cũng vui lòng! Trong ba giây, bạn có biết áng thiên cổ hùng văn nào mở đầu bằng tinh thần ấy không? [pause 0.8s]"*
- **Kịch bản sơ bộ:**
  - **Mở (Reveal):** Lật mở Quốc công Tiết chế Trần Hưng Đạo và bài *Dụ chư tì tướng hịch văn* trước cuộc kháng chiến lần 2 (1284–1285).
  - **Thân:** Giải mã cấu trúc tâm lý chiến của Trần Hưng Đạo: không mắng chửi suông, ông đặt mình ngang hàng chiến hào với binh sĩ (*"cùng một áo một cơm"*), chỉ thẳng thói vui chơi chọi gà cờ bạc khi nguy cơ mất nước kề cổ, rồi đưa cuốn sách *Binh thư yếu lược* làm lối thoát hành động → toàn quân tự thích chữ **"Sát Thát"** vào cánh tay.
  - **Kết + CTA:** Bài hịch 740 năm trước dạy chúng ta điều gì về nghệ thuật lãnh đạo khi tập thể đang mất tinh thần?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (`HistoricalQuoteIntro`) → `NewspaperZoom` (Bản văn Hịch Tướng Sĩ & chữ *Sát Thát*) → `BarChart` (Tương quan tinh thần & lực lượng 1284) → `TacticalBattleV5`.

---

## 3. Bò Học Văn (`vn-lit` · Short 9:16 · VieNeu-TTS 1.0x · Literary Quote-Quiz 3–5s + BullHost Cameo)

### `VL-S07` · Tắt Đèn (Ngô Tất Tố): Sưu thuế 2 đồng 7 hào năm 1939 nặng cỡ nào mà chị Dậu phải bán cả con lẫn chó?
- **Hook Quote-Quiz (0–5s):** *"Mày trói ngay chồng bà đi, bà cho mày xem! Trong ba giây, đố bạn câu phản kháng nổi tiếng này nằm trong tác phẩm nào của văn học hiện thực? [pause 0.8s]"*
- **Kịch bản sơ bộ:**
  - **Mở (Reveal):** Lật mở *Tắt Đèn* (Ngô Tất Tố, đăng báo *Việt Nữ* 1937, in sách 1939) & hình ảnh chị Dậu quật ngã cai lệ.
  - **Thân:** Bóc số liệu thuế thân Đông Dương: suất đinh 2 đồng 7 hào cộng phụ thu có vẻ nhỏ, nhưng giá thóc bấy giờ chỉ vài hào một thúng, tiền công nhật nông dân vài xu/ngày — nghĩa là một suất sưu nuốt gọn cả tháng lao động cực nhọc, buộc nhà nghèo bán đàn chó con, bán cả cái Tý 7 tuổi lấy 1 đồng bạc rồi chạy trong đêm tối *"tối như mực và như cái tiền đồ của chị"*.
  - **Kết + CTA:** Đọc *Tắt Đèn* ở tuổi trưởng thành, câu nào khiến bạn thấy nghẹn hơn cả đoạn đánh cai lệ?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (`Quote-Quiz` + bìa sách cổ 1939) → `CostBreakdown` / `BarChart` (Thuế thân 2đ7 vs thu nhập công nhật 1939) → `NewspaperZoom` (Trích đoạn đêm tối cuối truyện) → `KenBurnsPhoto`.

### `VL-S08` · Đời Thừa (Nam Cao): Cơn ác mộng "chết mòn vì cơm áo" của người trẻ từng mơ viết kiệt tác
- **Hook Quote-Quiz (0–5s):** *"Nghệ thuật không cần phải là ánh trăng lừa dối, nghệ thuật chỉ có thể là tiếng đau khổ kia thoát ra từ những kiếp lầm than! Trong ba giây, bạn có biết nhân vật nào đã tự dằn vặt bằng câu tuyên ngôn này không? [pause 0.8s]"*
- **Kịch bản sơ bộ:**
  - **Mở (Reveal):** Lật mở nhân vật Hộ trong truyện ngắn *Đời Thừa* (Nam Cao, 1943).
  - **Thân:** Soi hồ sơ tâm thế người đi làm tuổi 25–30: Hộ từng ôm khát vọng viết tác phẩm để đời, nhưng gánh nặng tiền nhà, tiền sữa cho vợ con đẩy anh vào viết báo thuê cẩu thả ("văn chương hạ giới rẻ như bèo"), rồi sinh ra dằn vặt, say xỉn, tự ghê tởm chính mình khi đánh mất lý tưởng ban đầu.
  - **Kết + CTA:** Giữa ước mơ làm việc để tự hào và áp lực hóa đơn hàng tháng, bạn có từng thấy bóng dáng của Hộ trong mình?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (`Quote-Quiz`) → `NewspaperZoom` (Bản in 1943 + dòng gạch chân mực đỏ *"chết mòn"*) → `LineChart` (Đường cong khát vọng vs áp lực mưu sinh) → `KenBurnsPhoto`.

### `VL-S09` · Chiếc Thuyền Ngoài Xa (Nguyễn Minh Châu): Vì sao bức ảnh đẹp nhất lại giấu một sự thật bạo hành?
- **Hook Quote-Quiz (0–5s):** *"Một cảnh đắt trời cho, đẹp như một bức tranh mực tàu của một danh họa thời cổ! Trong ba giây, bạn có nhớ bức ảnh vừa đẹp tuyệt đối vừa đau đớn ấy nằm trong tác phẩm nào không? [pause 0.8s]"*
- **Kịch bản sơ bộ:**
  - **Mở (Reveal):** Lật mở nhiếp ảnh gia Phùng trong *Chiếc Thuyền Ngoài Xa* (Nguyễn Minh Châu, 1983).
  - **Thân:** Phân tích 2 lớp khung hình: từ xa qua ống kính là bình minh sương biển hoàn hảo; nhưng khi chiếc thuyền tiến sát bờ, bước ra là trận đòn roi tàn bạo của người đàn ông với người vợ cam chịu để giữ chỗ dựa mưu sinh trên biển cho đàn con tại tòa án huyện → bài học về góc nhìn đa chiều (*bản chất không nằm ở bề mặt thẩm mỹ*).
  - **Kết + CTA:** Ngoài đời thật hay trên mạng xã hội hôm nay, có bao nhiêu "chiếc thuyền ngoài xa" trông lấp lánh từ xa nhưng đầy vết xước khi lại gần?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (`Quote-Quiz`) → `KenBurnsPhoto` (Thuyền đánh cá biển miền Trung trong sương) → `NewspaperZoom` (Trích lời người đàn bà tại tòa án huyện) → `BarChart` (Khung khoảng cách: Thẩm mỹ vs Sự thật).

### `VL-S10` · Hai Đứa Trẻ (Thạch Lam): Chuyến tàu đêm qua phố huyện và nỗi sợ "mắc kẹt ở nơi không tương lai"
- **Hook Quote-Quiz (0–5s):** *"Chuyến tàu đêm rầm rộ đi qua phố huyện, để lại đốm than đỏ bay tung lên rồi mất hút vào bóng tối! Trong ba giây, đố bạn hình ảnh đoàn tàu ấy thuộc về truyện ngắn nào? [pause 0.8s]"*
- **Kịch bản sơ bộ:**
  - **Mở (Reveal):** Lật mở *Hai Đứa Trẻ* (Thạch Lam, *Nắng trong vườn*, 1938) cùng hai chị em Liên – An.
  - **Thân:** Đọc lại bằng trải nghiệm tuổi 22+: cả phố huyện sống lặp đi lặp lại trong bóng tối tù đọng (chị Tí, bác phở Siêu, gia đình bác xẩm), cố thức khuya không để bán thêm hàng mà chỉ để nhìn 30 giây ánh sáng rực rỡ của chuyến tàu từ Hà Nội đi qua — ký ức về một cuộc đời từng sáng hơn trước khi bị cuốn vào vòng lặp nhỏ hẹp.
  - **Kết + CTA:** "Chuyến tàu đêm" mà bạn cố thức đợi để không bị mắc kẹt trong vùng an toàn tù túng hiện nay là gì?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (`Quote-Quiz` + ga tàu Đông Dương thập niên 1930) → `KenBurnsPhoto` (Phố huyện chạng vạng) → `NewspaperZoom` (Trích đoạn đoàn tàu 1938) → `LineChart` (Nhịp ánh sáng 30s giữa màn đêm phố huyện).

### `VL-S11` · Lão Hạc (Nam Cao): Vì sao Lão Hạc thà ăn bả chó tự sát chứ nhất quyết không đụng vào mảnh vườn của con?
- **Hook Quote-Quiz (0–5s):** *"Cậu Vàng đi đời rồi, ông giáo ạ! Trong ba giây, bạn có nhớ câu nói cười mà như mếu ấy vang lên trong truyện ngắn kinh điển nào không? [pause 0.8s]"*
- **Kịch bản sơ bộ:**
  - **Mở (Reveal):** Lật mở Lão Hạc (Nam Cao, *Tiểu Thuyết Thứ Bảy*, 1943) và 3 đồng bạc trắng gửi ông giáo.
  - **Thân:** Giải mã 2 tầng bi kịch: (1) Lão Hạc không "khùng vì chó" — bán cậu Vàng là cắt đứt sợi dây tình cảm cuối cùng thay con trai đi phu đồn điền cao su, (2) lý do gửi trọn văn tự 3 sào vườn và tiền làm ma trước khi ăn bả chó: giữ vẹn **tư cách làm người không vay mượn** và để lại tài sản tối thiểu cho con trai kịp lấy vợ khi trở về.
  - **Kết + CTA:** Điều gì khiến câu chuyện của Lão Hạc hơn tám mươi năm sau vẫn làm người lớn rưng rưng khi đọc lại?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (`Quote-Quiz`) → `NewspaperZoom` (Trích đoạn *"Cậu Vàng đi đời rồi"*) → `CostBreakdown` (Tài sản gửi ông giáo: 3 sào vườn + 30 đồng bạc lo ma) → `KenBurnsPhoto`.

---

## 4. Bò Học Địa Lý (`vn-geo` · Short 9:16 · Giọng Bò Học Tâm Lý 1.12x · BullHost Cameo)

### `VG-S11` · Vì sao máy bay thương mại gần như KHÔNG BAO GIỜ bay ngang qua cao nguyên Tây Tạng?
- **Hook (0–5s):** *"Nhìn trên Google Maps đường bay thẳng nhất từ châu Âu về Đông Á đi thẳng qua Tây Tạng — vậy mà 99% máy bay lại bẻ lái né hoàn toàn vùng đất này."*
- **Kịch bản sơ bộ:**
  - **Mở:** Vẽ đường thẳng Great Circle đụng khối cao nguyên Tây Tạng trên bản đồ `GeoMapV5`.
  - **Thân:** 3 lý do hàng không chí tử: (1) độ cao trung bình 4.500m → nếu cabin mất áp suất, máy bay không thể hạ xuống 3.000m an toàn trong 15 phút oxy mặt nạ mà không đâm núi, (2) nhiễu động dòng tia (CAT) cực mạnh quanh dãy Himalaya, (3) gần như không có sân bay dự bị đủ dài cho máy bay thân rộng hạ cánh khẩn cấp.
  - **Kết + CTA:** Bạn từng để ý trên bản đồ chuyến bay máy bay vòng né khu vực này chưa?
- **Khung hình chủ đạo:** `GeoMapV5` (Đường bay né cao nguyên Tây Tạng, `showVietnamIslands: true`) → `MapLibre3DFlyover` (Địa hình 4.500m Himalaya) → `BarChart` (Độ cao mặt đất 4.500m vs trần oxy khẩn cấp 3.000m) → `KenBurnsPhoto`.

### `VG-S12` · Dãy Bạch Mã & Đèo Hải Vân: Bức tường núi chia đôi thời tiết Việt Nam thế nào?
- **Hook (0–5s):** *"Chỉ cần chạy xe mười phút qua hầm Hải Vân, bạn có thể đi từ trời mưa rét mười tám độ sang nắng chang chang ba mươi hai độ — một dãy núi đã chia đôi khí hậu cả nước."*
- **Kịch bản sơ bộ:**
  - **Mở:** Đặt vĩ độ 16° Bắc tại ranh giới Huế – Đà Nẵng lên bản đồ địa hình Việt Nam.
  - **Thân:** Dãy Bạch Mã ăn ngang ra sát Biển Đông tạo thành bức tường chắn vật lý: vào mùa đông, gió mùa Đông Bắc thổi qua vịnh Bắc Bộ mang hơi ẩm bị chặn lại ở sườn Bắc (gây mưa phùn, rét Huế), còn sườn Nam bên Đà Nẵng hưởng gió vượt núi ấm và khô hơn rõ rệt.
  - **Kết + CTA:** Bạn đã từng tự mình trải nghiệm cú đổi thời tiết "trong hầm mưa, ngoài hầm nắng" ở Hải Vân chưa?
- **Khung hình chủ đạo:** `GeoMapV5` (Trục Bạch Mã – Hải Vân, `showVietnamIslands: true`) → `MapLibre3DFlyover` (Bay dọc sườn núi đâm thẳng ra biển) → `ParallaxArchive25D` (Ảnh thật Đèo Hải Vân) → `BarChart` (Nhiệt độ & lượng mưa Huế vs Đà Nẵng mùa đông).

### `VG-S13` · 99% Internet bạn đang lướt không đi qua vệ tinh — mà nằm dưới sợi cáp quang biển to bằng ống nước
- **Hook (0–5s):** *"Mỗi lần cá mập hay tàu biển làm đứt cáp là cả triệu người kêu trời mạng lag — nhưng ít ai biết hơn chín mươi chín phần trăm dữ liệu thế giới đi qua vài sợi dây mỏng manh dưới đáy đại dương."*
- **Kịch bản sơ bộ:**
  - **Mở:** Phá ngộ nhận phổ biến về "Internet chạy qua vệ tinh".
  - **Thân:** So sánh độ trễ & băng thông vệ tinh vs cáp quang biển (~đường kính chỉ như ống tưới cây dù bọc lớp thép bảo vệ); hiển thị bản đồ 5–6 tuyến cáp quang biển huyết mạch kết nối Việt Nam (AAG, APG, AAE-1, IA, ADC/SJC2) đi qua Biển Đông hướng Singapore – Hong Kong – Mỹ.
  - **Kết + CTA:** Theo bạn tương lai vệ tinh quỹ đạo thấp có thay thế nổi cáp quang dưới đáy biển không?
- **Khung hình chủ đạo:** `GeoMapV5` (Các tuyến cáp quang biển Việt Nam & Singapore, `showVietnamIslands: true`) → `KenBurnsPhoto` (Tàu rải cáp & lõi sợi quang) → `BarChart` (99% cáp biển vs <1% vệ tinh) → `ParallaxArchive25D`.

### `VG-S14` · Tại sao Hà Nội có mùa nồm "sàn nhà đổ mồ hôi" còn Sài Gòn thì không bao giờ?
- **Hook (0–5s):** *"Quần áo phơi một tuần không khô, tường gạch men chảy nước tong tỏng — vì sao chỉ miền Bắc có mùa nồm ẩm kinh dị mỗi tháng hai đến tháng tư, còn miền Nam thì tuyệt nhiên không?"*
- **Kịch bản sơ bộ:**
  - **Mở:** Khung cảnh sàn nhà ẩm ướt đặc trưng miền Bắc tháng 2–3 âm lịch.
  - **Thân:** Giải mã cơ chế điểm sương: cuối mùa đông, mặt đất và tường nhà miền Bắc đang lạnh ở mức 15–18°C; bất ngờ khối không khí ẩm từ biển thổi vào (độ ẩm >85–90%, nhiệt độ cao hơn) gặp nền nhà lạnh liền ngưng tụ thành nước — còn Sài Gòn nền nhà quanh năm ấm nên không xảy ra chênh lệch điểm sương âm.
  - **Kết + CTA:** Team miền Bắc thích bật hút ẩm hay đội miền Nam nghe xong thấy biết ơn nắng gió phương Nam?
- **Khung hình chủ đạo:** `GeoMapV5` (Luồng gió ẩm Vịnh Bắc Bộ thổi vào đồng bằng sông Hồng) → `KenBurnsPhoto` → `BarChart` (Chênh lệch nhiệt độ nền nhà vs điểm sương) → `ParallaxArchive25D`.

### `VG-S15` · Kênh đào Panama đang cạn nước: Nghịch lý con kênh nối hai đại dương nhưng phải dùng... nước mưa!
- **Hook (0–5s):** *"Nối thẳng Đại Tây Dương với Thái Bình Dương nhưng tàu container vẫn phải xếp hàng chờ hàng tuần vì thiếu nước — nghe vô lý nhưng kênh đào Panama thực sự chạy bằng nước mưa!"*
- **Kịch bản sơ bộ:**
  - **Mở:** Hình ảnh tàu Panamax xếp hàng tại cửa âu tàu Panama.
  - **Thân:** Giải thích cao trình địa hình: tàu phải nâng lên hồ nhân tạo Gatun cao 26 mét so với mực nước biển qua 3 bậc âu tàu; mỗi lượt một con tàu đi qua ngốn hơn 200 triệu lít nước ngọt chảy tuột ra biển — nên khi El Niño gây hạn hán, hồ Gatun tụt đáy và lưu lượng thương mại toàn cầu lập tức tắc nghẽn.
  - **Kết + CTA:** Nếu kênh Panama tiếp tục thiếu nước ngọt, tuyến hàng hải toàn cầu sẽ dịch chuyển về đâu?
- **Khung hình chủ đạo:** `GeoMapV5` (Eo đất Panama & hồ Gatun) → `MapLibre3DFlyover` (Cao trình 26m 3 bậc âu tàu) → `BarChart` (Lượt tàu qua kênh bình thường vs giai đoạn hạn) → `KenBurnsPhoto`.

---

## 5. Bò Bóc Giá (`vn-teardown` · Short 9:16 · Giọng Hải Đăng 1.13x · BullHost Cameo · 100% BoM/COGS, 0% Tâm lý học)

### `VT-S11` · Hộp bánh trung thu khách sạn 5 sao 1,8 triệu: Giá nhân bánh bao nhiêu, vỏ hộp sơn mài bao nhiêu?
- **Hook (0–5s):** *"Một hộp bốn cái bánh trung thu khách sạn năm sao giá một triệu tám trăm nghìn — bóc tách từng gram nhân hạt sen và lớp vỏ hộp, bạn sẽ sốc khi thấy tiền bánh chiếm chưa tới một phần năm."*
- **Kịch bản sơ bộ:**
  - **Mở:** Ảnh cận hộp bánh trung thu cao cấp vs mức giá 1,8 triệu đồng/hộp 4 bánh (~600g).
  - **Thân:** Tách `ExplodedLayer` 5 lớp: nhân hạt sen/trứng muối + bột đường + gia công OEM (~90–140K cho 4 chiếc), hộp cứng ép kim/sơn mài có khay nhung + túi giấy + thiệp (~160–240K), chiết khấu B2B & phí phân phối sảnh khách sạn/VAT (~35–45%) → biên lãi gộp ~60–68%.
  - **Kết + CTA:** Với bảng giá vốn này, bạn trả tiền cho vị bánh hay cho chiếc vỏ hộp đi biếu đối tác?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (Hộp bánh thật) → `ExplodedLayer` (5 lớp: nhân bánh, vỏ nướng, khay lót, hộp cứng ép kim, túi) → `CostBreakdown` (Nguyên liệu OEM vs Bao bì vs Chiết khấu & Margin) → `BarChart`.

### `VT-S12` · Gọng kính thời trang 5 triệu trong TTTM: Tách nhựa Acetate, bản lề Titan và biên lãi gộp 70%
- **Hook (0–5s):** *"Một chiếc gọng kính nhựa nặng chưa tới hai mươi gam treo giá năm triệu đồng trong trung tâm thương mại — mở bảng giá xuất xưởng của ngành mắt kính toàn cầu, sự thật nằm ở hai yếu tố."*
- **Kịch bản sơ bộ:**
  - **Mở:** Đặt gọng kính hiệu 5 triệu lên cân tiểu ly (18–24g).
  - **Thân:** Tách `ExplodedLayer` linh kiện: tấm Cellulose Acetate + dây lõi thép càng kính + bản lề đúc 5 chấu (~120–250K FOB xưởng Ý/Thâm Quyến cho phân khúc tầm trung-cao), chi phí bản quyền tên thương hiệu thời trang (licensing fee 8–12%), mặt bằng gian hàng TTTM (18–25% doanh thu) + nhân sự đo khúc xạ + tồn kho mẫu mã. Tham chiếu báo cáo công khai EssilorLuxottica biên lãi gộp ~63–65% toàn tập đoàn.
  - **Kết + CTA:** Lần tới đổi kính, bạn ưu tiên trả tiền cho tròng kính quang học hay logo trên càng kính?
- **Khung hình chủ đạo:** `KenBurnsPhoto` (Gọng kính acetate) → `ExplodedLayer` (Càng thép, bản lề, đệm mũi, gọng acetate) → `CostBreakdown` (FOB xưởng vs Licensing & Mặt bằng TTTM vs Lãi gộp) → `BarChart`.

### `VT-S13` · Bình giữ nhiệt Inox 304 giá 1,1 triệu: Lớp chân không hai thành & giá FOB xưởng gia công
- **Hook (0–5s):** *"Chiếc bình giữ nhiệt thép không gỉ đang gây sốt mạng xã hội bán một triệu mốt, trong khi một chiếc bình inox ba lẻ bốn tương tự chỉ hai trăm nghìn — khác nhau ở đâu trên dây chuyền?"*
- **Kịch bản sơ bộ:**
  - **Mở:** Cắt đôi hình ảnh bình giữ nhiệt 2 lớp.
  - **Thân:** Tách `ExplodedLayer` cấu trúc công nghiệp: vỏ ngoài Inox 304 (0,4–0,5mm) + lớp mạ đồng phản xạ nhiệt bên trong + buồng rút chân không + lõi trong Inox 304/316 + nắp nhựa PP & gioăng silicone + sơn tĩnh điện chống xước. Tổng giá FOB xuất xưởng hàng chuẩn loại tốt thường ~110–180K/chiếc; phần chênh lệch nằm ở thuế nhập khẩu, vận chuyển cồng kềnh theo thể tích, phí đại lý phân phối 35–40% và marketing.
  - **Kết + CTA:** Ở mức giá vốn đó, chênh lệch độ dày thép và lớp mạ đồng có xứng đáng với mức giá hơn một triệu không?
- **Khung hình chủ đạo:** `ParallaxArchive25D` → `ExplodedLayer` (Nắp PP, gioăng, lõi 304, lớp mạ đồng, vỏ ngoài) → `CostBreakdown` (FOB vật liệu & hút chân không vs Logistics/Kênh bán) → `BarChart`.

### `VT-S14` · Củ sạc nhanh GaN 65W giá 750K vs sạc thường 180K: Mở mạch xem chip Gallium Nitride đắt hơn bao nhiêu?
- **Hook (0–5s):** *"Cùng ghi công suất sáu mươi lăm oát nhưng củ sạc GaN bé bằng nửa củ sạc cũ và đắt gấp bốn lần — mổ bảng mạch bên trong để xem linh kiện nào ngốn tiền thật."*
- **Kịch bản sơ bộ:**
  - **Mở:** So sánh kích thước & trọng lượng củ sạc GaN 65W vs sạc Silicon cũ.
  - **Thân:** Tách `ExplodedLayer` bo mạch (BoM ước tính ngành nguồn): bóng bán dẫn Silicon truyền thống thay bằng **IC chuyển mạch Gallium Nitride (GaN)** chịu tần số cao (~1,5–2,5 USD đắt hơn nhiều lần MOSFET thường), biến áp phẳng nhỏ gọn hơn, lớp keo tản nhiệt potting resin, chip giao thức PD 3.0 / PPS và chứng nhận an toàn UL/CE. Tổng BoM xuất xưởng chỉ ~160–220K nhưng đóng góp ~45–55% mức giá bán lẻ khi cộng phí sàn TMĐT & bảo hành đổi mới.
  - **Kết + CTA:** Bạn chọn đầu tư củ sạc GaN nhỏ gọn mang đi làm hay sạc thường tiết kiệm cho bàn cố định?
- **Khung hình chủ đạo:** `KenBurnsPhoto` (Mổ bo mạch củ sạc) → `ExplodedLayer` (Chip GaN, biến áp phẳng, keo tản nhiệt, chip PD) → `CostBreakdown` (BoM linh kiện GaN vs Silicon cũ) → `BarChart`.

### `VT-S15` · Bát phở sân bay 180 nghìn vs phở phố 50 nghìn: Tách giá thịt bò, bánh phở & phí mặt bằng nhà ga
- **Hook (0–5s):** *"Cùng một tô phở bò chín nạm, ngoài phố bán năm mươi nghìn, bước vào khu cách ly sân bay giá vọt lên một trăm tám mươi nghìn — quán ăn đang bỏ túi hết hay đang gánh chi phí nào?"*
- **Kịch bản sơ bộ:**
  - **Mở:** Hóa đơn tô phở sân bay 180K cạnh tô phở phố 50K.
  - **Thân:** Tách từng cấu phần giá vốn: nguyên liệu trực tiếp (150g bánh phở, 100g bò + nước dùng hầm xương ~22–28K — gần như không chênh nhiều); điểm bùng nổ nằm ở **phí nhượng quyền khai thác mặt bằng hàng không & chia sẻ doanh thu (MAG / concession fee 25–40% doanh thu hoặc vài triệu/m²/tháng)**, chi phí vận chuyển kiểm tra an ninh 24/7 cho thực phẩm tươi sống và lương nhân sự ca đêm 3 kíp.
  - **Kết + CTA:** Khi đã thấy cấu trúc định phí nhà ga, mức giá 180K ở sân bay là "chặt chém" hay bắt buộc để hòa vốn?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (Phở Việt Nam) → `ExplodedLayer` (Thịt bò, bánh phở, nước dùng, tô & khay) → `CostBreakdown` (COGS thực phẩm ~15% vs Concession fee sân bay & Ca đêm) → `BarChart`.

---

## 6. Chronos & Crown (`global-history` · Short 9:16 · Edge `en-GB-RyanNeural` +6% · No Mascot)

### `GH-S02` · Battle of Thermopylae (480 BC): Why It Wasn't Just 300 Spartans
- **Hook (0–5s):** *"Hollywood told you three hundred Spartans held off an empire alone at Thermopylae — ancient Greek records say seven thousand men stood in that pass, and their real genius wasn't bravery."*
- **Kịch bản sơ bộ:**
  - **Act 1 (Setup):** Break the pop-culture myth using Herodotus's actual order of battle (~7,000 Greeks under Leonidas + Phocians guarding the Anopaea mountain path, plus the Greek fleet fighting simultaneously at Artemisium).
  - **Act 2 (Tactics):** `TacticalBattleV5` map of the 15-meter Hot Gates bottleneck between Mount Kallidromo and the Malian Gulf — neutralizing Persian cavalry and numerical superiority through rotating bronze-shield phalanx shifts until Ephialtes betrayed the mountain flank.
  - **Act 3 (Payoff & CTA):** Why buying 3 days at Thermopylae allowed Athens to evacuate and win at Salamis — strategic sacrifice or tactical failure?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (`depthText: "480 BC"` + Spartan helmet museum archival) → `GeoMapV5` (Aegean coast) → `TacticalBattleV5` (Hot Gates bottleneck + mountain bypass flank) → `BarChart` (Forces engaged vs Frontage width).

### `GH-S03` · Battle of Alesia (52 BC): How Julius Caesar Built Two Walls to Defeat 250,000 Gauls
- **Hook (0–5s):** *"Trapped inside enemy territory with a massive Gallic army ahead and a quarter-million relief troops marching behind him, Julius Caesar refused to retreat — he built a fortress facing both ways."*
- **Kịch bản sơ bộ:**
  - **Act 1:** Caesar besieging Vercingetorix's hilltop oppidum of Alesia in Gaul (52 BC) with ~50,000–60,000 legionaries.
  - **Act 2:** Caesar's engineering masterstroke from *Commentarii de Bello Gallico*: an inner 11-mile circumvallation wall trapping 80,000 defenders, AND an outer 14-mile contravallation ring bristling with ditches, spikes, and watchtowers facing outward against the incoming Gallic relief coalition.
  - **Act 3:** How Caesar personally led his reserve cavalry to plug the northwestern camp breach — engineering discipline or sheer luck?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (`depthText: "52 BC"` + Julius Caesar bust) → `TacticalBattleV5` (Concentric dual-ring siege diagram) → `NewspaperZoom` (*De Bello Gallico*) → `BarChart` (Double wall mileage & troop ratios).

### `GH-S04` · Battle of Myeongnyang (1597): How 13 Ships Crushed 133 Warships Using Tidal Physics
- **Hook (0–5s):** *"Thirteen battered Korean ships against a fleet of one hundred and thirty-three Japanese warships — Admiral Yi Sun-sin didn't pray for a miracle, he read the tide."*
- **Kịch bản sơ bộ:**
  - **Act 1:** After political intrigue left Joseon's navy shattered at Chilcheollyang, Yi Sun-sin had only 13 *panokseon* warships left in October 1597.
  - **Act 2:** Luring Todo Takatora's 133-ship vanguard into the 293-meter-wide Myeongnyang Strait (Uldolmok) where tidal currents surge past 10 knots and reverse direction every 3 hours; when the tide flipped southward, Japanese wooden ships collided while Yi's heavier cannon-armed *panokseon* pounded them cleanly.
  - **Act 3:** Zero Korean ships lost vs ~30 Japanese ships sunk (*Nanjung Ilgi* war diary) — greatest naval ambush in history?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (`depthText: "1597"`) → `GeoMapV5` (Myeongnyang Strait & current arrows) → `TacticalBattleV5` (Strait bottleneck + tidal reversal phases) → `BarChart` (13 vs 133 ships).

### `GH-S05` · Fall of Constantinople (1453): Dragging 70 Warships Over a Mountain Overnight
- **Hook (0–5s):** *"A massive iron chain across the harbor kept the Ottoman navy out of Constantinople for weeks — so Sultan Mehmed the Second built a greased road and sailed seventy warships over dry land."*
- **Kịch bản sơ bộ:**
  - **Act 1:** April 1453: The Byzantine Golden Horn boom chain blocks Ottoman fleets from hitting the weaker sea walls.
  - **Act 2:** How Ottoman engineers laid timber tracks greased with animal fat across Galata hill behind Genoese Pera and hauled ~70 light galleys overnight using oxen and winches straight into the Golden Horn behind Byzantine defenses, alongside Orban's 27-foot Basilica siege bombard pounding the Theodosian Walls.
  - **Act 3:** Splitting the 7,000 defenders fatally across two fronts — which mattered more in 1453, gunpowder or engineering audacity?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (`depthText: "1453"`) → `GeoMapV5` (Bosporus + Golden Horn boom chain) → `TacticalBattleV5` (Overland Galata detour around the chain) → `NewspaperZoom`.

### `GH-S06` · Napoleon's 1812 Russian Campaign: Why Logistics & Typhus Destroyed 600,000 Men
- **Hook (0–5s):** *"Napoleon marched into Russia with over six hundred thousand soldiers and barely lost a major pitched battle — yet less than one in ten walked back out alive."*
- **Kịch bản sơ bộ:**
  - **Act 1:** June 1812 crossing of the Niemen River with the largest European field army ever assembled.
  - **Act 2:** Russian scorched-earth retreat stretched French wagon trains past breaking point in muddy summer roads; body-louse typhus and dysentery wiped out over 100,000 men *before* the Battle of Borodino, and then sub-zero retreat finished the starvation collapse (Charles Minard's famous flow-map ratios).
  - **Act 3:** Did "General Winter" beat Napoleon, or did his own 1812 summer supply math doom him from week one?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (`depthText: "1812"`) → `LineChart` (Minard-style troop shrinkage curve: 600k → Borodino → Moscow → Berezina) → `GeoMapV5` (Niemen → Moscow corridor) → `TacticalBattleV5`.

---

## 7. Atlas & Ash (`global-geo` · Short 9:16 · Edge `en-US-AndrewMultilingualNeural` +9% · No Mascot)

### `GG-S05` · The Suez Canal Trap: How One Stuck Ship Cost Global Trade $9.6 Billion a Day
- **Hook (0–5s):** *"One container ship wedged sideways in a ditch in Egypt froze twelve percent of global trade and cost the world economy nearly ten billion dollars every single day."*
- **Kịch bản sơ bộ:**
  - **Act 1:** March 2021 *Ever Given* grounding across the single-lane southern channel of the Suez Canal.
  - **Act 2:** Why 120 miles of man-made desert trench linking the Mediterranean to the Red Sea shaves 7–10 days and 5,000+ miles off the Cape of Good Hope route — and why megaships (400m long in a 300m-wide channel) amplified crosswind bank-suction vulnerability.
  - **Act 3:** Even after Egypt's widening projects, can any artificial canal truly keep pace with 24,000-TEU megaships?
- **Khung hình chủ đạo:** `KenBurnsPhoto` (Suez container vessel) → `GeoMapV5` (Suez vs Cape of Good Hope route detour) → `MapLibre3DFlyover` (Sinai desert corridor) → `BarChart` ($9.6B/day held cargo & detour days).

### `GG-S06` · Kaliningrad & The Suwałki Gap: NATO's Most Dangerous 40-Mile Corridor
- **Hook (0–5s):** *"Look closely between Poland and Lithuania on a European map — this narrow forty-mile strip of farmland is called the most vulnerable border inside NATO."*
- **Kịch bản sơ bộ:**
  - **Act 1:** Locate the 40-mile (65 km) Suwałki Corridor wedged between Russian-allied Belarus and the heavily militarized Russian exclave of Kaliningrad on the Baltic Sea.
  - **Act 2:** Explain the post-WWII Potsdam border history (former Königsberg) and why closing this 40-mile gap overland would cut off Estonia, Latvia, and Lithuania from NATO's main European rail and highway grid.
  - **Act 3:** How Finland & Sweden joining NATO turned the Baltic Sea into a counter-weight — shifting the strategic map?
- **Khung hình chủ đạo:** `GeoMapV5` (Kaliningrad–Suwałki–Belarus–Baltics pinch zone) → `MapLibre3DFlyover` (Suwałki terrain corridor) → `ParallaxArchive25D` (Baltic port/historical Königsberg) → `BarChart`.

### `GG-S07` · Why Almost Nobody Lives in 80% of Canada: The Canadian Shield Trap
- **Hook (0–5s):** *"Canada is the second-largest country on Earth, yet ninety percent of its entire population is crammed within one hundred miles of the United States border — because of a giant slab of ancient rock."*
- **Kịch bản sơ bộ:**
  - **Act 1:** Plot population density map: nearly 40M Canadians hugging the southern band from Vancouver to Montreal/Toronto.
  - **Act 2:** Reveal the geological culprit: the **Canadian Shield** — 1.8 billion-year-old Precambrian granite scraped bare of topsoil by Ice Age glaciers, leaving millions of acidic lakes, boggy permafrost, and rock impossible to farm or pave cheaply across 8 million km².
  - **Act 3:** With Arctic sea lanes melting, will northern mining hubs change Canada's map — or keep it permanently clustered south?
- **Khung hình chủ đạo:** `GeoMapV5` (Canada 100-mile border population band vs Canadian Shield zone) → `MapLibre3DFlyover` (Granite lakes of the Shield) → `BarChart` (80% landmass vs <10% population) → `KenBurnsPhoto`.

### `GG-S08` · Bab el-Mandeb: How a 16-Mile Strait Re-Routed Half of Europe's Cargo
- **Hook (0–5s):** *"Its name literally translates to the Gate of Tears — and this sixteen-mile choke point between Yemen and Djibouti just forced the world's biggest shipping giants to detour around an entire continent."*
- **Kịch bản sơ bộ:**
  - **Act 1:** Zoom into the Red Sea southern pinch point separating Yemen on the Arabian Peninsula from Djibouti & Eritrea in the Horn of Africa.
  - **Act 2:** Explain why 12–15% of global seaborne trade and Europe–Asia container traffic must squeeze past a rocky island channel (Perim Island dividing the strait into a 2-mile eastern and 16-mile western channel) — and what happened in 2024–2026 when missile/drone threats caused Red Sea container transits to plunge over 60%.
  - **Act 3:** Why seven competing powers built military bases right inside tiny Djibouti?
- **Khung hình chủ đạo:** `GeoMapV5` (Bab el-Mandeb 16-mile pinch + Cape of Good Hope detour) → `MapLibre3DFlyover` → `BarChart` (Transit volume drop vs Cape spike) → `KenBurnsPhoto`.

### `GG-S09` · Why Australia's Center Is Empty: The Great Dividing Range & Rain Shadow Trap
- **Hook (0–5s):** *"Australia is nearly the size of the continental United States, yet a single desert interior holds fewer people than a mid-sized suburb — all because one coastal mountain ridge starves the continent of rain."*
- **Kịch bản sơ bộ:**
  - **Act 1:** Compare US population distribution vs Australia's rim-hugging coastal cities (Sydney, Melbourne, Brisbane, Perth).
  - **Act 2:** Trace how the **Great Dividing Range** along the east coast intercepts moist Pacific trade winds, dumping rainfall on the narrow eastern strip while casting a continental **rain shadow** across the flat Outback interior, compounded by ancient leached soils and high evaporation.
  - **Act 3:** Could massive solar/desalination megaprojects ever unlock the Australian Outback, or does geography always win?
- **Khung hình chủ đạo:** `GeoMapV5` (Great Dividing Range + Outback rain shadow zone + coastal cities) → `MapLibre3DFlyover` → `BarChart` (US vs Australia area & population) → `KenBurnsPhoto`.

---

## 8. Ledger & Lore (`global-biz` · Short 9:16 · Edge `en-US-BrianMultilingualNeural` +8% · No Mascot)

### `GB-S05` · Why McDonald's Isn't a Burger Company — It's a $40B Real Estate Empire
- **Hook (0–5s):** *"McDonald's sells billions of burgers a year, yet its former CFO openly told business students: we are not in the food business at all — we are in real estate."*
- **Kịch bản sơ bộ:**
  - **Act 1:** Contrast franchisee store sales vs corporate profit structure in McDonald's 10-K filings (~95% of 40,000+ restaurants franchised).
  - **Act 2:** Break down Harry Sonneborn's 1950s architectural pivot: McDonald's buys or long-leases prime street corners, builds the restaurant, and charges franchisees BOTH rent (often >10% of gross sales plus base rent) AND royalties — earning >80% operating margins on franchise real estate compared to thin 15% margins on company-operated kitchens.
  - **Act 3:** Genius asset-backed moat or squeezing franchise operators to pay Wall Street dividends?
- **Khung hình chủ đạo:** `KenBurnsPhoto` (McDonald's flagship corner storefront) → `CostBreakdown` (Franchise Rent + Royalty vs Company-Operated Store Margin) → `BarChart` (~$40B+ real estate book value vs food margin) → `LineChart`.

### `GB-S06` · How Airlines Lose Money Flying Planes — Yet Make Billions Selling Points
- **Hook (0–5s):** *"If you stripped away the airplanes, American, Delta, and United's frequent-flyer loyalty programs were valued higher than the actual airlines that fly them."*
- **Kịch bản sơ bộ:**
  - **Act 1:** Reveal airline passenger operating margins (historically razor-thin 2–5% or negative in downturns) vs loyalty division valuations during 2020 bond filings.
  - **Act 2:** Follow the cash loop: airlines mint virtual miles for fractions of a cent and sell them wholesale to banks (Chase, Amex, Citi) for ~$1.5–$2 billion+ a year per carrier to fuel co-branded credit cards, turning cyclical transport companies into high-margin unsecured financial clearinghouses.
  - **Act 3:** Are airlines just banks with wings?
- **Khung hình chủ đạo:** `KenBurnsPhoto` (Commercial jet cabin/tarmac) → `BarChart` (Loyalty Program Valuation vs Core Airline Market Cap) → `CostBreakdown` (Ticket Fuel/Crew Margin vs Credit Card Mile Spread) → `NewspaperZoom` (SEC / Bond Filing).

### `GB-S07` · Why IKEA Forces You Through a 1-Mile Maze (And Sells $1 Hotdogs at the Exit)
- **Hook (0–5s):** *"Nobody enters IKEA by accident and walks straight to the checkout — they engineer a one-mile labyrinth on purpose, then hand you a near-loss hotdog right before you leave."*
- **Kịch bản sơ bộ:**
  - **Act 1:** Show the famous one-way showroom floorplan ("Gruen Transfer" architecture) vs flat-pack warehouse logistics.
  - **Act 2:** Combine IKEA's unit economics: (1) flat-pack supply chain cuts shipping air volume by ~50–60% (you assemble it at home), (2) forced path exposes shoppers to 40+ staged rooms boosting impulse "marketplace" accessories (~60% of unplanned buys), (3) ultra-cheap $1–$1.50 hotdog/bistro anchor ensures customers end a grueling 2-hour trip feeling they got an unbeatable bargain.
  - **Act 3:** Brilliant behavioral + logistics machine or frustrating customer trap?
- **Khung hình chủ đạo:** `ParallaxArchive25D` (IKEA blue-box warehouse) → `CostBreakdown` (Flat-pack freight savings vs High-margin Marketplace add-ons) → `BarChart` (Planned purchase vs Impulse add-on basket) → `KenBurnsPhoto`.

### `GB-S08` · How LVMH & Hermès Engineered 70% Margins by Restricting Supply
- **Hook (0–5s):** *"Most companies beg customers to buy their products — Hermès makes shoppers wait years and spend tens of thousands on scarves just for the privilege of being offered a Birkin bag."*
- **Kịch bản sơ bộ:**
  - **Act 1:** Compare mass retail gross margins (~30–40%) against Hermès (~70%+) and LVMH (~68%+ gross, ~25%+ operating).
  - **Act 2:** Deconstruct Veblen-scarce supply economics: zero seasonal discounting (preserving secondary resale value at 100%+ of retail), vertical integration of French leather tanneries & Swiss watchmakers, and deliberate artisan production caps so demand perpetually outstrips supply.
  - **Act 3:** Can scarcity economics survive once luxury brands scale past €80 billion in revenue?
- **Khung hình chủ đạo:** `KenBurnsPhoto` (Paris flagship luxury boutique) → `BarChart` (Gross Margin: Hermès ~70% vs LVMH ~69% vs Mass Retail ~38%) → `LineChart` (Birkin retail vs secondary auction price curve) → `NewspaperZoom` (Annual Report).

### `GB-S09` · Why Printer Ink Costs More Per Liter Than Vintage Champagne
- **Hook (0–5s):** *"You can buy a brand-new home printer for forty-nine dollars, yet a single set of replacement ink cartridges costs more than the machine — and works out to over two thousand dollars per liter."*
- **Kịch bản sơ bộ:**
  - **Act 1:** Compare the $49 printer box against replacement cartridge retail price per milliliter vs Dom Pérignon champagne or Chanel No. 5.
  - **Act 2:** Unpack the modern digital **Razor-and-Blades lock-in**: printers are sold below hardware manufacturing + R&D break-even; margins (up to ~60%+ in printing supply segments per 10-K disclosures) live inside tiny 4–8ml cartridges guarded by authentication DRM microchips and firmware updates blocking third-party ink.
  - **Act 3:** Will refillable tank printers (EcoTank/MegaTank) kill the cartridge model, or will printer subscription traps win?
- **Khung hình chủ đạo:** `KenBurnsPhoto` (Inkjet printer & cartridges) → `BarChart` (Price per Liter: Vintage Champagne vs Printer Ink Cartridge) → `CostBreakdown` (Printer Hardware Loss vs Ink Gross Margin) → `NewspaperZoom`.

---

## Bước Tiếp Theo (Chờ Bạn Duyệt)
Sau khi bạn chọn/chỉnh tên các chủ đề trong bảng 40 tập trên, mình sẽ viết bản **full TTS-ready `.md` + kiểm chứng số liệu từng tập + chuyển sang `episode.json` đồng bộ Render hàng loạt**.
