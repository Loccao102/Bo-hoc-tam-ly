# Media Factory — Multi-Machine Distributed Video Studio (v8)

Hệ thống sản xuất video khép kín, phân tán đa máy cho **3 kênh cốt lõi** (*Bò Học Tâm Lý*, *MindBull*, *Loc Cao*) và **7 kênh mở rộng** (*Sa Bàn 90'*, *Bò Bóc Giá*, *Bò Học Lịch Sử*, *Bò Học Địa Lý*, *Chronos & Crown*, *Atlas & Ash*, *Ledger & Lore*) — kết hợp **GitHub Monorepo + Remotion Studio (v4/v5/v8) + Local VieNeu-TTS / Edge Neural TTS + Supabase Realtime + Vercel Dashboard + Google Drive**.

---

## 1. Cấu trúc Thư mục & Cô lập Engine (v8)

| Thư mục / Tệp | Vai trò |
|---|---|
| `ep/<channel>/<short\|long>/<slug>/` | Cấu trúc chuẩn mọi tập (`episode.json`, `audio/`, `generated/`, `outputs/`) — lưu MP4 nặng cục bộ/Drive, không push Git |
| `studio/src/v5/` | Engine độc lập cho **4 kênh Địa lý & Lịch sử**: `GeoMapV5` (Esri 3D shaded-relief + `zones` + `formations` + `clashes` + bộ giải chống đè nhãn 16 hướng), `TacticalBattleV5` (sa bàn chiến thuật *Kings & Generals* `TacticalBattlefieldDiagramV8`), `ParallaxArchive25D` (rim-lit 2.5D cutouts + SVG markers), `KineticCaptionV5` (phụ đề hiện chữ êm) |
| `studio/src/v4/` | Engine độc lập cho **3 kênh Thể thao & Kinh tế**: `SaBan90Video` + `SaBanMultiFrames` (BreakingNews, DramaQuote, Opta Radar, SocialBuzz, 2.5D TacticalPitch có bóng & cầu thủ di chuyển liên tục), `BoBocGiaVideo` (Dark Espresso-Slate Studio, `BobaBomCupV8`, `ReceiptSliceV8`, `BreakEvenGaugeV8`), `LedgerAndLoreVideo` (Bloomberg Obsidian `<Series>` zero-overlap), `ShowrunnerCoverV4` |
| `pipeline/render_v5.py` | Unified CLI render Short `9:16` / Long `16:9` / `dual` + High-CTR Cover + `chapters.txt` + mix SFX/BGM `-14 LUFS` |
| `pipeline/tts_vieneu.py` | Local VieNeu-TTS v3 Turbo: tách câu/vế tự nhiên (`≤135` ký tự), gắn thẻ IPA `<en>...</en>` tự động cho từ tiếng Anh, giữ cao độ khi đổi `--speed` |
| `pipeline/tts_edge_v6.py` | Edge Neural TTS v6 với WordBoundary timestamps + Cinema EQ + chuẩn tốc độ Shorts |
| `pipeline/sfx_geo_history_v5.py` | Load stem CC0 (`assets/bgm/history_cello.wav`, `geo_piano.wav` cho VN History/Geo) hoặc sinh nhạc nền nhịp điện ảnh theo kênh + SFX (`war_drum`, `radar_ping`, `cash_tick`, `whoosh`, `shutter`) |
| `pipeline/qa_gate_v5.py` | Pre-render guard khóa chéo module giữa các kênh & kiểm tra thiếu ảnh/lỗi schema |
| `pipeline/fetch_real_media_v7.py`, `cutout_25d_v7.py` | Tải tư liệu Wikimedia/Wikipedia sạch + tách nền PNG cục bộ bằng `u2netp.onnx` |
| `apps/dashboard/`, `supabase/`, `worker/` | Next.js Dashboard (Vercel) + Supabase 252-episode backlog & job queue + multi-machine daemon |

---

## 2. Chạy Render Cục bộ & Cấu hình Giọng đã Khóa

```powershell
# Kiểm tra schema & cách ly engine
python pipeline/qa_gate_v5.py ep/<channel>/short/<slug>/episode.json

# Render Short 9:16 + High-CTR Cover + chapters.txt (-14 LUFS)
python pipeline/render_v5.py <slug> --mode short9x16 --concurrency 6

# Render lại phần hình nhanh khi không đổi lời thoại
python pipeline/render_v5.py <slug> --mode short9x16 --concurrency 6 --skip-tts
```

**Bảng phân luồng giọng & thông số kiểm định thực tế (v8):**

| Kênh | Mã tập test | Giọng khóa | Thời lượng | Âm lượng thực đo |
|---|---|---|---:|---:|
| **Sa Bàn 90'** (`vn-sport`) | `vs-s01` Inverted Fullback | VieNeu **Hải Đăng** (`1.13x`) | `77.48s` | `-14.2 LUFS` / `-4.0 dBFS` |
| **Bò Bóc Giá** (`vn-teardown`) | `vt-s01` Trà Sữa 65K | VieNeu **Hải Đăng** (`1.11x`) | `62.85s` | `-14.1 LUFS` / `-4.0 dBFS` |
| **Bò Học Lịch Sử** (`vn-history`) | `vh-s05` Chi Lăng 1427 | VieNeu **Minh Đức** (`1.04x`, `--cinema-eq`) | `109.80s` | `-14.0 LUFS` / `-4.0 dBFS` |
| **Bò Học Địa Lý** (`vn-geo`) | `vg-s01` Eo Biển Malacca | VieNeu clone **Bò Học Tâm Lý** (`1.12x`) | `71.40s` | `-14.0 LUFS` / `-3.9 dBFS` |
| **Chronos & Crown** (`global-history`) | `gh-s01` Battle of Cannae | Edge `en-GB-RyanNeural` (`+6%`) | `67.11s` | `-14.0 LUFS` / `-4.0 dBFS` |
| **Atlas & Ash** (`global-geo`) | `gg-s01` Bir Tawil | Edge `en-US-AndrewMultilingualNeural` (`+9%`) | `87.79s` | `-14.1 LUFS` / `-4.0 dBFS` |
| **Ledger & Lore** (`global-biz`) | `gb-s01` Costco $1.50 | Edge `en-US-BrianMultilingualNeural` (`+8%`) | `72.77s` | `-14.0 LUFS` / `-3.9 dBFS` |

---

## 3. Đánh giá Thẳng thắn Điểm mạnh & Điểm yếu từng Kênh (v8 Audit)

> Ghi chú trung thực dựa trên việc soi trực quan contact sheet 9 khung hình, dải chuyển động sa bàn và thông số render thực tế sau bản đại tu v8:

### Nhóm Kênh Việt Nam

1. **Sa Bàn 90' (`vn-sport`)**
   - **Điểm mạnh:** Đa dạng format nhất hệ thống (`BreakingNews`, `TacticalPitch` 11v11 có bóng & cầu thủ chạy `keyframes` mượt, `DramaQuote` trích báo xé mép + Cancelo cutout, `PlayerStatCard` kèm Opta Radar, `SocialBuzz` poll tranh luận); v8 đã xử lý triệt để nhãn kicker tương phản cao và rim-light tách người/chữ 2.5D. Giọng **Hải Đăng** cộng từ điển `<en>` (`Pep`, `Stones`, `Box Midfield`, `Rest Defense`, `xG`) đọc tự nhiên.
   - **Điểm yếu:** Một số ảnh cầu thủ từ Wikimedia là ảnh tĩnh chụp nửa thân trên nên không thay được clip highlight bóng lăn thật; các khối `keyframes` trên sa bàn vẫn phải khai báo tọa độ thủ công trong `episode.json` khi viết tập mới.

2. **Bò Học Lịch Sử (`vn-history`)**
   - **Điểm mạnh:** Kết hợp được 3 lớp chất liệu: ảnh địa hình thật + bản đồ 3D Esri kèm sa bàn chiến trận `TacticalBattlefieldDiagramV8` (khối quân Lam Sơn/Minh xoay góc, đầm lầy Mã Yên, bộ đếm quân số) + tranh sơn mài/lụa minh họa sử liệu có ghi chú rõ nguồn. Giọng **Minh Đức** kết hợp stem cello CC0 giữ không khí trang nghiêm.
   - **Điểm yếu:** Thời lượng `vh-s05` (`109.8s`) hơi dài hơn mặt bằng Shorts quốc tế (`60–80s`); trên `b05` lúc phục binh khép vòng ở trung tâm, nhãn của hai khối quân ở cự ly gần vẫn đứng sát chữ nhãn bãi lầy.

3. **Bò Bóc Giá (`vn-teardown`)**
   - **Điểm mạnh:** Lột xác hoàn toàn từ giao diện trắng SaaS sang **Dark Espresso-Slate Studio**: cốc trà sữa cắt lớp 3D (`BobaBomCupV8`), hóa đơn giấy nhiệt rách mép nhảy số từng khoản (`ReceiptSliceV8`), đồng hồ điểm hòa vốn `180 LY/NGÀY` (`BreakEvenGaugeV8`), ảnh bối cảnh thuần Việt Nam (Sài Gòn, shipper, mặt bằng đóng cửa), phụ đề nâng lên vùng an toàn không bị thanh play của trình duyệt che.
   - **Điểm yếu:** Phụ thuộc nhiều vào ảnh dựng AI editorial (tuy sạch và đúng ngữ cảnh Sài Gòn hơn stock Tây, nhưng cần giữ prompt nhất quán nếu làm nhiều ngành hàng khác nhau như điện máy, nha khoa, gym); mascot `BullHost` để góc dưới vẫn mang nhẹ nét vui nhộn nên hợp nhịp dẫn đầu/cuối hơn là đứng cạnh bảng hóa đơn nghiêm túc.

4. **Bò Học Địa Lý (`vn-geo`)**
   - **Điểm mạnh:** Giữ chất *Johnny Harris* Việt hóa ổn định trên bản đồ 3D Esri nổi khối, thể hiện rõ quần đảo Hoàng Sa – Trường Sa và chuyển cảnh giữa quả cầu 3D (`orthographic`) sang cận cảnh eo Phillips 2,8 km + ảnh tư liệu cảng thực tế.
   - **Điểm yếu:** Tập `vg-s01` chưa nhận đợt nâng cấp `zones`/`annotations` 2 lớp như `gg-s01` ở v8 (theo phạm vi giữ nguyên lượt này); tốc độ giọng clone Bò Học Tâm Lý `1.12x` đôi lúc hơi dẹt ở các đoạn số liệu dài.

### Nhóm Kênh Global (Tiếng Anh)

5. **Chronos & Crown (`global-history`)**
   - **Điểm mạnh:** Sau v8, nhịp video rút gọn sắc bén còn `67.1s`, dùng bộ 3 cảnh sa bàn Cannae tiến hóa liên tục (`Crescent Bait` → `African Veterans Wheel 90°` → `Hasdrubal Rear Seal` với live casualty counter `86,000 → 15,000`), không còn bị cắt mép hai cánh quân sườn trên khung 9:16, xen kẽ tranh dầu cổ điển và họa cảnh bụi gió Volturnus.
   - **Điểm yếu:** Giọng Edge `en-GB-RyanNeural` (`+6%`) sạch và rõ ràng nhưng độ truyền cảm/nhấn nhá kịch tính vẫn kém ElevenLabs hoặc người thật khoảng 15–20%; các sa bàn chiến thuật cần kiểm tra thủ công vị trí nhãn khi sửa kịch bản.

6. **Atlas & Ash (`global-geo`)**
   - **Điểm mạnh:** Loại bỏ toàn bộ các trang chữ `NewspaperZoom` gây buồn ngủ ở bản cũ, nâng tốc độ lên `+9%` (`87.8s`), bổ sung lớp `zones` phát sáng so sánh trực tiếp vùng tranh chấp Hala'ib (gấp 10 lần) và Bir Tawil ngay trên bản đồ địa hình 3D, cùng bộ giải chống đè nhãn thống nhất giữa pin và route.
   - **Điểm yếu:** Nhạc nền marimba/piano tổng hợp (`sfx_geo_history_v5.py`) sạch và đúng nhịp nhưng nghe kỹ vẫn mang màu synth/MIDI nhẹ so với track nhạc thu acoustic thật; vẫn thiếu video drone thực địa chuyển động.

7. **Ledger & Lore (`global-biz`)**
   - **Điểm mạnh:** Đã sửa lỗi lặp câu mở đầu `b01b`/`b02`, thay ảnh siêu thị chữ Đài Loan bằng ảnh nhà máy thực phẩm Mỹ và quầy hot dog chuẩn editorial, dùng cắt cảnh cứng `<Series>` 0-overlap nên dứt điểm hoàn toàn hiện tượng bóng mờ chữ chồng chữ khi chuyển cảnh (`CostBreakdown` / `LineChart` sắc nét).
   - **Điểm yếu:** Tỉ lệ khung hình thẻ tài chính/biểu đồ trong 9:16 vẫn mang cấu trúc hộp tối kiểu tài chính kinh điển (`#0F1520`), ít chất liệu B-roll người thật/chứng khoán thực tế nên tính "con người" vẫn phụ thuộc vào giọng đọc `Brian` và các ảnh food/factory xen kẽ.

### Hạn chế Hệ thống (Infrastructure & Roadmap v9)

- **Tốc độ render Remotion trên CPU:** Mỗi tập Short ~70s render bằng headless Chrome mất ~4–10 phút tùy mật độ SVG (`GeoMapV5` 50m TopoJSON nặng nhất). Hướng v9: cache layer nền bản đồ tĩnh hoặc render raster map trước.
- **TTS miễn phí vs thương mại:** Edge Neural & VieNeu v3 Turbo giúp chi phí sản xuất bằng 0 và tốc độ đồng bộ từng từ (`wordTimings`) chính xác 100%, nhưng biểu cảm cao trào ở các câu hook/drama vẫn có trần nhất định so với lồng tiếng thu thật.
- **Tài nguyên ảnh & Quota:** Tối ưu được `u2netp.onnx` chạy hoàn toàn offline cho 2.5D cutouts, nhưng việc sinh ảnh editorial 9:16 chất lượng cao phụ thuộc quota model tạo ảnh.

---

## 4. Cài đặt Nhanh Supabase + Vercel (Tùy chọn cho Multi-Machine)

1. Tạo project [supabase.com](https://supabase.com) → chạy lần lượt `supabase/migrations/001_media_factory.sql` và `supabase/seed_episodes.sql`.
2. Deploy `apps/dashboard` lên Vercel với `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_GITHUB_REPO`, `NEXT_PUBLIC_DRIVE_ROOT_URL`.
3. Chạy worker trên từng máy: `python worker/media_worker.py --machine-name "PC-Main" --concurrency 6`.
thể thao phải chia thành các kiểu: NEWS là cái làm mới hàng ngày, phân tích chiến thuật, nostagia, chuyển nhượng, ... cầu thủ đặc biệt, mở rộng ra giúp tôi, chia rõ các khía cạnh, cac phần kịch bản làm trước là làm về các cái cũ, chứ ko thể làm cái mới được