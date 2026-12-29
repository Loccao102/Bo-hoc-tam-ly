#!/usr/bin/env python3
"""One-command Breaking News Short generator (40-50s) for vn-sport (Sa Bàn 90') & vn-geo (Bò Học Địa Lý).

Enforces locked production gates:
  - Hook <= 14 words on Beat 1 (high-velocity 0-3s retention)
  - Total target duration 40-50s (1200-1500 frames at 30 fps)
  - Vietnamese written-out numbers in TTS narration (while keeping crisp digits on visuals)
  - Zero internal IDs (VS-Sxx, VG-Sxx, etc.) in viewer-facing titles/headlines/tickers
  - Zero copyright-risk match highlight clips (100% Wikimedia photos, maps, tactical pitch & graphics)

Examples:
  python pipeline/build_news_short.py --channel vn-sport --headline "Real Madrid kích nổ bom tấn hè" --facts "Phí 120 triệu euro|Hợp đồng 6 năm|Ra mắt tuần sau" --dry-run
  python pipeline/build_news_short.py --channel vn-geo --headline "Triều cường Sài Gòn vượt đỉnh lịch sử" --facts "Đỉnh triều 1,78m|Lún nền 4cm mỗi năm|Hơn 30 tuyến đường ngập" --lon 106.7 --lat 10.76 --dry-run
"""
from __future__ import annotations

import argparse
import html
import json
import re
import subprocess
import sys
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STUDIO_DIR = ROOT / "studio"
PIPELINE_DIR = Path(__file__).resolve().parent
if str(PIPELINE_DIR) not in sys.path:
    sys.path.insert(0, str(PIPELINE_DIR))

from title_sanitizer import clean_viewer_title, has_internal_id

FPS = 30
MAX_HOOK_WORDS = 14
USER_AGENT = "MediaFactoryNewsBuilder/1.0 (+https://github.com/Loccao102/Bo-hoc-tam-ly)"

_DIGITS = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"]


def _int_to_vi(n: int) -> str:
    if n < 0:
        return "âm " + _int_to_vi(-n)
    if n < 10:
        return _DIGITS[n]
    if n < 20:
        if n == 10:
            return "mười"
        if n == 15:
            return "mười lăm"
        return f"mười {_DIGITS[n - 10]}"
    if n < 100:
        tens, ones = divmod(n, 10)
        head = f"{_DIGITS[tens]} mươi"
        if ones == 0:
            return head
        if ones == 1:
            return f"{head} mốt"
        if ones == 5:
            return f"{head} lăm"
        return f"{head} {_DIGITS[ones]}"
    if n < 1000:
        hundreds, rem = divmod(n, 100)
        head = f"{_DIGITS[hundreds]} trăm"
        if rem == 0:
            return head
        if rem < 10:
            return f"{head} lẻ {_DIGITS[rem]}"
        return f"{head} {_int_to_vi(rem)}"
    if n < 1_000_000:
        thousands, rem = divmod(n, 1000)
        head = f"{_int_to_vi(thousands)} nghìn"
        if rem == 0:
            return head
        if rem < 100:
            return f"{head} không trăm {'lẻ ' if rem < 10 else ''}{_int_to_vi(rem)}"
        return f"{head} {_int_to_vi(rem)}"
    return str(n)


def numbers_to_vietnamese_tts(text: str) -> str:
    """Convert numbers, decimals, and common units in narration into natural Vietnamese speech."""
    out = text
    # Decimals like 1,78m or 64.7%
    def _rep_dec(m: re.Match) -> str:
        whole = int(m.group(1))
        frac = m.group(2)
        unit = m.group(3) or ""
        frac_spoken = _int_to_vi(int(frac)) if len(frac) <= 2 and not frac.startswith("0") else " ".join(_DIGITS[int(c)] for c in frac)
        unit_map = {"%": " phần trăm", "m": " mét", "cm": " xăng ti mét", "km": " ki lô mét", "mm": " mi li mét"}
        return f"{_int_to_vi(whole)} phẩy {frac_spoken}{unit_map.get(unit.lower(), unit)}"

    out = re.sub(r"\b(\d+)[,.](\d+)(%|km|cm|mm|m)?\b", _rep_dec, out, flags=re.IGNORECASE)

    # Whole numbers with units
    def _rep_int(m: re.Match) -> str:
        num = int(m.group(1))
        unit = m.group(2) or ""
        unit_map = {"%": " phần trăm", "m": " mét", "cm": " xăng ti mét", "km": " ki lô mét", "mm": " mi li mét"}
        return f"{_int_to_vi(num)}{unit_map.get(unit.lower(), unit)}"

    out = re.sub(r"\b(\d{1,6})(%|km|cm|mm|m)?\b", _rep_int, out, flags=re.IGNORECASE)
    return re.sub(r"\s+", " ", out).strip()


def slugify_vi(text: str) -> str:
    norm = unicodedata.normalize("NFD", text.replace("đ", "d").replace("Đ", "d"))
    ascii_str = "".join(ch for ch in norm if unicodedata.category(ch) != "Mn")
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", ascii_str.lower()).strip("-")
    return slug[:64] or "tin-nong"


def fetch_url_metadata(url: str) -> tuple[str, str]:
    """Fetch <title> and meta description from a news article URL."""
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=10) as resp:
        raw = resp.read().decode("utf-8", errors="ignore")
    m_title = re.search(r"<title[^>]*>(.*?)</title>", raw, re.IGNORECASE | re.DOTALL)
    title = html.unescape(re.sub(r"\s+", " ", m_title.group(1))).strip() if m_title else ""
    m_desc = re.search(
        r'<meta[^>]+name=["\']description["\'][^>]+content=["\'](.*?)["\']',
        raw,
        re.IGNORECASE | re.DOTALL,
    )
    desc = html.unescape(re.sub(r"\s+", " ", m_desc.group(1))).strip() if m_desc else ""
    return title, desc


def fetch_wikimedia_photo(query: str, dest_path: Path) -> tuple[str | None, str]:
    """Search Wikimedia Commons for a safe CC image and save into studio/public/art/<slug>/cover.jpg."""
    try:
        api = (
            "https://commons.wikimedia.org/w/api.php?"
            + urllib.parse.urlencode(
                {
                    "action": "query",
                    "generator": "search",
                    "gsrsearch": query,
                    "gsrnamespace": "6",
                    "gsrlimit": "5",
                    "prop": "imageinfo",
                    "iiprop": "url|mime",
                    "iiurlwidth": "1280",
                    "format": "json",
                }
            )
        )
        req = urllib.request.Request(api, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        pages = (data.get("query") or {}).get("pages") or {}
        for page in pages.values():
            infos = page.get("imageinfo") or []
            if not infos:
                continue
            mime = str(infos[0].get("mime") or "")
            if mime not in ("image/jpeg", "image/png", "image/webp"):
                continue
            img_url = infos[0].get("thumburl") or infos[0].get("url")
            if not img_url:
                continue
            dest_path.parent.mkdir(parents=True, exist_ok=True)
            img_req = urllib.request.Request(img_url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(img_req, timeout=15) as r_img:
                dest_path.write_bytes(r_img.read())
            rel = dest_path.relative_to(STUDIO_DIR / "public").as_posix()
            title = str(page.get("title") or "Wikimedia Commons").replace("File:", "")
            return rel, f"Wikimedia Commons · {title}"
    except Exception as exc:
        print(f"[warn] Wikimedia lookup skipped ({exc})", file=sys.stderr)
    return None, "Dữ liệu tổng hợp"


def clamp_hook(text: str, max_words: int = MAX_HOOK_WORDS) -> str:
    words = [w for w in text.strip().split() if w]
    if len(words) <= max_words:
        return " ".join(words)
    return " ".join(words[:max_words]).rstrip(",;:") + "!"


def split_fact_chip(raw_fact: str, idx: int) -> dict[str, str]:
    clean = raw_fact.strip()
    if ":" in clean:
        k, v = clean.split(":", 1)
        return {"label": k.strip().upper()[:18], "value": v.strip()[:22]}
    m_num = re.search(r"(\+?\-?\d+(?:[.,]\d+)?(?:\s*(?:%|triệu|tỷ|m|cm|km|năm|phút|euro|usd))?)", clean, re.IGNORECASE)
    if m_num:
        val = m_num.group(1).strip().upper()
        lbl = re.sub(re.escape(m_num.group(1)), "", clean).strip(" :-–—").upper()
        return {"label": (lbl or f"CHỈ SỐ {idx + 1}")[:18], "value": val[:22]}
    return {"label": f"ĐIỂM NÓNG {idx + 1}", "value": clean[:22].upper()}


def build_bundle(args: argparse.Namespace) -> dict:
    headline = (args.headline or "").strip()
    url_desc = ""
    if args.url and not headline:
        fetched_title, url_desc = fetch_url_metadata(args.url)
        headline = fetched_title
    if not headline:
        raise ValueError("Missing --headline (or provide --url with a readable <title>).")

    clean_title = clean_viewer_title(headline)
    if has_internal_id(clean_title):
        raise ValueError(f"Headline still contains internal ID: {clean_title}")

    raw_facts = [f.strip() for f in (args.facts or "").split("|") if f.strip()]
    if not raw_facts and url_desc:
        raw_facts = [url_desc[:90]]
    while len(raw_facts) < 3:
        raw_facts.append(
            "Dữ liệu đang được giới chuyên môn mổ xẻ"
            if args.channel == "vn-sport"
            else "Tác động trực tiếp tới hạ tầng và đời sống"
        )
    raw_facts = raw_facts[:3]
    fact_chips = [split_fact_chip(f, i) for i, f in enumerate(raw_facts)]

    slug = args.slug or slugify_vi(clean_title)
    ep_id = args.episode_id or (f"VS-NEWS-{slug[:12].upper()}" if args.channel == "vn-sport" else f"VG-NEWS-{slug[:12].upper()}")

    asset_rel: str | None = None
    source_credit = "Bò Học Địa Lý · Dữ liệu bản đồ 3D" if args.channel == "vn-geo" else "Sa Bàn 90' · Tổng hợp dữ liệu"
    if args.wikimedia_query and not args.dry_run:
        dest = STUDIO_DIR / "public" / "art" / slug / "cover.jpg"
        asset_rel, source_credit = fetch_wikimedia_photo(args.wikimedia_query, dest)

    # Build 5 tight beats summing to 1320 frames = 44.0 seconds (strictly inside 40-50s target!)
    hook_spoken = clamp_hook(numbers_to_vietnamese_tts(f"Tin nóng vừa nổ: {clean_title}. Chuyện gì đang xảy ra?"))
    b2_spoken = numbers_to_vietnamese_tts(f"Đầu tiên là con số gây sốc: {raw_facts[0]}. Điểm này lập tức làm thay đổi toàn bộ cục diện.")
    b3_spoken = numbers_to_vietnamese_tts(f"Chưa dừng ở đó, {raw_facts[1]}. Đây chính là mấu chốt mà ít người để ý.")
    b4_spoken = numbers_to_vietnamese_tts(f"Hệ quả trước mắt là {raw_facts[2]}. Áp lực đang dồn lên mức cao nhất.")
    b5_spoken = (
        "Theo bạn, nước cờ này là đột phá hay mạo hiểm? Bình luận góc nhìn của bạn ngay dưới nhé!"
        if args.channel == "vn-sport"
        else "Ở khu vực bạn sống có thấy sự thay đổi này không? Bình luận ngay để tụi mình phân tích tiếp!"
    )

    kicker_default = "TIN NÓNG THỂ THAO · SA BÀN 90'" if args.channel == "vn-sport" else "TIN NÓNG ĐỊA LÝ · RADAR 24/7"
    kicker = clean_viewer_title(args.kicker or kicker_default)
    ticker = f"TIN NÓNG  ◆  {clean_title.upper()}  ◆  {'  ◆  '.join(f.upper() for f in raw_facts)}  ◆  "

    if args.channel == "vn-geo":
        center = [args.lon, args.lat]
        beats = [
            {
                "id": "b01",
                "startFrame": 0,
                "durationFrames": 240,
                "visual_module": "GeoBreakingNews",
                "kicker": kicker,
                "headline": clean_title,
                "cow_mood": "shocked",
                "narration": hook_spoken,
                "asset_path": asset_rel,
                "source_credit": source_credit,
                "visualProps": {
                    "badge": "TIN NÓNG ĐỊA LÝ",
                    "desk": "BÒ HỌC ĐỊA LÝ · RADAR 24/7",
                    "newsHeadline": clean_title,
                    "center": center,
                    "scale": args.map_scale,
                    "showVietnamIslands": True,
                    "facts": fact_chips,
                    "ticker": ticker,
                    "pins": [{"label": clean_title[:26], "lon": center[0], "lat": center[1], "isDanger": True}],
                },
            },
            {
                "id": "b02",
                "startFrame": 240,
                "durationFrames": 300,
                "visual_module": "GeoMapV5",
                "kicker": "TOẠ ĐỘ TÂM ĐIỂM",
                "headline": raw_facts[0],
                "cow_mood": "explaining",
                "narration": b2_spoken,
                "source_credit": source_credit,
                "visualProps": {
                    "projection": "mercator",
                    "center": center,
                    "scale": args.map_scale,
                    "highlightIsoCodes": ["704"],
                    "showVietnamIslands": True,
                    "pins": [{"label": fact_chips[0]["value"], "lon": center[0], "lat": center[1], "tag": fact_chips[0]["label"], "isDanger": True}],
                },
            },
            {
                "id": "b03",
                "startFrame": 540,
                "durationFrames": 300,
                "visual_module": "GeoCrossSection",
                "kicker": "CƠ CHẾ ĐỊA HÌNH",
                "headline": raw_facts[1],
                "cow_mood": "detective",
                "narration": b3_spoken,
                "source_credit": source_credit,
                "visualProps": {
                    "preset": "flood_subsidence",
                    "title": raw_facts[1],
                    "subtitle": "PHÂN TÍCH ĐỊA LÝ 2D",
                    "metrics": [
                        {"label": fact_chips[0]["label"], "value": fact_chips[0]["value"], "tone": "danger"},
                        {"label": fact_chips[1]["label"], "value": fact_chips[1]["value"], "tone": "sky"},
                    ],
                },
            },
            {
                "id": "b04",
                "startFrame": 840,
                "durationFrames": 270,
                "visual_module": "SplitCompare",
                "kicker": "TÁC ĐỘNG TRỰC TIẾP",
                "headline": raw_facts[2],
                "cow_mood": "calculating",
                "narration": b4_spoken,
                "visualProps": {
                    "title": clean_title,
                    "leftBadge": fact_chips[0]["label"],
                    "leftTitle": fact_chips[0]["value"],
                    "leftPoints": [raw_facts[0]],
                    "rightBadge": fact_chips[2]["label"],
                    "rightTitle": fact_chips[2]["value"],
                    "rightPoints": [raw_facts[2]],
                },
            },
            {
                "id": "b05",
                "startFrame": 1110,
                "durationFrames": 210,
                "visual_module": "GeoBreakingNews",
                "kicker": "GÓC NHÌN CỦA BẠN",
                "headline": "Bạn đánh giá sao về biến động này?",
                "cow_mood": "amazed",
                "narration": b5_spoken,
                "visualProps": {
                    "badge": "BẠN NGHĨ SAO?",
                    "desk": "BÒ HỌC ĐỊA LÝ · THẢO LUẬN",
                    "newsHeadline": clean_title,
                    "sublead": "Bình luận ý kiến của bạn ngay phía dưới!",
                    "center": center,
                    "scale": max(1800, int(args.map_scale * 0.75)),
                    "showVietnamIslands": True,
                    "facts": fact_chips[:2],
                    "ticker": ticker,
                },
            },
        ]
    else:
        # vn-sport (Sa Bàn 90' Broadcast Breaking News — 0 match highlight clips!)
        beats = [
            {
                "id": "b01",
                "startFrame": 0,
                "durationFrames": 240,
                "visual_module": "BreakingNews",
                "kicker": kicker,
                "headline": clean_title,
                "narration": hook_spoken,
                "asset_path": asset_rel,
                "source_credit": source_credit,
                "visualProps": {
                    "badge": "BREAKING NEWS",
                    "desk": "SA BÀN 90' · PHÒNG TIN NÓNG",
                    "newsHeadline": clean_title,
                    "facts": fact_chips,
                    "ticker": ticker,
                },
            },
            {
                "id": "b02",
                "startFrame": 240,
                "durationFrames": 300,
                "visual_module": "PlayerStatCard",
                "kicker": "THÔNG SỐ GÂY CHÚ Ý",
                "headline": raw_facts[0],
                "narration": b2_spoken,
                "asset_path": asset_rel,
                "visualProps": {
                    "playerName": clean_title[:28],
                    "club": "SA BÀN 90' DATA",
                    "headline": raw_facts[0],
                    "stats": [
                        {"label": fact_chips[0]["label"], "value": fact_chips[0]["value"]},
                        {"label": fact_chips[1]["label"], "value": fact_chips[1]["value"]},
                    ],
                },
            },
            {
                "id": "b03",
                "startFrame": 540,
                "durationFrames": 300,
                "visual_module": "TacticalPitch",
                "kicker": "MỔ XẺ SA BÀN",
                "headline": raw_facts[1],
                "narration": b3_spoken,
                "visualProps": {
                    "matchTitle": clean_title[:36].upper(),
                    "formation": "4-3-3 → 3-2-5",
                    "statNote": raw_facts[1].upper()[:42],
                    "players": [
                        {"number": 1, "label": "GK", "team": "home", "x": 8, "y": 50},
                        {"number": 4, "label": "CB", "team": "home", "x": 26, "y": 34},
                        {"number": 5, "label": "CB", "team": "home", "x": 26, "y": 66},
                        {"number": 6, "label": "DM", "team": "home", "x": 46, "y": 50},
                        {"number": 8, "label": "CM", "team": "home", "x": 62, "y": 32},
                        {"number": 10, "label": "AM", "team": "home", "x": 68, "y": 64},
                        {"number": 7, "label": "RW", "team": "home", "x": 80, "y": 22},
                        {"number": 9, "label": "ST", "team": "home", "x": 84, "y": 50},
                    ],
                },
            },
            {
                "id": "b04",
                "startFrame": 840,
                "durationFrames": 270,
                "visual_module": "DramaQuote",
                "kicker": "ĐIỂM NÓNG CHUYÊN MÔN",
                "headline": raw_facts[2],
                "narration": b4_spoken,
                "asset_path": asset_rel,
                "visualProps": {
                    "quote": raw_facts[2],
                    "speaker": "SA BÀN 90' · PHÂN TÍCH NHANH",
                    "context": clean_title,
                },
            },
            {
                "id": "b05",
                "startFrame": 1110,
                "durationFrames": 210,
                "visual_module": "BreakingNews",
                "kicker": "CHỐT GÓC NHÌN",
                "headline": "Đột phá hay mạo hiểm?",
                "narration": b5_spoken,
                "asset_path": asset_rel,
                "visualProps": {
                    "badge": "BẠN NGHĨ SAO?",
                    "desk": "SA BÀN 90' · BÌNH LUẬN NGAY",
                    "newsHeadline": clean_title,
                    "sublead": "Bình luận quan điểm của bạn ở dưới!",
                    "facts": fact_chips[:2],
                    "ticker": ticker,
                },
            },
        ]

    total_frames = sum(int(b["durationFrames"]) for b in beats)
    return {
        "id": ep_id,
        "episodeId": ep_id,
        "channel": args.channel,
        "format": "short",
        "title": clean_title,
        "subtitle": kicker,
        "fps": FPS,
        "totalFrames": total_frames,
        "voiceProfile": {
            "voice": "Hải Đăng",
            "speed": 1.16 if args.channel == "vn-sport" else 1.14,
            "pitch": 1.02 if args.channel == "vn-sport" else 1.015,
        },
        "beats": beats,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description="1-command Breaking News Short generator (40-50s) for vn-sport & vn-geo")
    ap.add_argument("--channel", required=True, choices=("vn-sport", "vn-geo"))
    ap.add_argument("--headline", help="Main Vietnamese news headline (zero internal IDs)")
    ap.add_argument("--facts", default="", help="Pipe-separated key facts: 'Fact 1|Fact 2|Fact 3'")
    ap.add_argument("--url", help="Optional article URL to extract <title> if --headline omitted")
    ap.add_argument("--kicker", help="Optional custom kicker label")
    ap.add_argument("--slug", help="Optional folder slug")
    ap.add_argument("--episode-id", help="Optional internal episodeId")
    ap.add_argument("--lon", type=float, default=106.70, help="Longitude for vn-geo map focus (default: 106.70)")
    ap.add_argument("--lat", type=float, default=10.76, help="Latitude for vn-geo map focus (default: 10.76)")
    ap.add_argument("--map-scale", type=int, default=4200, help="d3-geo scale for vn-geo map")
    ap.add_argument("--wikimedia-query", help="Optional Wikimedia Commons query to fetch a CC photo")
    ap.add_argument("--out", help="Optional explicit output episode.json path")
    ap.add_argument("--dry-run", action="store_true", help="Print validated JSON summary without writing files")
    ap.add_argument("--render", action="store_true", help="Immediately trigger pipeline/run_episode.py after writing")
    args = ap.parse_args()

    bundle = build_bundle(args)
    hook_words = len(bundle["beats"][0]["narration"].split())
    dur_sec = bundle["totalFrames"] / float(bundle["fps"])

    # Strict validation gates
    assert hook_words <= MAX_HOOK_WORDS, f"Hook too long: {hook_words} > {MAX_HOOK_WORDS}"
    assert 40.0 <= dur_sec <= 50.0, f"Duration out of 40-50s bounds: {dur_sec:.1f}s"
    assert not has_internal_id(bundle["title"]), f"Internal ID leaked into title: {bundle['title']}"

    if args.dry_run:
        print(json.dumps(bundle, ensure_ascii=False, indent=2))
        print(f"\n[DRY-RUN OK] channel={bundle['channel']} | duration={dur_sec:.1f}s ({bundle['totalFrames']}f) | hook_words={hook_words}/{MAX_HOOK_WORDS}", file=sys.stderr)
        return

    slug = args.slug or slugify_vi(bundle["title"])
    out_path = Path(args.out).resolve() if args.out else ROOT / "ep" / args.channel / "short" / slug / "episode.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(bundle, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[OK] Wrote {out_path} ({dur_sec:.1f}s, {len(bundle['beats'])} beats, hook={hook_words} words)")

    if args.render:
        subprocess.run([sys.executable, str(PIPELINE_DIR / "run_episode.py"), str(out_path), "--mode", "short_only"], cwd=str(ROOT), check=True)


if __name__ == "__main__":
    main()
