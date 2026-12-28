#!/usr/bin/env python3
"""Generate ready-to-publish YouTube Community Tab packs (Polls + Debate/Image Posts)
paired with rendered/scheduled videos for BHTL and Loc Cao.

Note: YouTube Data API v3 does NOT expose a public endpoint for Community Tab posts,
so this generates structured JSON + copy-paste Markdown packs with exact slots,
poll options, image paths, and linked video URLs.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "content" / "community"

BHTL_POSTS = [
    {
        "id": "BHTL-CM-01",
        "type": "poll",
        "slot": "2026-12-29T19:00:00+07:00",
        "linked_episode": "BHTL-S111",
        "text": "Thật lòng nha: bị người mình quan tâm 'Đã xem' mà im bặt 6 tiếng, phản xạ đầu tiên của bạn là gì? (Tối nay Bò lên video giải thích vì sao não đau ngang va đập thật!)",
        "options": [
            "Nhắn bồi thêm câu thứ 2 cho chắc",
            "Úp máy giả vờ không quan tâm (nhưng vẫn liếc)",
            "Chắc người ta bận thôi, đi làm việc khác",
            "Tắt trạng thái đã xem cho khỏi đau tim",
        ],
        "image": "ep/bhtl/short/bhtl-s111-seen-khong-rep-nao-dau-nhu-nga-xe/exports/Bị 'Đã xem' mà không trả lời Não bạn đau ngang bị va đập thật! - thumb.png",
    },
    {
        "id": "BHTL-CM-02",
        "type": "poll",
        "slot": "2026-12-30T19:00:00+07:00",
        "linked_episode": "BHTL-S33",
        "text": "Video top view tuần này của kênh nói về 'chiến thần bàn phím' (giải ức chế trực tuyến). Theo bạn lý do lớn nhất khiến ngoài đời hiền khô nhưng lên mạng lại gắt?",
        "options": [
            "Ẩn danh nên không sợ hậu quả",
            "Không nhìn thấy biểu cảm người bị nói",
            "Xả stress từ áp lực công việc/đời sống",
            "Thuật toán ưu tiên bình luận gay gắt",
        ],
        "image": None,
    },
    {
        "id": "BHTL-CM-03",
        "type": "image_text",
        "slot": "2026-12-31T20:30:00+07:00",
        "linked_episode": "BHTL-S113",
        "text": "Bẫy săn sale 0h: Dopamine tăng mạnh nhất lúc bạn chờ mã giảm giá và bấm chọn, KHÔNG phải lúc shipper giao hộp tới cửa.\n\nLuật cứu ví cuối năm: bỏ vào giỏ → ngủ đúng 48 giờ → sáng ngày 3 còn muốn mới bấm mua.\n\nMón đồ vô dụng nhất bạn từng chốt lúc nửa đêm năm 2026 là gì? Khai thật bên dưới cho đỡ thấy cô đơn 👇",
        "options": [],
        "image": "content/fb_posts/bhtl/assets/post01_muc_tieu_cuoi_nam.png",
    },
    {
        "id": "BHTL-CM-04",
        "type": "poll",
        "slot": "2027-01-01T19:00:00+07:00",
        "linked_episode": "BHTL-S112",
        "text": "4 chữ nào trên app chat công ty làm tim bạn nhảy lên 120 nhịp nhanh nhất?",
        "options": [
            "'Em ơi rảnh không?'",
            "'Anh/chị cần nói chuyện chút'",
            "'Gọi anh gấp nhé'",
            "'Check lại file này giúp anh'",
        ],
        "image": None,
    },
    {
        "id": "BHTL-CM-05",
        "type": "poll",
        "slot": "2027-01-02T19:00:00+07:00",
        "linked_episode": "BHTL-S115",
        "text": "Chọn phe thật lòng đi: bạn thuộc team nào khi mới quen ai đó?",
        "options": [
            "Nhắn tin mặn như muối biển, gặp mặt hơi đơ",
            "Nhắn tin cụt lủn, gặp ngoài đời nói không ngừng",
            "Lúc nào cũng ít nói nhưng nghe rất kỹ",
            "Tùy hợp năng lượng trong 3 phút đầu",
        ],
        "image": None,
    },
    {
        "id": "BHTL-CM-06",
        "type": "image_text",
        "slot": "2027-01-03T19:30:00+07:00",
        "linked_episode": "BHTL-S114",
        "text": "Nghiên cứu Harvard (Sezer, Gino & Norton, 2018): Khoe thẳng người ta chỉ hơi ghen. Khoe khéo ('áp lực quá mới 22 tuổi lương 50 củ') người ta mất thiện cảm luôn.\n\nVì bộ não xã hội cực nhạy với mùi diễn xuất.\n\nThả 1 câu 'khoe khéo' kinh điển bạn từng lướt trúng trên Threads / LinkedIn (cấm nêu tên thật nha) 👇",
        "options": [],
        "image": None,
    },
    {
        "id": "BHTL-CM-07",
        "type": "poll",
        "slot": "2027-01-04T19:00:00+07:00",
        "linked_episode": "BHTL-S97",
        "text": "Chủ nhật này bạn muốn Bò mổ xẻ chủ đề nào trước để làm video tuần tới?",
        "options": [
            "Sợ bị từ chối trong công việc & tình cảm",
            "Tâm lý trì hoãn lúc 11 giờ đêm",
            "Mối quan hệ bạn bè lớn tuổi dần xa cách",
            "Áp lực đồng trang lứa (Peer Pressure) tuổi 22–28",
        ],
        "image": None,
    },
]

LOCCAO_POSTS = [
    {
        "id": "LC-CM-01",
        "type": "poll",
        "slot": "2026-12-29T18:30:00+07:00",
        "linked_episode": "LC-33",
        "text": "Sau Tết 2027, tình trạng công việc hiện tại của bạn đang nghiêng về cửa nào nhất?",
        "options": [
            "Nhảy việc tìm mức lương mới",
            "Ở lại nhưng đàm phán tăng lương / vai trò",
            "Làm thêm dự án phụ / tự do ngoài giờ",
            "Chưa chắc, đang cần khung quyết định rõ ràng",
        ],
        "image": None,
    },
    {
        "id": "LC-CM-02",
        "type": "poll",
        "slot": "2026-12-30T18:30:00+07:00",
        "linked_episode": "LC-56",
        "text": "Việc lặp đi lặp lại nào mỗi tuần đang ngốn của bạn nhiều giờ nhất (và bạn muốn mình làm video hướng dẫn tự động hóa 100%)?",
        "options": [
            "Chép dữ liệu form / tin nhắn sang Google Sheets",
            "Nhập hóa đơn / báo cáo cuối tháng",
            "Viết email tổng hợp sau cuộc họp",
            "Sửa CV / portfolio / báo giá khách hàng",
        ],
        "image": "ep/loccao/short/lc-56-tu-dong-noi-form-khach-hang-sang-sheets-telegram/exports/Tự động nối form khách hàng sang Google Sheets và Telegram bằng Webhook - thumb.png",
    },
    {
        "id": "LC-CM-03",
        "type": "image_text",
        "slot": "2026-12-31T19:00:00+07:00",
        "linked_episode": "LC-01",
        "text": "Prompt nén buổi họp 60 phút → Checklist + Email trong 2 phút (bản rút gọn từ video top view tuần qua):\n\n\"Đọc transcript buổi họp dưới đây. Trả về đúng 3 phần: (1) 3 quyết định đã chốt, (2) Bảng việc cần làm gồm [Ai làm · Việc gì · Hạn chót], (3) Bản nháp email gửi cả nhóm dưới 120 chữ. Không thêm ý ngoài transcript.\"\n\nLưu lại dùng ngay đầu năm 2027 nhé — bạn muốn mình tặng tiếp Prompt nào? Comment từ khóa 👇",
        "options": [],
        "image": None,
    },
    {
        "id": "LC-CM-04",
        "type": "poll",
        "slot": "2027-01-01T19:00:00+07:00",
        "linked_episode": "LC-57",
        "text": "Mỗi tháng bạn tốn khoảng bao lâu cho việc gõ lại hóa đơn / file Excel lộn xộn?",
        "options": [
            "Dưới 30 phút",
            "1–3 tiếng",
            "Cả nửa ngày hoặc hơn",
            "Không làm nhưng team kế toán đang cực khổ",
        ],
        "image": None,
    },
    {
        "id": "LC-CM-05",
        "type": "image_text",
        "slot": "2027-01-02T19:00:00+07:00",
        "linked_episode": "LC-78",
        "text": "3 chốt chặn tối thiểu trước khi đẩy code AI lên GitHub:\n\n1. Cất API key vào `.env` (tuyệt đối không dán cứng trong code)\n2. Kiểm tra `.gitignore` có `.env`, `.env.local`, `secrets/`\n3. Quét diff trước khi `git push` để chắc chắn không lộ token\n\nRất nhiều bạn mới 'vibe coding' dính lộ key mất tiền chỉ sau 10 phút đẩy lên repo public. Lưu lại kiểm tra ngay tối nay!",
        "options": [],
        "image": None,
    },
    {
        "id": "LC-CM-06",
        "type": "poll",
        "slot": "2027-01-03T19:00:00+07:00",
        "linked_episode": "LC-86",
        "text": "Nếu nhận job ngoài / freelance, bạn đang báo giá theo kiểu nào?",
        "options": [
            "Tính theo giờ làm việc",
            "Trọn gói theo đầu mục công việc",
            "Theo giá trị / doanh thu mang lại cho khách",
            "Hay bị khách ép giá vì chưa biết khung báo",
        ],
        "image": None,
    },
    {
        "id": "LC-CM-07",
        "type": "poll",
        "slot": "2027-01-04T19:00:00+07:00",
        "linked_episode": "LC-60",
        "text": "Chủ đề nào bạn muốn kênh ưu tiên suốt tháng 1/2027?",
        "options": [
            "Review CV / Phỏng vấn / Đàm phán lương có số liệu",
            "Tự động hóa Sheets / Gmail / Telegram không cần code dài",
            "Kỹ năng làm việc thực tế với AI (kiểm lỗi, bảo mật, chi phí)",
            "Xây nguồn thu nhập phụ 1 người từ template/tool nhỏ",
        ],
        "image": None,
    },
]


def write_pack(channel: str, name: str, posts: list[dict]) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    jpath = OUT_DIR / f"{channel}_community_pack.json"
    mpath = OUT_DIR / f"{channel}_community_pack.md"
    payload = {
        "channel": channel,
        "channel_name": name,
        "note": "YouTube Data API v3 does not expose a Community Tab creation endpoint; copy/paste directly into YouTube Studio -> Posts at each slot.",
        "posts": posts,
    }
    jpath.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    lines = [
        f"# YouTube Community Tab Pack — {name} (`{channel}`)",
        "",
        "> Lưu ý: **YouTube Data API v3 không hỗ trợ đăng bài Tab Cộng đồng (Community Posts)** nên pack này được đóng gói sẵn để dán & hẹn lịch trực tiếp trong **YouTube Studio → Bài đăng (Posts)** (mỗi bài mất ~15 giây).",
        "",
    ]
    for p in posts:
        lines.append(f"## {p['id']} · `{p['type']}` · `{p['slot']}` (gắn video: `{p['linked_episode']}`)")
        if p.get("image"):
            lines.append(f"- **Ảnh đính kèm:** `{p['image']}`")
        lines.append("")
        lines.append(p["text"])
        if p.get("options"):
            lines.append("")
            lines.append("**Poll options:**")
            for opt in p["options"]:
                lines.append(f"- [ ] {opt}")
        lines.append("")
        lines.append("---")
        lines.append("")
    mpath.write_text("\n".join(lines), encoding="utf-8")
    print(f"Wrote {jpath.relative_to(ROOT)} & {mpath.relative_to(ROOT)} ({len(posts)} posts)")


def main() -> None:
    write_pack("bhtl", "Bò Học Tâm Lý", BHTL_POSTS)
    write_pack("loccao", "Loc Cao", LOCCAO_POSTS)


if __name__ == "__main__":
    main()
