# Series Architecture & Gen Z Growth Blueprint — Bò Học Địa Lý (`vn-geo`) & Bò Học Lịch Sử (`vn-history`)

> **Phiên bản:** Media Factory v6.0 Master (Engine C & Engine D — Anti-AI Mixed-Media + Cartography/War-Room)  
> **Đối tượng mục tiêu:** Gen Z & Young Millennials Việt Nam (16–30 tuổi — học sinh THPT, sinh viên đại học, người đi làm trẻ tại đô thị)  
> **Định dạng trọng tâm:** `SHORT` 9:16 (50–60 giây · 145–175 từ · VieNeu-TTS 1.0x) làm mũi nhọn kéo reach + `DUAL` 16:9 (6–10 phút) cho các tập flagship.

---

## 1. Triết Lý Biên Tập: Vì Sao Gen Z Bỏ Qua Nội Dung Địa – Sử Truyền Thống (Và Cách Chúng Ta Đảo Ngược)

Người trẻ Việt Nam **không ghét Địa lý hay Lịch sử** — họ chỉ chán ngán giọng đọc "sách giáo khoa" liệt kê diện tích, dân số, ngày tháng khô khan không liên quan đến cuộc sống của họ. Để giữ tỷ lệ xem hết video (*Completion Rate*) trên **75%** ở Short 60 giây, cả hai kênh phải vận hành theo 4 nguyên tắc sau:

1. **Neo trực tiếp vào đời sống & ví tiền Gen Z ("Why does this hit MY life today?"):**
   - Thay vì dạy "Địa hình TP.HCM thấp dần từ Bắc xuống Nam" → giải thích **vì sao mưa 30 phút là xe chết máy, tiền thuê trọ ngập nước, nền đất lún 4 cm mỗi năm**.
   - Thay vì chép "Chế độ quan lại triều Nguyễn" → bóc **bảng lương quan Chánh nhất phẩm & Cửu phẩm quy đổi ra chỉ vàng, so thẳng với lương fresher Gen Z đi làm văn phòng**.
2. **Tư duy "Giải mã hệ thống" thay vì học thuộc lòng (Johnny Harris / Vox / RealLifeLore phong cách Việt):**
   - Địa lý là **mã nguồn ẩn** giải thích giá vé máy bay, ẩm thực Bắc – Trung – Nam, giá gạo xuất khẩu, và địa chính trị Biển Đông.
   - Lịch sử là **sa bàn chiến lược, hậu cần & kinh tế học** — biến trận Như Nguyệt 1077 hay hành quân 5 ngày của Quang Trung thành bài phân tích logistics & tâm lý chiến nghẹt thở.
3. **Thẩm mỹ Anti-AI Mixed-Media (v6.0):**
   - **60–70% thời lượng màn hình** là ảnh tư liệu thật, ảnh vệ tinh, bản đồ địa hình thật (`GeoMapV5` độ phân giải 50m + sông chiến lược + Hoàng Sa, Trường Sa, `MapLibre3DFlyover`, `TacticalBattleV5`, `ParallaxArchive25D`) kết hợp nét vẽ tay mực đỏ, cắt dán báo giấy (`NewspaperZoom`) và hạt phim 35mm.
   - **Tuyệt đối không dùng** khung `SplitCompare` hai cột trống rỗng.
   - Mascot **`BullHost`** xuất hiện như **corner cameo biên tập (10–14% khung hình)** với 8 biểu cảm chuẩn (`strategist`, `amazed`, `explaining`, `solemn`, `shocked`, `detective`, `calculating`, `skeptical`) — dẫn dắt sắc sảo nhưng không bao giờ che khuất bản đồ hoặc tư liệu thật.
4. **Cấu trúc giữ chân 58 giây (Hook & Retention Blueprint):**
   - **0–3 giây (Hook — Stop-Scroll):** Mở bằng 1 trong 3 công thức kiểm chứng: *Cú sốc số liệu (Numerical Shock)*, *Nghịch lý đời thực (Real-Life Paradox)*, hoặc *Cận cảnh quyết định (Cold-Open Micro-Scene)*. Beat 1 bắt buộc có chuyển động thị giác đọc được ngay cả khi tắt tiếng (*mute-readable*).
   - **3–15 giây (Stakes & Context):** Đặt câu hỏi cốt lõi liên quan trực tiếp đến người xem (ví dụ: bạn đang trả tiền cho sự méo mó của bản đồ phẳng, hay một đội quân 30 vạn người bị khóa cổ bởi một con sông).
   - **15–42 giây (Forensic Breakdown — 5–6 Visual Beats, nhịp cắt 4–5 giây/beat):** Luân phiên giữa Bản đồ tọa độ thực (`GeoMapV5` / `TacticalBattleV5`), Ảnh tư liệu thật có chú thích mực tay (`ParallaxArchive25D`), Biểu đồ động (`BarChart`), và Trích lục chính sử/báo chí (`NewspaperZoom`). Không lặp cùng 1 `visual_module` quá 2 beat liên tiếp trừ khi đang zoom tiến cấp trên cùng bản đồ.
   - **42–52 giây (Twist / Modern Payoff):** Cú lật bất ngờ nối quá khứ hoặc bản đồ về hiện tại (tác động 20 năm tới, bài học quản trị/địa chính trị).
   - **52–58 giây (Debate CTA):** 1 câu hỏi mở 2 vế tạo tranh luận văn minh ở phần bình luận (đẩy tín hiệu comment/replay của thuật toán Shorts/TikTok/Reels).

---

## 2. Kênh 1: Bò Học Địa Lý (`vn-geo` · `@BoHocDiaLy`)

- **Engine:** `ENGINE_C_GEO_CARTOGRAPHY` (`BoHocDiaLyV5.tsx` — tông xanh đại dương đêm `#0A1520`, điểm nhấn xanh trời `#0284C7` / `#7DD3FC`, giấy kem `#FAF6EE`, có `BullHost` cameo).
- **Chữ ký thị giác:** Bản đồ vệ tinh + `GeoMapV5` (luôn bật `showVietnamIslands: true` hiển thị rõ Quần đảo Hoàng Sa & Quần đảo Trường Sa) + `MapLibre3DFlyover` + ảnh hiện trường Wikimedia/NASA + `BarChart` địa lý.

### 3 Trụ Cột Nội Dung (Content Pillars) Cho Gen Z

| Trụ cột | Tên Series | Vì sao Gen Z quan tâm mạnh? | Tỷ trọng |
|---|---|---|---|
| **Pillar 1** | **Địa Lý Đời Thực & Ví Tiền** (*Urban, Weather & Everyday Life*) | Giải thích thẳng những thứ Gen Z trải nghiệm hằng ngày: Sài Gòn ngập sau 30 phút mưa, đồ ăn Bắc – Trung – Nam khác vị, giá vé máy bay bay vòng Bắc Cực, giá thuê nhà & khí hậu đô thị. Tỷ lệ share bạn bè cực cao. | **40%** |
| **Pillar 2** | **Bản Đồ Việt Nam & Sinh Tồn 20 Năm Tới** (*Vietnam Geography & Infrastructure*) | Đánh trúng tâm lý lo lắng và tự hào về tương lai quê hương: hình chữ S dài 3.260 km bờ biển là lợi thế hay bài toán logistics, ĐBSCL sụt lún & mặn hóa, hầm đèo Hải Vân, trục đường sắt tốc độ cao Bắc – Nam. | **35%** |
| **Pillar 3** | **Địa Chính Trị & Nghịch Lý Thế Giới** (*Global Chokepoints & Weird Borders*) | Thỏa mãn cơn khát "hiểu thế giới vận hành ra sao" kiểu Vox/RealLifeLore bằng tiếng Việt dễ hiểu: eo biển Malacca, kênh đào Panama cạn nước, đường bay né Tây Tạng, cáp quang ngầm dưới đáy biển. | **25%** |

### 15 Tập Chiến Lược — Bò Học Địa Lý (`vn-geo`)

| STT | Mã tập | Trụ cột | Tiêu đề đề xuất | Góc tiếp cận Gen Z (Why They Care) | Trạng thái |
|---:|---|---|---|---|---|
| 1 | `VG-S01` | Pillar 3 | Eo biển Malacca: 2,8 km tử huyệt châu Á và vì sao Việt Nam nằm ở vị trí vàng | Biết vì sao vị trí biển Việt Nam quyết định huyết mạch năng lượng cả châu Á | `scripted` (đã có) |
| 2 | `VG-S02` | Pillar 1 | Vì sao Sài Gòn mưa 30 phút là thành sông — địa hình 0,5m & cú lún nền đất 4cm/năm | Chạm đúng nỗi đau lội nước kẹt xe hằng tuần của hàng triệu bạn trẻ TP.HCM | `scripted` (đợt này) |
| 3 | `VG-S03` | Pillar 1 | Vì sao máy bay đi Mỹ hay châu Âu không bay đường thẳng mà toàn bay vòng lên Bắc Cực? | Phá vỡ ảo giác bản đồ phẳng Mercator mỗi lần mở màn hình ghế máy bay | `scripted` (đợt này) |
| 4 | `VG-S04` | Pillar 2 | Hình chữ S dài 3.260km bờ biển: Địa lý Việt Nam là "mỏ vàng logistics" hay "bài toán khó nhất Đông Nam Á"? | Giải mã vì sao phí ship/logistics VN cao ~16,8% GDP dù giáp biển từ Bắc chí Nam | `scripted` (đợt này) |
| 5 | `VG-S05` | Pillar 2 | ĐBSCL — vựa lúa nuôi 100 triệu người đang đối mặt bài toán địa lý gì trong 20 năm tới? | Gắn an ninh lương thực, giá gạo & quê hương miền Tây với dữ liệu phù sa/mặn hóa | `scripted` (đợt này) |
| 6 | `VG-S06` | Pillar 1 | Vì sao cùng một dải đất mà ẩm thực Bắc – Trung – Nam lại khác nhau 180 độ? | Chủ đề tranh luận ẩm thực vùng miền cực viral nhưng giải thích bằng khoa học khí hậu | `scripted` (đợt này) |
| 7 | `VG-S07` | Pillar 1 | Vì sao máy bay thương mại gần như KHÔNG BAO GIỜ bay ngang qua cao nguyên Tây Tạng? | Kết hợp du lịch hàng không + bí ẩn địa hình cao 4.500m & áp suất khẩn cấp | `backlog` |
| 8 | `VG-S08` | Pillar 2 | Dãy Bạch Mã & đèo Hải Vân: Bức tường núi chia đôi thời tiết Việt Nam thế nào? | Giải thích vì sao ra khỏi hầm Hải Vân là từ mưa lạnh sang nắng chang chang | `backlog` |
| 9 | `VG-S09` | Pillar 1 | 99% Internet bạn đang lướt không đi qua vệ tinh — mà nằm dưới sợi cáp to bằng ống nước ngoài biển | Cú sốc công nghệ & bản đồ 5 tuyến cáp quang biển Việt Nam hay "đứt vì cá mập" | `backlog` |
| 10 | `VG-S10` | Pillar 3 | Vì sao Hà Lan nhỏ hơn cả vùng ĐBSCL nhưng lại xuất khẩu nông sản top 2 thế giới? | So sánh trực diện để Gen Z thấy sức mạnh công nghệ vượt qua địa hình dưới mực nước biển | `backlog` |
| 11 | `VG-S11` | Pillar 2 | Đà Lạt cao 1.500m: Vì sao một thành phố nằm giữa vùng nhiệt đới lại lạnh quanh năm — và đang nóng dần lên? | Điểm du lịch ruột của Gen Z gắn với hiện tượng hiệu ứng nhà kính nông nghiệp & bê tông hóa | `backlog` |
| 12 | `VG-S12` | Pillar 3 | Kênh đào Panama đang cạn nước: Nghịch lý con kênh nối hai đại dương nhưng phải dùng nước mưa! | Tác động trực tiếp đến giá hàng hóa toàn cầu & thời gian tàu container | `backlog` |
| 13 | `VG-S13` | Pillar 2 | Trục Bắc – Nam 1.700 km: Vì sao đường sắt tốc độ cao Việt Nam khó xây hơn ở châu Âu hay Trung Quốc? | Chủ đề thời sự nóng về hạ tầng, cầu cạn qua vùng đất yếu và sườn núi hẹp miền Trung | `backlog` |
| 14 | `VG-S14` | Pillar 1 | Tại sao Hà Nội có mùa nồm "sàn nhà đổ mồ hôi" còn Sài Gòn thì không bao giờ? | Nỗi ám ảnh thời tiết mỗi tháng 2–3 của Gen Z miền Bắc giải mã bằng gió Đông Nam ẩm | `backlog` |
| 15 | `VG-S15` | Pillar 3 | Singapore không có đất, không có dầu, không có nước ngọt: Địa lý đã biến đảo đầm lầy thành siêu cảng thế nào? | Bài học địa kinh tế cực hút với người trẻ thích kinh doanh và du lịch Đông Nam Á | `backlog` |

---

## 3. Kênh 2: Bò Học Lịch Sử (`vn-history` · `@BoHocLichSu`)

- **Engine:** `ENGINE_D_HISTORY_WAR_ROOM` (`BoHocLichSuV5.tsx` — tông sơn mài tối `#15100B`, giấy dó kem `#FAF2E1`, vàng đồng `#E59824`, đỏ son `#A3221A`, có `BullHost` cameo).
- **Chữ ký thị giác:** Sa bàn chiến thuật `TacticalBattleV5` + Bản đồ sông chiến lược `GeoMapV5` (Sông Hồng, Sông Cầu/Như Nguyệt, Sông Bạch Đằng, Sông Mê Kông + Hoàng Sa & Trường Sa) + Trích lục chính sử `NewspaperZoom` (*Đại Việt Sử Ký Toàn Thư*, *Đại Nam Thực Lục*, *Khâm Định Việt Sử Thông Giám Cương Mục*) + Ảnh hiện vật/di tích thật `ParallaxArchive25D`.

### 3 Trụ Cột Nội Dung (Content Pillars) Cho Gen Z

| Trụ cột | Tên Series | Vì sao Gen Z quan tâm mạnh? | Tỷ trọng |
|---|---|---|---|
| **Pillar 1** | **Sa Bàn Chiến Thuật & Hậu Cần Cổ Đại** (*Tactical War Room*) | Biến các trận đánh kinh điển thành bài phân tích chiến thuật kiểu Esports/War-Room: địa hình, dòng sông, chuỗi cung ứng, kỷ luật hành quân (Như Nguyệt 1077, Quang Trung 1789, Vườn không nhà trống 1285). Xóa sổ cảm giác học thuộc ngày tháng. | **45%** |
| **Pillar 2** | **Kinh Tế, Lương Bổng & Đời Sống Người Xưa** (*Historical Economics & Daily Life*) | Gen Z cực mê các phép quy đổi "tiền xưa ra tiền nay" và đời sống thực tế: lương quan triều Nguyễn mua được bao nhiêu vàng, thuế má, luật thừa kế phụ nữ thời Lê, giá một bát phở hay suất ăn thời xưa. Dễ gây bão bình luận so sánh. | **30%** |
| **Pillar 3** | **Thương Cảng, Đế Chế & Bí Ẩn Thăng Trầm** (*Trade, Diplomacy & Turning Points*) | Nhìn sử Việt trong dòng chảy toàn cầu: Hội An thế kỷ 17 từng là "Singapore Đông Nam Á", thương thuyền Nhật Bản – Hà Lan, ngoại giao giữ nước, những quyết định thay đổi vận mệnh quốc gia. | **25%** |

### 15 Tập Chiến Lược — Bò Học Lịch Sử (`vn-history`)

| STT | Mã tập | Trụ cột | Tiêu đề đề xuất | Góc tiếp cận Gen Z (Why They Care) | Trạng thái |
|---:|---|---|---|---|---|
| 1 | `VH-S01` | Pillar 1 | Ngô Quyền 938: Cú tính thủy triều Bạch Đằng khiến quân Nam Hán sập bẫy trong 1 buổi chiều | Giải mã thủy văn & đồng hồ thủy triều thay vì chỉ kể "đóng cọc" | `scripted` (đã có) |
| 2 | `VH-S02` | Pillar 1 | Lý Thường Kiệt 1075: Vì sao Đại Việt chủ động đánh phủ đầu sang tận Ung Châu? | Tư duy chiến lược chủ động phá kho hậu cần địch trước khi bị đánh | `scripted` (đã có) |
| 3 | `VH-S03` | Pillar 2 | Bộ luật Hồng Đức 1483: Vì sao phụ nữ Đại Việt thế kỷ 15 có quyền thừa kế ngang nam giới? | Cú sốc lịch sử về bình đẳng giới sớm hơn phương Tây hàng trăm năm | `scripted` (đã có) |
| 4 | `VH-S04` | Pillar 1 | Trần Hưng Đạo 1288: Đòn "vườn không nhà trống" + Vân Đồn bóp nghẹt quân Nguyên Mông | Cắt cổ họng đoàn thuyền lương Trương Văn Hổ trước trận Bạch Đằng 1288 | `scripted` (đã có) |
| 5 | `VH-S05` | Pillar 1 | Trận Chi Lăng 1427: Cái bẫy thung lũng 20 km chém tướng Liễu Thăng trong 1 ngày | Sa bàn phễu núi đá vôi 1 chọi 10 cực mãn nhãn | `scripted` (đã có) |
| 6 | `VH-S06` | Pillar 1 | Phòng tuyến sông Như Nguyệt 1077: Cách Lý Thường Kiệt biến con sông thành bức tường thép chặn 30 vạn quân Tống | Phân tích chiến thuật phòng ngự theo tuyến sông + tâm lý chiến *Nam quốc sơn hà* | `scripted` (đợt này) |
| 7 | `VH-S07` | Pillar 1 | Cuộc hành quân thần tốc 5 ngày của Quang Trung Tết Kỷ Dậu 1789: Kỷ luật logistics kinh dị cỡ nào? | Mổ xẻ kỹ thuật 3 người 1 võng, quản lý sức bền & tốc độ vượt chuẩn quân sự thế kỷ 18 | `scripted` (đợt này) |
| 8 | `VH-S08` | Pillar 2 | Lương quan triều Nguyễn mua được bao nhiêu vàng? So thu nhập người xưa với Gen Z văn phòng hôm nay | Quy đổi trực diện *Đại Nam Hội Điển Sự Lệ* (1839) ra lượng vàng & lương văn phòng hiện đại | `scripted` (đợt này) |
| 9 | `VH-S09` | Pillar 3 | Vì sao Hội An thế kỷ 17 từng là "Singapore của Đông Nam Á" — rồi vì sao lại chìm vào quên lãng? | Địa điểm check-in quen thuộc của Gen Z hóa ra từng là trung tâm tài chính – hải thương quốc tế | `scripted` (đợt này) |
| 10 | `VH-S10` | Pillar 1 | Kế "Vườn không nhà trống" nhà Trần 1285: Đánh vào dạ dày quân Nguyên Mông thay vì đánh trực diện | Trận chiến hậu cần lần thứ 2 (1285): rút bỏ Thăng Long, bẻ gãy gọng kìm Thoát Hoan – Toa Đô | `scripted` (đợt này) |
| 11 | `VH-S11` | Pillar 2 | Thi Hương – Thi Hội thời xưa khó cỡ nào? Tỷ lệ chọi kinh hoàng hơn cả thi đại học top đầu hôm nay | Chạm đúng tâm lý thi cử, KPI và áp lực đỗ đạt của học sinh – sinh viên Gen Z | `backlog` |
| 12 | `VH-S12` | Pillar 3 | Phố Hiến "Thứ nhất Kinh Kỳ, thứ nhì Phố Hiến": Vì sao siêu đô thị sông Hồng biến mất khỏi bản đồ thương mại? | Cặp bài trùng với tập Hội An — bức tranh song hành Đàng Ngoài và Đàng Trong thế kỷ 17 | `backlog` |
| 13 | `VH-S13` | Pillar 1 | Thành Cổ Loa xoáy ốc 3 vòng: Pháo đài phòng thủ hay công trình thủy lợi thiên tài 2.200 năm trước? | Phá giải truyền thuyết nỏ thần bằng khảo cổ học & kiến trúc quân sự thực tế | `backlog` |
| 14 | `VH-S14` | Pillar 2 | Hệ thống "Trạm dịch" thời Nguyễn: Dịch vụ giao hàng hỏa tốc từ Huế ra Hà Nội chỉ mất 4 ngày không cần động cơ | So sánh logistics ngựa trạm thời Minh Mạng với chuyển phát nhanh hiện đại | `backlog` |
| 15 | `VH-S15` | Pillar 3 | Thủy quân Đại Việt thế kỷ 15–18: Vì sao tàu chiến Việt Nam từng khiến cả phương Tây lẫn phương Bắc dè chừng? | Đập tan định kiến "chỉ đánh bộ" — phân tích chiến thuyền Mông Đồng, hỏa lực & trận Rạch Gầm – Xoài Mút | `backlog` |

---

## 4. Lịch Đăng Tối Ưu & Nhịp Sản Xuất Tuần (Optimal Weekly Posting Cadence)

Để hai kênh không tự ăn thịt lưu lượng (*cannibalization*) mà hỗ trợ chéo tệp khán giả yêu thích tri thức (cross-pollination giữa Địa lý và Lịch sử), áp dụng lịch phát sóng **so le xen kẽ**:

### Lịch Xuất Bản Tuần (Múi giờ Việt Nam — GMT+7)

| Thứ | Khung giờ vàng | Kênh đăng | Định dạng | Pillar ưu tiên | Mục tiêu thuật toán |
|---|---|---|---|---|---|
| **Thứ 2** | `19:30` | **Bò Học Địa Lý** (`vn-geo`) | Short 9:16 (YT + TikTok + FB Reels) | Pillar 1 (Đời thực & Ví tiền) | Kéo thảo luận đầu tuần từ trải nghiệm đi học/đi làm |
| **Thứ 3** | `20:00` | **Bò Học Lịch Sử** (`vn-history`) | Short 9:16 (YT + TikTok + FB Reels) | Pillar 1 (Sa bàn chiến thuật) | Đẩy completion rate & replay từ đồ họa chiến thuật |
| **Thứ 4** | `19:30` | **Bò Học Địa Lý** (`vn-geo`) | Short 9:16 (YT + TikTok + FB Reels) | Pillar 2 (Địa lý Việt Nam) | Tăng lượt share & lưu video (save) |
| **Thứ 5** | `20:00` | **Bò Học Lịch Sử** (`vn-history`) | Short 9:16 (YT + TikTok + FB Reels) | Pillar 2 (Kinh tế & Đời sống xưa) | Bùng nổ bình luận so sánh thu nhập / thi cử / luật xưa |
| **Thứ 6** | `19:30` | **Bò Học Địa Lý** (`vn-geo`) | Short 9:16 (YT + TikTok + FB Reels) | Pillar 3 (Địa chính trị thế giới) | Giữ nhóm khán giả trí thức tối cuối tuần |
| **Thứ 7** | `20:00` | **Bò Học Lịch Sử** (`vn-history`) | Short 9:16 + Long 16:9 (2 tuần/lần) | Pillar 3 (Thương cảng & Bước ngoặt) | Tăng Watch Time dài cuối tuần trên YouTube |
| **Chủ Nhật** | `11:30` hoặc `20:00` | **Cross-Series Recap / Community Poll** | Short tổng hợp hoặc Poll chọn tập tuần sau | Cả 2 kênh | Khảo sát chủ đề Gen Z muốn xem tiếp |

### Tần Suất Khuyến Nghị
- **Mỗi kênh:** **3 Shorts/tuần** (tổng **6 Shorts/tuần** cho cặp Địa – Sử) + **1 video dài 16:9 mỗi 2 tuần** (tận dụng lại Research Dossier, Bản đồ 50m và Asset Manifest đã tải từ chuỗi Shorts cùng chủ đề).
- **Khung giờ đăng chuẩn Việt Nam:** `19:30–20:30` (khung giờ ăn tối xong & lướt điện thoại mạnh nhất của Gen Z Việt Nam); riêng TikTok có thể test khung `11:45` (giờ nghỉ trưa) cho các tập ngắn về ẩm thực/lương bổng (`VG-S06`, `VH-S08`).

---

## 5. Checklist Chất Lượng Bắt Buộc Trước Khi Chuyển Sang Render (`qa_gate_v5.py`)

1. **Nguồn dữ liệu kiểm chứng 100%:** Mọi số liệu địa lý (JICA, World Bank, MONRE, EIA, khoảng cách Great Circle) và lịch sử (*Đại Việt Sử Ký Toàn Thư*, *Đại Nam Thực Lục*, *Khâm Định Đại Nam Hội Điển Sự Lệ*, *Tống Sử*, *Nguyên Sử*) phải ghi rõ nguồn trong kịch bản.
2. **Chuẩn TTS VieNeu-TTS:** Độ dài lời đọc **145–175 từ tiếng Việt**; toàn bộ chữ số, thập phân, năm, đơn vị đo đều viết bằng chữ tiếng Việt tự nhiên; câu ngắn gọn dễ ngắt hơi.
3. **10–12 Visual Beats chuẩn Mixed-Media v6:**
   - Ít nhất **4–5 nguồn ảnh tư liệu/ảnh thật Wikimedia Commons** có truy vấn/tên file rõ ràng.
   - Mọi beat bản đồ (`GeoMapV5`, `MapLibre3DFlyover`, `TacticalBattleV5`) có đầy đủ tọa độ kinh vĩ độ `[lon, lat]` cho `center`, `routes`, `markers`/`pins`, và bật `showVietnamIslands: true` khi hiển thị Việt Nam.
   - Mọi beat gắn chính xác `cow_mood` thuộc 8 trạng thái chuẩn (`strategist`, `amazed`, `explaining`, `solemn`, `shocked`, `detective`, `calculating`, `skeptical`).
   - Không dùng `SplitCompare`.
4. **Caption đa nền tảng sạch:** Chuẩn bị riêng caption cho YouTube Shorts, Facebook Reels và TikTok — **tuyệt đối không chứa ký tự góc nhọn** làm lỗi parser metadata.
