#!/usr/bin/env python3
"""Automated Zero-Repetition QA Gate for Bò Học Lịch Sử & Bò Học Văn Long videos.

Enforces the creator rule: "1 video không được lặp lại một cái gì cả"
(0 repeated scene compositions, 0 repeated world stages, 0 repeated archival/media images,
0 repeated cast blocking signatures, and 0 adjacent identical camera dolly directions).

Usage:
    python pipeline/qa_zero_repeat.py ep/vn-lit/long/vl-l01-chi-pheo-lang-vu-dai/toon_full.json
    python pipeline/qa_zero_repeat.py ep/vn-history/long/vh-l01-nguyen-trai-va-an-oan-le-chi-vien/episode.json
    python pipeline/qa_zero_repeat.py ep/vn-history/long/vh-sleep-02-mot-dem-mua-thu-pho-cang-hoi-an-xua/episode.json
"""
from __future__ import annotations

import json
import sys
from collections import Counter
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
STUDIO_PUBLIC = ROOT / "studio" / "public"


def _collect_toon_images(beat: dict[str, Any]) -> list[str]:
    imgs: list[str] = []
    for k in ("imageSrc", "asset_path", "photo"):
        v = beat.get(k)
        if isinstance(v, str) and v.strip():
            imgs.append(v.strip().lstrip("/"))
    ad = beat.get("archiveDesk")
    if isinstance(ad, dict) and isinstance(ad.get("imageSrc"), str) and ad["imageSrc"].strip():
        imgs.append(ad["imageSrc"].strip().lstrip("/"))
    return imgs


def _validate_toon_long(bundle: dict[str, Any]) -> list[str]:
    errors: list[str] = []
    beats = bundle.get("beats") or []
    if not beats:
        return ["Empty beats[] array."]

    comp_keys: list[tuple[str, str]] = []
    stage_keys: list[tuple[str, str]] = []
    img_keys: list[tuple[str, str]] = []
    blocking_keys: list[tuple[str, tuple]] = []
    prev_dolly: str | None = None
    prev_bid = ""

    for i, b in enumerate(beats):
        bid = str(b.get("id") or f"b{i + 1:02d}")
        fa = b.get("footballAction")
        sp = b.get("sportPitch")
        if isinstance(fa, dict) and fa.get("mode"):
            comp = f"football_action:{fa.get('mode')}"
        elif isinstance(sp, dict) and sp.get("title"):
            comp = f"sport_tactical_pitch:{sp.get('formation') or ''}:{sp.get('title')}"
        else:
            comp = str(b.get("sceneVariant") or b.get("customScene") or b.get("shot") or "wide_stage").strip()
        stage = str(b.get("worldStage") or b.get("customScene") or b.get("stage") or "default").strip()
        comp_keys.append((bid, comp))
        stage_keys.append((bid, stage))

        for img in _collect_toon_images(b):
            img_keys.append((bid, img))
            if not (STUDIO_PUBLIC / img).is_file():
                errors.append(f"[{bid}] Missing image asset under studio/public/: {img}")

        actors = b.get("actors") or []
        if actors:
            bsig = tuple(
                (
                    str(a.get("preset") or ""),
                    str(a.get("label") or ""),
                    str(a.get("action") or ""),
                    str(a.get("prop") or ""),
                    int(round(float(a.get("x") or 0), -1)),
                )
                for a in actors
            )
            blocking_keys.append((bid, bsig))

        cam = b.get("camera")
        dolly = (
            str(cam.get("dolly") or "none").strip()
            if isinstance(cam, dict)
            else str(cam or "none").strip()
        )
        if dolly != "none" and prev_dolly == dolly:
            errors.append(f"[{bid}] Adjacent duplicate camera.dolly='{dolly}' (same as {prev_bid}).")
        prev_dolly = dolly
        prev_bid = bid

    def _check_dups(pairs: list[tuple[str, Any]], label: str) -> None:
        by_val: dict[Any, list[str]] = {}
        for bid, val in pairs:
            by_val.setdefault(val, []).append(bid)
        for val, bids in by_val.items():
            if len(bids) > 1:
                errors.append(f"Duplicate {label} {val!r} used in beats {bids}")

    _check_dups(comp_keys, "sceneVariant/composition")
    _check_dups(stage_keys, "worldStage/environment")
    _check_dups(img_keys, "imageSrc")
    _check_dups(blocking_keys, "actor blocking signature")

    if str(bundle.get("channel") or "") == "vn-sport" and bool(bundle.get("legendMode")):
        if len(beats) < 52:
            errors.append(f"vn-sport legendMode Long requires >= 52 beats (got {len(beats)}).")
        spoken_words = sum(len(str(b.get("narration") or "").split()) for b in beats)
        if spoken_words < 2550:
            errors.append(f"vn-sport legendMode Long requires >= 2550 spoken words for >11m runtime (got {spoken_words}).")
        banned_links = ("tập trước", "tập sau", "kỳ trước", "video trước")
        for i, b in enumerate(beats):
            bid = str(b.get("id") or f"b{i + 1:02d}")
            low = str(b.get("narration") or "").lower()
            for phrase in banned_links:
                if phrase in low:
                    errors.append(f"[{bid}] Forbidden cross-episode link phrase '{phrase}' in standalone legendMode episode.")
    return errors


def _validate_sleep_long(bundle: dict[str, Any]) -> list[str]:
    errors: list[str] = []
    beats = bundle.get("beats") or []
    if not beats:
        return ["Empty beats[] array."]
    by_asset: dict[str, list[str]] = {}
    for i, b in enumerate(beats):
        bid = str(b.get("id") or f"b{i + 1:02d}")
        asset = str(b.get("asset_path") or (b.get("visualProps") or {}).get("src") or "").strip().lstrip("/")
        if not asset:
            errors.append(f"[{bid}] Missing asset_path in Sleep Mode beat.")
            continue
        if not (STUDIO_PUBLIC / asset).is_file():
            errors.append(f"[{bid}] Missing Sleep asset under studio/public/: {asset}")
        by_asset.setdefault(asset, []).append(bid)
    for asset, bids in by_asset.items():
        if len(bids) > 1:
            errors.append(f"Duplicate Sleep asset_path {asset!r} used in beats {bids}")
    return errors


def _validate_showrunner_long(bundle: dict[str, Any]) -> list[str]:
    errors: list[str] = []
    beats = bundle.get("beats") or []
    if not beats:
        return ["Empty beats[] array."]
    by_asset: dict[str, list[str]] = {}
    by_mod_var: dict[tuple[str, str], list[str]] = {}
    for i, b in enumerate(beats):
        bid = str(b.get("id") or f"b{i + 1:02d}")
        vp = b.get("visualProps") or {}
        asset = str(b.get("asset_path") or vp.get("backdropSrc") or vp.get("src") or "").strip().lstrip("/")
        if asset:
            if not (STUDIO_PUBLIC / asset).is_file():
                errors.append(f"[{bid}] Missing asset under studio/public/: {asset}")
            by_asset.setdefault(asset, []).append(bid)
        mod = str(b.get("visual_module") or b.get("scene") or "default").strip()
        lv = str(vp.get("layoutVariant") or "").strip()
        by_mod_var.setdefault((mod, lv), []).append(bid)

    for asset, bids in by_asset.items():
        if len(bids) > 1:
            errors.append(f"Duplicate Showrunner asset {asset!r} used in beats {bids}")
    for (mod, lv), bids in by_mod_var.items():
        if len(bids) > 1:
            errors.append(f"Duplicate (visual_module={mod!r}, layoutVariant={lv!r}) used in beats {bids}")
    return errors


def validate_zero_repeat(bundle: dict[str, Any], ep_dir: Path | None = None) -> list[str]:
    """Validate zero repetition inside a single Long video bundle."""
    ep_id = str(bundle.get("id") or bundle.get("episodeId") or "").lower()
    slug = ep_dir.name.lower() if ep_dir else ""
    is_sleep = "sleep" in ep_id or "sleep" in slug
    is_toon = any(
        isinstance(b, dict) and (b.get("stage") or b.get("worldStage") or b.get("sceneVariant"))
        for b in (bundle.get("beats") or [])[:5]
    )
    if is_sleep:
        return _validate_sleep_long(bundle)
    if is_toon:
        return _validate_toon_long(bundle)
    return _validate_showrunner_long(bundle)


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python pipeline/qa_zero_repeat.py <episode.json | toon_full.json> [...]")
        return 2

    any_fail = False
    for arg in sys.argv[1:]:
        p = Path(arg).resolve()
        if not p.is_file():
            print(f"[MISSING] {p}")
            any_fail = True
            continue
        bundle = json.loads(p.read_text(encoding="utf-8"))
        errs = validate_zero_repeat(bundle, ep_dir=p.parent)
        n_beats = len(bundle.get("beats") or [])
        if errs:
            any_fail = True
            print(f"\n[FAIL] {p.parent.name} ({n_beats} beats) -> {len(errs)} violation(s):")
            for e in errs[:30]:
                print(f"  - {e}")
            if len(errs) > 30:
                print(f"  ... and {len(errs) - 30} more")
        else:
            print(f"[PASS] {p.parent.name} ({n_beats} beats) -> 0 repeats!")
    return 1 if any_fail else 0


if __name__ == "__main__":
    raise SystemExit(main())
