# BÒ HỌC ĐỊA LÝ (`vn-geo`) — PRODUCTION PLAYBOOK v6 (FINAL LOCKED)

> **Định vị kênh:** *Johnny Harris / RealLifeLore bản Việt* — Giải mã địa lý, địa hình, khí hậu và địa chính trị ảnh hưởng trực tiếp tới ví tiền, đời sống và vận mệnh Việt Nam & thế giới.  
> **Nguyên tắc 0-Quota:** 100% sản xuất hàng loạt không phụ thuộc quota ảnh AI nhờ bộ 4 trụ cột: **Esri 3D Relief (`GeoMapV5`) + Bay 3D (`MapLibre3DFlyover`) + Mặt cắt địa chất động 2D (`GeoCrossSectionV6`) + Tư liệu ảnh thật Wikimedia (`ParallaxArchive25D`)**.

---

## 1. Cấu Trúc Kể Chuyện Đã Khóa (Hết Buồn Ngủ — Giữ Chân Cao)

### A. Định dạng Shorts `9:16` (`60–75 giây` · `165–205 từ`)
1. **Nhịp 1 — Cú sốc / Nghịch lý đời thực (`0–4s`):** Đánh thẳng vào trải nghiệm ai cũng gặp hoặc một nghịch lý địa lý ngược trực giác. *(Cấm mở bài kiểu "Hôm nay chúng ta cùng tìm hiểu về...")*
2. **Nhịp 2 — Mổ xẻ bằng Bản đồ & Mặt cắt (`4–35s`):** Đi theo mạch **Vị trí → Địa hình/Cao độ → Quy luật tự nhiên** (tối đa 2–3 con số "đinh" dễ nhớ, không nhồi bảng số liệu).
3. **Nhịp 3 — Cú lật nhân–quả (`35–55s`):** Chỉ ra nguyên nhân sâu xa con người tạo thêm (hút nước ngầm, đập thượng nguồn, nút cổ chai hàng hải) và hậu quả thực tế.
4. **Nhịp 4 — Kết mở + Câu hỏi chọn phe (`55–70s`):** 1 câu hỏi tranh luận 2 phương án rõ ràng + lời kêu gọi bình luận, like và theo dõi.

### B. Định dạng Long-Form `16:9` (`10–12 phút` · `2.200–2.450 từ` · `28–30 beats`)
- **Mở màn 4 nhịp:** Hình ảnh nghịch lý → Đố 3 giây (không lộ đáp án) → Lật tên vùng đất / dòng sông + câu dẫn *"hôm nay, cùng Bò..."*.
- **5 Hồi liên hoàn theo không gian – thời gian:** `Bản đồ tổng thể` → `Cấu tạo địa hình & mặt cắt` → `Lịch sử bị địa lý định đoạt` → `Thách thức kinh tế – khí hậu hôm nay` → `Tương lai 20 năm tới` + **Câu nối sang tập tiếp theo**.

### C. Bộ lọc Giọng văn & TTS (`VieNeu-TTS`)
- **CẤM tuyệt đối:** `"tụi mình"`, `"cực gắt"`, `"đỉnh hơn"`, `"lạnh gáy"`, `"không thể tin nổi"`, giải thích máy móc `"— tức ..."`.
- **100% số đếm đọc bằng chữ thuần Việt** trong `narration`/`say`, câu ngắn gọn `<= 135 ký tự` để tránh lỗi ngắt nghỉ.
- **Giọng đọc khóa:**
  - **Shorts `9:16`:** Giọng clone `bo_hoc_tam_ly_ref.wav` `--speed 1.12` (nhịp nhanh, rõ ràng, kết hợp SFX `radar_ping`, `whoosh`, `pop` khi ghim bản đồ).
  - **Long `16:9`:** Giọng clone `bo_hoc_tam_ly_ref.wav` `--speed 1.05` (êm, sâu, kèm stem `geo_piano.wav` nhỏ ở nền).

---

## 2. Bộ Module Đồ Họa 0-Quota (`BoHocDiaLyV5.tsx`)

| Module (`visual_module`) | Vai trò trong tập | Ghi chú kỹ thuật bắt buộc |
|---|---|---|
| `GeoMapV5` | Bản đồ nổi khối 3D Esri (`orthographic` / `mercator`) | Luôn bật `showVietnamIslands: true` khi khung hình có Việt Nam/Biển Đông; dùng `zones`, `markers`, `routes` tọa độ `[lon, lat]` thật. |
| `GeoCrossSection` | **MỚI v6 — Mặt cắt địa chất/cao độ 2D động** | 4 preset 0-Quota: `flood_subsidence`, `strait_depth`, `river_dam`, `mountain_rainshadow`. Giải thích cơ chế vật lý trực quan cực mạnh. |
| `MapLibre3DFlyover` | Bay camera 3D dọc sông, eo biển, dãy núi | Dùng cho cảnh cao trào địa hình. |
| `ParallaxArchive25D` | Ảnh vệ tinh / ảnh thực địa Wikimedia + nhãn chú thích | Không dùng vòng tròn đỏ trôi nổi; luôn kèm `fallbackCenter` `[lon, lat]`. |
| `BarChart` | So sánh 2–4 con số "đinh" | Tối đa 4 cột, làm nổi cột nguy hiểm nhất. |
| `NewspaperZoom` | Trích lục báo cáo JICA / World Bank / Hải quan | Tối đa 1 beat/Short để giữ nhịp nhanh. |

---

## 3. Lộ Trình Nội Dung Liên Hoàn (Mùa 1: Địa Lý Định Đoạt Việt Nam & Đông Nam Á)

1. `VG-S01` — Eo biển Malacca 2,8km: Nút cổ chai năng lượng cả châu Á *(đã test render)*
2. `VG-S02` — Vì sao Sài Gòn mưa 30 phút là thành sông? Địa hình 0,5m & cú lún 4cm/năm *(Flagship Short v6)*
3. `VG-S03` — Đồng bằng sông Cửu Long: Đập thượng nguồn & cuộc chiến giữ phù sa
4. `VG-S04` — Dãy Trường Sơn & hiệu ứng gió Lào: Vì sao miền Trung nắng cháy rồi lại lũ chồng lũ?
5. `VG-L01` *(Long 16:9)* — Bản đồ hình chữ S: Địa lý đã bảo vệ và thử thách Việt Nam suốt 1.000 năm ra sao?

---

## Quy Tắc Kết Tập Bắt Buộc (Toàn Hệ Thống)
- **Lời thoại cuối tập (TTS):** Luôn kết thúc bằng lời kêu gọi tự nhiên **"Hãy like và subscribe kênh..."** (hoặc *"Please like and subscribe..."* cho kênh tiếng Anh); `pipeline/tts_vieneu.py` đã gắn IPA chuẩn cho `like` và `subscribe`. Chạy `python pipeline/ensure_like_subscribe_cta.py` để tự đồng bộ hàng loạt.
- **Đồ họa cuối tập (Remotion):** `LikeSubscribeCtaV6` tự động hiển thị nút **LIKE + SUBSCRIBE + CHUÔNG** động trong 4,5 giây cuối ở mọi kênh (`9:16` và `16:9`).
