#!/usr/bin/env python3
"""Pre-render Channel Isolation & Media QA Gate for Media Factory v5.

Prevents:
  1. Cross-channel visual_module collisions (e.g. TacticalPitch inside vn-history).
  2. Blank dark boxes when KenBurnsPhoto / ParallaxArchive25D lacks asset_path and fallback center.
  3. Missing mascot isolation (e.g. cow_mood accidentally set on non-mascot channels).

Usage:
  python pipeline/qa_gate_v5.py <path-to-episode.json>
"""
from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

from title_sanitizer import has_internal_id

CHANNEL_RULES: dict[str, dict[str, Any]] = {
    "global-geo": {
        "uses_mascot": False,
        "allowed": {"GeoMapV5", "MapLibre3DFlyover", "GeoCrossSection", "TacticalMap", "ParallaxArchive25D", "NewspaperZoom", "BarChart", "KenBurnsPhoto", "ChapterCard"},
    },
    "vn-geo": {
        "uses_mascot": True,
        "allowed": {"GeoMapV5", "MapLibre3DFlyover", "GeoCrossSection", "VietnamMap", "TacticalMap", "ParallaxArchive25D", "NewspaperZoom", "BarChart", "KenBurnsPhoto", "ChapterCard"},
    },
    "vn-history": {
        "uses_mascot": True,
        "allowed": {"TacticalBattleV5", "GeoMapV5", "VietnamMap", "TacticalMap", "ParallaxArchive25D", "NewspaperZoom", "LineChart", "BarChart", "KenBurnsPhoto", "ChapterCard", "ChronicleTimeline", "PowerDiagram", "ComicPanel", "DoodleComic"},
    },
    "global-history": {
        "uses_mascot": False,
        "allowed": {"TacticalBattleV5", "GeoMapV5", "MapLibre3DFlyover", "TacticalMap", "ParallaxArchive25D", "NewspaperZoom", "LineChart", "BarChart", "KenBurnsPhoto", "ChapterCard", "ChronicleTimeline", "PowerDiagram"},
    },
    "global-biz": {
        "uses_mascot": False,
        "allowed": {"LineChart", "BarChart", "CostBreakdown", "NewspaperZoom", "KenBurnsPhoto", "ParallaxArchive25D"},
    },
    "vn-sport": {
        "uses_mascot": False,
        "allowed": {
            "TacticalPitch",
            "BreakingNews",
            "DramaQuote",
            "PlayerStatCard",
            "SocialBuzz",
            "BarChart",
            "LineChart",
            "NewspaperZoom",
            "ParallaxArchive25D",
            "KenBurnsPhoto",
        },
    },
    "vn-teardown": {
        "uses_mascot": True,
        "allowed": {"ExplodedLayer", "CostBreakdown", "BarChart", "LineChart", "NewspaperZoom", "ParallaxArchive25D", "KenBurnsPhoto", "ChapterCard"},
    },
    "vn-lit": {
        "uses_mascot": True,
        "allowed": {"ParallaxArchive25D", "NewspaperZoom", "KenBurnsPhoto", "CostBreakdown", "BarChart", "LineChart", "ChapterCard", "ChronicleTimeline", "PowerDiagram", "ComicPanel", "DoodleComic"},
    },
}


def validate_episode(ep_path: Path) -> list[str]:
    data = json.loads(ep_path.read_text(encoding="utf-8"))
    channel = str(data.get("channel") or "").strip().lower()
    errors: list[str] = []

    if has_internal_id(str(data.get("title") or "")):
        errors.append(f"Episode title contains forbidden internal code: '{data.get('title')}'")

    if channel not in CHANNEL_RULES:
        errors.append(f"Unknown or unconfigured v5 channel '{channel}'.")
        return errors

    rule = CHANNEL_RULES[channel]
    beats = data.get("beats") or []
    for idx, beat in enumerate(beats):
        bid = beat.get("id") or f"beat_{idx + 1}"
        mod = str(beat.get("visual_module") or "KenBurnsPhoto")
        vp = beat.get("visualProps") or {}

        for field_name in ("headline", "kicker", "chapter", "longLinkText"):
            val = beat.get(field_name)
            if isinstance(val, str) and has_internal_id(val):
                errors.append(f"[{bid}] Field '{field_name}' contains forbidden internal code: '{val}'")

        if mod == "SplitCompare":
            errors.append(
                f"[{bid}] 'SplitCompare' (2-column empty VS box) is permanently BANNED across all channels. "
                "Use ParallaxArchive25D, BarChart, LineChart, CostBreakdown, NewspaperZoom, TacticalPitch, GeoMapV5, or TacticalBattleV5."
            )
            continue

        ann_list = vp.get("annotations") or []
        if any(isinstance(a, dict) and str(a.get("type") or "").lower() == "circle" for a in ann_list):
            errors.append(
                f"[{bid}] Floating 'circle' annotations over images are permanently BANNED across all channels. "
                "Remove annotations with type='circle' and use clean framing, tactical diagrams, or illustrated scenes instead."
            )

        if mod not in rule["allowed"]:
            errors.append(f"[{bid}] Module '{mod}' is NOT allowed in isolated channel '{channel}'.")

        if not rule["uses_mascot"] and beat.get("cow_mood"):
            errors.append(f"[{bid}] Channel '{channel}' forbids mascot, but cow_mood='{beat['cow_mood']}' is set.")

        if mod in {"TacticalMap", "GeoMapV5", "VietnamMap", "MapLibre3DFlyover", "TacticalBattleV5"}:
            legacy_pin = any(("x" in q or "y" in q) and "lon" not in q for q in (vp.get("pins") or []))
            if "zoomTarget" in vp or legacy_pin:
                errors.append(
                    f"[{bid}] '{mod}' dùng schema bản đồ cũ (zoomTarget / pins x,y). "
                    "v5 cần center[lon,lat], scale, pins{lon,lat,tag}, routes[lon,lat] -> bản đồ sẽ trống."
                )

        if mod in {"KenBurnsPhoto", "ParallaxArchive25D"} and channel in {"global-geo", "vn-geo", "vn-history", "global-history"}:
            has_img = bool(beat.get("asset_path") or vp.get("src"))
            has_geo_fallback = isinstance(vp.get("center"), list) and len(vp["center"]) == 2
            if not has_img and not has_geo_fallback:
                errors.append(
                    f"[{bid}] '{mod}' has no asset_path/src AND no visualProps.center fallback (would render blank frame)."
                )

    if beats:
        last_txt = str(beats[-1].get("narration") or beats[-1].get("say") or "")
        if last_txt and not ("like" in last_txt.lower() and ("subscribe" in last_txt.lower() or "đăng ký" in last_txt.lower())):
            print(
                f"[WARN] [{beats[-1].get('id', 'last')}] Final beat narration lacks explicit 'like & subscribe' CTA. "
                "Run `python pipeline/ensure_like_subscribe_cta.py` before TTS.",
                file=sys.stderr,
            )

    return errors


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python pipeline/qa_gate_v5.py <episode.json>")
        return 2
    ep_path = Path(sys.argv[1])
    if not ep_path.exists():
        print(f"File not found: {ep_path}")
        return 2
    errs = validate_episode(ep_path)
    if errs:
        print("QA GATE V5 FAILED:")
        for e in errs:
            print("  -", e)
        return 1
    print(f"QA GATE V5 PASSED: {ep_path.name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
