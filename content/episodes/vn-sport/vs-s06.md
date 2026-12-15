# Script & Production Brief — VS-S06: Chỉ Số Bàn Thắng Kỳ Vọng Hoạt Động Thế Nào? Vì Sao Đội Sút 20 Quả Vẫn Thua 0-1?

- **Episode ID:** `VS-S06` *(Satellite Feeder Short cho Long-Form `VS-L02`)*
- **Channel:** `vn-sport` — **Sa Bàn 90'** (`@SaBan90`)
- **Pillar:** **Pillar 1 — Giải mã Sa bàn Chiến thuật & Dữ liệu**
- **Engine:** `ENGINE_E_SPORT_BROADCAST` (`SaBan90Video.tsx` · `uses_mascot: False` · **0% Match Highlight**)
- **Format:** `SHORT` (`9:16` · ~58s · `VieNeu-TTS` 1.05x)
- **Word Count:** `182` từ thuần Việt *(0 chữ số thô, 0 viết tắt tiếng Anh trong lời đọc TTS)*
- **Signature Modules:** `BreakingNews`, `TacticalPitch`, `BarChart`, `PlayerStatCard`, `LineChart`, `NewspaperZoom`, `SocialBuzz` *(STRICTLY NO `cow_mood`, NO `SplitCompare`, NO `circle` annotations)*
- **Verified Evidence & Sources:**
  - **Opta / StatsBomb Expected Goals (xG) Model:** Tính xác suất ghi bàn trung bình (thang `0.00` đến `1.00`) của mỗi cú sút dựa trên dữ liệu hàng trăm nghìn cú sút trong lịch sử: khoảng cách đến khung thành, góc mở so với hai cột dọc, bộ phận dứt điểm (chân thuận, chân không thuận, đánh đầu), kiểu kiến tạo (chọc khe, tạt cánh, bóng chết) và số cầu thủ phòng ngự chắn giữa bóng với khung thành.
  - **Mốc tham chiếu chuẩn Opta:**
    - Sút xa từ khoảng cách 25–30 mét khi có hậu vệ chắn trước mặt: xG thường chỉ khoảng **`0.02 – 0.04`** (2%–4% cơ hội thành bàn).
    - Đánh đầu từ quả tạt ở khoảng cách 10–12 mét có người kèm: xG khoảng **`0.07 – 0.12`**.
    - Cú sút cận thành 5–6 mét trong khu vực khung thành rộng mở: xG khoảng **`0.55 – 0.80`**.
    - Phạt đền 11 mét (chuẩn Opta): xG cố định khoảng **`0.79`** (79% tỷ lệ thành bàn lịch sử).
  - **Xu hướng chiến thuật hiện đại (Premier League 2010–2024):** Số cú sút xa ngoài vòng cấm giảm mạnh rõ rệt vì các đội bóng hàng đầu dùng dữ liệu chỉ số bàn thắng kỳ vọng để cấm cầu thủ sút cầu may, tập trung đưa bóng vào hành lang trong và trả ngược cận thành.

---

## 3 Hook Variants (0–3s)

| Variant | Góc tiếp cận | Câu mở đầu | Điểm |
|---|---|---|---|
| **A (LOCKED)** | Nghịch lý trận đấu | "Cầm bóng bảy mươi phần trăm, tung ra hai mươi cú sút mà chung cuộc vẫn thua không một — anh em có bao giờ tức muốn đập bàn khi đội mình dính kịch bản này chưa?" | **15/15** |
| **B** | Cú sốc xác suất | "Hai mươi cú sút xa ngoài vòng cấm thực ra còn kém nguy hiểm hơn đúng hai pha đệm bóng cận thành!" | **14/15** |
| **C** | Bí mật dữ liệu | "Tại sao các siêu sao Ngoại hạng Anh bây giờ rất ít khi sút xa ba mươi mét như thời xưa nữa?" | **13/15** |

- **Locked Title:** `Chỉ số bàn thắng kỳ vọng hoạt động thế nào? Vì sao đội sút 20 quả vẫn thua 0-1?`
- **Thumbnail Concept:** Sa bàn `TacticalPitch` chia vùng xác suất trước khung thành: chấm đỏ `0.03` ngoài vòng cấm vs chấm xanh neon `0.78` trong khu 5m50 + headline `SÚT 20 QUẢ VẪN THUA 0-1`.

---

## TTS-Ready Vietnamese Narration (`VieNeu-TTS` 1.05x · Thuần Việt · 0 Chữ Số Thô)

Cầm bóng bảy mươi phần trăm, sút hai mươi quả vẫn thua không một — anh em từng cay cú khi đội nhà dính kịch bản này chưa? [pause 0.5s]

Mở chỉ số bàn thắng kỳ vọng lên là hiểu liền. Đây là xác suất ghi bàn trung bình của mỗi cú sút, tính theo vị trí, góc sút và hậu vệ chắn trước mặt qua hàng trăm nghìn cú sút lịch sử.

Sút xa hai mươi lăm mét thường chỉ đạt ba phần trăm, tức không phẩy không ba bàn. Ngược lại, phạt đền đạt không phẩy bảy chín, còn đệm bóng năm mét dễ chạm không phẩy bảy.

Thế nên sút hai mươi quả cầu may từ xa mới ra khoảng không phẩy sáu bàn kỳ vọng — thua xa đối thủ phản công đúng hai pha đối mặt! [pause 0.5s]

Nhờ thước đo này, bóng đá hiện đại bỏ sút xa cầu may để tối ưu cận thành.

Anh em mê dữ liệu sắc lạnh hay những cú đại bác từ xa? Hãy thả tim, đăng ký kênh và bình luận ngay nhé!

---

## Visual Beats Blueprint (8 Beats · `vn-sport` Isolated · NO `cow_mood`)

| Beat | Thời lượng | `visual_module` | Nội dung hình ảnh & Ý đồ biên tập (0% Highlight) | Visual Props chính |
|---|---|---|---|---|
| **B01** | `0:00–0:08` | `BreakingNews` | Bảng tỷ số nghịch lý: Đội A cầm bóng 70%, sút 20 quả nhưng thua 0–1 trước Đội B chỉ sút 2 quả. | `badge: "NGHỊCH LÝ SA BÀN"`, `depthText: "20 vs 2"`, `facts: [CẦM BÓNG 70%, TỔNG SÚT 20 QUẢ, TỶ SỐ 0-1]` |
| **B02** | `0:08–0:16` | `NewspaperZoom` | Thẻ giải nghĩa trực quan **Chỉ số bàn thắng kỳ vọng** (xác suất từ 0.00 đến 1.00 dựa trên khoảng cách, góc mở, bộ phận dứt điểm & lượng hậu vệ chắn). | `masthead: "PHÒNG DỮ LIỆU · SA BÀN 90'"`, `highlightedText: "Xác suất ghi bàn trung bình từ vị trí, góc sút và mật độ hậu vệ chắn"` |
| **B03** | `0:16–0:26` | `TacticalPitch` | Sa bàn khung thành minh họa 2 vùng dứt điểm đối lập: cú sút xa 25m bị 4 hậu vệ che góc (`0.03`) so với đường căng ngang trả ngược vào khu 5m50 (`0.70`). | `formation: "VÙNG SÚT XA vs CẬN THÀNH"`, `arrows: [Sút xa 25m = 0.03, Đệm bóng 5m = 0.70]` |
| **B04** | `0:26–0:35` | `BarChart` | Biểu đồ cột so sánh xác suất 4 tình huống kinh điển: Sút xa 25m (`0.03`), Đánh đầu có người kèm (`0.10`), Đệm bóng 5m (`0.70`), Phạt đền 11m (`0.79`). | `bars: [Sút xa 25m (0.03), Đánh đầu (0.10), Đệm bóng 5m (0.70), Phạt đền (0.79)]` |
| **B05** | `0:35–0:44` | `BarChart` | Phép toán lật tẩy nghịch lý: **20 cú sút xa × 0.03 = 0.60** vẫn thua đứt **2 pha đối mặt cận thành × 0.55 = 1.10**! | `bars: [Đội A: 20 cú sút xa (0.60 kỳ vọng), Đội B: 2 pha đối mặt (1.10 kỳ vọng)]` |
| **B06** | `0:44–0:51` | `LineChart` | Đồ thị xu hướng Ngoại hạng Anh 10 năm qua: tỷ lệ sút xa ngoài vòng cấm giảm sâu, cự ly dứt điểm trung bình ngày càng tiến sát cầu môn. | `points: [2014 → 2016 → 2018 → 2020 → 2022 → 2024]` |
| **B07** | `0:51–0:56` | `PlayerStatCard` | Hồ sơ tư duy tiền đạo hiện đại: tối ưu vị trí chọn điểm rơi cận thành thay vì tiêu hao cơ hội bằng cú sút xác suất thấp. | `playerName: "SÁT THỦ VÒNG CẤM"`, `kpis: [SÚT TRONG 16M50: 88%, CỰ LY TB: 11.2M, HIỆU SUẤT +42%]` |
| **B08** | `0:56–1:00` | `SocialBuzz` | Bình chọn 2 phe: *"Bóng đá dữ liệu tối ưu"* vs *"Nhớ những cú nã đại bác 30m"* + CTA bình luận. | `proLabel: "DỮ LIỆU TỐI ƯU"`, `conLabel: "SIÊU PHẨM SÚT XA"`, `proPct: 48` |

---

## Archival Static Asset Manifest Ideas (0% Match Video)

1. `football_pitch_penalty_box.jpg` — Wikimedia Commons search: `Football pitch penalty area top view stadium`
2. `premier_league_stadium_night.jpg` — Wikimedia Commons search: `English football stadium night floodlights`

---

## Multi-Platform Captions & Hashtags (Clean — No Angle Brackets)

- **YouTube Shorts Caption:**  
  Cầm bóng 70 phần trăm, sút tới 20 quả nhưng vẫn thua 0-1 — nghe tưởng đen đủi nhưng chỉ số bàn thắng kỳ vọng giải thích gọn gàng chỉ trong 30 giây! Hai mươi cú sút xa cầu may ngoài vòng cấm thực chất tạo ít cơ hội hơn đúng hai pha đối mặt cận thành. Đó cũng là lý do bóng đá hiện đại gần như xóa sổ các cú sút xa vô tội vạ. Anh em thích sự sắc lạnh của dữ liệu hay vẫn nhớ những cú nã đại bác ngoài vòng cấm? Bình luận ngay nhé!  
  #SaBan90 #ChienThuatBongDa #BanThangKyVong #NgoaiHangAnh #DuLieuBongDa #Shorts

- **Facebook Reels Caption:**  
  Đội bạn sút 20 quả vẫn thua 0-1? Đừng vội đổ tại thủ môn đối phương hóa siêu nhân, mở chỉ số bàn thắng kỳ vọng lên là thấy ngay sự thật phũ phàng trên sa bàn!  
  #SaBan90 #BongDa #ChienThuat #NgoaiHangAnh #ReelsVN

- **TikTok Caption:**  
  Vì sao sút 20 quả ngoài vòng cấm vẫn thua đội phản công đúng 2 lần? Giải mã chỉ số bàn thắng kỳ vọng cực dễ hiểu cho anh em mê bóng đá!  
  #SaBan90 #LearnOnTikTok #BongDa #ChienThuatBongDa #NgoaiHangAnh
