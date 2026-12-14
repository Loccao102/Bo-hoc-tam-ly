# Series Plan & Channel Architecture — Bò Học Văn (`vn-lit`) & Bò Bóc Giá (`vn-teardown`)

- **Owner:** Research & Script Showrunner (`bo-van-bocgia`)
- **Scope:**
  1. New Channel Profile Blueprint: **Bò Học Văn (`vn-lit` / `@BoHocVan`)**
  2. Series Architecture Expansion: **Bò Bóc Giá (`vn-teardown` / `@BoBocGia`)**
- **Production Standard:** Remotion V4/V5 Mixed-Media (`SHORT` 9:16, 45–60s, VieNeu-TTS 1.0x–1.13x, 145–175 Vietnamese words, 10–12 visual beats with `cow_mood`, zero `SplitCompare` dead-space boxes).

---

## PHẦN 1: CHANNEL PROFILE BLUEPRINT — BÒ HỌC VĂN (`vn-lit` / `@BoHocVan`)

### 1.1. Channel Identity & Positioning
- **Channel ID:** `vn-lit`
- **Brand & Handle:** **Bò Học Văn** (`@BoHocVan`)
- **Language & Format:** Vietnamese (`VI`) · Primary `SHORT` (9:16, 52–60s) · Expansion `DUAL` (16:9 6–9 min literary essays)
- **TTS Engine:** `VieNeu-TTS` (`1.0x`, warm literary-editorial pacing; natural pauses around literary quotes, no rushed sports cadence)
- **Mascot:** `BullHost` — Phiên bản **Nhà Phê Bình Văn Học / Biên Tập Viên Tạp Chí** (kính gọng tròn cổ điển, cầm bút máy ngòi vàng, xuất hiện dạng cameo góc khung hình với `cow_mood`: `solemn`, `explaining`, `detective`, `skeptical`, `amazed`, `shocked`).
- **Editorial DNA (Tuyên ngôn nội dung):**
  - **KHÔNG** tóm tắt sách giáo khoa, **KHÔNG** đọc văn mẫu ôn thi đại học, **KHÔNG** đạo lý sáo rỗng.
  - **ĐỌC LẠI VĂN HỌC BẰNG ĐÔI MẮT NGƯỜI TRƯỞNG THÀNH (20–30 tuổi):** Giải mã tác phẩm kinh điển Việt Nam và thế giới như những **hồ sơ xã hội, hồ sơ kinh tế, hồ sơ truyền thông và hồ sơ thân phận con người**.
  - **Tại sao Gen Z xem và chia sẻ mạnh?** Thế hệ 18–28 tuổi từng bị "ám ảnh học thuộc dẫn chứng" thời cấp 3. Khi họ nhận ra *Chí Phèo* là một hồ sơ bị hệ thống nghiền nát, *Xuân Tóc Đỏ* là KOL thao túng truyền thông năm 1936, hay *300 lạng bạc* của Thúy Kiều tương đương gần 1 tỷ đồng sức mua gạo hôm nay, họ có cảm giác **"vỡ òa — hóa ra hồi đi học mình chưa hiểu hết tầm vóc của các cụ!"** → Tỷ lệ bình luận tranh luận và lưu lại (Save/Share) cực cao.

#### Công Thức Mở Đầu Bắt Buộc (Dùng Chung Với Bò Học Lịch Sử): Literary Quote-Quiz 3–5 Giây (Active Recall)
Đồng bộ 100% cơ chế mở màn với **`vn-history` (`HistoricalQuoteIntro`)** để tạo chữ ký nhận diện chéo giữa hai kênh Sử – Văn:
- **Beat 1 (`0:00–0:05` — Quote-Quiz ẩn tác phẩm/nhân vật):** Đọc nguyên văn **1 câu văn, câu thơ hoặc lời thoại kinh điển** trong tác phẩm, **KHÔNG nêu tên tác phẩm hay nhân vật**, hỏi ngay: *"Trong ba giây, đố bạn câu này nằm trong tác phẩm nào / là của nhân vật nào?"* kèm `[pause 0.8s]` + `sfx_cue: "gong_reveal"` hoặc `"page_turn_boom"`.
- **Màn hình Beat 1:** Hiện trích dẫn nổi từng dòng trên trang sách cổ, ẩn tên tác giả/tác phẩm thành `— ??? · BẠN CÓ ĐOÁN RA TRONG 3 GIÂY?` (tuyệt đối không đặt cameo mascot che chữ ở Beat 1).
- **Beat 2 (`0:05` — Lật mở):** Công bố tác phẩm/tác giả ngay giây thứ 5 rồi mới dẫn vào góc nhìn hồ sơ tuổi 22+.
  - *Ví dụ (`VL-S01` — Chí Phèo):* *"Ai cho tao lương thiện? Trong ba giây, bạn có nhớ câu hỏi xé lòng này của nhân vật nào không? [pause 0.8s]"* → lật mở **Chí Phèo (Nam Cao, 1941)**.
  - *Ví dụ (`VL-S02` — Vợ Nhặt):* *"Ăn thật! Cắm đầu ăn một chặp bốn bát bánh đúc liền chẳng chuyện trò gì. Trong ba giây, đố bạn bốn bát bánh đúc này nằm trong tác phẩm nào? [pause 0.8s]"* → lật mở **Vợ Nhặt (Kim Lân, 1945)**.

### 1.2. Mixed-Media Literary Editorial Visual Identity (`ENGINE_F_LITERARY_EDITORIAL`)
Khác biệt hoàn toàn với `vn-history` (giấy dó tối màu / chiến trường) và `bhtl` (zine tâm lý xanh ngọc):
- **Surface / Texture:** Nền trang sách giấy kem ngả vàng cổ điển (`#F5EFE2` / `#EFE7D6`) có hạt giấy mịn (paper grain), vết gập gáy sách nhẹ, mờ số trang và đường kẻ lề.
- **Color Palette:**
  - `bg`: `#F5EFE2` (Aged Cream Book Page)
  - `surface`: `#EAE0CC` (Vintage Folio Card)
  - `ink`: `#172554` (Fountain-Pen Ink Navy — chữ chính & nét gạch)
  - `accent`: `#881337` (Warm Burgundy / Mực đỏ chấm bài & gạch chân nhấn mạnh)
  - `gold`: `#B45309` (Antique Brass — trích dẫn, năm xuất bản, tem thư mục)
- **Mixed-Media Collage Rules:**
  - **Real Archival Photos & Manuscripts:** Ảnh tư liệu Đông Dương 1920–1945 (Wikimedia Commons / Gallica BnF), bản in lần đầu báo *Hà Nội Báo*, *Tiểu Thuyết Thứ Bảy*, bản Nôm/Quốc ngữ *Truyện Kiều*, tranh minh họa cổ điển *Hoàng Tử Bé* (bản gốc 1943 hoặc ảnh tư liệu Saint-Exupéry).
  - **Hand-Drawn Editorial Annotations:** Nét gạch chân bút máy màu đỏ đô (`#881337`), khoanh tròn từ khóa đắt giá, ghi chú bên lề (margin notes) kiểu biên tập viên đọc bản thảo, băng dính giấy dán ảnh tư liệu (washi tape).
  - **Allowed Signature Modules (CẤM `SplitCompare`):**
    1. `ParallaxArchive25D` — Ảnh tư liệu cắt lớp 2.5D + trích dẫn đắt giá + vòng tròn bút máy.
    2. `NewspaperZoom` — Cận cảnh trang sách, trang báo *Hà Nội Báo* 1936, bản in đầu tiên với dòng chữ được highlight mực đỏ/vàng.
    3. `KenBurnsPhoto` — Ảnh chân dung nhà văn, làng quê Bắc Bộ, Tây Bắc, Paris xưa với zoom chậm điện ảnh.
    4. `CostBreakdown` / `BarChart` / `LineChart` — Quy đổi kinh tế-xã hội trong văn học (300 lạng bạc, giá gạo 1945, đường cong biến chất nhân vật).

### 1.3. Ba Trụ Cột Series Viral Cho Gen Z (`vn-lit`)

| Trụ cột (Series Pillar) | Khái niệm & Góc đánh | Vì sao chạm Gen Z | Mô-đun chủ lực |
|---|---|---|---|
| **Pillar 1: Hồ Sơ Đọc Lại Tuổi 22+** *(Re-reading Classics as Adults)* | Mở lại các tác phẩm từng học thuộc lòng ở trường nhưng soi bằng trải nghiệm đi làm, áp lực xã hội, đổ vỡ và cô đơn của người trẻ. | Giải tỏa "chấn thương văn mẫu", tạo khoảnh khắc *"hồi cấp 3 cô giảng không thấm, giờ đi làm đọc lại nổi da gà"*. | `ParallaxArchive25D`, `NewspaperZoom`, `KenBurnsPhoto` |
| **Pillar 2: Giải Mã Kinh Tế & Xã Hội Trong Văn Chương** *(Literary Forensics)* | Quy đổi tiền bạc, của hồi môn, nạn đói, cơ chế truyền thông, địa vị xã hội trong tác phẩm ra con số thực tế hôm nay. | Kết hợp sức hút "bóc số liệu" với văn học — biến câu chữ mơ hồ thành sự thật định lượng gây sốc. | `CostBreakdown`, `BarChart`, `NewspaperZoom` |
| **Pillar 3: Chi Tiết 1 Dòng — Cú Twist Cả Tác Phẩm** *(Micro-Detail Close Reading)* | Cầm kính lúp soi đúng 1 chi tiết nhỏ (4 bát bánh đúc, tiếng sáo đêm xuân, bát cháo hành, chương con Cáo) để lật ngược cách hiểu quen thuộc. | Nhịp 60 giây siêu gọn, tạo độ sâu "văn học thật sự đỉnh cỡ này", kích thích tranh luận ở phần bình luận. | `NewspaperZoom`, `ParallaxArchive25D`, `LineChart` |

### 1.4. Danh Sách 15 Tập Khởi Động (`vn-lit` — `VL-S01` đến `VL-S15`)

#### Batch 1 — Đã viết kịch bản hoàn chỉnh (`VL-S01` đến `VL-S06`)
1. **`VL-S01` [Pillar 1]:** Chí Phèo không phải "lưu manh bẩm sinh" — đọc lại ở tuổi 22 mới thấy đây là hồ sơ một nạn nhân bị xã hội bóp méo *(Nam Cao, 1941)*
2. **`VL-S02` [Pillar 3]:** Vợ Nhặt (Kim Lân): Vì sao chỉ 4 bát bánh đúc lại đủ để một người phụ nữ đánh cược cả cuộc đời? *(Kim Lân, bối cảnh 1945)*
3. **`VL-S03` [Pillar 2]:** Xuân Tóc Đỏ (*Số Đỏ* — Vũ Trọng Phụng): "KOL thao túng truyền thông" đầu tiên của Việt Nam từ năm 1936! *(Vũ Trọng Phụng, 1936)*
4. **`VL-S04` [Pillar 3]:** Vợ Chồng A Phủ: Điều thật sự đánh thức Mỵ không phải A Phủ — mà là chi tiết tiếng sáo đêm tình mùa xuân *(Tô Hoài, 1952)*
5. **`VL-S05` [Pillar 2]:** Truyện Kiều dưới lăng kính đời thực: 300 lạng bạc bán mình năm xưa đổi ra tiền hôm nay là bao nhiêu? *(Nguyễn Du, đầu thế kỷ 19)*
6. **`VL-S06` [Pillar 1]:** Hoàng Tử Bé: Vì sao hồi nhỏ đọc thấy nhạt, 25 tuổi đọc lại chương con Cáo lại thấy đau? *(Antoine de Saint-Exupéry, 1943)*

#### Batch 2 — Roadmap 9 Tập Kế Tiếp (`VL-S07` đến `VL-S15`)
7. **`VL-S07` [Pillar 2]:** *Tắt Đèn* (Ngô Tất Tố): Sưu thuế 2 đồng 7 hào năm 1939 nặng cỡ nào mà chị Dậu phải bán cả con lẫn chó?
8. **`VL-S08` [Pillar 1]:** *Đời Thừa* (Nam Cao): Cơn ác mộng "chết mòn vì cơm áo gạo tiền" của một người trẻ từng mơ viết kiệt tác — đọc lúc 25 tuổi thấy chính mình.
9. **`VL-S09` [Pillar 3]:** *Chiếc Thuyền Ngoài Xa* (Nguyễn Minh Châu): Vì sao bức ảnh đẹp nhất đời nhiếp ảnh gia Phùng lại giấu một sự thật bạo hành phía sau?
10. **`VL-S10` [Pillar 1]:** *Hai Đứa Trẻ* (Thạch Lam): Chuyến tàu đêm chạy qua phố huyện — biểu tượng tàn nhẫn của nỗi sợ "mắc kẹt ở một nơi không tương lai".
11. **`VL-S11` [Pillar 3]:** *Lão Hạc* (Nam Cao): Vì sao Lão Hạc thà ăn bả chó tự sát chứ nhất quyết không đụng vào mảnh vườn của con trai?
12. **`VL-S12` [Pillar 2]:** *Vũ Như Tô* (*Vĩnh Biệt Cửu Trùng Đài*): Nghệ sĩ theo đuổi lý tưởng bằng tiền thuế dân — bài toán giữa nghệ thuật vị nghệ thuật và sinh kế.
13. **`VL-S13` [Pillar 1]:** *Hồn Trương Ba, Da Hàng Thịt* (Lưu Quang Vũ): Khi bạn phải sống trong một vỏ bọc không phải mình để làm hài lòng người khác.
14. **`VL-S14` [Pillar 3]:** *Người Lái Đò Sông Đà* (Nguyễn Tuân): Tại sao Nguyễn Tuân biến một người chèo đò bình thường thành "nghệ sĩ của tốc độ và kỷ luật"?
15. **`VL-S15` [Pillar 1]:** *Rừng Na Uy* (Haruki Murakami) hay *Bắt Trẻ Đồng Xanh* (J.D. Salinger): Vì sao văn học thế kỷ 20 nói trúng nỗi trống rỗng của Gen Z năm 2026?

### 1.5. Lịch Đăng & Nhịp Sản Xuất (`vn-lit`)
- **Tần suất:** **4 Shorts/tuần** (Thứ 2 – Thứ 4 – Thứ 6 – Chủ Nhật, khung giờ 19:30–20:30 GMT+7 khi sinh viên & dân văn phòng vừa xong việc, thích nội dung sâu lắng).
- **Tỷ lệ trụ cột:** 2 tập Pillar 1 (Đọc lại tuổi 22+) · 1 tập Pillar 2 (Kinh tế/Xã hội trong văn học) · 1 tập Pillar 3 (Chi tiết 1 dòng).
- **Nhịp mở rộng Long-form (`DUAL`):** Từ tuần thứ 5, chọn 1 chủ đề có tương tác cao nhất tháng phát triển thành bản `16:9` dài 8 phút (ví dụ: *"Hồ sơ hoàn chỉnh về xã hội Đông Dương 1930–1945 qua Nam Cao, Vũ Trọng Phụng và Ngô Tất Tố"*).

---

## PHẦN 2: SERIES ARCHITECTURE — BÒ BÓC GIÁ (`vn-teardown` / `@BoBocGia`)

### 2.1. Editorial Guardrails (Quy tắc bất di bất dịch)
- **ONLY Materials, Specs, BoM, Supply-Chain & Unit Economics:** Mọi tập PHẢI bóc tách rõ nguyên liệu, linh kiện, quy trình sản xuất (OEM/ODM/FOB), định phí vận hành (mặt bằng, nhân sự, chiết khấu đại lý, thuế, logistics) và biên lợi nhuận gộp/ròng.
- **ZERO Behavioral Psychology:** Tuyệt đối KHÔNG giải thích bằng hiệu ứng mỏ neo, FOMO, hiệu ứng hào quang, tâm lý đám đông hay mẹo định giá hành vi (những nội dung đó thuộc kênh `bhtl` — Bò Học Tâm Lý).
- **Evidence Transparency:** Luôn tách bạch số liệu từ báo cáo tài chính công khai / teardown độc lập (TechInsights, Omdia, Counterpoint, RunRepeat, Solereview, BCTC Jollibee/Masan/Nike/Adidas) với phần *"ước tính chuỗi cung ứng OEM/F&B"*.
- **Mandatory Visual Stack:** Mọi kịch bản `vt-s05` trở đi PHẢI dùng đủ **`ExplodedLayer`** (tách lớp linh kiện/nguyên liệu) + **`CostBreakdown`** (biểu đồ phân bổ giá vốn vs định phí/lãi gộp) + **`cow_mood`** (`detective`, `calculating`, `shocked`, `skeptical`, `explaining`). **CẤM `SplitCompare`**.

### 2.2. Ba Trụ Cột Series Đánh Thẳng Ví Tiền Gen Z (`vn-teardown`)

| Trụ cột (Series Pillar) | Trọng tâm bóc giá | Đối tượng & Động lực xem | Cấu trúc trực quan bắt buộc |
|---|---|---|---|
| **Pillar 1: F&B Trends & Đồ Uống Đô Thị** | Bóc định lượng từng gram bột, từng ml sữa, ly nhựa, mặt bằng ngã tư, nhân sự ca kíp và EBITDA của chuỗi F&B Việt Nam. | Gen Z uống cà phê/matcha 3–5 lần/tuần; muốn biết mình đang trả tiền cho nguyên liệu hay cho điều hòa và mặt bằng. | `ExplodedLayer` (lớp nguyên liệu trong ly) → `CostBreakdown` (COGS vs Rent/Staff/Margin) → `BarChart` |
| **Pillar 2: Lifestyle & Sports Hype** | Mổ xẻ đồ thể thao đang sốt (Pickleball, chạy bộ marathon, cầu lông, thời trang kỹ thuật): vật liệu lõi carbon, bọt PEBA, giá FOB xưởng vs giá bán lẻ. | Gen Z chi 2–6 triệu cho phong trào Pickleball, chạy bộ, gym; muốn phân biệt đâu là khác biệt vật liệu thật, đâu là phí thương hiệu/phân phối. | `ExplodedLayer` (cắt lớp vật liệu CAD) → `BarChart` (FOB vs Retail) → `CostBreakdown` |
| **Pillar 3: Tech & Skincare COGS** | Giải phẫu bảng linh kiện (BoM) thiết bị công nghệ (tai nghe ANC, bàn phím, sạc GaN) và bảng công thức hoạt chất mỹ phẩm (màng lọc UV, serum, vỏ airless, kiểm định SPF). | Gen Z chi mạnh cho skincare và đồ công nghệ; cực thích nhìn bảng BoM minh bạch từng con chip và từng hoạt chất. | `ExplodedLayer` (chip/driver/màng lọc) → `CostBreakdown` (BoM + R&D/Test + Retail) → `LineChart` / `BarChart` |

### 2.3. Danh Sách 15 Tập Series (`vn-teardown` — `VT-S05` đến `VT-S19`)

#### Batch Mới — Đã viết kịch bản hoàn chỉnh (`VT-S05` đến `VT-S10`)
1. **`VT-S05` [Pillar 1 — F&B]:** Ly Matcha Latte 75 nghìn: Bao nhiêu tiền bột matcha Nhật thật, bao nhiêu tiền sữa và mặt bằng?
2. **`VT-S06` [Pillar 1 — F&B]:** Cà phê chuỗi 59 nghìn vs cà phê cóc 18 nghìn: Bạn đang trả tiền cho hạt cà phê hay cho... điều hòa và ổ cắm?
3. **`VT-S07` [Pillar 2 — Sports]:** Vợt Pickleball 4 triệu vs vợt 400 nghìn: Mổ xẻ lõi tổ ong sợi carbon — khác công nghệ hay khác logo?
4. **`VT-S08` [Pillar 2 — Sports]:** Đôi giày chạy bộ đế Carbon 5 triệu: Giá xuất xưởng tại nhà máy thực tế bao nhiêu phần trăm?
5. **`VT-S09` [Pillar 3 — Skincare]:** Tuýp kem chống nắng 450 nghìn: Chi phí hoạt chất màng lọc UV thật sự chỉ bằng một bát phở?
6. **`VT-S10` [Pillar 3 — Tech]:** Tai nghe chống ồn ANC 6 triệu: Bóc linh kiện chip, driver và biên lợi nhuận ngành âm thanh

#### Batch Tiếp Theo — Roadmap 9 Tập Kế Tiếp (`VT-S11` đến `VT-S19`)
7. **`VT-S11` [Pillar 1 — F&B]:** Ly trà sữa trân châu đường đen 65 nghìn: Bóc chi phí lá trà, bột kem béo, trân châu và phí sàn giao đồ ăn 25%.
8. **`VT-S12` [Pillar 1 — F&B]:** Hộp bánh trung thu khách sạn 5 sao 1,8 triệu: Giá nhân bánh bên trong bao nhiêu, vỏ hộp sơn mài bao nhiêu?
9. **`VT-S13` [Pillar 2 — Lifestyle]:** Gọng kính thời trang 5 triệu trong TTTM: Tách vật liệu acetate, bản lề titan và biên lãi gộp ngành mắt kính toàn cầu.
10. **`VT-S14` [Pillar 2 — Sports]:** Áo thun thể thao vải kỹ thuật 1,2 triệu vs áo 150 nghìn: Khác nhau ở sợi polyester dệt vi lỗ hay ở chuỗi phân phối?
11. **`VT-S15` [Pillar 2 — Lifestyle]:** Bình giữ nhiệt inox 304 giá 1,1 triệu: Bóc lớp chân không hai thành, sơn tĩnh điện và giá FOB xưởng gia công.
12. **`VT-S16` [Pillar 3 — Skincare]:** Chai serum Vitamin C 30ml giá 900 nghìn: Giá hoạt chất L-Ascorbic Acid, chai thủy tinh chống UV và chi phí kiểm định độ ổn định.
13. **`VT-S17` [Pillar 3 — Tech]:** Củ sạc nhanh GaN 65W giá 750 nghìn vs sạc thường 180 nghìn: Mở mạch xem chip bán dẫn Gallium Nitride đắt hơn bao nhiêu?
14. **`VT-S18` [Pillar 3 — Tech]:** Bàn phím cơ custom nhôm CNC 4 triệu: Tách giá khung nhôm phay, mạch PCB hot-swap, switch và keycap PBT.
15. **`VT-S19` [Pillar 1 — F&B]:** Bát phở sân bay 180 nghìn vs phở phố 50 nghìn: Tách giá thịt bò, bánh phở và phí nhượng quyền mặt bằng nhà ga.

### 2.4. Lịch Đăng & Nhịp Sản Xuất (`vn-teardown`)
- **Tần suất:** **5 Shorts/tuần** (Thứ 2 đến Thứ 6, khung giờ 11:45–12:30 trưa giờ nghỉ ăn trưa — lúc Gen Z cầm ly cà phê/trà sữa hoặc lướt sàn TMĐT nhiều nhất).
- **Xoay vòng trụ cột hàng tuần:**
  - Thứ 2 & Thứ 5: **Pillar 1 (F&B Trends)** — dễ chạm đại chúng, tỷ lệ bình luận cao nhất.
  - Thứ 3: **Pillar 2 (Lifestyle & Sports Hype)** — bắt sóng Pickleball, Marathon, thời trang.
  - Thứ 4 & Thứ 6: **Pillar 3 (Tech & Skincare COGS)** — tỷ lệ Save/Share cao, kéo tệp khán giả mua hàng thông minh.
- **KPI Kiểm duyệt trước xuất bản:**
  1. TTS đọc trơn 100% số liệu đã viết thành chữ, độ dài 145–175 từ (~52–58 giây).
  2. Có ít nhất 1 `ExplodedLayer` + 1 `CostBreakdown`, không lặp 2 module liên tiếp, không dùng `SplitCompare`.
  3. Mọi con số đều có phân loại rõ: *(BCTC công khai / Teardown độc lập)* hoặc *(Ước tính chuỗi cung ứng)*.
  4. Không có bất kỳ lập luận tâm lý học hành vi nào.
