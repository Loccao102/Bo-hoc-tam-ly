#!/usr/bin/env python3
"""Automated Viral Retention v4 hook & packaging auditor for BHTL & Loc Cao."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

ACADEMIC_START = re.compile(r"^(năm\s+\d|theo\s+nghiên\s+cứu|nhà\s+tâm\s+lý|giáo\s+sư|đại\s+học)", re.I)
BAO_INTRO = re.compile(r"\btôi\s+là\s+bao\b", re.I)


def first_sentence(text: str) -> str:
    t = re.sub(r"<[^>]+>", "", (text or "").strip())
    parts = re.split(r"[.?!]", t, maxsplit=1)
    return parts[0].strip()


def score_episode(path: Path) -> tuple[int, list[str], dict]:
    d = json.loads(path.read_text(encoding="utf-8"))
    ch = str(d.get("channel") or "").lower()
    eid = str(d.get("id") or path.parent.name).upper()
    beats = d.get("beats") or []
    issues: list[str] = []
    score = 100

    if not beats:
        return 0, ["no_beats"], {"id": eid, "ch": ch}

    b0 = beats[0]
    s0 = first_sentence(b0.get("say", ""))
    w0 = len(s0.split())
    full_say_words = sum(len(re.sub(r"<[^>]+>", "", str(b.get("say") or "")).split()) for b in beats)
    hl0 = str(b0.get("headline") or "").strip()
    title = str((d.get("meta") or {}).get("title") or "").strip()

    if BAO_INTRO.search(str(b0.get("say") or "")):
        score -= 35
        issues.append("bao_self_intro_in_b01")
    if ch == "bhtl" and w0 > 22:
        score -= 18
        issues.append(f"hook_too_long({w0}w)")
    elif ch == "loccao" and w0 > 26:
        score -= 14
        issues.append(f"hook_too_long({w0}w)")
    if ACADEMIC_START.search(s0) or ACADEMIC_START.search(title):
        score -= 20
        issues.append("academic_start")
    if len(hl0) >= 68:
        score -= 12
        issues.append(f"headline_risk_trunc({len(hl0)}c)")
    if ch == "bhtl" and full_say_words > 170:
        score -= 10
        issues.append(f"too_long_total({full_say_words}w)")
    if ch == "loccao" and not re.search(r"\d|ba\s|hai\s|một\s|mười\s|chín\s|bảy\s", s0.lower()):
        score -= 8
        issues.append("no_concrete_number_in_hook")

    last_say = str(beats[-1].get("say") or "").lower()
    if not any(k in last_say for k in ("?", "bình luận", "comment", "thú nhận", "bạn")):
        score -= 10
        issues.append("weak_comment_cta")

    return max(0, score), issues, {
        "id": eid, "ch": ch, "w0": w0, "words": full_say_words, "beats": len(beats), "title": title[:60]
    }


def main() -> None:
    targets = []
    for ch, min_num, pat in [("bhtl", 97, r"bhtl-s(\d+)-"), ("loccao", 42, r"lc-(\d+)-")]:
        for p in sorted((ROOT / "ep" / ch / "short").glob("*/episode.json")):
            m = re.match(pat, p.parent.name)
            if m and int(m.group(1)) >= min_num:
                targets.append(p)
    rows = [(score_episode(p), p) for p in targets]
    by_ch: dict[str, list] = {}
    for res, p in rows:
        by_ch.setdefault(res[2]["ch"], []).append(res)
    for ch, items in sorted(by_ch.items()):
        avg = sum(x[0] for x in items) / max(1, len(items))
        low = [x for x in items if x[0] < 80]
        print(f"=== {ch.upper()} ({len(items)} eps) | avg_score={avg:.1f}/100 | below_80={len(low)} ===")
        for sc, iss, meta in sorted(items, key=lambda x: x[0])[:8]:
            print(f"  {meta['id']:10s} | {sc:3d}/100 | w0={meta['w0']:2d} tot={meta['words']:3d} | {', '.join(iss) or 'CLEAN'}")


if __name__ == "__main__":
    main()
