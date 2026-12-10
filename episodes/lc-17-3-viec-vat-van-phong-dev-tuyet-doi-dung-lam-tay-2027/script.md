---
id: LC-17
slug: lc-17-3-viec-vat-van-phong-dev-tuyet-doi-dung-lam-tay-2027
channel: loccao
lang: vi
format: short
theme: loccao-obsidian
art_style: loccao_motion
hud_style: loccao
outfit: bao
audio_style: documentary
music_preset: loccao_editorial
target_lufs: -14.0
fps: 30
story_arc: result_first_demo
tone: builder_direct
cta_mode: save_prompt
packaging:
  title_yt: "3 việc vặt văn phòng & Dev tuyệt đối đừng làm bằng tay năm 2027 (Tiết kiệm 5 giờ/tuần)"
  title_tiktok: "2027 rồi đừng làm tay 3 việc vặt này nữa — giao máy chạy mất đúng 60 giây ⚡"
  pin_comment: "Lưu tập này lại áp dụng ngay tuần này — bình luận chữ SKIP để Bao gửi 3 câu Prompt tự động hóa 3 việc này nhé 👇"
  next_episode_hook: "Tập sau: Phỏng vấn 2027 không còn hỏi lý thuyết suông nữa — họ test cái gì?"
prompt_kit:
  keyword: "SKIP"
  tool: "ChatGPT / Claude / Python Script / Google Apps Script"
  title: "Bộ 3 Prompt tự động hóa 3 việc vặt tốn giờ nhất của Văn phòng & Dev"
  prompt: |
    1. [Dọn & gộp dữ liệu bẩn]: Viết cho tôi 1 đoạn script Python hoặc Google Apps Script tự động chuẩn hóa cột ngày tháng, xóa dòng trùng và gộp các file CSV/Excel trong cùng 1 thư mục.
    2. [Chuyển ảnh/PDF bảng số thành Excel]: Trích xuất toàn bộ bảng trong ảnh/PDF đính kèm sang bảng Markdown/CSV sạch, giữ nguyên 100% chữ số và kiểm tra lại dòng Tổng cộng.
    3. [Tạo bộ test & tài liệu mẫu]: Từ đoạn code/quy trình này [Dán vào], tự sinh bảng 10 ca kiểm thử biên (edge cases) và hướng dẫn sử dụng 1 trang cho người mới.
  tips:
    - "Không cần biết lập trình vẫn chạy được Python/Apps Script — chỉ cần copy đoạn code AI viết và dán vào Google Sheets > Extensions > Apps Script."
    - "Luôn chạy thử trên 1 bản sao dữ liệu (copy file) trước khi chạy trên file gốc."
english_terms:
  - Python
  - Google Apps Script
  - Excel
  - CSV
  - Dev
  - Prompt
  - Edge Case
meta:
  title: "3 việc vặt văn phòng/dev tuyệt đối đừng làm tay năm 2027"
  hud_title: "Mùa 3 · Tập 17 · 3 việc vặt cấm làm tay 2027"
  cover_title: "3 VIỆC VẶT 2027"
  cover_highlight: "TUYỆT ĐỐI ĐỪNG LÀM TAY"
  cover_kicker: "LOC CAO · MÙA 3 · TẬP 17"
  cover_sub: "Tiết kiệm 5 giờ/tuần cho cả dân Văn phòng lẫn Dev"
  cover_photo: coding_laptop
  cover_mood: confident
  cover_stamp: "TIẾT KIỆM 5H/TUẦN"
  subtitle: "Tôi là Bao — 3 việc vặt đang đốt 5 tiếng mỗi tuần và cách giao máy xử lý sạch trong 60 giây."
  brand: "Loc Cao"
  series: "MÙA 3 · THỰC CHIẾN AI"
  episode_label: "TẬP 17"
media:
  coding_laptop:
    photo: "art/loccao/coding_laptop.jpg"
    photoCaption: "Dùng script ngắn và AI xử lý các đầu việc lặp trong 60 giây thay vì ngồi gõ tay hàng giờ (Nguồn: Crew / Wikimedia Commons)"
    credit: "Wikimedia Commons · Crew (CC0)"
    rights: "CC0"
    provenance: "Ảnh công nghệ thực tế từ Wikimedia Commons"
    cleared: true
  workspace_laptop_notes:
    photo: "art/loccao/workspace_laptop_notes.jpg"
    photoCaption: "Giải phóng 5 giờ làm việc mỗi tuần nhờ bỏ hẳn thao tác thủ công lặp lại (Nguồn: Pixel.la / Wikimedia Commons)"
    credit: "Wikimedia Commons · Pixel.la (CC0)"
    rights: "CC0"
    provenance: "Ảnh bàn làm việc thực tế từ Wikimedia Commons"
    cleared: true
---

## ch01 | Mùa 3 · Tập 17: 3 việc vặt tuyệt đối đừng làm tay năm 2027

### beat b01 | register: casual | shot: closeup | mood: confident | pose: talk | prop: stopwatch | camera: push_in | trans: fade
headline: NĂM TIẾNG MỖI TUẦN ĐANG BỐC HƠI VÀO 3 VIỆC VẶT NÀY
kicker: TÔI LÀ BAO · MÙA 3 · TẬP 17
pause_after: 0.34
```visual
scene: WorkflowTransformScene
media: coding_laptop
kicker: "TÔI LÀ BAO · TIẾT KIỆM 5 GIỜ MỖI TUẦN CHO VĂN PHÒNG & DEV"
title: "Làm thủ công từng dòng vs Giao máy chạy trong 60 giây"
beforeLabel: "LÀM BẰNG TAY"
beforeTime: "5 GIỜ / TUẦN"
beforeItems:
  - "Gõ lại từng con số từ ảnh chụp / PDF vào Excel"
  - "Gộp tay 10 file báo cáo & lọc dòng trùng lặp"
  - "Ngồi viết tay tài liệu hướng dẫn & bộ ca kiểm thử"
afterLabel: "CHẠY SCRIPT + AI"
afterTime: "60 GIÂY"
afterItems:
  - "Kéo thả ảnh/PDF trích thẳng sang bảng CSV sạch"
  - "1 đoạn Apps Script gộp sạch 10 file trong 3 giây"
  - "Tự sinh bộ ca kiểm thử biên & tài liệu 1 trang"
resultTitle: "1 năm có 52 tuần — tiết kiệm 5 giờ/tuần là bạn lấy lại trọn 1 tháng làm việc!"
resultPreview:
  - "Dân không biết code vẫn chạy được nhờ Google Apps Script"
source: "Ảnh: Crew / Wikimedia Commons (CC0)"
```
Năm tiếng mỗi tuần — || tương đương trọn một tháng làm việc mỗi năm — || đang bốc hơi chỉ vì bạn vẫn làm bằng tay đúng ba việc vặt này. || Tôi là Bao — và bước sang năm hai nghìn không trăm hai bảy, tuyệt đối đừng gõ tay ba thứ sau nữa.

### beat b02 | register: research | shot: standard | mood: confident | pose: present | prop: checklist | camera: pan_slow | trans: wipe
headline: 3 VIỆC VẶT PHẢI GIAO HẲN CHO MÁY CHẠY NGAY TUẦN NÀY
kicker: DANH SÁCH 3 VIỆC CẤM LÀM TAY
stamp: "CẮT 90% THỜI GIAN"
stamp_tone: teal
pause_after: 0.36
```visual
scene: ActionChecklistMotion
kicker: "ÁP DỤNG CHO CẢ DÂN VĂN PHÒNG, KẾ TOÁN LẪN LẬP TRÌNH VIÊN"
title: "3 việc vặt giao máy làm nhanh gấp 50 lần"
items:
  - step: "01"
    title: "Gõ lại số từ ảnh chụp hóa đơn / PDF vào Excel"
    detail: "Thả thẳng ảnh hoặc PDF vào Claude/Gemini, yêu cầu xuất bảng CSV & tự đối chiếu dòng Tổng cộng."
    badge: "TRÍCH BẢNG"
  - step: "02"
    title: "Dọn dữ liệu bẩn & gộp nhiều file Excel mỗi tuần"
    detail: "Nhờ AI viết 1 đoạn Google Apps Script hoặc Python — bấm 1 nút gộp sạch 20 file không sai 1 dòng."
    badge: "GỘP FILE"
  - step: "03"
    title: "Viết tay tài liệu hướng dẫn & ca kiểm thử lặp lại"
    detail: "Đưa quy trình hoặc đoạn code cho AI sinh sẵn 10 ca kiểm thử biên (edge cases) rồi bạn chỉ rà lại."
    badge: "TEST & DOCS"
footerNote: "Nguyên tắc: Bất cứ việc gì có quy luật rõ ràng và lặp quá 2 lần — hãy viết 1 script dùng mãi mãi!"
```
Việc một: gõ tay từng dòng số từ ảnh chụp hóa đơn hay file PDF sang Excel — || thả thẳng vào AI xuất sang bảng CSV rồi kiểm tra lại đúng dòng tổng cộng, xong trong ba mươi giây. || Việc hai: dọn dữ liệu bẩn và gộp hàng chục file báo cáo tuần — || nhờ AI viết một đoạn Google Apps Script chạy một chạm. || Việc ba: viết tay tài liệu hướng dẫn và các ca kiểm thử lặp lại.

### beat b03 | register: research | shot: standard | mood: confident | pose: point_up | prop: none | twist_silence: true | min_dur: 1.40
headline: KHÔNG BIẾT CODE VẪN CHẠY ĐƯỢC SCRIPT TRONG 2 PHÚT
kicker: CÁCH CHẠY TRÊN GOOGLE SHEETS
```visual
scene: BaoTwistScene
kicker: "KHÔNG CẦN CÀI PHẦN MỀM PHỨC TẠP"
headline: "COPY CODE AI VIẾT → DÁN VÀO SHEETS"
highlightWord: "GOOGLE APPS SCRIPT"
subline: "Có sẵn miễn phí trong mọi file Google Sheets — bấm Chạy là xong!"
badge: "2 PHÚT LÀM ĐƯỢC"
```

### beat b04 | register: research | shot: standard | mood: confident | pose: present | prop: laptop | camera: push_in | trans: bloom
headline: LUỒNG 3 CHẠM CHẠY SCRIPT TỰ ĐỘNG NGAY TRÊN GOOGLE SHEETS
kicker: HƯỚNG DẪN NHANH CHO NGƯỜI KHÔNG BIẾT CODE
stamp: "3 CHẠM CHẠY NGAY"
stamp_tone: teal
pause_after: 0.36
```visual
scene: AppPipelineScene
media: workspace_laptop_notes
kicker: "BẤT KỲ AI DÙNG GOOGLE SHEETS ĐỀU LÀM ĐƯỢC TRONG 2 PHÚT"
title: "Biến câu tiếng Việt → Nút bấm dọn file tự động"
totalTimeBadge: "2 PHÚT · MIỄN PHÍ 100%"
nodes:
  - app: "1. Tạo bản sao file dữ liệu"
    action: "Luôn nhân bản 1 file thử nghiệm để đảm bảo an toàn 100% cho dữ liệu gốc"
    tag: "AN TOÀN"
    accent: "amber"
  - app: "2. Nhờ AI viết Apps Script"
    action: "Mô tả đúng tên cột cần lọc trùng, chuẩn hóa ngày & gộp bảng bằng tiếng Việt"
    tag: "SINH CODE"
    accent: "cyan"
  - app: "3. Dán vào Tiện ích mở rộng"
    action: "Vào Google Sheets → Extensions → Apps Script → Dán code & bấm Run"
    tag: "CHẠY 1 CHẠM"
    accent: "emerald"
outputSummary: "Từ tuần sau trở đi, việc từng tốn 2 tiếng thứ Sáu chỉ còn đúng 1 cú bấm chuột!"
source: "Google Workspace Apps Script · Ảnh: Pixel.la / Wikimedia Commons (CC0)"
```
Kể cả bạn chưa từng viết một dòng code nào, || chỉ cần nhân bản một file Google Sheets dự phòng, || mô tả bằng tiếng Việt tên cột cần dọn và gộp để AI viết đoạn Google Apps Script, || rồi dán vào mục Tiện ích mở rộng bấm Chạy là xong.

### beat b05 | register: research | shot: standard | mood: confident | pose: present | prop: checklist | camera: zoom | trans: wipe
headline: MẪU PROMPT NHỜ AI VIẾT SCRIPT DỌN FILE AN TOÀN
kicker: LƯU NGAY DÙNG CHO THỨ SÁU TUẦN NÀY
stamp: "LƯU NGAY PROMPT"
stamp_tone: gold
pause_after: 0.36
```visual
scene: PromptTerminalScene
kicker: "COPY CÂU NÀY DÁN VÀO CHATGPT HOẶC CLAUDE"
title: "Prompt sinh Google Apps Script dọn & gộp bảng tự động"
toolBadge: "GOOGLE SHEETS · APPS SCRIPT"
promptLines:
  - "Tôi có file Google Sheets gồm các trang [Tên các tab], cột gồm [Liệt kê tên cột]."
  - "Viết đoạn [Google Apps Script] tự động gộp tất cả sang 1 tab Tổng, xóa dòng trùng & chuẩn hóa ngày."
  - "Hướng dẫn từng bước dán vào [Extensions > Apps Script] cho người chưa biết code."
outputTitle: "ĐẦU RA DÙNG ĐƯỢC NGAY"
outputLines:
  - "✓ Đoạn code hoàn chỉnh có chú thích rõ từng dòng bằng tiếng Việt"
  - "✓ Chạy lặp lại mỗi tuần chỉ tốn đúng 3 giây"
source: "Mẹo nhỏ: Nếu chạy báo lỗi đỏ, chụp màn hình lỗi dán ngược lại cho AI sửa trong 10 giây!"
```
Lưu lại câu Prompt này: || chỉ cần điền tên các trang và tên cột trong bảng của bạn, || yêu cầu AI viết đoạn Apps Script kèm hướng dẫn từng nút bấm cho người mới. || Nếu báo lỗi đỏ, cứ copy dòng lỗi dán ngược lại là nó tự sửa trong mười giây.

### beat b06 | register: casual | shot: closeup | mood: excited | pose: point_up | prop: megaphone | camera: push_in | trans: bloom
headline: LƯU LẠI ÁP DỤNG NGAY TUẦN NÀY ĐỂ LẤY LẠI 5 GIỜ
kicker: LOC CAO · MÙA 3 · TẬP 17
pause_after: 0.42
say_tts: Tôi là Bao. || Lưu tập này lại áp dụng ngay tuần này, || hoặc bình luận chữ <en>Skip</en> nếu bạn muốn nhận trọn bộ ba câu <en>Prompt</en> bỏ tay khỏi việc vặt nhé.
```visual
scene: BaoStoryStage
media: coding_laptop
kicker: "LOC CAO · MÙA 3 · TẬP 17"
headline: "LƯU NGAY ĐỂ LẤY LẠI 5 GIỜ/TUẦN"
subline: "Bình luận chữ SKIP để nhận trọn bộ 3 Prompt tự động hóa việc vặt 2027!"
badge: "SAVE · COMMENT: SKIP"
widget: ping
widgetLabel: "NHẬN BỘ SKIP"
```
Tôi là Bao. Lưu tập này lại áp dụng ngay tuần này, hoặc bình luận chữ SKIP nếu bạn muốn nhận trọn bộ 3 câu Prompt bỏ tay khỏi việc vặt nhé.
