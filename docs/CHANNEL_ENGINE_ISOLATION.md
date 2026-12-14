# Media Factory v6.0 Master — Kiến Trúc Phân Tách 5 Engine / 10 Kênh (Zero Collision)

Tài liệu này quy định ranh giới cứng giữa **5 nhóm Engine đồ họa** cho **10 kênh** (3 Core + 5 Expansion + 2 nhánh mới Địa lý & Lịch sử) nhằm đảm bảo nâng cấp đồ họa broadcast cho Địa lý và Lịch sử **không bao giờ gây xung đột** với các kênh hiện có.

## 1. Bảng phân tách Engine, Thư viện & Giọng đọc

| Nhóm Engine | Kênh (`channel_id`) | Ngôn ngữ | Thư mục mã nguồn riêng | Thư viện đồ họa & Âm thanh | Mascot | TTS & Giọng đọc |
|---|---|---|---|---|---|---|
| **Engine A — Paper Zine Lab** | `bhtl` (Bò Học Tâm Lý), `mindbull` (MindBull) | VI / EN | `studio/src/scenes/`, `studio/src/v3/` | SVG Line-Boil (`feTurbulence`), Polaroid, `BullHost` | Có (`BullHost`) | VieNeu (`BoHocTamLy`) / Kokoro (`am_adam`) |
| **Engine B — Dark Motion Tech** | `loccao` (Loc Cao) | VI | `studio/src/loccao/` | Kinetic Typography, Waveform, Data Cards, `BaoMascot` (Mùa 3) | Có (`BaoMascot`) | VieNeu (`LocCao`) |
| **Engine C — Geo-Cartography v6** | `global-geo` (Atlas & Ash), `vn-geo` (Bò Học Địa Lý) | EN / VI | `studio/src/v5/engines/geo/` + `AtlasAndAshV5.tsx` / `BoHocDiaLyV5.tsx` | `d3-geo`, `world-atlas/countries-50m.json`, sông chiến lược VN, `MapLibre3DFlyover`, `@remotion/transitions`, `KineticCaptionV5` | `global-geo`: Không · `vn-geo`: Có (`BullHost`) | Kokoro (`bm_george`) / VieNeu (`BoHocTamLy`) |
| **Engine D — Historical War Room v6** | `vn-history` (Bò Học Lịch Sử), `global-history` (Chronos & Crown) | VI / EN | `studio/src/v5/engines/history/` + `BoHocLichSuV5.tsx` / `ChronosAndCrownV5.tsx` | `TacticalBattleV5`, `GeoMapV5` (50m + Hoàng Sa & Trường Sa), `ParallaxArchive25D` (`rembg`), `Noto Serif` / `Playfair Display`, `@remotion/transitions`, `KineticCaptionV5` | `vn-history`: Có (`BullHost`) · `global-history`: Không | VieNeu (`BoHocTamLy`) / Kokoro (`bm_lewis`) |
| **Engine E — Biz / Sport / Teardown v4** | `global-biz`, `vn-sport`, `vn-teardown` | EN / VI | `studio/src/v4/channels/` | `BusinessCharts`, `TacticalPitch`, `ExplodedLayer`, `CostBreakdown` | Chỉ `vn-teardown` | Kokoro (`am_michael`) / VieNeu 1.05x / VieNeu 1.0x |

## 2. Điểm nâng cấp cốt lõi trong bản v6.0 Master

1. **Unified Broadcast Renderer (`pipeline/render_v5.py`)**:
   - Tự động chạy `qa_gate_v5.py` trước khi render.
   - Bảo toàn toàn bộ trường v5/v6 (`cutout_path`, `highlight_words`, `wordTimings`) vào `bundle.json`.
   - Định tuyến giọng đọc riêng cho từng kênh (`global-geo` -> `bm_george`, `global-history` -> `bm_lewis`, `global-biz` -> `am_michael`, các kênh VI -> VieNeu).
   - Sinh SFX procedural (`sfx_geo_history_v5.py`) **sau khi khớp thời lượng TTS thực tế**, trộn `voice + sfx` bằng FFmpeg `amix` và chuẩn hóa âm lượng `-14.0 LUFS` (`loudnorm`).
   - Hỗ trợ 3 chế độ xuất: `--mode short9x16`, `--mode long16x9`, hoặc `--mode dual` (xuất song song cả 9:16 và 16:9).
   - Tự động chụp thumbnail High-CTR (`GeoHistoryCover-9x16` / `GeoHistoryCover-16x9`) và xuất `chapters.txt` cho YouTube.
2. **Bản đồ 50m & Thủy văn Việt Nam (`GeoMapV5.tsx`)**:
   - Nâng cấp từ đường biên giới 110m lên `world-atlas/countries-50m.json` sắc nét hơn khi zoom cận cảnh.
   - Tích hợp 4 tuyến sông chiến lược Việt Nam (Sông Hồng, Sông Cầu/Như Nguyệt, Sông Bạch Đằng, Sông Mê Kông) cùng nhãn chủ quyền `Quần đảo Hoàng Sa` và `Quần đảo Trường Sa`.
   - Mũi tên hành quân xoay chuẩn theo tiếp tuyến cong (`getTangentAtLength`).
3. **Chuyển cảnh & Phụ đề Karaoke (`<TransitionSeries>` + `KineticCaptionV5.tsx`)**:
   - Toàn bộ 4 kênh v6 (`AtlasAndAshV5`, `BoHocDiaLyV5`, `BoHocLichSuV5`, `ChronosAndCrownV5`) dùng chuyển cảnh wipe/fade mượt từ `@remotion/transitions` và phụ đề highlight từng từ theo nhịp đọc ASR.
4. **2.5D Parallax & Tự động tách nền (`fetch_archival_media_v5.py --cutout`)**:
   - Tích hợp `rembg` để tách chủ thể khỏi ảnh tư liệu lịch sử/địa lý, kết hợp `ParallaxArchive25D` với cơ chế fallback về `GeoMapV5` (xóa hoàn toàn lỗi hộp trống).

## 3. Quy tắc chống va chạm bắt buộc (Enforced bởi `pipeline/qa_gate_v5.py`)

- Code v5/v6 nằm hoàn toàn trong `studio/src/v5/`. Các kênh Core (`bhtl`, `mindbull`, `loccao`) và v4 (`global-biz`, `vn-sport`, `vn-teardown`) không import bất kỳ file nào từ `studio/src/v5/`.
- Chặn trước khi render nếu đặt module sai Engine, đặt `cow_mood` trên kênh không mascot, hoặc thiếu cả `asset_path` lẫn tọa độ `visualProps.center` trên beat ảnh tư liệu.

## 4. Cài đặt & Chạy thử trên Windows (`e:\Video\Bo-hoc-tam-ly`)

```powershell
# 1. Giải nén media-factory-v6-master.zip ghi đè vào thư mục gốc repo
Expand-Archive -Path "$HOME\Downloads\media-factory-v6-master.zip" -DestinationPath "e:\Video\Bo-hoc-tam-ly" -Force

# 2. Cài đặt tự động (tự sao lưu bản cũ vào .backup_v4\, cài npm/rembg, chạy typecheck & QA 3 tập mẫu)
cd e:\Video\Bo-hoc-tam-ly
powershell -ExecutionPolicy Bypass -File .\INSTALL_V6_MASTER.ps1

# 3. Render thử 3 tập mẫu đi kèm (tự sinh SFX, chuẩn hóa -14 LUFS, xuất video + thumbnail + chapters)
python pipeline/render_v5.py vg-s01-eo-bien-malacca-viet-nam --mode dual --concurrency 6
python pipeline/render_v5.py vh-s05-tran-chi-lang-1427-bay-nui-da --mode short9x16 --concurrency 6
python pipeline/render_v5.py gh-s01-battle-of-cannae-216bc --mode dual --concurrency 6
```
