---
id: LC-11
slug: lc-11-cong-thuc-viet-prompt-4-phan-ai-tra-loi-dung-ngay-lan-dau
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
  title_yt: "Công thức viết Prompt 4 phần (B-N-Đ-C) giúp AI trả lời đúng ý ngay lần đầu tiên"
  title_tiktok: "AI trả lời chung chung như sách giáo khoa? Lưu ngay công thức Prompt 4 phần này ⚡"
  pin_comment: "Lưu ngay khung Prompt 4 phần B-N-Đ-C này dùng cho mọi công việc — bình luận chữ PROMPT để nhận bản mẫu copy-paste nhé 👇"
  next_episode_hook: "Tập sau: Nhật ký xây thật — mình đã cắt 70% thời gian làm video bằng pipeline tự động thế nào!"
prompt_kit:
  keyword: "PROMPT"
  tool: "ChatGPT / Claude / Gemini (dùng cho mọi công cụ AI)"
  title: "Khung Prompt 4 phần B-N-Đ-C (Bối cảnh · Nhiệm vụ · Đầu ra · Cấm)"
  prompt: |
    [1. BỐI CẢNH]: Tôi là [vai trò], đang làm việc cho [đối tượng/khách hàng], mục tiêu là [mục tiêu cụ thể].
    [2. NHIỆM VỤ]: Hãy thực hiện [1 việc cụ thể] dựa trên dữ liệu sau: [Dán dữ liệu thật].
    [3. ĐẦU RA]: Trả về đúng định dạng [Bảng 3 cột / Email tối đa 5 dòng / 5 gạch đầu dòng], giọng văn [ngắn gọn, thực chiến].
    [4. CẤM]: Tuyệt đối không dùng lời mở đầu xã giao, không dùng từ sáo rỗng, không tự bịa số liệu ngoài dữ liệu đã cho.
  tips:
    - "Phần số 4 (CẤM) là bí quyết mạnh nhất — chỉ cần thêm 1 dòng cấm là chất lượng câu trả lời tăng gấp đôi."
    - "Lưu khung 4 phần này vào ghi chú điện thoại để copy-paste mỗi ngày trong 10 giây."
english_terms:
  - Prompt
  - ChatGPT
  - Claude
  - Gemini
  - OpenAI
  - Anthropic
  - Email
meta:
  title: "Công thức viết Prompt 4 phần giúp AI trả lời đúng ý ngay lần đầu"
  hud_title: "Mùa 3 · Tập 11 · Công thức Prompt 4 phần"
  cover_title: "PROMPT 4 PHẦN"
  cover_highlight: "TRẢ LỜI ĐÚNG NGAY LẦN ĐẦU"
  cover_kicker: "LOC CAO · MÙA 3 · TẬP 11"
  cover_sub: "Chuẩn Prompt Engineering (OpenAI & Anthropic) · Khung B-N-Đ-C"
  cover_photo: coding_laptop
  cover_mood: confident
  cover_stamp: "4 PHẦN CHUẨN"
  subtitle: "Tôi là Bao — vì sao gõ 1 dòng ngắn AI luôn trả lời nhạt và khung 4 phần dùng cho mọi tác vụ."
  brand: "Loc Cao"
  series: "MÙA 3 · THỰC CHIẾN AI"
  episode_label: "TẬP 11"
media:
  coding_laptop:
    photo: "art/loccao/coding_laptop.jpg"
    photoCaption: "Viết câu lệnh AI có cấu trúc rõ ràng giúp cắt 80% thời gian sửa lại (Nguồn: Crew / Wikimedia Commons)"
    credit: "Wikimedia Commons · Crew (CC0)"
    rights: "CC0"
    provenance: "Ảnh làm việc công nghệ thực tế từ Wikimedia Commons"
    cleared: true
  workspace_laptop_notes:
    photo: "art/loccao/workspace_laptop_notes.jpg"
    photoCaption: "Lưu sẵn bộ khung Prompt 4 phần để tái sử dụng cho mọi đầu việc hàng ngày (Nguồn: Pixel.la / Wikimedia Commons)"
    credit: "Wikimedia Commons · Pixel.la (CC0)"
    rights: "CC0"
    provenance: "Ảnh bàn làm việc thực tế từ Wikimedia Commons"
    cleared: true
---

## ch01 | Mùa 3 · Tập 11: Công thức viết Prompt 4 phần chuẩn ngay lần đầu

### beat b01 | register: casual | shot: closeup | mood: confident | pose: talk | prop: laptop | camera: push_in | trans: fade
headline: ĐỪNG GÕ 1 DÒNG NGẮN RỒI CHÊ AI TRẢ LỜI NHẠT
kicker: TÔI LÀ BAO · MÙA 3 · TẬP 11
pause_after: 0.34
```visual
scene: DocXrayScene
kicker: "TÔI LÀ BAO · SỰ KHÁC BIỆT GIỮA NGƯỜI MỚI & NGƯỜI DÙNG CHUYÊN"
title: "Cùng 1 công cụ AI — tại sao kết quả khác nhau một trời một vực?"
docType: "CÂU LỆNH PROMPT"
scanMetric: "CHẤT LƯỢNG ĐẦU RA"
auditPairs:
  - bad: "Viết giúp tôi email xin gia hạn deadline cho khách hàng."
    good: "Tôi là PM dự án web. Khách đang gấp nhưng bên dev trễ 2 ngày vì lỗi thanh toán. Viết email <= 5 dòng nhận lỗi thẳng, chốt ngày giao mới là thứ Năm, CẤM văn vở xin lỗi dài dòng."
    tag: "VÍ DỤ THẬT"
verdict: "AI KHÔNG ĐỌC ĐƯỢC SUY NGHĨ CỦA BẠN — THIẾU NGỮ CẢNH LÀ NÓ SẼ ĐOÁN MÒ!"
source: "OpenAI & Anthropic Prompt Engineering Guide (2025)"
```
Cùng mở một công cụ AI, || nhưng người gõ một dòng ngắn thì nhận về văn mẫu sáo rỗng như sách giáo khoa, || còn người dùng đúng khung bốn phần thì có ngay bản dùng được trong mười giây. || Tôi là Bao — và đây là công thức duy nhất bạn cần nhớ để AI trả lời đúng ý ngay lần đầu.

### beat b02 | register: research | shot: cutaway | mood: thinking | pose: present | prop: lightbulb | camera: pan_slow | trans: wipe
headline: VÌ SAO CÂU LỆNH NGẮN LUÔN CHO RA VĂN MẪU CHUNG CHUNG?
kicker: CƠ CHẾ HOẠT ĐỘNG · OPENAI & ANTHROPIC GUIDE
stamp: "PROMPT ENGINEERING"
stamp_tone: gold
pause_after: 0.36
```visual
scene: WikiEvidenceBoard
media: coding_laptop
sourceBadge: "OPENAI & ANTHROPIC PROMPT GUIDE (2025)"
title: "Khi bạn không đặt giới hạn, AI sẽ chọn phương án 'an toàn & trung bình nhất'"
year: "2025"
quote: "Tài liệu hướng dẫn chính thức của OpenAI và Anthropic đều nhấn mạnh: độ chính xác của đầu ra phụ thuộc trực tiếp vào độ rõ của bối cảnh, định dạng mong muốn và các ràng buộc loại trừ."
highlightText: "bối cảnh + định dạng + ràng buộc loại trừ"
verifiedLabel: "TÀI LIỆU CHÍNH THỨC · OPENAI & ANTHROPIC"
sourceFooter: "OpenAI & Anthropic Official Documentation · Ảnh: Crew / Wikimedia Commons"
```
Cơ chế của mọi mô hình ngôn ngữ rất đơn giản: || khi bạn không cho bối cảnh và không đặt giới hạn, || nó sẽ tự chọn câu trả lời an toàn và trung bình nhất — || nghe thì lịch sự nhưng chẳng xài vào việc gì được.

### beat b03 | register: research | shot: standard | mood: confident | pose: point_up | prop: none | twist_silence: true | min_dur: 1.40
headline: KHUNG PROMPT 4 PHẦN B-N-Đ-C
kicker: DÙNG ĐƯỢC CHO MỌI CÔNG CỤ AI
```visual
scene: BaoTwistScene
kicker: "KHÔNG CẦN THUỘC 100 MẪU PROMPT TRÊN MẠNG"
headline: "BỐI CẢNH · NHIỆM VỤ · ĐẦU RA · CẤM"
highlightWord: "KHUNG 4 PHẦN"
subline: "Áp dụng cho viết Email, phân tích báo cáo, học bài hay lập kế hoạch."
badge: "B · N · Đ · C"
```

### beat b04 | register: research | shot: standard | mood: confident | pose: present | prop: checklist | camera: push_in | trans: bloom
headline: GIẢI MÃ ĐÚNG 4 MẢNH GHÉP CỦA MỘT CÂU PROMPT SẮC
kicker: CẦM TAY CHỈ VIỆC · CÔNG THỨC 4 PHẦN
stamp: "B · N · Đ · C"
stamp_tone: teal
pause_after: 0.36
```visual
scene: ActionChecklistMotion
kicker: "CHỈ CẦN ĐIỀN ĐỦ 4 DÒNG NÀY TRƯỚC KHI BẤM ENTER"
title: "Công thức Prompt 4 phần (B-N-Đ-C)"
items:
  - step: "01"
    title: "B — Bối cảnh thật (Context)"
    detail: "Bạn là ai, gửi cho đối tượng nào, mục tiêu là gì — tối đa 2 câu."
    badge: "BỐI CẢNH"
  - step: "02"
    title: "N — Nhiệm vụ duy nhất (Task)"
    detail: "Giao đúng 1 việc cụ thể kèm dữ liệu thật — đừng gom 5 việc trong 1 câu."
    badge: "NHIỆM VỤ"
  - step: "03"
    title: "Đ — Định dạng đầu ra (Output)"
    detail: "Khóa rõ: Bảng 3 cột, Email tối đa 5 dòng, hay 5 gạch đầu dòng thực chiến."
    badge: "ĐẦU RA"
  - step: "04"
    title: "C — Điều CẤM làm (Constraints)"
    detail: "Cấm mở bài xã giao, cấm dùng từ sáo rỗng, cấm tự bịa số liệu ngoài nguồn."
    badge: "VŨ KHÍ BÍ MẬT"
footerNote: "Phần số 4 (CẤM) là thứ 90% người dùng quên — nhưng lại quyết định độ sắc của câu trả lời!"
```
Bốn phần rất dễ nhớ: || một là Bối cảnh — bạn là ai và đang gửi cho ai. || Hai là Nhiệm vụ — giao đúng một việc cụ thể kèm dữ liệu thật. || Ba là Định dạng đầu ra — khóa rõ bảng ba cột hay email năm dòng. || Và bốn là vũ khí bí mật ít người dùng: Điều Cấm.

### beat b05 | register: research | shot: standard | mood: confident | pose: present | prop: laptop | camera: zoom | trans: wipe
headline: LƯU NGAY BẢN MẪU 4 DÒNG COPY-PASTE DÙNG MỖI NGÀY
kicker: MẪU PROMPT CHUẨN · DÙNG CHO MỌI TÁC VỤ
stamp: "CHỤP MÀN HÌNH LƯU NGAY"
stamp_tone: gold
pause_after: 0.36
```visual
scene: PromptTerminalScene
kicker: "LƯU SẴN VÀO GHI CHÚ · ĐIỀN TRONG 10 GIÂY"
title: "Mẫu Prompt 4 phần B-N-Đ-C chuẩn thực chiến"
toolBadge: "CHATGPT · CLAUDE · GEMINI"
promptLines:
  - "[BỐI CẢNH]: Tôi là [Vai trò], gửi cho [Đối tượng], mục tiêu là [Mục tiêu]."
  - "[NHIỆM VỤ]: Làm đúng 1 việc [Tên việc] dựa trên dữ liệu: [Dán dữ liệu thật]."
  - "[ĐẦU RA]: Xuất đúng dạng [Bảng 3 cột / Email <= 5 dòng], giọng ngắn gọn."
  - "[CẤM]: Cấm lời chào dài dòng, cấm văn mẫu, cấm bịa số ngoài dữ liệu trên."
outputTitle: "HIỆU QUẢ ĐO ĐƯỢC NGAY LẦN ĐẦU"
outputLines:
  - "✓ Bỏ 100% đoạn mở bài rườm rà kiểu 'Dưới đây là gợi ý cho bạn...'"
  - "✓ Cắt 80% thời gian phải chat qua lại sửa tới sửa lui"
source: "Chỉ cần thêm dòng [CẤM] — chất lượng câu trả lời thay đổi thấy rõ ngay lập tức!"
```
Chỉ cần thêm đúng một dòng Cấm: cấm mở bài xã giao, cấm dùng từ sáo rỗng, cấm bịa số ngoài tài liệu đính kèm — || chất lượng câu trả lời của AI sẽ khác hẳn ngay từ lần bấm Enter đầu tiên.

### beat b06 | register: casual | shot: closeup | mood: excited | pose: point_up | prop: megaphone | camera: push_in | trans: bloom
headline: LƯU KHUNG 4 PHẦN NÀY DÙNG CHO MỌI CÔNG VIỆC
kicker: LOC CAO · MÙA 3 · TẬP 11
pause_after: 0.42
say_tts: Tôi là Bao. || Lưu ngay tập này lại để dùng khung bốn phần cho mọi tác vụ hàng ngày, || hoặc bình luận chữ <en>Prompt</en> nếu bạn muốn nhận bản mẫu điền sẵn để lưu vào điện thoại nhé.
```visual
scene: BaoStoryStage
media: workspace_laptop_notes
kicker: "LOC CAO · MÙA 3 · TẬP 11"
headline: "LƯU NGAY KHUNG PROMPT 4 PHẦN"
subline: "Bình luận chữ PROMPT để nhận bản mẫu B-N-Đ-C copy-paste lưu vào điện thoại!"
badge: "SAVE · COMMENT: PROMPT"
widget: ping
widgetLabel: "NHẬN KHUNG PROMPT"
```
Tôi là Bao. Lưu ngay tập này lại để dùng khung 4 phần cho mọi tác vụ hàng ngày, hoặc bình luận chữ PROMPT nếu bạn muốn nhận bản mẫu điền sẵn để lưu vào điện thoại nhé.
