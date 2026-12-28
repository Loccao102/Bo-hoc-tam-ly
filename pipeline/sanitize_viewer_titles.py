#!/usr/bin/env python3
"""Batch-sanitize viewer-facing titles, links, kickers, and cards across all episode JSONs.

Also sets `ctaButtons: true` on the final beat of Long `toon_full.json` files so every Long
video displays the unified non-overlapping Bò Outro Card on its conclusion.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "pipeline"))

from title_sanitizer import clean_link_target, clean_viewer_title, has_internal_id


def sanitize_bundle(path: Path) -> bool:
    data = json.loads(path.read_text(encoding="utf-8"))
    changed = False

    def _upd_field(obj: dict, key: str, strip_style: bool = False) -> None:
        nonlocal changed
        val = obj.get(key)
        if isinstance(val, str) and val.strip():
            cleaned = clean_viewer_title(val, strip_style_tags=strip_style)
            if cleaned != val:
                obj[key] = cleaned
                changed = True

    is_toon = path.name in {"toon.json", "toon_full.json"}
    _upd_field(data, "title", strip_style=is_toon)
    _upd_field(data, "shortTopic", strip_style=True)
    _upd_field(data, "thumbHook", strip_style=True)
    _upd_field(data, "subtitle", strip_style=False)

    lang = str(data.get("lang") or "vi").strip().lower()
    fmt = str(data.get("format") or "short").strip().lower()
    is_long = fmt in {"long", "longform"}
    ep_label_fallback = ("FULL EPISODE" if is_long else "SHORT") if lang == "en" else ("TRỌN TẬP" if is_long else "TẬP NGẮN")

    meta = data.get("meta")
    if isinstance(meta, dict):
        for mk in ("title", "hudTitle", "coverTitle", "coverHighlight", "coverKicker", "coverSub", "subtitle", "episodeLabel"):
            _upd_field(meta, mk, strip_style=True)
        if not str(meta.get("episodeLabel") or "").strip():
            meta["episodeLabel"] = ep_label_fallback
            changed = True

    pkg = data.get("packaging")
    if isinstance(pkg, dict):
        for pk in ("titleYt", "titleTiktok", "title_yt", "title_tiktok", "nextEpisodeHook", "next_episode_hook"):
            _upd_field(pkg, pk, strip_style=True)

    short_clips = data.get("shortClips")
    if isinstance(short_clips, list):
        for sc in short_clips:
            if not isinstance(sc, dict):
                continue
            for sk in ("title", "coverTitle", "coverKicker", "subtitle", "episodeLabel"):
                _upd_field(sc, sk, strip_style=True)
            if "episodeLabel" in sc and not str(sc.get("episodeLabel") or "").strip():
                sc["episodeLabel"] = "SHORT" if lang == "en" else "TẬP NGẮN"
                changed = True

    clean_ep_title = str(data.get("title") or "")
    beats = data.get("beats")
    if isinstance(beats, list):
        for bi, b in enumerate(beats):
            if not isinstance(b, dict):
                continue
            if isinstance(b.get("longLinkText"), str) and b["longLinkText"].strip():
                target = clean_link_target(b["longLinkText"], fallback_title=clean_ep_title)
                if target and target != b["longLinkText"]:
                    b["longLinkText"] = target
                    changed = True
            _upd_field(b, "headline", strip_style=False)
            _upd_field(b, "kicker", strip_style=False)
            _upd_field(b, "chapter", strip_style=False)
            _upd_field(b, "hookBanner", strip_style=False)
            card = b.get("card")
            if isinstance(card, dict):
                _upd_field(card, "kicker", strip_style=False)
                _upd_field(card, "title", strip_style=False)
                _upd_field(card, "body", strip_style=False)
            # Clean spoken narration only if an internal ID leaked in
            for nk in ("narration", "say", "sayTts"):
                nv = b.get(nk)
                if isinstance(nv, str) and has_internal_id(nv):
                    b[nk] = clean_viewer_title(nv)
                    changed = True

        # Ensure Long toon_full.json final conclusion beat displays the Unified Bò Outro Card
        if path.name == "toon_full.json" and str(data.get("format") or "") == "long" and beats:
            last = beats[-1]
            if isinstance(last, dict) and not last.get("ctaButtons"):
                last["ctaButtons"] = True
                changed = True

    if changed:
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return changed


def main() -> int:
    ep_root = ROOT / "ep"
    if not ep_root.is_dir():
        print("No ep/ folder found.")
        return 0

    scanned = 0
    updated = 0
    for pattern in ("toon.json", "toon_full.json", "episode.json"):
        for p in sorted(ep_root.rglob(pattern)):
            scanned += 1
            try:
                if sanitize_bundle(p):
                    updated += 1
                    print(f"  [CLEANED] {p.relative_to(ROOT)}")
            except Exception as exc:
                print(f"  [SKIP] {p.relative_to(ROOT)}: {exc}")

    print(f"\nDONE! Scanned {scanned} JSON files | Cleaned {updated} file(s).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
