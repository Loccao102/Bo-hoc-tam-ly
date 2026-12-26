#!/usr/bin/env python3
"""Ensure every episode.json across ALL channels ends with a natural spoken
'Hãy like và subscribe' (VI) or 'Like and subscribe' (EN) CTA on its final beat.

Usage:
  python pipeline/ensure_like_subscribe_cta.py --dry-run
  python pipeline/ensure_like_subscribe_cta.py
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

CHANNEL_BRAND_MAP = {
    "vn-history": ("Bò Học Lịch Sử", "vi"),
    "vn-lit": ("Bò Học Văn", "vi"),
    "vn-geo": ("Bò Học Địa Lý", "vi"),
    "vn-teardown": ("Bò Bóc Giá", "vi"),
    "vn-sport": ("Sa Bàn Chín Mươi Phút", "vi"),
    "bhtl": ("Bò Học Tâm Lý", "vi"),
    "loccao": ("Loc Cao", "vi"),
    "mindbull": ("MindBull", "en"),
    "global-history": ("Chronos and Crown", "en"),
    "global-geo": ("Atlas and Ash", "en"),
    "global-biz": ("Ledger and Lore", "en"),
}

RE_HAS_LIKE_SUB = re.compile(r"(like.{0,24}(subscribe|đăng\s*ký)|subscribe.{0,24}like)", re.IGNORECASE)
RE_OLD_THICH_THEO_DOI = re.compile(
    r"(nhớ\s+thích\s+và\s+theo\s+dõi|nhớ\s+bấm\s+theo\s+dõi|hãy\s+bấm\s+theo\s+dõi|đừng\s+quên\s+theo\s+dõi)",
    re.IGNORECASE,
)


def detect_channel_and_lang(ep_path: Path, data: dict) -> tuple[str, str]:
    ch = str(data.get("channel") or "").strip().lower()
    if ch in CHANNEL_BRAND_MAP:
        return CHANNEL_BRAND_MAP[ch]
    parts = [p.lower() for p in ep_path.parts]
    for key, val in CHANNEL_BRAND_MAP.items():
        if key in parts:
            return val
    brand = str((data.get("meta") or {}).get("brand") or "").strip()
    if brand.lower() in {"mindbull", "chronos & crown", "atlas & ash", "ledger & lore"}:
        return (brand, "en")
    return (brand or "kênh", "vi")


def upgrade_closing_text(text: str, brand: str, lang: str) -> str:
    s = (text or "").strip()
    if not s:
        return s
    if RE_HAS_LIKE_SUB.search(s):
        return s

    if lang == "en":
        if re.search(r"subscribe", s, re.IGNORECASE):
            return re.sub(r"\bsubscribe\b", "like and subscribe", s, count=1, flags=re.IGNORECASE)
        sep = " " if s.endswith((".", "!", "?")) else ". "
        return f"{s}{sep}Please like and subscribe to {brand} for the next episode."

    # Vietnamese: upgrade softer phrasing into explicit "hãy like và subscribe" cleanly
    if RE_OLD_THICH_THEO_DOI.search(s):
        return RE_OLD_THICH_THEO_DOI.sub("hãy like và subscribe", s, count=1)

    sep = " " if s.endswith((".", "!", "?")) else ". "
    return f"{s}{sep}Nếu thấy hay, bạn hãy like và subscribe kênh {brand} để đón xem tập tiếp theo nhé."


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    ep_files = sorted((ROOT / "ep").rglob("episode.json"))
    updated = 0
    already_ok = 0

    for ep_path in ep_files:
        try:
            data = json.loads(ep_path.read_text(encoding="utf-8"))
        except Exception:
            continue
        beats = data.get("beats") or []
        if not beats:
            continue
        brand, lang = detect_channel_and_lang(ep_path, data)
        last_beat = beats[-1]

        changed = False
        for field in ("narration", "say"):
            val = last_beat.get(field)
            if isinstance(val, str) and val.strip():
                new_val = upgrade_closing_text(val, brand, lang)
                if new_val != val:
                    last_beat[field] = new_val
                    changed = True

        if changed:
            updated += 1
            if not args.dry_run:
                ep_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
            rel = ep_path.relative_to(ROOT)
            print(f"[UPDATED] {rel}")
        else:
            already_ok += 1

    print(f"DONE: total={len(ep_files)} updated={updated} already_ok={already_ok}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
