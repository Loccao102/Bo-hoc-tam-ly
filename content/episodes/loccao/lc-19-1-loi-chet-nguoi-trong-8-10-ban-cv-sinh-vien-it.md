---
id: LC-19
slug: lc-19-1-loi-chet-nguoi-trong-8-10-ban-cv-sinh-vien-it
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
story_arc: anti_hype_roast
tone: mentor_practical
cta_mode: keyword_lead_magnet
packaging:
  title_yt: "1 lỗi chết người trong 8/10 bản CV sinh viên IT mình vừa sửa & cách fix trong 5 phút"
  title_tiktok: "Sinh viên IT rải CV mãi rớt? 8/10 bản mình vừa sửa đều dính đúng 1 lỗi này ⚡"
  pin_comment: "Bình luận chữ FIX để Bao gửi khung tự rà CV IT 5 phút + mẫu viết phần Dự án chuẩn Tech Lead nhé 👇"
  next_episode_hook: "Tập sau: Cách dùng AI tự phản biện giải pháp trước khi đem trình sếp (kỹ thuật Red-Team)!"
prompt_kit:
  keyword: "FIX"
  tool: "ChatGPT / Claude (dán phần Projects trong CV IT của bạn)"
  title: "Khung tự rà CV sinh viên IT 5 phút & Prompt viết lại phần Projects chuẩn kỹ sư"
  prompt: |
    Hãy đóng vai Tech Lead đang phỏng vấn Intern/Fresher IT. Đây là mô tả dự án trong CV của tôi: [Dán phần Projects].
    Hãy sửa lại theo đúng 3 tiêu chuẩn kỹ sư (bỏ kiểu liệt kê công cụ rỗng):
    1. Tách rõ 1 dòng Bài toán & Kiến trúc (chỉ giữ đúng 3–4 công nghệ cốt lõi dùng thật).
    2. Chỉ ra đúng 1 khó khăn kỹ thuật (performance, auth, bug, deploy) và cách tôi đã tự giải quyết.
    3. Gắn 1 chỉ số đo được (tốc độ tải, số lượng test, số người dùng thử, link Live Demo + GitHub README sạch).
  tips:
    - "Xóa ngay danh sách 20 ngôn ngữ/framework bạn chỉ học qua 1 buổi trên trường — Tech Lead hỏi 1 câu sâu là lộ ngay."
    - "1 dự án có link Live bấm vào chạy được + README có ảnh chụp màn hình ăn đứt 5 repo để trống."
english_terms:
  - Tech Lead
  - GitHub
  - Live Demo
  - README
  - Deploy
  - Backend
  - Frontend
  - Prompt
meta:
  title: "1 lỗi chết người trong 8/10 bản CV sinh viên IT mình vừa sửa"
  hud_title: "Mùa 3 · Tập 19 · Lỗi chết người trong 8/10 CV IT"
  cover_title: "8/10 CV SINH VIÊN IT"
  cover_highlight: "DÍNH ĐÚNG 1 LỖI CHẾT NGƯỜI"
  cover_kicker: "LOC CAO · MÙA 3 · TẬP 19"
  cover_sub: "Case thực tế từ buổi Review CV · Góc nhìn Tech Lead"
  cover_photo: coding_laptop
  cover_mood: shocked
  cover_stamp: "8/10 CV IT DÍNH"
  subtitle: "Tôi là Bao — liệt kê 20 công nghệ + app To-Do giống hệt nhau là cách nhanh nhất bị Tech Lead loại."
  brand: "Loc Cao"
  series: "MÙA 3 · NGƯỢC DÒNG & XÂY THẬT"
  episode_label: "TẬP 19"
media:
  coding_laptop:
    photo: "art/loccao/coding_laptop.jpg"
    photoCaption: "Tech Lead đánh giá CV IT qua sản phẩm deploy chạy thật và cách giải quyết vấn đề kỹ thuật (Nguồn: Crew / Wikimedia Commons)"
    credit: "Wikimedia Commons · Crew (CC0)"
    rights: "CC0"
    provenance: "Ảnh lập trình thực tế từ Wikimedia Commons"
    cleared: true
  workspace_laptop_notes:
    photo: "art/loccao/workspace_laptop_notes.jpg"
    photoCaption: "Tối giản phần kỹ năng và đầu tư chiều sâu cho 2 dự án tốt nhất trên CV (Nguồn: Pixel.la / Wikimedia Commons)"
    credit: "Wikimedia Commons · Pixel.la (CC0)"
    rights: "CC0"
    provenance: "Ảnh bàn làm việc thực tế từ Wikimedia Commons"
    cleared: true
---

## ch01 | Mùa 3 · Tập 19: 1 lỗi chết người trong 8/10 CV sinh viên IT

### beat b01 | register: casual | shot: closeup | mood: angry | pose: talk | prop: laptop | camera: push_in | trans: fade
headline: ĐỪNG LIỆT KÊ 20 NGÔN NGỮ LẬP TRÌNH KHI CHƯA DEPLOY NỔI 1 DỰ ÁN THẬT
kicker: TÔI LÀ BAO · REVIEW CV IT · TẬP 19
pause_after: 0.36
```visual
scene: KineticStatMotion
media: coding_laptop
kicker: "TỔNG HỢP TỪ CÁC PHIÊN REVIEW CV SINH VIÊN IT"
statValue: "8/10"
statUnit: "BẢN CV"
statLabel: "Sinh viên IT mắc cùng 1 lỗi: Khoe danh sách công nghệ dài dằng dặc nhưng dự án chỉ mô tả 'làm web bán hàng bằng React + Node'"
deltaBadge: "LỖI #1 KHIẾN TECH LEAD ĐÓNG FILE NGAY"
bars:
  - label: "Liệt kê công cụ + Clone bài mẫu"
    value: 82
    max: 100
    accent: "coral"
  - label: "Có Live Demo + Bài toán kỹ thuật thật"
    value: 18
    max: 100
    accent: "emerald"
source: "Tổng hợp thực tế từ các phiên Review CV sinh viên IT"
```
Đừng nhồi hai mươi ngôn ngữ lập trình và framework vào CV sinh viên IT nữa. || Tôi là Bao. || Trong mười bản CV sinh viên công nghệ mình vừa sửa gần đây, || có tới tám bản dính đúng một lỗi chết người: khoe cả rổ công nghệ nhưng mô tả dự án rỗng tuếch chẳng chứng minh được bạn thực sự giải bài toán gì.

### beat b02 | register: research | shot: standard | mood: skeptical | pose: present | prop: clipboard | camera: pan_slow | trans: wipe
headline: SOI BÚT ĐỎ PHẦN PROJECTS TRÊN CV SINH VIÊN IT
kicker: GÓC NHÌN TECH LEAD KHI ĐỌC CV
stamp: "SOI TRỰC TIẾP"
stamp_tone: red
pause_after: 0.36
```visual
scene: DocXrayScene
kicker: "CÙNG LÀM WEB BÁN HÀNG · VÌ SAO ỨNG VIÊN B ĐƯỢC GỌI PHỎNG VẤN NGAY?"
title: "Mô tả dự án kiểu đồ án vs Mô tả kiểu kỹ sư thật"
docType: "CV IT · MỤC PROJECTS"
scanMetric: "SOI TECH LEAD"
auditPairs:
  - bad: "Skills: C, C++, Java, Python, React, Angular, Vue, Docker, AWS, Kubernetes..."
    good: "Core Stack: TypeScript · Next.js · PostgreSQL · Docker (chỉ giữ 4 món dùng sâu)."
    tag: "BẪY NHỒI TOOL"
  - bad: "Dự án Web Bán Hàng: Làm chức năng đăng nhập, giỏ hàng, thanh toán bằng React & Node."
    good: "Xử lý trùng đơn hàng lúc cao điểm bằng DB Transaction, cắt thời gian tải trang từ 3,2s xuống 0,7s + Link Live."
    tag: "MÔ TẢ DỰ ÁN"
verdict: "TECH LEAD KHÔNG TUYỂN BÁCH KHOA TOÀN THƯ — HỌ TUYỂN NGƯỜI BIẾT GIẢI LỖI THẬT!"
source: "Tiêu chuẩn sàng lọc CV Intern/Fresher IT thực tế"
```
Nhìn hai dòng này bạn sẽ thấy ngay vì sao rớt: || dòng trên nhồi mười lăm công nghệ từ C cộng cộng tới Kubernetes, Tech Lead hỏi sâu một câu là lộ ngay học cưỡi ngựa xem hoa. || Còn phần dự án chỉ ghi làm đăng nhập và giỏ hàng — || AI giờ tạo trang đó trong hai phút, không có gì để đánh giá năng lực của bạn cả.

### beat b03 | register: research | shot: standard | mood: confident | pose: point_up | prop: none | twist_silence: true | min_dur: 1.40
headline: KHUNG SỬA CV IT TRONG 5 PHÚT CHUẨN TECH LEAD
kicker: 3 THỨ PHẢI CÓ TRONG MỖI DỰ ÁN
```visual
scene: BaoTwistScene
kicker: "CHỈ GIỮ 2 DỰ ÁN TỐT NHẤT · VIẾT SÂU ĐÚNG TRỌNG TÂM"
headline: "BÀI TOÁN · CÁCH GIẢI · LINK LIVE"
highlightWord: "KHUNG 5 PHÚT"
subline: "Biến đồ án môn học thành bằng chứng tư duy kỹ sư thực thụ."
badge: "FIX CV IT NGAY"
```

### beat b04 | register: research | shot: standard | mood: confident | pose: present | prop: checklist | camera: push_in | trans: bloom
headline: 3 THỨ PHẢI SỬA NGAY TRONG MỤC PROJECTS TỐI NAY
kicker: CHECKLIST TỰ RÀ 5 PHÚT
stamp: "3 BƯỚC FIX NGAY"
stamp_tone: teal
pause_after: 0.36
```visual
scene: ActionChecklistMotion
kicker: "ÁP DỤNG ĐÚNG 3 BƯỚC NÀY CHO 2 DỰ ÁN TỐT NHẤT CỦA BẠN"
title: "Checklist biến đồ án sinh viên thành điểm cộng lớn"
items:
  - step: "01"
    title: "Cắt mục Skills xuống còn 4–6 công nghệ cốt lõi"
    detail: "Chỉ giữ những thứ bạn tự tin ngồi viết lại và giải thích nguyên lý khi bị hỏi xoáy."
    badge: "TỐI GIẢN"
  - step: "02"
    title: "Viết rõ 1 khó khăn kỹ thuật bạn tự gỡ được"
    detail: "Tối ưu truy vấn chậm, xử lý phân quyền, cache dữ liệu hay tự động deploy — đây là thứ Tech Lead tìm."
    badge: "ĐỘ SÂU"
  - step: "03"
    title: "Gắn Link Live chạy thật + GitHub README có ảnh"
    detail: "Deploy miễn phí lên Vercel hoặc Render để HR bấm 1 phát thấy sản phẩm chạy ngay."
    badge: "BẤM ĐƯỢC"
footerNote: "1 dự án deploy chạy thật + giải thích rõ 1 nút thắt kỹ thuật thắng 5 repo để mốc!"
```
Sửa đúng ba thứ trong năm phút: || một là cắt mục kỹ năng xuống còn bốn đến sáu món bạn dùng sâu nhất. || Hai là mỗi dự án phải kể rõ ít nhất một nút thắt kỹ thuật bạn tự gỡ — như tối ưu câu truy vấn chậm hay xử lý lỗi trùng đơn. || Ba là đẩy bản chạy thật lên Vercel hoặc Render kèm link mở xem được ngay.

### beat b05 | register: research | shot: standard | mood: confident | pose: present | prop: laptop | camera: zoom | trans: wipe
headline: DÙNG PROMPT ĐÓNG VAI TECH LEAD VIẾT LẠI PHẦN PROJECTS
kicker: MẪU PROMPT SỬA NHANH TRONG 60 GIÂY
stamp: "LƯU NGAY PROMPT"
stamp_tone: teal
pause_after: 0.36
```visual
scene: PromptTerminalScene
kicker: "DÁN PHẦN PROJECTS TRONG CV IT CỦA BẠN VÀO ĐÂY"
title: "Prompt nâng cấp mô tả dự án chuẩn góc nhìn Tech Lead"
toolBadge: "CHATGPT / CLAUDE"
promptLines:
  - "Đóng vai Tech Lead tuyển Fresher IT. Đây là dự án của tôi: [Dán mô tả cũ]."
  - "Sửa lại thành 3 gạch đầu dòng: [Kiến trúc cốt lõi] · [1 lỗi kỹ thuật đã gỡ] · [Chỉ số đo được]."
  - "Gợi ý thêm 3 câu hỏi xoáy Tech Lead chắc chắn sẽ hỏi từ dự án này để tôi ôn trước."
outputTitle: "ĐẦU RA CHẤT LƯỢNG CAO"
outputLines:
  - "✓ Bỏ sạch văn liệt kê tính năng nhàm chán"
  - "✓ Có sẵn bộ 3 câu hỏi xoáy để chuẩn bị trước khi vào phỏng vấn"
source: "Gợi ý: Viết xong nhớ tự kiểm tra lại từng thuật ngữ để chắc chắn mình hiểu 100%!"
```
Bạn cứ dán phần mô tả dự án cũ vào câu Prompt đóng vai Tech Lead này. || Nó sẽ cấu trúc lại thành đúng ba gạch đầu dòng sắc gọn và chỉ luôn ba câu hỏi xoáy bạn chắc chắn sẽ gặp trong buổi phỏng vấn kỹ thuật.

### beat b06 | register: casual | shot: closeup | mood: excited | pose: point_up | prop: megaphone | camera: push_in | trans: bloom
headline: BÌNH LUẬN CHỮ FIX NHẬN KHUNG TỰ RÀ CV IT 5 PHÚT
kicker: LOC CAO · MÙA 3 · TẬP 19
pause_after: 0.42
say_tts: Tôi là Bao. || Bình luận chữ <en>Fix</en> bên dưới để mình gửi trọn bộ khung tự rà CV IT năm phút kèm mẫu <en>Prompt</en> viết lại phần dự án chuẩn <en>Tech Lead</en> nhé.
```visual
scene: BaoStoryStage
media: workspace_laptop_notes
kicker: "LOC CAO · MÙA 3 · TẬP 19"
headline: "BÌNH LUẬN \"FIX\" NHẬN KHUNG RÀ CV IT"
subline: "Sửa dứt điểm lỗi 8/10 sinh viên IT hay mắc trước mùa tuyển dụng!"
badge: "COMMENT: FIX"
widget: ping
widgetLabel: "NHẬN KHUNG FIX"
```
Tôi là Bao. Bình luận chữ FIX bên dưới để mình gửi trọn bộ khung tự rà CV IT 5 phút kèm mẫu Prompt viết lại phần dự án chuẩn Tech Lead nhé.
