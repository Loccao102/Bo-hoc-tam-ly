# Nghiên Cứu Kiến Trúc Hoạt Hình "Người Que Béo Có Đặc Tính" (Chubby Stick-Cartoon Engine)

> **Mục tiêu:** Chuyển đổi format hình ảnh của **3 kênh mới** từ kiểu *infographic / slide tư liệu* sang **phim hoạt hình 2D thực thụ** — nhân vật **người que + đặc tính riêng + thân hình tròn/béo dễ thương** (phong cách *OverSimplified / Casually Explained / Stick-Toon*), có diễn xuất, chớp mắt, nhép miệng, cắt cảnh camera, tương tác nhân vật và đạo cụ, **render 100% bằng code ngay trên Remotion 4.0.548 + Python TTS hiện có ($0 phí video AI)**.

---

## 1. Bảng Tổng Hợp 7 Repo Mã Nguồn Mở Đáng Học Hỏi Nhất

| Repo | Stack | Điểm mạnh cốt lõi | Thứ nên "học & bê về" `e:\Video` |
|---|---|---|---|
| **`ZALPRO/toonflow`** | **Remotion 4** + TS | **Two-pass seamless characters** (xóa sạch đường cắt khớp nối ở vai/khuỷu tay/đầu gối), rig nam/nữ, **walk/run cycle theo vận tốc**, chớp mắt tự động, hỗ trợ cả 16:9 & 9:16. | **Quan trọng nhất về kỹ thuật vẽ!** Dùng 2 lớp `<path>`: Pass 1 nét viền mực `#1a1a1a` dày (16–18px) → Pass 2 lớp tô màu trong (11–13px) để nhân vật người que béo **mượt như hoạt hình vẽ tay**, không lộ khe nối khớp. |
| **`tamtree-ai/stick-stage`** | **Remotion** (MIT) + Kokoro | **Đạo diễn tự động (Auto-Director):** Biến kịch bản thành cảnh quay phim hài/giải thích có **nhân vật phụ phản ứng (listener reaction)**, **camera punch-in / cắt cận cảm xúc**, lip-sync, phụ đề, SFX. | **Quan trọng nhất về cảm giác "phim hoạt hình thật"!** Không đứng một góc quay cố định: tự cắt cảnh toàn → trung → cận mặt khi nhân vật nói câu chốt hoặc bị sốc. |
| **`Automate-Animation/synctoon`** | Python + LLM + FFmpeg | Chuyển script → **JSON acting cues** (`headAngle`, `eyes`, `emotion`, `gesture`, `zoom`, `background`) có schema chặt + retry, cho phép sửa JSON trước khi render. | Dùng LLM sinh **lớp diễn xuất JSON** (`pose`, `mood`, `prop`, `targetLook`, `cameraShot`) ngay trên timeline `episode.json` hiện có — dễ kiểm duyệt bằng QA Gate! |
| **`DanielSWolf/rhubarb-lip-sync`** | C++ CLI (`rhubarb.exe` Windows) | Phân tích file `.wav` → xuất `visemes.json` với **6–8 khẩu hình (`A–F`, `X`)** chính xác tới từng mili-giây (`--dialogFile` tăng độ chuẩn). | Nâng cấp từ *mở/đóng miệng theo biên độ* (`lipSyncV5.ts`) lên **nhép miệng theo khẩu hình thật** (`X`, `A`, `B`, `C`, `D`, `E`, `F`, `O`) cho nhân vật chính lẫn nhân vật đối thoại. |
| **`kai9987kai/Stick-Figure`** | HTML5 Canvas / TS | Lab **IK (Inverse Kinematics) / FK**, trọng tâm cơ thể (COM balance), khóa bàn chân xuống đất khi nhún/đi/chạy. | Áp công thức **2-bone IK** đơn giản bằng TypeScript để bàn tay cầm đúng đạo cụ (cờ, bát cháo, ly trà sữa, kiếm, micro) và chân không bị trượt trên nền. |
| **`doorlessai/explainer-video`** & **`stickman-video-director`** | Agent Skills / Canvas / Three.js | Tách biệt rõ **Director (kịch bản, nhịp 10s, khóa tạo hình, negative constraints)** và **Renderer**. Có bộ style guide kiểu *OverSimplified* (nền kem `#FAF0E7`, viền mực đậm, nhân vật đầu tròn mắt chấm). | Cách viết **Style Lock** để giữ tạo hình nhân vật nhất quán xuyên suốt tập dài 10–15 phút mà không bị "lệch nét". |
| **`vallahrich/stickman-mcp`** | Node.js MCP + SVG | Đóng gói animation engine thành **JSON program hợp lệ**, xuất được SVG/HTML/MP4/WebM trong suốt. | Tách nhân vật thành module tái sử dụng (xuất sticker/overlay trong suốt hoặc chạy multi-scene movie). |

---

## 2. Công Thức Tạo Hình: "Người Que Béo Có Đặc Tính" (Chubby Stick-Toon Rig)

Thay vì người que gầy trơ xương (rất nhàm và khó tạo thương hiệu), chúng ta thiết kế hệ thống **ChubbyBeanStickRig** ngay trong `studio/src/toon/` dựa trên kỹ thuật **Two-Pass Seamless Vector** của `toonflow`:

1. **Tỷ lệ cơ thể (Chubby & Expressive):**
   - **Đầu to hơi tròn bầu** (`rx: 46, ry: 42`, tạo cảm giác đáng yêu, nhìn rõ biểu cảm trên màn dọc 9:16).
   - **Thân dạng "hạt đậu / củ khoai" hơi béo** (bụng phệ nhẹ, co giãn `squash & stretch` khi thở, cười, giật mình hoặc bước đi — *chính cái bụng bầu tạo nên nét hài hước và khác biệt hẳn người que thông thường!*).
   - **Tay & chân nối liền 2 pass (Two-Pass Seamless):**
     - Pass 1: `<path stroke="#1A1614" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />`
     - Pass 2: `<path stroke={skinOrSleeveColor} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />`
     - → Mọi khúc khuỷu tay, vai, đầu gối liền mạch như phim hoạt hình 2D chuyên nghiệp, **không bao giờ lộ điểm nối gãy**.
2. **Tạo "Đặc tính riêng" bằng hệ Modular Traits (ghép như Lego):**
   - **Trang phục / Silhouette:** Mũ/nón (khăn đóng, mũ cối, mũ bảo hiểm, nón lá, mũ lưỡi trai, kính tròn, cà vạt, tạp dề).
   - **Màu sắc & dáng thân:** Có thể đổi độ béo (`chubbiness: 0.85..1.25`), chiều cao (`heightScale`), kiểu tóc, râu/lông mày.
   - **8 Biểu cảm khuôn mặt (`mood`) + Chớp mắt ngẫu nhiên xác định (`seed`):** `idle`, `happy`, `shocked`, `smug`, `angry`, `sad`, `thinking`, `sweat_panic`.
   - **6–8 Khẩu hình (`viseme`):** `X` (ngậm), `A` (khép môi M/B/P), `B` (hé răng), `C` (mở vừa), `D` (mở to A/O), `E` (tròn Ô/U), `F` (mím F/V) — tương thích 100% đầu ra `rhubarb-lip-sync`!
   - **Đạo cụ gắn tay (`prop`):** `flag` (lá cờ), `orange` (quả cam), `sword` (kiếm), `bowl` (bát cháo), `cup` (ly trà sữa), `phone` (điện thoại), `book` (sách/chiếu chỉ), `pointer` (que chỉ bảng).

---

## 3. Bí Quyết Biến "Video Đồ Họa" Thành "Phim Hoạt Hình Thật"

Chỉ vẽ nhân vật đứng yên nhép miệng vẫn sẽ bị chán. 5 cơ chế bắt buộc học từ **`stick-stage`** + **`synctoon`** + **nguyên tắc hoạt hình 2D cổ điển**:

1. **Dàn cảnh 2+ nhân vật có tương tác (`Speaker` + `Listener`):** Người nói vung tay giải thích, người nghe gật đầu / trợn mắt / toát mồ hôi / lùi lại nửa bước (giống hệt phim *OverSimplified*).
2. **Đạo diễn Camera ảo (`virtualCamera`):**
   - `wide`: Toàn cảnh bối cảnh + 2–3 nhân vật (mở màn/chuyển cảnh).
   - `medium`: Trung cảnh nhân vật đang nói.
   - `closeup` / `punch_in`: Zoom giật nhanh vào mặt nhân vật ở câu chốt hài hoặc cú sốc (kèm `cameraShake` nhẹ 4–6 frames).
   - `pan_to`: Lia ngang từ nhân vật A sang nhân vật B khi đối đáp.
3. **Chuyển động vật lý mượt (`Squash & Stretch` + `Secondary Motion`):**
   - Bước đi nảy bụng (`bob`), vung tay có *anticipation* (co lại trước khi vung ra), *follow-through* (khăn/dây mũ bay trễ 3–4 frames), *squash* nhẹ khi tiếp đất hoặc giật mình.
4. **Hiệu ứng truyện tranh 2D (`Comic FX`):** Giọt mồ hôi rơi, dấu `?!` bật trên đầu, tia sét tức giận, khói bụi chân chạy, bóng đổ tiếp xúc dưới đất (`contact shadow`) đổi cỡ theo độ cao bật nhảy.
5. **Bối cảnh vẽ tay ấm áp (Layered 2D Stage):** Nền giấy/sơn nước 3 lớp parallax (trời → công trình xa → sân khấu gần + bóng đổ), tuyệt đối **không dùng nền đen HUD công nghệ vô hồn**.

---

## 4. Lộ Trình Tích Hợp Vào `e:\Video` (Không Đập Đi Xây Lại)

Tận dụng trực tiếp **Remotion `4.0.548` + `VieNeu-TTS`/`Kokoro` + `episode.json`** sẵn có:

1. **Phase 1 — Prototype Nhân Vật (`studio/src/toon/`):**
   - `ChubbyStickRig.tsx`: Nhân vật 2-pass seamless + bụng bầu co giãn + 2-bone IK tay/chân + 8 mood + 7 viseme + prop/outfit slots.
   - `CartoonStage.tsx`: Nền parallax 2D vẽ tay + `virtualCamera` (`wide`, `medium`, `punch_in`, `shake`) + `ComicFX` (mồ hôi, `?!`, bụi chân).
   - `pipeline/lipsync_rhubarb.py`: Tùy chọn chạy `rhubarb.exe` (Windows) sinh `visemes.json` (fallback mượt về `computeV5MouthOpen()` theo biên độ âm lượng nếu chưa cài `rhubarb.exe`).
2. **Phase 2 — Schema Diễn Xuất `scene_cast` Trong `episode.json`:**
   - Thêm block `cast` + `acting` gọn nhẹ (mô phỏng `synctoon`), cho phép **tái sử dụng kịch bản Gen Z hiện có** (chỉ gắn thêm chỉ đạo diễn xuất: ai nói, ai phản ứng, biểu cảm, đạo cụ, góc máy).
3. **Phase 3 — Triển Khai Trên 3 Kênh Mới Được Chốt:**
   - Gợi ý 3 bộ *silhouette & trait* riêng biệt cho 3 kênh mới (mỗi kênh có dàn nhân vật phụ & bối cảnh đặc trưng riêng để không bị trùng mặt!).
   - Render 1 video test 30–60s trước khi sản xuất hàng loạt.

### Ghi chú bản quyền & chi phí
- **Remotion 4.0.548** đang chạy sẵn tại `e:\Video\studio` (miễn phí cho cá nhân / team ≤ 3 người).
- **`ZALPRO/toonflow`**, **`tamtree-ai/stick-stage`**, **`rhubarb-lip-sync`** đều mã nguồn mở (MIT/BSD) — học kỹ thuật & tự viết component sạch trong `studio/src/toon/`, **$0 chi phí API sinh video**.

---

## 5. Quyết Định Khóa Chuẩn (22/12/2026)

- **3 kênh áp chuẩn hoạt hình mới:** `vn-history` (*Bò Học Lịch Sử*), `vn-lit` (*Bò Học Văn*), `vn-geo` (*Bò Học Địa Lý*).
- **Nét vẽ khóa cứng:** **Option A — `Chubby Ink Clean`** (`ChubbyStickRig.tsx`: Two-Pass Seamless Rig, 2-Bone IK, 8 biểu cảm, 7 khẩu hình Rhubarb, viền mực đậm đều, tô phẳng sạch, *OverSimplified × ToonFlow*).
- **Bản đồ khóa cứng:** **`RealCartoonAtlas.tsx`** (`d3-geo` + `world-atlas` 50m Natural Earth, sông thật, bóng đổ nổi, la bàn, khung phóng cận đúng `[lon, lat]`, **Quần đảo Hoàng Sa & Quần đảo Trường Sa**, 0 đè chữ) — thay thế hoàn toàn bản đồ vẽ tay thô.
- **Giọng đọc `VieNeu-TTS` khóa cứng:** **`Hải Đăng`** (`--speed 1.09 --pitch 1.015 --temperature 0.54`) — điểm cân bằng **vừa vui vừa nghiêm**, trẻ trung nhưng vẫn ấm và tôn trọng ở các đoạn lắng đọng.
- **Công thức phễu tăng trưởng:** **Short hoạt hình 55–60s (*Quote-Quiz 3s + Option A + Hải Đăng + hài duyên 70/30*) → hút trực tiếp về tập Long 10–20 phút (*Related Video + Pinned Comment*)**.
- **Bản mẫu đã duyệt:** `ep/vn-history/short/vh-s11-tran-quoc-toan-bop-nat-qua-cam/outputs/vh-s11-final-option-a-hai-dang-9x16.mp4` (`55.44s`, `28.8 MB`).
