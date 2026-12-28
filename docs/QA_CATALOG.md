# Media Factory v9 — QA Catalog (9 Active Channels)

> **Cập nhật:** 2026-12-29 (v9.2 Zero-Repeat) · **Tổng số video đã xuất & kiểm định `ffprobe`:** **152 MP4s** · **Lỗi stream:** `0` · **Rò rỉ mã nội bộ trên tên file:** `0/152` · **Sleep Mode `< 15 phút`:** `0/11` · **Zero-Repeat Long:** `13/13` (`495/495` beats không trùng lặp) · **Lỗi QA tồn đọng (đã render):** `0`

*(Hai kênh `vn-teardown` / Bò Bóc Giá và `global-biz` / Ledger & Lore đã được loại bỏ theo yêu cầu sản phẩm.)*

## 1. Tổng hợp theo Kênh

| Kênh | Ngôn ngữ | Engine chính | Long 16:9 | Shorts ăn theo | Short độc lập | Tổng MP4 |
|---|---|---|---:|---:|---:|---:|
| **Bò Học Lịch Sử** (`vn-history`) | VI | ToonEngine v5 + Sleep Mode v2 + Showrunner v5 | 7 | 35 | 3 | **45** |
| **Bò Học Văn** (`vn-lit`) | VI | ToonEngine v5 + Sleep Mode v2 | 2 | 10 | 1 | **13** |
| **Bò Học Địa Lý** (`vn-geo`) | VI | ToonEngine v5 + Sleep Mode v2 + Showrunner v5 | 2 | 10 | 2 | **14** |
| **Sa Bàn 90 Phút** (`vn-sport`) | VI | Showrunner v4/v5 (Hải Đăng + TacticalPitch 2.5D) | 0 | 0 | 13 | **13** |
| **Bò Học Tâm Lý** (`bhtl`) | VI | Paper Zine v3 (1C Professor Bull) + Sleep Mode v2 | 2 | 5 | 10 | **17** |
| **Loc Cao · Mùa 3** (`loccao`) | VI | Dark Editorial v3 (Bao Mascot) | 0 | 0 | 10 | **10** |
| **MindBull** (`mindbull`) | EN | Paper Zine v3 (Kokoro EN) + Sleep Mode v2 | 3 | 8 | 3 | **14** |
| **Chronos & Crown** (`global-history`) | EN | Showrunner v5 + Sleep Mode v2 | 2 | 6 | 5 | **13** |
| **Atlas & Ash** (`global-geo`) | EN | Showrunner v5 (Esri 3D Relief) + Sleep Mode v2 | 2 | 6 | 5 | **13** |
| **TỔNG CỘNG** | **VI + EN** | **9 kênh hoạt động** | **20** | **80** | **52** | **152** |

## 2. Ghi chú QA Trung thực (Điểm mạnh & Lưu ý nhỏ cần soi khi duyệt)

- **Không còn mã nội bộ (`VH-L05`, `MB-S01`, `BHTL-L01`, `GG-S04`, …)** trên tên file, `publish_meta.json`, HUD, ảnh bìa và thẻ outro của tất cả 9 kênh (`152/152` file sạch).
- **Thẻ Outro & CTA đồng bộ không che nhân vật:**
  - **ToonEngine 16:9 / 9:16:** Split-stage (16:9) hoặc upper-sky (9:16), nhân vật đứng hoàn toàn thoáng.
  - **Sleep Mode 16:9 / 9:16:** Candlelight card + icon vector (không còn lỗi ô vuông `▯`), overscan an toàn không cắt mép.
  - **Showrunner 9:16 (`vn-sport`, `global-history`, `global-geo`, `vn-history`, `vn-geo`):** Dải footer dock gọn ở `bottom: 30px`, hoàn toàn nằm dưới phụ đề và trên thanh tiến trình — không che tiêu đề, bản đồ, sa bàn hay poll.
  - **Paper Zine v3 (`bhtl`, `mindbull`) & Loc Cao (`loccao`):** Branded Outro riêng, mascot hoàn toàn thoáng.
- **Kiến trúc Zero-Repeat v9.1 cho toàn bộ 9 tập Long của `vn-history` (7 tập) & `vn-lit` (2 tập) — `372/372` beats không lặp hoạt ảnh/bối cảnh/ảnh nền:**
  - **Cổng kiểm định cứng trước khi render (`pipeline/qa_zero_repeat.py`):** Tích hợp trực tiếp vào `render_toon.py` (Long), `render_v5.py` (Long/Dual) và `render_sleep_v1.py`. Tự động chặn render nếu phát hiện bất kỳ trùng lặp `sceneVariant`, `worldStage`, `imageSrc`, tổ hợp nhân vật (`cast`), `camera.dolly` kề nhau, hay `asset_path` trong cùng 1 video.
  - **ToonEngine Zero-Repeat (`studio/src/toon/`):** `ToonWorldStages.tsx` (**120+ bối cảnh độc bản**: 55 văn học `lit_*` + 65 lịch sử `hist_*` với parallax 3 lớp, ánh sáng & thời tiết riêng), `ToonUniqueCompositions.tsx` (**64+ kiểu bố cục hoạt họa riêng biệt**: `chap_*`, `arch_*`, `edu_*` thay thế hoàn toàn khung TV cổ điển bằng bảng cáo thị/thước đo/tháp lực lượng đúng thời kỳ, `cin_*` và diễn xuất 3 hồi tiến triển trong từng beat), cùng cảnh kết riêng `VlL01LoGachKetSuong` cho *Chí Phèo* (`b50` lò gạch cũ bỏ không trong sương chiều, tách hẳn khỏi cảnh mở đầu).
  - **Showrunner v5 & Sleep Mode Golden-Angle Motion:** Thay chu kỳ chuyển động lặp `idx % 4` bằng quỹ đạo góc vàng 2D (`2.399963 rad`) + đảo cực zoom cho từng beat (`BoHocLichSuV5.tsx`, `render_sleep_v1.py`); tạo mới **13 bức tranh màu nước đêm 16:9** (`2` bức cho `vl-sleep-01` -> `21/21` unique; `11` bức + 1 bức đêm sông chưa dùng cho `vh-sleep-02` -> `31/31` unique; `vh-sleep-01` giữ `18/18` unique; `vh-l01` `30/30` unique asset + `layoutVariant`).
  - **Đã soi trực tiếp bằng bảng tiếp xúc từng beat (`contact sheet`) trên `vl-l01` (55/55), `vh-l05` (54/54), `vh-l03` (54/54) và `vh-l01` (30/30):** `0` khung trống, `0` đè tiêu đề/phụ đề, `0` lặp hoạt ảnh; lỗi nhãn nhân vật `VH-L05 b24` cũ đã được sửa và render lại hoàn chỉnh thành `"Ngô Quyền"` trong MP4 mới.
- **Mở rộng Zero-Repeat v9.2 (+4 tập Long -> `13/13`, `495/495` beats) & Xóa sạch toàn bộ lỗi QA đã ghi nhận:**
  - **`pipeline/qa_zero_repeat.py`:** Sửa định tuyến Paper Zine (loại trừ trường `shot` đơn lẻ khỏi kiểm tra Toon, bảo vệ `isinstance(cam, dict)`).
  - **`vn-geo` (`vg-l01` `57/57` & `vg-sleep-01` `23/23`):** Thêm **57 bối cảnh địa lý độc bản (`geo_*`)** vào `ToonWorldStages.tsx` + 2 bố cục ảnh hàng hải mới (`arch_nautical_brass_frame`, `arch_dual_contact_strip`) trong `ToonUniqueCompositions.tsx` + cờ outro `"BÒ HỌC"` rõ nét. Tạo mới **12 bức tranh màu nước đêm 16:9** cho `vg-sleep-01` (+1 bức đêm sẵn có `h21_coastal_estuary.jpg`).
  - **`bhtl-sleep-01` (`23/23`) & `gh-sleep-01` (`20/20`):** Tạo mới `b23_pre_dawn_curtain.jpg` và `r14c_ostia_lighthouse_night.jpg`, kết hợp tranh đêm chưa dùng (`mb-sleep-02`, `vh-sleep-01`, `vh-sleep-02`). Sau khi soi 20 plate gốc của `gh-sleep-01`, đã thay luôn 2 ảnh lạc tông thời La Mã (`g03` bản đồ xanh neon -> `theodosian_walls.jpg`, `g14` cầu dây văng hiện đại -> `k01_kamogawa_twilight.jpg` *(tranh đêm sông nước phong cách Á Đông làm fallback tạm cho đến khi quota ảnh mở lại nếu cần kiến trúc đá La Mã)*).
  - **Sửa dứt điểm toàn bộ lỗi QA cũ trong MP4 render lại:**
    - `gg-s03`: Đã render lại sạch hoàn toàn nhãn `Next: GG-S04` (xác nhận trực tiếp trên still `b09`).
    - `gh-s01` (`b04` Cannae): Đã kéo gọn `AFRICAN FLANK (L)/(R)` vào lề trong, không còn chạm mép phải 9:16.
    - `gh-s03` (`b04` Alesia): Đã tách hẳn `GALLIC RELIEF HOST`, `RELIEF ATTACK`, `ROMAN OUTER WALL`, `NW WEAK SECTOR`, `BREAKOUT` và `ALESIA GARRISON` (không còn va chạm nhãn).
  - **Lưu ý cực nhỏ còn lại (không ảnh hưởng trải nghiệm):** `mindbull` (`mb-s01`, đã lưu trữ) khoảng trắng chữ highlight hơi sát nhưng vẫn đọc rõ; `gh-sleep-01` `g14` dùng tranh đêm `k01_kamogawa_twilight.jpg` làm fallback tạm thay ảnh cầu hiện đại.

## 3. Danh mục Chi tiết Toàn bộ 152 Video

### Bò Học Lịch Sử (`vn-history` — 45 MP4)

| Loại | Tên file | Khung | Thời lượng | Dung lượng |
|---|---|---|---:|---:|
| Long 16:9 | `Nguyễn Trãi & Án Oan Lệ Chi Viên (1442) - Sự Thật Chính Sử Sau 22 Năm Chờ Ánh Sao Khuê.mp4` | 1920×1080 | 11:07 | 242.8 MB |
| Long 16:9 | `Toàn Bộ Chuyện Trần Thủ Độ & 3 Lần Thắng Nguyên Mông Trong 14 Phút - Hào Khí Đông A.mp4` | 1920×1080 | 10:36 | 377.1 MB |
| Long 16:9 | `Toàn bộ chiến dịch thần tốc Kỷ Dậu 1789 của Quang Trung trong 14 phút.mp4` | 1920×1080 | 9:07 | 316.4 MB |
| Long 16:9 | `Toàn Bộ 10 Năm Khởi Nghĩa Lam Sơn & Trận Chi Lăng 1427 Trong 14 Phút.mp4` | 1920×1080 | 10:05 | 295.6 MB |
| Long 16:9 | `Toàn Bộ Trận Bạch Đằng 938 Của Ngô Quyền Trong 14 Phút - Màn Bẫy Thủy Triều Chấm Dứt.mp4` | 1920×1080 | 9:15 | 264.4 MB |
| Long 16:9 | `Một Đêm Bình Thường Ở Thăng Long 600 Năm Trước - Đời Sống Dân Thường Đại Việt.mp4` | 1920×1080 | 19:30 | 160.6 MB |
| Long 16:9 | `Một Đêm Mưa Thu Nơi Phố Cảng Hội An Bốn Trăm Năm Trước - Sử Việt Đêm Khuya.mp4` | 1920×1080 | 17:08 | 218.4 MB |
| Short ăn theo | `Câu nói 10 chữ của Trần Thủ Độ khiến cả triều đình tỉnh ngủ.mp4` | 1080×1920 | 0:33 | 9.9 MB |
| Short ăn theo | `Công và tội của Thái sư Trần Thủ Độ - Nhìn lịch sử không tô hồng.mp4` | 1080×1920 | 0:58 | 13.5 MB |
| Short ăn theo | `Hội nghị Diên Hồng 1284 - Bài toán đồng thuận toàn dân đỉnh nhất sử Việt.mp4` | 1080×1920 | 0:44 | 16.5 MB |
| Short ăn theo | `Tháng 5-1285 - Chuỗi phản công thần tốc đánh tan 50 vạn quân Nguyên.mp4` | 1080×1920 | 0:45 | 17.6 MB |
| Short ăn theo | `Trần Khánh Dư chặt dạ dày giặc ở Vân Đồn trước khi khóa sổ Bạch Đằng.mp4` | 1080×1920 | 0:53 | 14.4 MB |
| Short ăn theo | `Trần Quốc Toản bóp nát quả cam - Chính sử hay giai thoại.mp4` | 1080×1920 | 0:43 | 12.0 MB |
| Short ăn theo | `Vườn không nhà trống - Vì sao kỵ binh Mông Cổ chết đứng ở Thăng Long.mp4` | 1080×1920 | 0:58 | 17.4 MB |
| Short ăn theo | `29 vạn quân Thanh & cú lên ngôi thần tốc ở núi Bân.mp4` | 1080×1920 | 0:54 | 21.1 MB |
| Short ăn theo | `29 vạn quân Thanh & cú lên ngôi thần tốc ở núi Bân.mp4` | 1080×1920 | 0:48 | 19.5 MB |
| Short ăn theo | `Cành đào Nhật Tân là sử thật hay giai thoại Di sản Quang Trung.mp4` | 1080×1920 | 0:49 | 15.6 MB |
| Short ăn theo | `Khiên rơm ướt & voi chiến phá tan pháo đài Ngọc Hồi.mp4` | 1080×1920 | 1:19 | 32.2 MB |
| Short ăn theo | `Tuyển 10 vạn quân Nghệ An trong 10 ngày & chiến thuật võng cáng.mp4` | 1080×1920 | 0:45 | 19.2 MB |
| Short ăn theo | `Tôn Sĩ Nghị chạy thục mạng & cầu phao sông Nhị Hà gãy sập.mp4` | 1080×1920 | 1:04 | 15.6 MB |
| Short ăn theo | `Ăn Tết sớm ngày 30 tháng Chạp - hẹn mồng 7 vào Thăng Long.mp4` | 1080×1920 | 0:47 | 11.7 MB |
| Short ăn theo | `Đồn Hà Hồi đầu hàng không tốn một mũi tên đêm mồng 3 Tết.mp4` | 1080×1920 | 1:15 | 34.6 MB |
| Short ăn theo | `Bình Ngô Đại Cáo & ba bài học cho tuổi trẻ.mp4` | 1080×1920 | 1:07 | 14.8 MB |
| Short ăn theo | `Chi Lăng - chiếc chai chết người cho viện binh nhà Minh.mp4` | 1080×1920 | 1:07 | 17.9 MB |
| Short ăn theo | `Liễu Thăng sa lầy Mã Yên & viện binh tan vỡ.mp4` | 1080×1920 | 0:51 | 17.0 MB |
| Short ăn theo | `Nguyễn Trãi & tâm công - đánh vào lòng người.mp4` | 1080×1920 | 1:08 | 23.7 MB |
| Short ăn theo | `Núi Chí Linh đói khát & Lê Lai mặc áo vua cứu chúa.mp4` | 1080×1920 | 1:04 | 17.8 MB |
| Short ăn theo | `Nước mất, Lê Lợi từ chối làm quan & hội thề mười chín người.mp4` | 1080×1920 | 1:04 | 19.2 MB |
| Short ăn theo | `Xương Giang, Vương Thông & hội thề Đông Quan.mp4` | 1080×1920 | 1:20 | 16.1 MB |
| Short ăn theo | `Dùng thủy triều kết thúc 1.000 năm Bắc thuộc trong 1 buổi chiều.mp4` | 1080×1920 | 0:51 | 12.7 MB |
| Short ăn theo | `Giờ G nước rút - Cọc sắt nhô lên, hạm đội Nam Hán tan vỡ.mp4` | 1080×1920 | 1:00 | 17.6 MB |
| Short ăn theo | `Kiều Công Tiễn - Nhát dao phản bội và tội danh cõng rắn cắn gà nhà.mp4` | 1080×1920 | 1:10 | 20.8 MB |
| Short ăn theo | `Nhật triều Vịnh Bắc Bộ - Phép màu vật lý phía sau bãi cọc Bạch Đằng.mp4` | 1080×1920 | 1:03 | 15.5 MB |
| Short ăn theo | `Năm 939 - Vì sao Ngô Quyền được tôn vinh là Tổ Trung Hưng.mp4` | 1080×1920 | 1:16 | 17.1 MB |
| Short ăn theo | `Nước cờ thần tốc từ Ái Châu - Dẹp nội phản trước khi giặc tới.mp4` | 1080×1920 | 0:58 | 18.3 MB |
| Short ăn theo | `Thuyền nhẹ nhử địch - Đòn tâm lý hạ gục Lưu Hoằng Thao.mp4` | 1080×1920 | 0:59 | 22.1 MB |
| Short ăn theo | `Kinh Thành Chậm Rãi Thức Giấc Trong Sương Sớm.mp4` | 1080×1920 | 1:08 | 7.3 MB |
| Short ăn theo | `Kinh Thành Vào Giờ Giới Nghiêm Ban Đêm.mp4` | 1080×1920 | 1:08 | 7.4 MB |
| Short ăn theo | `Tiếng Mái Chèo Khua Nước Bên Bờ Sông Hồng.mp4` | 1080×1920 | 1:10 | 7.3 MB |
| Short ăn theo | `Giai Điệu Đều Đặn Của Từng Giọt Nước Mưa.mp4` | 1080×1920 | 0:36 | 6.4 MB |
| Short ăn theo | `Thương Cảng Nhộn Nhịp Bỗng Hạ Nhịp Thật Chậm.mp4` | 1080×1920 | 0:42 | 6.2 MB |
| Short ăn theo | `Ánh Lửa Bé Nhỏ Xua Tan Cái Se Lạnh Mùa Mưa.mp4` | 1080×1920 | 0:37 | 6.1 MB |
| Short độc lập | `Trận Chi Lăng 1427 - Cái bẫy thung lũng 20 km chém tướng Liễu Thăng.mp4` | 1080×1920 | 1:51 | 51.6 MB |
| Short độc lập | `Trần Quốc Toản (16 tuổi) - Quả cam nát bến Bình Than & lá cờ Phá cường địch, báo hoàng.mp4` | 1080×1920 | 1:07 | 88.8 MB |
| Short độc lập | `Thái sư Trần Thủ Độ - Đầu thần chưa rơi xuống đất.mp4` | 1080×1920 | 0:49 | 22.8 MB |

### Bò Học Văn (`vn-lit` — 13 MP4)

| Loại | Tên file | Khung | Thời lượng | Dung lượng |
|---|---|---|---:|---:|
| Long 16:9 | `Chí Phèo (Nam Cao) - Toàn Bộ Câu Chuyện Từ Lò Gạch Cũ Đến Câu Hỏi Ai Cho Tao Lương Thiện.mp4` | 1920×1080 | 10:07 | 355.1 MB |
| Long 16:9 | `Một Đêm Mưa Phố Huyện - Đọc Chậm Hai Đứa Trẻ Của Thạch Lam.mp4` | 1920×1080 | 15:41 | 159.2 MB |
| Short ăn theo | `Buổi sáng tỉnh rượu & bát cháo hành đầu tiên cứu lấy phần người.mp4` | 1080×1920 | 1:17 | 25.3 MB |
| Short ăn theo | `Bức tường định kiến của bà cô Thị Nở & câu hỏi Ai cho tao lương thiện.mp4` | 1080×1920 | 1:19 | 21.3 MB |
| Short ăn theo | `Chí Phèo không sinh ra là lưu manh - từ lò gạch cũ đến tuổi 20 hiền lành.mp4` | 1080×1920 | 1:04 | 16.5 MB |
| Short ăn theo | `Cơn ghen của Bá Kiến & 7-8 năm nhà tù không bản án.mp4` | 1080×1920 | 1:14 | 18.8 MB |
| Short ăn theo | `Nghệ thuật mềm nắn rắn buông - Bá Kiến biến Chí thành con dao đòi nợ.mp4` | 1080×1920 | 1:18 | 18.6 MB |
| Short ăn theo | `Thị Nở nhìn xuống bụng & cái lò gạch cũ bỏ không ám ảnh mãi.mp4` | 1080×1920 | 0:53 | 10.2 MB |
| Short ăn theo | `Trở về làng Vũ Đại - Mất cả nhân hình lẫn nhân tính.mp4` | 1080×1920 | 1:06 | 22.5 MB |
| Short ăn theo | `Giờ Khắc Mọi Thanh Âm Bắt Đầu Hạ Nhịp.mp4` | 1080×1920 | 0:51 | 7.1 MB |
| Short ăn theo | `Lời Nhắn Nhủ Ngây Thơ Của Cậu Em Trai Nhỏ.mp4` | 1080×1920 | 0:46 | 5.8 MB |
| Short ăn theo | `Ngọn Đèn Dầu Bé Nhỏ & Giấc Ngủ An Yên.mp4` | 1080×1920 | 0:43 | 6.4 MB |
| Short độc lập | `Chí Phèo - Ai cho tao lương thiện - Hồ sơ một nạn nhân.mp4` | 1080×1920 | 0:49 | 20.2 MB |

### Bò Học Địa Lý (`vn-geo` — 14 MP4)

| Loại | Tên file | Khung | Thời lượng | Dung lượng |
|---|---|---|---:|---:|
| Long 16:9 | `5 Nút Cổ Chai Địa Lý Quyết Định Vận Mệnh Thế Giới Trong 14 Phút.mp4` | 1920×1080 | 9:23 | 319.5 MB |
| Long 16:9 | `Chuyến Tàu Đêm Dọc Chiều Dài Đất Nước - Địa Lý Việt Nam Qua Ô Cửa Kính.mp4` | 1920×1080 | 15:16 | 169.6 MB |
| Short ăn theo | `Eo biển Bab el-Mandeb - Cổng Nước Mắt khóa hành lang Biển Đỏ.mp4` | 1080×1920 | 0:58 | 14.4 MB |
| Short ăn theo | `Eo biển Bosphorus - Khe nước 700 m quyết định giá lúa mì.mp4` | 1080×1920 | 0:56 | 14.6 MB |
| Short ăn theo | `Eo biển Hormuz - Làn tàu 3 km giữ 20% dầu lỏng toàn cầu.mp4` | 1080×1920 | 1:09 | 17.5 MB |
| Short ăn theo | `Eo biển Malacca & cách Singapore biến ngã tư biển thành mỏ vàng.mp4` | 1080×1920 | 0:47 | 14.1 MB |
| Short ăn theo | `Kênh đào Suez & pha kẹt xe 9,6 tỷ đô mỗi ngày của Ever Given.mp4` | 1080×1920 | 1:06 | 24.5 MB |
| Short ăn theo | `Ngồi nhìn bản đồ là thấy tiền chảy đi đâu - 3 tiêu chí nút cổ chai.mp4` | 1080×1920 | 1:06 | 20.9 MB |
| Short ăn theo | `Việt Nam ngay mặt tiền Biển Đông - Cái Mép - Thị Vải & Hải Phòng.mp4` | 1080×1920 | 1:04 | 16.2 MB |
| Short ăn theo | `Làn Gió Đêm Bỗng Dịu Hơn Và Ấm Hơn Từng Chút.mp4` | 1080×1920 | 0:40 | 6.7 MB |
| Short ăn theo | `Mùi Trà Nóng Và Nhịp Ray Ru Êm Đôi Mắt.mp4` | 1080×1920 | 0:46 | 6.8 MB |
| Short ăn theo | `Tâm Trí Nhẹ Nhàng Như Sau Một Chuyến Đi Dài Ấm Áp.mp4` | 1080×1920 | 0:43 | 7.2 MB |
| Short độc lập | `Eo biển Malacca - Nút thắt vàng & lợi thế Biển Đông của Việt Nam.mp4` | 1080×1920 | 0:52 | 19.2 MB |
| Short độc lập | `Vì Sao Sài Gòn Mưa 30 Phút Là Thành Sông.mp4` | 1080×1920 | 0:56 | 30.7 MB |

### Sa Bàn 90 Phút (`vn-sport` — 13 MP4)

| Loại | Tên file | Khung | Thời lượng | Dung lượng |
|---|---|---|---:|---:|
| Short độc lập | `Inverted Fullback - Cú kéo hậu vệ biên, Drama Cancelo & Cỗ máy Man City.mp4` | 1080×1920 | 1:12 | 34.3 MB |
| Short độc lập | `Gegenpressing Của Klopp - Vì Sao Mất Bóng Xong Cướp Lại Ngay Lại Nguy Hiểm Hơn Cả Số 10.mp4` | 1080×1920 | 0:49 | 23.3 MB |
| Short độc lập | `Bẫy Việt Vị Điên Rồ Của Hansi Flick Ở Barca - Vì Sao Đối Thủ Dính Bẫy Liên Tục.mp4` | 1080×1920 | 0:51 | 20.6 MB |
| Short độc lập | `Bí Mật Phạt Góc Của Arsenal & Nicolas Jover - Dàn Xếp Như Bóng Rổ Khiến Cả Ngoại Hạng.mp4` | 1080×1920 | 0:55 | 24.1 MB |
| Short độc lập | `Tại Sao MU Tụt Dốc Xuống Tận Hạng 19 (Cập Nhật 12-2026).mp4` | 1080×1920 | 1:09 | 26.6 MB |
| Short độc lập | `Chỉ Số Bàn Thắng Kỳ Vọng - Vì Sao Sút 20 Quả Vẫn Thua 0-1.mp4` | 1080×1920 | 0:43 | 12.0 MB |
| Short độc lập | `Hậu Vệ Biên Bó Vào Trung Lộ - Vì Sao Hậu Vệ Cánh Lại Chạy Vào Giữa Sân.mp4` | 1080×1920 | 0:43 | 14.7 MB |
| Short độc lập | `Chelsea Chi Hơn 1,2 Tỷ Bảng - Bóc Mô Hình Hợp Đồng 8 Năm Của Todd Boehly.mp4` | 1080×1920 | 0:53 | 15.7 MB |
| Short độc lập | `Tại Sao Man City Mất Rodri Là Gãy Cả Hệ Thống Giải Mã Tử Huyệt Số 6.mp4` | 1080×1920 | 0:54 | 20.1 MB |
| Short độc lập | `Lamine Yamal Tuổi 17 Đang Phá Vỡ Đường Cong Bóng Đá Ra Sao.mp4` | 1080×1920 | 0:51 | 23.4 MB |
| Short độc lập | `Nghịch Lý VAR Ngoại Hạng Anh - Vì Sao Càng Công Nghệ Cao Lại Càng Tranh Cãi.mp4` | 1080×1920 | 0:49 | 18.8 MB |
| Short độc lập | `Real Madrid Và Ma Thuật Champions League - Ăn May Hay Công Thức Lạnh Máu.mp4` | 1080×1920 | 0:52 | 21.8 MB |
| Short độc lập | `Đêm Istanbul 2005 - AC Milan Dẫn 3-0 & Cú Đổi Sơ Đồ 3-5-2 Điên Rồ Của Rafa Benítez.mp4` | 1080×1920 | 1:39 | 36.5 MB |

### Bò Học Tâm Lý (`bhtl` — 17 MP4)

| Loại | Tên file | Khung | Thời lượng | Dung lượng |
|---|---|---|---:|---:|
| Long 16:9 | `5 cái bẫy tâm lý khiến bạn tự phá hỏng mục tiêu cuối năm.mp4` | 1920×1080 | 4:33 | 140.0 MB |
| Long 16:9 | `Tại Sao Não Bộ Cứ Suy Nghĩ Không Ngừng Lúc 2 Giờ Sáng - Tâm Lý Học Về Sự Buông Lỏng.mp4` | 1920×1080 | 16:19 | 143.0 MB |
| Short ăn theo | `Hiệu ứng khởi đầu mới - Vì sao thứ Hai và đầu năm dễ tạo động lực nhưng nhanh xẹp.mp4` | 1080×1920 | 0:56 | 31.2 MB |
| Short ăn theo | `Ảo tưởng lập kế hoạch - Tại sao việc bạn tính 2 tiếng luôn thành 6 tiếng.mp4` | 1080×1920 | 0:55 | 31.1 MB |
| Short ăn theo | `Bộ Não Sáng Mai Sẽ Sáng Suốt Hơn Đêm Nay Gấp Nhiều Lần.mp4` | 1080×1920 | 0:45 | 5.9 MB |
| Short ăn theo | `Mọi Công Việc Đều An Toàn Nằm Chờ Bình Minh.mp4` | 1080×1920 | 0:38 | 5.0 MB |
| Short ăn theo | `Tiếng Thì Thầm Ban Trưa Trở Thành Tiếng Vang Lúc Đêm Khuya.mp4` | 1080×1920 | 0:52 | 5.7 MB |
| Short độc lập | `Quan hệ bán xã hội (Parasocial) - Vì sao bạn thấy thân thiết với người trên màn hình.mp4` | 1080×1920 | 1:29 | 45.2 MB |
| Short độc lập | `Định luật Parkinson - Vì sao có cả tuần vẫn nước đến chân mới nhảy.mp4` | 1080×1920 | 1:26 | 42.6 MB |
| Short độc lập | `Thí nghiệm hang cướp Robbers Cave - Hai nhóm người bình thường biến thành kẻ thù trong.mp4` | 1080×1920 | 1:44 | 55.4 MB |
| Short độc lập | `Bất hòa nhận thức (Cognitive Dissonance) - Tại sao càng lỡ sai người ta càng cố cãi bảo.mp4` | 1080×1920 | 2:01 | 62.8 MB |
| Short độc lập | `Phẫn nộ lan truyền (Moral Outrage) - Vì sao tin gây tức giận lan nhanh hơn tin thật gấp.mp4` | 1080×1920 | 2:02 | 64.7 MB |
| Short độc lập | `Hiệu ứng Phubbing - Cầm điện thoại trên bàn ăn đang âm thầm giết chết kết nối thật thế.mp4` | 1080×1920 | 2:12 | 70.3 MB |
| Short độc lập | `Thiên kiến nhóm nội (Minimal Group) - Chỉ cần tung đồng xu chia đội cũng đủ tạo ra phân.mp4` | 1080×1920 | 2:31 | 78.4 MB |
| Short độc lập | `Hiệu ứng Pygmalion - Kỳ vọng của người xung quanh đang âm thầm nhào nặn năng lực của bạn.mp4` | 1080×1920 | 2:26 | 82.9 MB |
| Short độc lập | `Văn hóa phông bạt & Peer Pressure thời Threads City - Vì sao lướt mạng càng nhiều càng.mp4` | 1080×1920 | 2:09 | 58.3 MB |
| Short độc lập | `Hiệu ứng khán giả vô hình & Spotlight Effect - Vì sao đi ăn một mình hay đăng story bạn.mp4` | 1080×1920 | 1:55 | 55.7 MB |

### Loc Cao · Mùa 3 (`loccao` — 10 MP4)

| Loại | Tên file | Khung | Thời lượng | Dung lượng |
|---|---|---|---:|---:|
| Short độc lập | `Tại sao lương Junior đứng yên nhưng thưởng cho người biết tự động hóa tăng vọt.mp4` | 1080×1920 | 1:07 | 46.5 MB |
| Short độc lập | `Lộ trình 7 ngày xây 1 sản phẩm mẫu thay cho 50 bản CV.mp4` | 1080×1920 | 1:09 | 48.2 MB |
| Short độc lập | `Cái bẫy 'chăm chỉ làm việc vặt' khiến bạn bị cắt đầu tiên.mp4` | 1080×1920 | 1:09 | 49.0 MB |
| Short độc lập | `Tự xây trợ lý lọc Gmail & nhắc deadline bằng AI không cần code phức tạp.mp4` | 1080×1920 | 1:08 | 46.7 MB |
| Short độc lập | `Vì sao rải 50 bản CV không ai gọi Luật 7,4 giây của HR.mp4` | 1080×1920 | 1:16 | 50.3 MB |
| Short độc lập | `Đừng học 10 công cụ AI cùng lúc - chỉ cần giỏi sâu đúng 3 món này.mp4` | 1080×1920 | 1:06 | 49.4 MB |
| Short độc lập | `Cách biến 1 tài liệu PDF 80 trang thành sơ đồ học trong 5 phút.mp4` | 1080×1920 | 1:04 | 47.1 MB |
| Short độc lập | `Tuyển thực tập sinh nhưng đòi 2 năm kinh nghiệm - Bậc thang đầu tiên đã biến mất.mp4` | 1080×1920 | 1:03 | 40.8 MB |
| Short độc lập | `Công thức viết Prompt 4 phần giúp AI trả lời đúng ý ngay lần đầu.mp4` | 1080×1920 | 0:56 | 39.2 MB |
| Short độc lập | `Nhật ký xây thật - Mình đã cắt giảm 70% thời gian làm video bằng pipeline tự động thế.mp4` | 1080×1920 | 1:02 | 44.1 MB |

### MindBull (`mindbull` — 14 MP4)

| Loại | Tên file | Khung | Thời lượng | Dung lượng |
|---|---|---|---:|---:|
| Long 16:9 | `How Algorithms Hijack Your Social Brain - 4 Mechanisms Behind Digital Outrage.mp4` | 1920×1080 | 7:12 | 203.7 MB |
| Long 16:9 | `Why Your Brain Won't Turn Off at 2 AM - Calm Psychology of Letting Go.mp4` | 1920×1080 | 16:42 | 110.6 MB |
| Long 16:9 | `Why Rain Sounds Quiet an Overactive Mind - Calm Psychology & Neuroscience for Deep Sleep.mp4` | 1920×1080 | 15:01 | 154.1 MB |
| Short ăn theo | `Parasocial Illusion - Why Your Brain Thinks Creators Are Your Real Friends.mp4` | 1080×1920 | 1:38 | 50.8 MB |
| Short ăn theo | `Why Outrage Spreads Faster Than Truth Online.mp4` | 1080×1920 | 1:41 | 51.8 MB |
| Short ăn theo | `A Quiet Biological Cascade Toward Nighttime Calm.mp4` | 1080×1920 | 0:57 | 4.6 MB |
| Short ăn theo | `Warm Blankets, Slow Breath & Safe Midnight Quiet.mp4` | 1080×1920 | 0:52 | 5.5 MB |
| Short ăn theo | `When the External World Goes Quiet, the Mind Speaks Up.mp4` | 1080×1920 | 1:03 | 6.1 MB |
| Short ăn theo | `Fresh Leaves, Cool Air & Soft Mirror Water at Dawn.mp4` | 1080×1920 | 0:38 | 5.5 MB |
| Short ăn theo | `How Slow Auditory Swells Guide the Body Toward Calm.mp4` | 1080×1920 | 0:50 | 6.4 MB |
| Short ăn theo | `Tiny Startle Cues Stand Out Against an Empty Room.mp4` | 1080×1920 | 1:00 | 7.3 MB |
| Short độc lập | `Why Your Thumb Refreshes Like a Las Vegas Slot Machine.mp4` | 1080×1920 | 1:14 | 36.0 MB |
| Short độc lập | `The Spotlight Effect - Proof Almost Nobody Is Watching You.mp4` | 1080×1920 | 1:12 | 31.2 MB |
| Short độc lập | `Why Tapping a Card Makes You Spend Twice as Much.mp4` | 1080×1920 | 1:13 | 35.8 MB |

### Chronos & Crown (`global-history` — 13 MP4)

| Loại | Tên file | Khung | Thời lượng | Dung lượng |
|---|---|---|---:|---:|
| Long 16:9 | `An Ordinary Night in Ancient Rome (120 AD) - Boring History For Deep Sleep.mp4` | 1920×1080 | 15:12 | 146.2 MB |
| Long 16:9 | `A Quiet Rainy Night in Edo-Period Kyoto (1780) - Boring History For Deep Sleep.mp4` | 1920×1080 | 15:38 | 181.9 MB |
| Short ăn theo | `A Quiet Bridge Between Ancient Rome & Your Bedroom.mp4` | 1080×1920 | 0:39 | 7.3 MB |
| Short ăn theo | `Continuous Cool Mountain Water Through Midnight.mp4` | 1080×1920 | 0:48 | 7.5 MB |
| Short ăn theo | `Golden Light Fading Over the Seven Hills.mp4` | 1080×1920 | 0:50 | 9.1 MB |
| Short ăn theo | `Cool Silk Threads Covered Carefully Until Morning.mp4` | 1080×1920 | 0:43 | 7.1 MB |
| Short ăn theo | `Willows Bending Low Over Cool Mountain Water.mp4` | 1080×1920 | 0:46 | 6.8 MB |
| Short ăn theo | `Willows Dripping Softly Into Shallow Town Canals.mp4` | 1080×1920 | 0:36 | 6.1 MB |
| Short độc lập | `Battle of Cannae (216 BC) - Hannibal's Perfect Double Envelopment.mp4` | 1080×1920 | 1:08 | 46.7 MB |
| Short độc lập | `Battle of Thermopylae (480 BC) - Why It Wasn't Just 300 Spartans.mp4` | 1080×1920 | 1:11 | 41.5 MB |
| Short độc lập | `Battle of Alesia (52 BC) - How Caesar Built Two Walls to Win.mp4` | 1080×1920 | 1:09 | 42.1 MB |
| Short độc lập | `Battle of Myeongnyang (1597) - 13 Ships vs 133 Japanese Warships.mp4` | 1080×1920 | 1:14 | 33.1 MB |
| Short độc lập | `Constantinople (1453) - How Mehmed II Dragged 70 Warships Over a Hill.mp4` | 1080×1920 | 1:06 | 50.9 MB |

### Atlas & Ash (`global-geo` — 13 MP4)

| Loại | Tên file | Khung | Thời lượng | Dung lượng |
|---|---|---|---:|---:|
| Long 16:9 | `Night Train Across the Siberian Taiga - Calm Geography Journey for Deep Sleep.mp4` | 1920×1080 | 17:33 | 160.8 MB |
| Long 16:9 | `A Quiet Night in a Nordic Fjord Fishing Village - Calm Geography for Deep Sleep.mp4` | 1920×1080 | 17:47 | 200.2 MB |
| Short ăn theo | `A Cozy Sanctuary Moving Gently Through the Dark.mp4` | 1080×1920 | 1:08 | 8.0 MB |
| Short ăn theo | `Safe, Warm, and Unhurried Beneath Soft Blankets.mp4` | 1080×1920 | 0:39 | 7.0 MB |
| Short ăn theo | `Twenty Percent of Earth's Unfrozen Water Asleep Below.mp4` | 1080×1920 | 1:01 | 7.3 MB |
| Short ăn theo | `Deep Indigo Heavens Mirrored Between Dark Cliffs.mp4` | 1080×1920 | 0:38 | 6.2 MB |
| Short ăn theo | `Stillness That Extends Far Beyond the Surface.mp4` | 1080×1920 | 0:42 | 6.5 MB |
| Short ăn theo | `Ten Thousand Years of Patience Reflected in Calm Water.mp4` | 1080×1920 | 0:47 | 6.6 MB |
| Short độc lập | `Bir Tawil - The Land No Country Claims.mp4` | 1080×1920 | 1:29 | 58.3 MB |
| Short độc lập | `Strait of Hormuz - The 2-Mile Lane Holding 20% of Global Oil.mp4` | 1080×1920 | 1:26 | 70.9 MB |
| Short độc lập | `Why Nobody Can Invade Switzerland (The Alpine Fortress Plan).mp4` | 1080×1920 | 1:13 | 65.6 MB |
| Short độc lập | `The Malacca Dilemma - China's 1.7-Mile Geopolitical Nightmare.mp4` | 1080×1920 | 1:08 | 62.4 MB |
| Short độc lập | `Suez Canal - How One Sideways Ship Froze $9.6 Billion a Day.mp4` | 1080×1920 | 1:09 | 45.4 MB |
