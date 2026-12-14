---
id: LC-06
slug: lc-06-tu-xay-tro-ly-loc-gmail-nhac-deadline-bang-ai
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
cta_mode: keyword_lead_magnet
packaging:
  title_yt: "Tự xây trợ lý lọc Gmail & nhắc Deadline bằng AI không cần biết code (Make + Gemini miễn phí)"
  title_tiktok: "100 Gmail mỗi sáng? Xây trợ lý tự lọc mail gấp & nhắc deadline trong 15 phút ⚡"
  pin_comment: "Bình luận chữ MAIL để Bao gửi trọn bộ Template luồng Make + Prompt phân loại 3 nhãn Gmail nhé 👇"
  next_episode_hook: "Tập sau: Vì sao rải 50 bản CV không ai gọi? Luật 7,4 giây phũ phàng của HR!"
prompt_kit:
  keyword: "MAIL"
  tool: "Gmail + Make.com (miễn phí) + Gemini API / Google Sheets"
  title: "Template Prompt phân loại Gmail 3 cấp độ & trích xuất Deadline tự động"
  prompt: |
    Phân tích Email dưới đây:
    Tiêu đề: [Subject] | Người gửi: [From] | Nội dung: [Body]
    Chỉ trả về JSON gọn gồm đúng 4 trường:
    - priority: "GAP" (có hạn chót <48h hoặc sếp/khách hàng) | "CAN_XU_LY" | "THAM_KHAO"
    - summary: Tóm tắt tối đa 1 câu 15 chữ bằng tiếng Việt.
    - deadline: Ngày giờ hạn chót (hoặc "Không có").
    - action: 1 việc cụ thể tôi cần làm tiếp theo.
  tips:
    - "Chỉ bật tự động gửi thông báo Telegram/Zalo cho nhóm nhãn GAP để không bị spam ngược."
    - "Gói miễn phí của Make.com cho 1.000 lượt chạy/tháng — quá dư cho hộp thư cá nhân."
english_terms:
  - Gmail
  - Make
  - Gemini
  - Google Sheets
  - Telegram
  - Deadline
  - Prompt
  - Email
meta:
  title: "Tự xây trợ lý lọc Gmail & nhắc deadline bằng AI không cần code phức tạp"
  hud_title: "Mùa 3 · Tập 06 · Trợ lý lọc Gmail & Deadline"
  cover_title: "100 GMAIL MỖI SÁNG"
  cover_highlight: "TỰ LỌC & NHẮC DEADLINE"
  cover_kicker: "LOC CAO · MÙA 3 · TẬP 06"
  cover_sub: "Gmail → Make.com → Gemini → Thông báo 8h sáng (Miễn phí)"
  cover_photo: email_smartphone_desk
  cover_mood: confident
  cover_stamp: "15P CÀI ĐẶT"
  subtitle: "Tôi là Bao — cài 1 lần trong 15 phút để mỗi sáng chỉ đọc đúng 3 email thực sự gấp."
  brand: "Loc Cao"
  series: "MÙA 3 · THỰC CHIẾN AI"
  episode_label: "TẬP 06"
media:
  email_smartphone_desk:
    photo: "art/loccao/email_smartphone_desk.jpg"
    photoCaption: "Xử lý hộp thư công việc mỗi sáng trên laptop (Nguồn: Shixart1985 / Wikimedia Commons)"
    credit: "Wikimedia Commons · Shixart1985 (CC BY 2.0)"
    rights: "CC BY 2.0"
    provenance: "Ảnh làm việc văn phòng thực tế từ Wikimedia Commons"
    cleared: true
  coding_laptop:
    photo: "art/loccao/coding_laptop.jpg"
    photoCaption: "Cấu hình luồng tự động hóa không cần code trên trình duyệt (Nguồn: Crew / Wikimedia Commons)"
    credit: "Wikimedia Commons · Crew (CC0)"
    rights: "CC0"
    provenance: "Ảnh công nghệ thực tế từ Wikimedia Commons"
    cleared: true
  workspace_laptop_notes:
    photo: "art/loccao/workspace_laptop_notes.jpg"
    photoCaption: "Bàn làm việc gọn gàng khi mọi hạn chót đã được tự động tổng hợp mỗi sáng (Nguồn: Pixel.la / Wikimedia Commons)"
    credit: "Wikimedia Commons · Pixel.la (CC0)"
    rights: "CC0"
    provenance: "Ảnh bàn làm việc thực tế từ Wikimedia Commons"
    cleared: true
---

## ch01 | Mùa 3 · Tập 06: Tự xây trợ lý lọc Gmail & nhắc deadline

### beat b01 | register: casual | shot: closeup | mood: confident | pose: talk | prop: coffee | camera: push_in | trans: fade
headline: MỖI SÁNG CHỈ ĐỌC 3 EMAIL GẤP · KHÔNG BAO GIỜ QUÊN DEADLINE
kicker: TÔI LÀ BAO · MÙA 3 · TẬP 06
pause_after: 0.34
```visual
scene: WorkflowTransformScene
media: email_smartphone_desk
kicker: "TÔI LÀ BAO · HỆ THỐNG LỌC HỘP THƯ TỰ ĐỘNG"
title: "Cuộn 100 email mỗi sáng vs Bản tin 3 việc gấp lúc 8h"
beforeLabel: "MỞ GMAIL KIỂU CŨ"
beforeTime: "45 PHÚT / SÁNG"
beforeItems:
  - "80% là email quảng cáo, CC thừa & thông báo rác"
  - "Sót đúng 1 email deadline của sếp nằm ở trang 2"
afterLabel: "TRỢ LÝ TỰ ĐỘNG"
afterTime: "2 PHÚT / SÁNG"
afterItems:
  - "Tự dán nhãn Gấp / Cần xử lý / Tham khảo"
  - "8h sáng tự bắn 1 tin nhắn tóm tắt mọi deadline hôm nay"
resultTitle: "Cài 1 lần mất 15 phút bằng công cụ miễn phí — chạy bền suốt cả năm!"
resultPreview:
  - "Không cần biết lập trình · Chỉ kéo thả 4 khối trên Make.com"
source: "Ảnh: Shixart1985 / Wikimedia Commons (CC BY 2.0)"
```
Thay vì mất bốn mươi lăm phút mỗi sáng cuộn hàng trăm Gmail rồi vẫn sót hạn chót của sếp, || bạn chỉ cần mười lăm phút cài một trợ lý tự động lọc thư và bắn tin nhắn nhắc việc lúc tám giờ sáng. || Tôi là Bao — và bạn không cần biết một dòng code nào để làm nó.

### beat b02 | register: research | shot: cutaway | mood: skeptical | pose: present | prop: stopwatch | camera: pan_slow | trans: wipe
headline: DÂN VĂN PHÒNG ĐỌC TRUNG BÌNH 117 EMAIL MỖI NGÀY
kicker: MICROSOFT WORK TREND INDEX (2025)
stamp: "117 EMAIL / NGÀY"
stamp_tone: gold
pause_after: 0.36
```visual
scene: KineticStatMotion
media: workspace_laptop_notes
kicker: "MICROSOFT WORK TREND INDEX SPECIAL REPORT (6/2025)"
statValue: "117"
statUnit: "MAIL/NGÀY"
statLabel: "Số email trung bình một nhân sự nhận mỗi ngày — đa số chỉ lướt dưới 60 giây"
deltaBadge: "NGUY CƠ SÓT DEADLINE CỰC CAO"
bars:
  - label: "Mail rác / CC thừa / Newsletter"
    value: 78
    max: 100
    accent: "coral"
  - label: "Mail thực sự cần hành động gấp"
    value: 22
    max: 100
    accent: "emerald"
source: "Microsoft Work Trend Index (6/2025): Breaking Down the Infinite Workday"
```
Báo cáo của Microsoft đo được: trung bình một người đi làm nhận tới một trăm mười bảy email mỗi ngày. || Vấn đề không phải bạn lười đọc, || mà là email quan trọng của khách hàng luôn bị chôn vùi dưới hàng chục thư CC và quảng cáo.

### beat b03 | register: research | shot: standard | mood: confident | pose: point_up | prop: none | twist_silence: true | min_dur: 1.40
headline: NỐI 4 KHỐI MIỄN PHÍ KHÔNG CẦN VIẾT CODE
kicker: KIẾN TRÚC LUỒNG TỰ ĐỘNG
```visual
scene: BaoTwistScene
kicker: "PHẦN THỰC HÀNH · 15 PHÚT CÀI XONG"
headline: "4 KHỐI KÉO THẢ · SẠCH HỘP THƯ"
highlightWord: "GMAIL → MAKE → AI"
subline: "Dùng gói miễn phí 1.000 lượt chạy/tháng của Make.com + Gemini."
badge: "NO-CODE · MIỄN PHÍ"
```

### beat b04 | register: research | shot: standard | mood: confident | pose: present | prop: laptop | camera: push_in | trans: bloom
headline: SƠ ĐỒ 4 KHỐI KÉO THẢ TRÊN MAKE.COM
kicker: BƯỚC 01 · XÂY ĐƯỜNG ỐNG TỰ ĐỘNG
stamp: "4 KHỐI NO-CODE"
stamp_tone: teal
pause_after: 0.36
```visual
scene: AppPipelineScene
media: coding_laptop
kicker: "CHỈ KÉO THẢ ĐÚNG 4 ỨNG DỤNG NÀY TRÊN MAKE.COM"
title: "Luồng tự động lọc Gmail & báo Deadline"
totalTimeBadge: "15 PHÚT CÀI · CHẠY TỰ ĐỘNG"
nodes:
  - app: "1. Gmail · Watch Emails"
    action: "Tự động quét mỗi khi có thư mới vào hộp thư chính"
    tag: "ĐẦU VÀO"
    accent: "amber"
  - app: "2. Gemini AI · Phân loại"
    action: "Đọc tiêu đề & nội dung, chấm mức độ Gấp + trích ngày hạn"
    tag: "BỘ NÃO"
    accent: "cyan"
  - app: "3. Gmail · Gắn Nhãn"
    action: "Tự gắn nhãn màu đỏ cho thư Gấp và đẩy thư quảng cáo sang góc riêng"
    tag: "SẮP XẾP"
    accent: "emerald"
  - app: "4. Telegram / Google Sheets"
    action: "Ghi lịch hạn chót vào bảng và bắn thông báo ngay nếu dưới 48 giờ"
    tag: "NHẮC VIỆC"
    accent: "coral"
outputSummary: "Gói miễn phí Make.com cho 1.000 lượt/tháng — đủ lọc sạch hộp thư cá nhân!"
source: "Make.com (Free Tier) + Google Gemini · Ảnh: Crew / Wikimedia Commons"
```
Bước một: mở Make chấm com bản miễn phí và kéo đúng bốn khối nối tiếp nhau. || Khối một đọc thư mới từ Gmail. || Khối hai gửi nội dung sang Gemini để chấm độ gấp và nhặt ngày hạn chót. || Khối ba tự gắn nhãn đỏ trên Gmail, và khối bốn bắn tin nhắn về Telegram nếu hạn chót dưới bốn mươi tám tiếng.

### beat b05 | register: research | shot: standard | mood: confident | pose: present | prop: checklist | camera: zoom | trans: wipe
headline: BƯỚC 2: KHÓA PROMPT TRẢ ĐÚNG 4 TRƯỜNG DỮ LIỆU
kicker: BƯỚC 02 · CHÌA KHÓA KHÔNG BỊ LỖI LUỒNG
stamp: "LƯU NGAY PROMPT"
stamp_tone: teal
pause_after: 0.36
```visual
scene: PromptTerminalScene
kicker: "DÁN THẲNG CÂU NÀY VÀO KHỐI GEMINI TRÊN MAKE"
title: "Prompt phân loại 3 nhãn & nhặt Deadline chính xác"
toolBadge: "GEMINI / OPENAI TRÊN MAKE"
promptLines:
  - "Đọc Email: [Subject] | [From] | [Body]. Trả về đúng 4 trường gọn:"
  - "1. priority: [GAP] (hạn <48h hoặc sếp/khách) | [CAN_XU_LY] | [THAM_KHAO]"
  - "2. summary (tối đa 15 chữ) | 3. [deadline] | 4. [1 hành động tiếp theo]"
outputTitle: "TIN NHẮN BẮN VỀ ĐIỆN THOẠI"
outputLines:
  - "🔴 GẤP: Sếp duyệt báo giá dự án B"
  - "⏰ Hạn: 16:00 hôm nay · Việc cần làm: Chỉnh cột chiết khấu & gửi lại"
source: "Khóa đầu ra ngắn gọn giúp bạn liếc 3 giây biết ngay việc nào cần làm trước!"
```
Bước hai là phần quyết định để trợ lý không nói dài dòng: || trong khối AI, hãy khóa đầu ra đúng bốn dòng gồm mức độ ưu tiên, tóm tắt tối đa mười lăm chữ, ngày hạn chót, và đúng một việc cần làm tiếp theo.

### beat b06 | register: research | shot: cutaway | mood: thinking | pose: present | prop: clipboard | camera: push_in | trans: whip
headline: 2 QUY TẮC AN TOÀN KHI CHO AI ĐỌC EMAIL CÔNG VIỆC
kicker: BƯỚC 03 · CHẠY AN TOÀN & KHÔNG BỊ SPAM
pause_after: 0.36
```visual
scene: ActionChecklistMotion
kicker: "LƯU Ý BẢO MẬT TRƯỚC KHI BẬT CHẠY TỰ ĐỘNG"
title: "2 khóa an toàn bắt buộc phải bật"
items:
  - step: "01"
    title: "Chỉ bật cảnh báo cho nhãn GẤP"
    detail: "Đừng bắn mọi email về Telegram — chỉ báo khi có hạn chót dưới 48 giờ hoặc từ sếp/khách hàng."
    badge: "CHỐNG SPAM"
  - step: "02"
    title: "KHÔNG bật chế độ tự động trả lời"
    detail: "Chỉ cho AI phân loại và gợi ý nháp — bạn luôn là người kiểm tra và bấm nút Gửi."
    badge: "AN TOÀN"
  - step: "03"
    title: "Tách riêng email mật của công ty"
    detail: "Nếu công ty cấm kết nối bên thứ 3, hãy dùng tính năng Filter + Gemini tích hợp sẵn trong Google Workspace."
    badge: "BẢO MẬT"
footerNote: "An toàn dữ liệu luôn đi trước tự động hóa!"
```
Nhớ hai quy tắc an toàn trước khi bật chạy thật: || chỉ bắn thông báo cho nhóm nhãn gấp để tránh tự spam mình, || và tuyệt đối không cho AI tự bấm gửi trả lời khách hàng — để máy lọc, còn bạn kiểm soát nút gửi.

### beat b07 | register: casual | shot: closeup | mood: excited | pose: point_up | prop: megaphone | camera: push_in | trans: bloom
headline: BÌNH LUẬN CHỮ MAIL NHẬN TEMPLATE CẤU HÌNH MAKE
kicker: LOC CAO · MÙA 3 · TẬP 06
pause_after: 0.42
say_tts: Tôi là Bao. || Muốn nhận trọn bộ sơ đồ cài đặt và câu <en>Prompt</en> phân loại ba nhãn này để cài xong trong mười lăm phút, || bình luận chữ <en>Mail</en> bên dưới nhé.
```visual
scene: BaoStoryStage
media: email_smartphone_desk
kicker: "LOC CAO · MÙA 3 · TẬP 06"
headline: "BÌNH LUẬN \"MAIL\" NHẬN TEMPLATE CÀI ĐẶT"
subline: "Sơ đồ 4 khối Make.com + Prompt phân loại 3 nhãn Gmail copy-paste dùng ngay!"
badge: "COMMENT: MAIL"
widget: ping
widgetLabel: "NHẬN TEMPLATE MAIL"
```
Tôi là Bao. Muốn nhận trọn bộ sơ đồ cài đặt và câu Prompt phân loại 3 nhãn này để cài xong trong 15 phút, bình luận chữ MAIL bên dưới nhé.
