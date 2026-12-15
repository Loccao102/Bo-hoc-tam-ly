# Script & Production Brief — VT-S14: Củ sạc nhanh 65W giá 750 nghìn vs sạc thường 180 nghìn: Mở mạch xem chip bán dẫn thế hệ mới đắt hơn bao nhiêu?

- **Episode ID:** `VT-S14`
- **Pillar:** **Pillar 2 — Công nghệ & Phụ kiện** (*Power Electronics Teardown*)
- **Channel:** `vn-teardown` — **Bò Bóc Giá** (`@BoBocGia`)
- **Engine:** `ENGINE_E_BIZ_SPORT_TEARDOWN` (Dark Studio `#0B0D11` · Amber `#F59E0B` · Emerald `#10B981` · Cyan `#06B6D4`)
- **Format:** `SHORT` (`9:16` · ~60s · `VieNeu-TTS` 1.0x–1.13x)
- **Word Count:** `182 từ` thuần Việt *(0 chữ số thô, 0 từ tiếng Anh trong TTS · mọi câu ≤ 140 ký tự)*
- **English Terms:** `[]`
- **Signature Modules:** `ParallaxArchive25D`, `KenBurnsPhoto`, `ExplodedLayer`, `BarChart`, `NewspaperZoom`, `CostBreakdown` *(mọi beat gắn `cow_mood`, cấm `SplitCompare` và `circle`, 100% vật liệu & dòng tiền)*
- **Verified Evidence & Sources:**
  - **Báo cáo tháo máy & ước tính bảng kê linh kiện (BoM teardown ChargerLAB / Power Integrations / báo giá xưởng OEM nguồn điện Thâm Quyến 2025–2026):**
    - **Củ sạc phổ thông 20W–30W bán lẻ ~180.000đ:** Mạch bán dẫn silicon thường, 1 cổng ra, không có chip chia công suất đa cổng → **Giá linh kiện & lắp ráp FOB ~50.000–60.000đ (~2–2,4 USD)**.
    - **Củ sạc nhanh 65W dùng công nghệ GaN (Gallium Nitride) 3 cổng bán lẻ ~750.000đ (~30 USD):**
      - Chip công suất bán dẫn thế hệ mới GaN (tần số chuyển mạch cao, tỏa nhiệt thấp, thu nhỏ kích thước gần một nửa): **~45.000đ (~1,8 USD)**.
      - Biến áp xung phẳng nhỏ gọn + tụ điện lọc nguồn chịu nhiệt cao + keo tản nhiệt đổ kín mạch: **~55.000đ (~2,2 USD)**.
      - Chip điều phối dòng điện thông minh cho 3 cổng sạc (tự chia công suất cho máy tính xách tay và điện thoại, tự ngắt khi quá nhiệt): **~40.000đ (~1,6 USD)**.
      - Vỏ nhựa chống cháy tiêu chuẩn UL94 V-0 + chân cắm gập + lắp ráp kiểm tải & hộp: **~65.000đ (~2,6 USD)**.
      - **Tổng giá xuất xưởng (BoM + Assembly ước tính):** **~205.000đ (~8,2 USD, chiếm ~27,3% giá bán lẻ 750.000đ)**.
    - **Phân bổ 545.000đ còn lại:** Chiết khấu đại lý/sàn TMĐT (~225.000đ / 30%), chứng nhận an toàn điện quốc tế (CE/UL/FCC) + R&D mạch (~75.000đ / 10%), thuế + vận chuyển + dự phòng bảo hành 1 đổi 1 trong 18–24 tháng (~110.000đ / 14,7%), tiếp thị & lãi hãng (~135.000đ / 18%). *(Ghi nhận biên lãi gộp mảng sạc phụ kiện của các hãng như Anker theo BCTC công khai khoảng 43–44%.)*

---

## 1. 3 Hook Variants (0–5s · Price-Shock / Bill-Quiz)

| Variant | Góc tiếp cận | Câu mở đầu | Điểm |
|---|---|---|---|
| **A (LOCKED)** | Bill-Quiz mở mạch củ sạc | "Một củ sạc nhanh ba cổng nhỏ bằng hộp diêm bán giá bảy trăm năm mươi nghìn đồng, đố bạn trong ba giây toàn bộ mạch và con chip bên trong chỉ tốn bao nhiêu?" | **15/15** |
| **B** | Cú sốc chip bán dẫn mới | "Củ sạc nhanh bảy trăm rưỡi đắt gấp bốn lần củ sạc thường một trăm tám mươi nghìn, nhưng con chip bán dẫn thế hệ mới bên trong thực tế chỉ tốn thêm chưa tới năm mươi nghìn." | **14/15** |
| **C** | Soi cấu tạo an toàn điện | "Mở vỏ củ sạc nhanh sáu mươi lăm oát giá bảy trăm rưỡi ra, bạn sẽ thấy ngay vì sao không nên mua củ sạc trôi nổi giá vài chục nghìn." | **13/15** |

- **Locked Title:** `Củ sạc nhanh 65W giá 750K vs sạc thường 180K: Mở mạch xem chip bán dẫn mới đắt hơn bao nhiêu?`
- **Thumbnail Concept:** Bản vẽ nổ tung linh kiện (`ExplodedLayer`) củ sạc nhanh 65W trên lưới CAD tối: `CHIP BÁN DẪN GaN: ~45K` · `BIẾN ÁP + TỤ + KEO TẢN NHIỆT: ~55K` · `CHIP CHIA 3 CỔNG: ~40K` · `TỔNG XƯỞNG: ~205K (27%)` + BullHost soi kính lúp (`detective`).

---

## 2. TTS-Ready Vietnamese Narration (`VieNeu-TTS` · Thuần Việt · 0 Chữ Số Thô)

Củ sạc nhanh ba cổng nhỏ bằng hộp diêm giá bảy trăm rưỡi, đố bạn ba giây mạch và chip bên trong tốn bao nhiêu? [pause 0.8s]

Tụi mình mở vỏ soi ước tính bảng kê linh kiện ngành nguồn điện nhé.

Sạc thường một trăm tám mươi nghìn dùng bán dẫn cũ, giá xưởng năm mươi lăm nghìn.

Củ sạc sáu mươi lăm oát nâng cấp bốn lớp.

Chip bán dẫn thế hệ mới dẫn điện nhanh, ít nóng giúp thu nhỏ một nửa, tốn bốn mươi lăm nghìn.

Biến áp, tụ chịu nhiệt và keo tản nhiệt năm mươi lăm nghìn. Chip chia điện đa cổng bốn mươi nghìn.

Vỏ nhựa chống cháy, chân gập và lắp ráp sáu mươi lăm nghìn.

Tổng giá xuất xưởng hai trăm lẻ năm nghìn, bằng hai mươi bảy phần trăm giá bán.

Hơn năm trăm nghìn còn lại là chứng nhận an toàn điện, bảo hành, thuế, chiết khấu đại lý và lãi hãng.

Bạn có chi bảy trăm rưỡi mua củ sạc xịn? Thả tim, bình luận và đăng ký Bò Bóc Giá nhé.

---

## 3. 8-Beat Mixed-Media Visual Blueprint (Dark CAD Teardown · 9:16)

| Beat | Thời gian (s) | `visual_module` | `cow_mood` | Khung hình & Tư liệu thật | Lớp dữ liệu CAD / Biểu đồ |
|---|---|---|---|---|---|
| `b01` | `0.0–7.5` | `ParallaxArchive25D` | `shocked` | Ảnh thật củ sạc nhanh 65W 3 cổng nhỏ gọn đặt cạnh củ sạc laptop cỡ lớn truyền thống (Wikimedia Commons: `USB-C GaN charger compact`) | Bill-Quiz lớn: `750.000Đ · NHỎ BẰNG HỘP DIÊM` · `LINH KIỆN BÊN TRONG = ??? NGHÌN`. |
| `b02` | `7.5–14.5` | `KenBurnsPhoto` | `detective` | Ảnh bo mạch củ sạc mở trần lộ khối keo tản nhiệt & tụ điện (kiểu tháo máy ChargerLAB) | Tem nguồn: `BÁO CÁO THÁO MÁY & ƯỚC TÍNH BoM` · `CỦ SẠC NHANH 65W 3 CỔNG`. |
| `b03` | `14.5–24.0` | `ExplodedLayer` | `calculating` | Bản vẽ tách 4 tầng linh kiện củ sạc nhanh 65W trên lưới CAD tối | `1. Chip bán dẫn thế hệ mới GaN (45K)` · `2. Biến áp phẳng + Tụ chịu nhiệt + Keo tản nhiệt (55K)` · `3. Chip chia dòng thông minh 3 cổng (40K)` · `4. Vỏ nhựa chống cháy + Chân gập + Lắp ráp (65K)`. |
| `b04` | `24.0–31.0` | `KenBurnsPhoto` | `amazed` | Ảnh macro chip bán dẫn nhỏ bằng hạt đậu gắn trên mạch nguồn | Callout kỹ thuật màu xanh cyan: `CHIP BÁN DẪN GaN: ~45.000Đ` · `TỎA NHIỆT THẤP · THU NHỎ KÍCH THƯỚC ~50%`. |
| `b05` | `31.0–38.5` | `BarChart` | `calculating` | Nền bảng đối chiếu trực tiếp giá xuất xưởng hai dòng sạc | So sánh giá xuất xưởng FOB: `Củ sạc thường 180K: ~55K` vs `Củ sạc nhanh 65W giá 750K: ~205K (27,3% giá bán)`. |
| `b06` | `38.5–46.0` | `NewspaperZoom` | `explaining` | Thẻ chứng nhận an toàn điện quốc tế & trích biên lãi gộp công khai hãng phụ kiện lớn (*~43–44%*) | Highlight xanh ngọc: `CHỨNG NHẬN AN TOÀN ĐIỆN (UL / CE / FCC)` · `BẢO HÀNH 1 ĐỔI 1 (18–24 THÁNG)`. |
| `b07` | `46.0–54.0` | `CostBreakdown` | `calculating` | Biểu đồ chia bánh hóa đơn `750.000đ` đầy đủ 5 phần | `Linh kiện & Lắp ráp BoM: 205K (27,3%)` · `Chiết khấu đại lý/Sàn: 225K (30%)` · `Thuế + Ship + Bảo hành: 110K (14,7%)` · `Chứng nhận an toàn & R&D: 75K (10%)` · `Tiếp thị & Lãi hãng: 135K (18%)`. |
| `b08` | `54.0–60.0` | `ParallaxArchive25D` | `explaining` | Bàn làm việc Gen Z cắm chung 1 củ sạc nhỏ cho cả laptop và điện thoại | Câu hỏi chốt: `BẠN CÓ CHI 750K CHO CỦ SẠC NHANH XỊN KHÔNG?` + cameo BullHost. |

---

## 4. Multi-Platform Captions (Clean — 0 Ký Tự Ngoặc Nhọn)

### YouTube Shorts
Mở vỏ củ sạc nhanh 65W 3 cổng bán giá 750.000đ theo ước tính bảng linh kiện ngành nguồn điện: chip bán dẫn thế hệ mới GaN giúp thu nhỏ củ sạc gần một nửa (~45K), biến áp phẳng + tụ chịu nhiệt + keo tản nhiệt (~55K), chip điều phối chia điện thông minh cho cả laptop và điện thoại (~40K), vỏ nhựa chống cháy + chân gập + công lắp ráp (~65K). Tổng giá xuất xưởng khoảng 205.000đ (27,3% giá bán lẻ), cao gần gấp 4 lần củ sạc thường (~55K). Phần 545.000đ còn lại nằm ở chứng nhận an toàn điện quốc tế, R&D mạch, bảo hành đổi mới, thuế, chiết khấu đại lý 30% và lãi hãng.

Bạn có sẵn sàng chi 750K mua củ sạc nhanh xịn thay vì sạc thường 180K không? Bình luận bên dưới nhé!

#BoBocGia #CuSacNhanh #SacGaN #BocGia #TechTeardown #Shorts

### Facebook Reels
Củ sạc nhanh 65W nhỏ bằng hộp diêm giá 750K đắt gấp 4 lần sạc thường 180K — bên trong có gì? Khi mở mạch đếm linh kiện: đúng là có chip bán dẫn thế hệ mới tỏa nhiệt cực ít, keo tản nhiệt đổ kín, chip tự chia điện cho cả laptop lẫn điện thoại và vỏ chống cháy — đẩy giá xuất xưởng lên khoảng 205K (so với 55K ở sạc thường). Hơn 540K còn lại trả cho chứng nhận an toàn điện, bảo hành đổi mới, thuế và chiết khấu phân phối.

Bạn đang dùng củ sạc nhanh hãng nào? Bình luận bên dưới nhé!

#BoBocGia #CuSacNhanh #CongNghe #BocGia #Teardown #ReelsVN

### TikTok
Mở mạch củ sạc nhanh 65W giá 750K: chip bán dẫn GaN 45K, biến áp + tụ + keo tản nhiệt 55K, chip chia 3 cổng 40K, vỏ chống cháy + lắp ráp 65K. Tổng giá xưởng khoảng 205K (27% giá bán)! Phần còn lại là chứng nhận an toàn điện, bảo hành đổi mới và chiết khấu đại lý. Bạn có chi 750K cho củ sạc xịn không? #BoBocGia #SacNhanh #CongNghe #BocGia #LearnOnTikTok
