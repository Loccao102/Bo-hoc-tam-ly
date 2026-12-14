# Kế Hoạch Kênh 4 Trụ Cột & Lịch Khai Kênh — Bò Học Lịch Sử (`vn-history`)

> **Phiên bản:** Media Factory v6.0 Launch Edition (`ENGINE_D_HISTORY_WAR_ROOM`)  
> **Kênh:** **Bò Học Lịch Sử** (`@BoHocLichSu`) — *Lịch sử sống động qua câu nói bất hủ, thân phận con người và sa bàn chiến lược*  
> **Đối tượng mục tiêu:** Khán giả Việt Nam 16–32 tuổi (Gen Z, sinh viên, người đi làm trẻ yêu lịch sử, tự hào dân tộc, thích kể chuyện điện ảnh thay vì học thuộc sách giáo khoa)  
> **Định dạng trọng tâm:** `SHORT` 9:16 (`55–65 giây` · `150–175 từ` VieNeu-TTS 1.0x) + `LONG` 16:9 (từ tuần 4 trở đi cho các chuyên đề lớn)

---

## 1. Chiến Lược Khai Kênh Mới: Vì Sao Phải Bắt Đầu Bằng "Nhân Vật" & "Câu Chuyện" Trước "Trận Chiến"?

Khi khai trương một kênh lịch sử hoàn toàn mới, **sai lầm phổ biến nhất** là đổ ồ ạt các tập phân tích sa bàn quân sự dày đặc tên địa danh, số quân, mũi tên ngay từ tuần đầu tiên. Khán giả đại chúng lướt Shorts/TikTok/Reels sẽ thấy nặng kiến thức và bỏ qua trước giây thứ 5.

**Chiến lược khai kênh 2 giai đoạn của Bò Học Lịch Sử:**
1. **Giai đoạn 1 — Kéo Cảm Xúc & Định Danh Nhân Vật (Tuần 1–2):**
   - Khai hỏa bằng **75% Trụ cột 1 (Nhân vật) & Trụ cột 2 (Câu chuyện)** + **25% Trụ cột 4 (Hào khí Yêu nước)**.
   - Khán giả phải *thương, phục, tò mò* về con người bằng xương bằng thịt (cậu bé 16 tuổi bóp nát quả cam, vị Thái sư thép cứu nước, chàng trai 21 tuổi hai bàn tay trắng ở Bến Nhà Rồng, nữ tướng cưỡi voi Bùi Thị Xuân, nỗi oan Lệ Chi Viên của Nguyễn Trãi) trước khi họ muốn xem bản đồ chiến trận.
2. **Giai đoạn 2 — Mở Rộng Sa Bàn & Giữ Chân Chuyên Sâu (Tuần 3–4+):**
   - Khi tệp người xem đã gắn bó với các vị anh hùng và thương hiệu `Bò Sử Gia`, kênh bắt đầu đưa **Trụ cột 3 (Trận chiến)** với sa bàn `TacticalBattleV5` vào nhịp phát sóng (Chi Lăng 1427, Bạch Đằng 938, Như Nguyệt 1077, Quang Trung 1789, Vườn không nhà trống 1285).
   - Lúc này, mỗi tập sa bàn đều được "nối dây cảm xúc" trực tiếp với nhân vật khán giả vừa yêu mến ở Tuần 1–2 (ví dụ: xem **Trần Quốc Toản** & **Hội nghị Diên Hồng** ở Tuần 1–2 → xem **Vườn không nhà trống 1285** ở Tuần 3!).

---

## 2. Công Thức Mở Đầu Bắt Buộc: `HistoricalQuoteIntro` + Quote-Quiz 3–5 Giây

**100% tập của Bò Học Lịch Sử** mở màn bằng component **`HistoricalQuoteIntro`** (`BoHocLichSuV5.tsx` — nền sơn mài tối `#0E0906`, ánh đuốc vàng lướt ngang, tàn lửa bay nhẹ, chữ `Noto Serif` nổi từng dòng, triện son `SỬ VIỆT` / `SÁT THÁT`) kết hợp **cơ chế Quote-Quiz 3–5 giây (Active Recall)**:

- **Đọc câu nói / câu thơ / ca dao bất hủ TRƯỚC — KHÔNG nêu tên nhân vật / sự kiện**, hỏi ngay *"Trong ba giây, bạn có biết câu nói / câu thơ này của ai (hoặc nói về ai) không?"*, trên màn hình ẩn tác giả thành `— ??? · BẠN CÓ ĐOÁN RA TRONG 3 GIÂY?`, ngắt nhịp `[pause 0.8s]` kèm `sfx_cue: "gong_reveal"` / `"boom_subtle"`, rồi **LẬT MỞ nhân vật/sự kiện ngay Beat 2 (`0:05`)**!

### Cấu Trúc Nhịp Kể 60–65 Giây Chuẩn Hóa

| Khung thời gian | Giai đoạn kể chuyện | Module hình ảnh chủ đạo | Nhiệm vụ biên tập & giữ chân (*Retention*) |
|---|---|---|---|
| **`0:00 – 0:05`** | **HOOK QUOTE-QUIZ (`HistoricalQuoteIntro`)** | `ParallaxArchive25D` (`quote`, `quoteLines`, `quoteAuthor: "— ??? · BẠN CÓ ĐOÁN RA TRONG 3 GIÂY?"`, `sealText`, `eraTag`, `sfx_cue: "gong_reveal"`) | Kích hoạt **Active Recall** dù khán giả **tắt tiếng (*mute-readable*)**: hiện câu nói/thơ/ca dao bất hủ + ẩn tên tác giả (`— ???`) + `[pause 0.8s]` kéo comment (*"Đoán ra ngay giây thứ 2!"*). Không đặt cameo mascot che chữ ở Beat 1. |
| **`0:05 – 0:20`** | **LẬT MỞ (REVEAL) & THẾ LƯỠNG NAN** | `ParallaxArchive25D` + `GeoMapV5` (`showVietnamIslands: true`) | Công bố nhân vật/sự kiện ngay giây thứ 5 và đặt họ vào tình thế ngặt nghèo, mâu thuẫn nội tâm hoặc định kiến lịch sử. |
| **`0:20 – 0:52`** | **BƯỚC NGOẶT & SỰ THẬT CHÍNH SỬ** | `NewspaperZoom` (*Đại Việt Sử Ký Toàn Thư* / *Đại Nam Liệt Truyện*), `TacticalBattleV5`, `BarChart`, `ParallaxArchive25D` | Hé lộ hành động bước ngoặt và đối chiếu **chính sử vs dã sử** minh bạch. Chuyển cảnh mỗi 4–6 giây, kết hợp `storyTakeaway` sắc gọn và `BullHost` medallion (`BÒ SỬ GIA`) dẫn chuyện. |
| **`0:52 – 1:05`** | **DƯ ÂM CẢM XÚC & CTA THẢO LUẬN** | `ParallaxArchive25D` (`solemn` / `explaining`) | Kết đọng bằng giá trị tinh thần vượt thời gian nối về hôm nay + **1 câu hỏi mở 2 vế văn minh** kích hoạt bình luận, lưu video và chia sẻ. |

### Quy Chuẩn Sử Liệu & Minh Bạch Học Thuật
- Mọi tập phải dẫn nguồn gốc từ chính sử (*Đại Việt Sử Ký Toàn Thư*, *Đại Nam Thực Lục*, *Đại Nam Chính Biên Liệt Truyện*, *Khâm Định Việt Sử Thông Giám Cương Mục*, *Hồ sơ lưu trữ quốc gia*).
- Bắt buộc **phân biệt rõ chính sử và dã sử / truyền thuyết dân gian** ngay trong hồ sơ kịch bản và khi kể chuyện (tuyệt đối không đánh tráo giai thoại thành chính sử).

---

## 3. Hệ Thống 4 Trụ Cột Nội Dung — 24 Tập Chuẩn (6 Tập / Trụ Cột)

### Trụ Cột 1: NHÂN VẬT (*Chân Dung Danh Nhân & Bản Lĩnh Con Người*)
> Tập trung vào **con người thật**: nỗi sợ, lựa chọn sinh tử, góc khuất ít người biết và sự công bằng lịch sử.

| STT | Mã tập | Tiêu đề tập | Câu nói / Câu thơ / Ca dao mở đầu (`HistoricalQuoteIntro`) | Trạng thái |
|---:|---|---|---|---|
| 1 | `VH-S11` | **Trần Quốc Toản (16 tuổi):** *"Phá cường địch, báo hoàng ân"* & quả cam nát bến Bình Than (1282) | *"Phá cường địch, báo hoàng ân."* — Lá cờ thêu sáu chữ vàng (1282) | **Launch Wave (Sẵn sàng render)** |
| 2 | `VH-S12` | **Thái sư Trần Thủ Độ:** *"Đầu thần chưa rơi xuống đất"* — Góc nhìn công bằng về kiến trúc sư 175 năm triều Trần | *"Đầu thần chưa rơi xuống đất, xin bệ hạ đừng lo!"* — Trần Thủ Độ (1258) | **Launch Wave (Sẵn sàng render)** |
| 3 | `VH-S14` | **Nữ tướng Bùi Thị Xuân:** Câu ca đất võ & người phụ nữ luyện đội tượng binh bất khuất đến phút cuối | *"Ai về Bình Định mà coi / Con gái Bình Định bỏ roi đi quyền."* — Ca dao đất võ | **Launch Wave (Scripted)** |
| 4 | `VH-S16` | **Nguyễn Trãi & Án oan Lệ Chi Viên (1442):** *"Đem đại nghĩa để thắng hung tàn"* và bi kịch bậc khai quốc công thần | *"Đem đại nghĩa để thắng hung tàn / Lấy chí nhân để thay cường bạo."* — Bình Ngô Đại Cáo (1428) | **Launch Wave (Scripted)** |
| 5 | `VH-S17` | **Trạng Trình Nguyễn Bỉnh Khiêm:** Ba lời sấm thay đổi cục diện Trịnh – Nguyễn và chữ "Nhàn" giữa thời loạn | *"Hoành Sơn nhất đái, vạn đại dung thân."* — Lời khuyên nổi tiếng gửi Nguyễn Hoàng | `planned` |
| 6 | `VH-S18` | **Chu Văn An & Thất Trảm Sớ:** Người thầy dám dâng sớ xin chém bảy quyền thần giữa triều nhà Trần | *"Khí tiết người thầy không cúi đầu trước quyền lực."* — Chuyện dâng Thất Trảm Sớ (thế kỷ XIV) | `planned` |

### Trụ Cột 2: CÂU CHUYỆN (*Chuyện Sử Chưa Kể, Đời Sống & Bước Ngoặt*)
> Những lát cắt lịch sử giàu kịch tính đời thường, bước ngoặt số phận, kinh tế – luật pháp – thương cảng khiến người trẻ thốt lên *"Hóa ra ngày xưa đã đỉnh vậy!"*.

| STT | Mã tập | Tiêu đề tập | Câu nói / Câu thơ / Ca dao mở đầu (`HistoricalQuoteIntro`) | Trạng thái |
|---:|---|---|---|---|
| 7 | `VH-S13` | **Bến Nhà Rồng (5/6/1911):** Chàng trai 21 tuổi trên tàu *Amiral Latouche-Tréville* và hai bàn tay làm phụ bếp tìm đường cứu nước | *"Tôi muốn đi ra ngoài, xem họ làm thế nào, rồi trở về giúp đồng bào chúng ta."* — Nguyễn Tất Thành (1911) | **Launch Wave (Scripted)** |
| 8 | `VH-S03` | **Bộ luật Hồng Đức (1483):** Vì sao phụ nữ Đại Việt thế kỷ 15 có quyền thừa kế ngang nam giới? | *"Con trai con gái chia đều sản nghiệp."* — Tinh thần Quốc triều Hình luật (1483) | `scripted` |
| 9 | `VH-S08` | **Lương quan triều Nguyễn mua được bao nhiêu vàng?** So thu nhập người xưa với Gen Z văn phòng hôm nay | *"Bổng lộc định phẩm, liêm chính giữ triều."* — Đại Nam Hội Điển Sự Lệ (1839) | `scripted` |
| 10 | `VH-S09` | **Hội An thế kỷ 17:** Vì sao từng là "Singapore của Đông Nam Á" rồi chìm vào quên lãng? | *"Thứ nhất Kinh Kỳ, thứ nhì Phố Hiến — Đàng Trong có Hội An trên bến dưới thuyền."* — Sử thương cảng | `scripted` |
| 11 | `VH-S19` | **Thi Hương – Thi Hội thời xưa khó cỡ nào?** Tỷ lệ chọi khắc nghiệt hơn cả đại học top đầu hôm nay | *"Mười năm đèn sách, một buổi lều chõng."* — Ca dao khoa cử xưa | `planned` |
| 12 | `VH-S20` | **Trạm dịch hỏa tốc thời Nguyễn:** Cách đưa mật thư từ Huế ra Hà Nội trong 4 ngày không cần động cơ | *"Ngựa trạm ngày đêm chẳng ngừng vó."* — Quy chế Trạm dịch thời Minh Mạng | `planned` |

### Trụ Cột 3: TRẬN CHIẾN (*Sa Bàn Chiến Thuật & Hậu Cần Cổ Đại*)
> Đặc sản `TacticalBattleV5` của Bò Học Lịch Sử — ra mắt mạnh từ **Tuần 3–4** khi khán giả đã yêu nhân vật và sẵn sàng mê đắm sa bàn.

| STT | Mã tập | Tiêu đề tập | Câu nói / Câu thơ / Ca dao mở đầu (`HistoricalQuoteIntro`) | Trạng thái |
|---:|---|---|---|---|
| 13 | `VH-S01` | **Bạch Đằng (938):** Cú tính thủy triều của Ngô Quyền khiến quân Nam Hán sập bẫy trong 1 buổi chiều | *"Nếu ta đem sức đang nhàn đợi quân mỏi mệt, tất phá được chúng."* — Ngô Quyền (938) | `ready` |
| 14 | `VH-S05` | **Chi Lăng (1427):** Cái bẫy thung lũng 20 km chém tướng Liễu Thăng ngay ngày đầu | *"Ngày mười tám, trận Chi Lăng, Liễu Thăng thất thế / Ngày hai mươi, trận Mã Yên, Liễu Thăng cụt đầu."* — Bình Ngô Đại Cáo | `ready` |
| 15 | `VH-S06` | **Phòng tuyến Như Nguyệt (1077):** Cách Lý Thường Kiệt biến con sông thành bức tường thép chặn 30 vạn quân Tống | *"Nam quốc sơn hà Nam đế cư / Tiệt nhiên định phận tại thiên thư."* — Bài thơ thần (1077) | `scripted` |
| 16 | `VH-S07` | **Quang Trung Tết Kỷ Dậu (1789):** Cuộc hành quân thần tốc 5 ngày với kỷ luật logistics kinh dị | *"Đánh cho sử tri Nam quốc anh hùng chi hữu chủ."* — Lời phủ dụ quân sĩ (1789) | `scripted` |
| 17 | `VH-S10` | **Kế "Vườn không nhà trống" (1285):** Nhà Trần đánh vào dạ dày 50 vạn quân Nguyên Mông thế nào? | *"Đoạt sáo Chương Dương độ / Cầm Hồ Hàm Tử quan."* — Trần Quang Khải (1285) | `scripted` |
| 18 | `VH-S02` | **Lý Thường Kiệt (1075):** Đòn đánh phủ đầu sang tận Ung Châu phá kho hậu cần nhà Tống | *"Ngồi yên đợi giặc không bằng đem quân đánh trước để chặn mũi nhọn của giặc."* — Lý Thường Kiệt (1075) | `scripted` |

### Trụ Cột 4: HÀO KHÍ YÊU NƯỚC (*Khí Phách & Lòng Dân Ngàn Năm*)
> Những khoảnh khắc cả dân tộc đồng lòng, khí phách bất khuất chạm thẳng niềm tự hào Việt Nam — tỷ lệ chia sẻ (*share*) và xem lại (*replay*) cao nhất.

| STT | Mã tập | Tiêu đề tập | Câu nói / Câu thơ / Ca dao mở đầu (`HistoricalQuoteIntro`) | Trạng thái |
|---:|---|---|---|---|
| 19 | `VH-S15` | **Hội nghị Diên Hồng (1284):** Tiếng hô *"Đánh!"* đồng thanh của các bô lão trước 50 vạn quân Nguyên | *"Nên hòa hay nên đánh?" — "Đánh!" Muôn người cùng hô một lời, như từ một miệng phát ra.* — Toàn Thư (1284) | **Launch Wave (Scripted)** |
| 20 | `VH-S21` | **Bình Ngô Đại Cáo (1428):** Bản tuyên ngôn độc lập vang danh hơn cả tiếng gươm giáo | *"Như nước Đại Việt ta từ trước / Vốn xưng nền văn hiến đã lâu."* — Nguyễn Trãi (1428) | `planned` |
| 21 | `VH-S22` | **Hai Bà Trưng (40 SCN):** Lời thề sông Hát và cuộc khởi nghĩa giành độc lập đầu tiên sau Bắc thuộc | *"Một xin rửa sạch nước thù / Hai xin đem lại nghiệp xưa họ Hùng."* — Thiên Nam Ngữ Lục | `planned` |
| 22 | `VH-S23` | **Trần Bình Trọng (1285):** *"Ta thà làm quỷ nước Nam"* — Khí phách trước lưỡi đao quân Nguyên | *"Ta thà làm quỷ nước Nam, chứ không thèm làm vương đất Bắc!"* — Đại Việt Sử Ký Toàn Thư (1285) | `planned` |
| 23 | `VH-S24` | **Hịch Tướng Sĩ (1284):** Cú đánh tâm lý học vĩ đại nhất khiến cả dân tộc khắc hai chữ "Sát Thát" | *"Dẫu cho trăm thân này phơi ngoài nội cỏ, nghìn xác này gói trong da ngựa, ta cũng vui lòng."* — Trần Hưng Đạo (1284) | `planned` |
| 24 | `VH-S04` | **Bạch Đằng – Vân Đồn (1288):** Trần Khánh Dư & lòng dân đóng cọc giữ từng tấc biển trời Đại Việt | *"Quân đội cốt tinh nhuệ, không cốt đông — Vua tôi đồng lòng, cả nước góp sức."* — Trần Hưng Đạo | `scripted` |

---

## 4. Lịch Khai Kênh 4 Tuần Đầu Tiên (Launch Schedule · GMT+7)

> **Tần suất khai kênh:** **4 Shorts/tuần** (Thứ 2, Thứ 4, Thứ 6, Chủ Nhật · khung giờ vàng `20:00` GMT+7 trên YouTube Shorts, TikTok, Facebook Reels).  
> **Tỷ lệ Tuần 1–2:** **6/8 tập (75%) Nhân vật & Câu chuyện** + **2/8 tập (25%) Hào khí Yêu nước** (0% Trận chiến nặng sa bàn).  
> **Tỷ lệ Tuần 3–4:** Bắt đầu mở khóa **Trụ cột 3 (Trận chiến)** với 4/8 tập sa bàn đỉnh cao xen kẽ Nhân vật, Câu chuyện và Hào khí.

### Tuần 1 — Ra Mắt & Chạm Tim Khán Giả (*75% Nhân vật & Câu chuyện · 25% Hào khí*)

| Ngày | Giờ | Mã tập | Trụ cột | Chủ đề & Mục tiêu thuật toán |
|---|---|---|---|---|
| **Thứ 2** | `20:00` | `VH-S11` | **1. Nhân vật** | **Trần Quốc Toản (16 tuổi) bóp nát quả cam** — Mở màn khai kênh cực gần tuổi trẻ, hình ảnh quả cam & lá cờ 6 chữ vàng cực dễ viral. |
| **Thứ 4** | `20:00` | `VH-S13` | **2. Câu chuyện** *(+ Yêu nước)* | **Bến Nhà Rồng 5/6/1911** — Chàng trai 21 tuổi & hai bàn tay làm phụ bếp; kéo tỷ lệ *save* & *share* cực cao. |
| **Thứ 6** | `20:00` | `VH-S12` | **1. Nhân vật** | **Thái sư Trần Thủ Độ** — Giải oan câu nói *"Đầu thần chưa rơi xuống đất"* & góc nhìn công bằng gây bão bình luận tranh luận văn minh. |
| **Chủ Nhật** | `20:00` | `VH-S15` | **4. Hào khí Yêu nước** *(+ Câu chuyện)* | **Hội nghị Diên Hồng (1284)** — Cao trào cảm xúc cuối tuần với tiếng hô *"Đánh!"* đồng thanh của các bô lão. |

### Tuần 2 — Khắc Sâu Bản Sắc Kể Chuyện Con Người (*75% Nhân vật & Câu chuyện · 25% Hào khí*)

| Ngày | Giờ | Mã tập | Trụ cột | Chủ đề & Mục tiêu thuật toán |
|---|---|---|---|---|
| **Thứ 2** | `20:00` | `VH-S14` | **1. Nhân vật** | **Nữ tướng Bùi Thị Xuân** — Mở rộng tệp khán giả nữ, câu chuyện tượng binh đất võ đầy khí chất. |
| **Thứ 4** | `20:00` | `VH-S16` | **1. Nhân vật / 2. Câu chuyện** | **Nguyễn Trãi & Án oan Lệ Chi Viên (1442)** — Kịch tính lịch sử, bi kịch minh oan sau 22 năm kéo *completion rate* > 80%. |
| **Thứ 6** | `20:00` | `VH-S08` | **2. Câu chuyện** | **Lương quan triều Nguyễn mua được bao nhiêu vàng?** — Đổi nhịp nhẹ nhàng, gần ví tiền Gen Z để mở rộng reach tự nhiên. |
| **Chủ Nhật** | `20:00` | `VH-S23` | **4. Hào khí Yêu nước** | **Trần Bình Trọng (1285):** *"Ta thà làm quỷ nước Nam"* — Chốt 2 tuần đầu với khí phách nhà Trần, dọn đường sang sa bàn Tuần 3! |

### Tuần 3 — Mở Khóa Sa Bàn Chiến Thuật (*Nối Tiếp Dòng Cảm Xúc Anh Hùng*)

| Ngày | Giờ | Mã tập | Trụ cột | Chủ đề & Mục tiêu thuật toán |
|---|---|---|---|---|
| **Thứ 2** | `20:00` | `VH-S10` | **3. Trận chiến** | **Vườn không nhà trống (1285)** — Nối thẳng từ Trần Quốc Toản (`VH-S11`) & Diên Hồng (`VH-S15`) sang sa bàn phản công Hàm Tử – Chương Dương! |
| **Thứ 4** | `20:00` | `VH-S03` | **2. Câu chuyện** | **Bộ luật Hồng Đức (1483)** — Quyền thừa kế phụ nữ thế kỷ 15 giữ nhịp nội dung văn hóa – xã hội. |
| **Thứ 6** | `20:00` | `VH-S05` | **3. Trận chiến** | **Trận Chi Lăng (1427)** — Nối tiếp Nguyễn Trãi (`VH-S16`) sang màn phục kích thung lũng 20 km chém tướng Liễu Thăng. |
| **Chủ Nhật** | `20:00` | `VH-S24` | **4. Hào khí Yêu nước** | **Hịch Tướng Sĩ (1284)** — Đẩy hào khí cuối tuần, cộng hưởng với chuỗi nhà Trần đang nóng trên kênh. |

### Tuần 4 — Tăng Tốc Chuyên Sâu & Khởi Động Video Dài 16:9

| Ngày | Giờ | Mã tập | Trụ cột | Chủ đề & Mục tiêu thuật toán |
|---|---|---|---|---|
| **Thứ 2** | `20:00` | `VH-S07` | **3. Trận chiến** | **Quang Trung hành quân thần tốc 5 ngày (1789)** — Nối tiếp khí chất Tây Sơn từ Bùi Thị Xuân (`VH-S14`). |
| **Thứ 4** | `20:00` | `VH-S09` | **2. Câu chuyện** | **Hội An thế kỷ 17** — Câu chuyện thương cảng quốc tế giữ chân khán giả yêu du lịch & văn hóa. |
| **Thứ 6** | `20:00` | `VH-S01` | **3. Trận chiến** | **Bạch Đằng (938) — Cú tính thủy triều của Ngô Quyền** — Tập flagship sa bàn thủy văn. |
| **Chủ Nhật** | `20:00` | `VH-S22` | **4. Hào khí Yêu nước** | **Hai Bà Trưng (40 SCN)** + **Poll Cộng Đồng** bình chọn tập dài 16:9 đầu tiên (*Đế chế Nguyên Mông vs Đại Việt* hoặc *Chân dung danh nhân triều Trần*). |

---

## 5. Cổng Kiểm Duyệt Bắt Buộc Trước Khi Render (`qa_gate_v5.py`)

1. **Beat 1 bắt buộc là `HistoricalQuoteIntro`:** Dùng `"visual_module": "ParallaxArchive25D"` kèm đầy đủ `visualProps.quote`, `quoteLines`, `quoteAuthor`, `sealText`, `eraTag`, và `center: [lon, lat]` (đảm bảo vượt qua `qa_gate_v5.py` đồng thời tự động kích hoạt `HistoricalQuoteIntro` trong `BoHocLichSuV5.tsx`).
2. **Bản đồ chuẩn chủ quyền & v6:** Mọi beat `GeoMapV5` / `TacticalBattleV5` có tọa độ `[lon, lat]` giãn cách rõ ràng, luôn bật `"showVietnamIslands": true` khi hiển thị Việt Nam.
3. **Mascot chuẩn 8 trạng thái:** Chỉ dùng 8 `cow_mood` hợp lệ (`strategist`, `amazed`, `explaining`, `solemn`, `shocked`, `detective`, `calculating`, `skeptical`); bỏ trống `cow_mood` ở Beat 1 để màn hình câu nói bất hủ trang trọng tối đa.
4. **Cấm tuyệt đối:** Không dùng `SplitCompare`, không dùng `annotations` kiểu `circle`, không để ký tự góc nhọn trong caption đăng tải đa nền tảng.
