#!/usr/bin/env python3
"""Strict Long-Form History Documentary QA Gate (Anti-Repetition, Visual Diversity, Chronology, Voice).

Enforces museum-grade documentary standards for 16:9 long-form vn-history / global-history episodes:
  1. Zero empty asset_path fallbacks on ParallaxArchive25D / KenBurnsPhoto.
  2. Strict image deduplication (>= 12 distinct images, max 2x reuse, min gap 6 beats).
  3. Visual variety (no consecutive dupes except GeoMapV5->TacticalBattleV5, >= 6 distinct modules, maps <= 25%, NewspaperZoom <= 18%).
  4. Monotonic chronology across beats (visualProps.sortYear non-decreasing after b02).
  5. Zero AI verbal tics, max 3 mechanical glossary definitions ('— tức '), no repeated 5-gram/opener spam, clean VI TTS.

Usage:
  python pipeline/qa_longform_history.py <path/to/episode.json>
"""
from __future__ import annotations

import collections
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PIPELINE_DIR = ROOT / "pipeline"
STUDIO_PUB = ROOT / "studio" / "public"
if str(PIPELINE_DIR) not in sys.path:
    sys.path.insert(0, str(PIPELINE_DIR))

from qa_gate_v5 import validate_episode

BANNED_AI_TICS = (
    "tụi mình",
    "mình đọc lại",
    "mình thật sự",
    "đặt mình vào",
    "cấn cấn",
    "có mùi không",
    "nghẹt thở giùm",
    "tức nổ phổi",
    "khoan đã",
    "kiểu gì",
    "tương đương phó thủ tướng",
    "lạnh sống lưng",
    "rợn người thật",
    "cực gắt",
    "đỉnh hơn",
    "lạnh gáy",
)


def _resolve_beat_image(beat: dict[str, Any]) -> str:
    vp = beat.get("visualProps") or {}
    return str(
        beat.get("asset_path")
        or (vp.get("src") if isinstance(vp.get("src"), str) else "")
        or (vp.get("backdropSrc") if isinstance(vp.get("backdropSrc"), str) else "")
        or ""
    ).strip()


def validate_longform_history(ep_path: Path) -> tuple[bool, list[str], dict[str, Any]]:
    data = json.loads(ep_path.read_text(encoding="utf-8"))
    ch = str(data.get("channel") or "").strip().lower()
    slug = ep_path.parent.name
    beats = data.get("beats") or []
    is_vi = ch.startswith("vn-")
    issues: list[str] = []

    # 1. Base v5 gate
    for e in validate_episode(ep_path):
        issues.append(f"[v5] {e}")

    # 2. Beat image integrity & deduplication
    img_uses: dict[str, list[int]] = collections.defaultdict(list)
    for idx, b in enumerate(beats):
        bid = str(b.get("id") or f"b{idx + 1:02d}")
        mod = str(b.get("visual_module") or "")
        rel = _resolve_beat_image(b)
        if mod in {"ParallaxArchive25D", "KenBurnsPhoto", "ComicPanel"} and not rel:
            issues.append(f"[visual] [{bid}] {mod} missing asset_path/src/backdropSrc — generic fallback forbidden in long-form.")
        if rel and not rel.startswith("http"):
            p = STUDIO_PUB / rel.lstrip("/")
            if not p.is_file() or p.stat().st_size < 15_000:
                issues.append(f"[asset] [{bid}] Missing or undersized image (<15KB): {rel}")
            else:
                try:
                    with Image.open(p) as im:
                        std = float(np.asarray(im.convert("RGB"), dtype=np.float32).std())
                        if std < 15.0:
                            issues.append(f"[asset] [{bid}] Low-contrast/blank image (std={std:.1f}): {rel}")
                except Exception as exc:
                    issues.append(f"[asset] [{bid}] Unreadable image {rel}: {exc}")
            img_uses[rel].append(idx)

    distinct_images = len(img_uses)
    if len(beats) >= 20 and distinct_images < 12:
        issues.append(f"[asset] Only {distinct_images} distinct images (< 12 required for >= 20-beat long-form).")

    for rel, idxs in img_uses.items():
        if len(idxs) > 2:
            issues.append(f"[dup-img] Image '{rel}' reused {len(idxs)}x (max 2x).")
        for i in range(1, len(idxs)):
            if idxs[i] - idxs[i - 1] < 6:
                issues.append(f"[dup-img] Image '{rel}' repeated within {idxs[i] - idxs[i - 1]} beats (need >= 6 beat gap).")

    # 3. Module diversity & pacing caps
    mods = [str(b.get("visual_module") or "") for b in beats]
    distinct_mods = len(set(mods))
    if distinct_mods < 6:
        issues.append(f"[variety] Only {distinct_mods} distinct visual_module types (< 6 required).")

    for i in range(1, len(mods)):
        if mods[i] == mods[i - 1]:
            if mods[i] == "ComicPanel" and _resolve_beat_image(beats[i]) != _resolve_beat_image(beats[i - 1]):
                continue
            issues.append(f"[variety] Consecutive duplicate visual_module '{mods[i]}' at beats {i}->{i + 1}.")

    map_mods = {"GeoMapV5", "TacticalBattleV5", "TacticalMap", "VietnamMap", "MapLibre3DFlyover"}
    map_cnt = sum(1 for m in mods if m in map_mods)
    news_cnt = sum(1 for m in mods if m == "NewspaperZoom")
    if beats:
        if map_cnt / len(beats) > 0.25 + 1e-9:
            issues.append(f"[variety] Map modules {map_cnt}/{len(beats)} ({map_cnt/len(beats):.0%}) exceed 25% cap.")
        if news_cnt / len(beats) > 0.18 + 1e-9:
            issues.append(f"[variety] NewspaperZoom {news_cnt}/{len(beats)} ({news_cnt/len(beats):.0%}) exceed 18% cap.")

    # 4. Monotonic chronology check (after b02)
    prev_year: float | None = None
    prev_bid = ""
    for idx, b in enumerate(beats):
        if idx < 2:
            continue
        vp = b.get("visualProps") or {}
        if "sortYear" in vp and vp["sortYear"] is not None:
            try:
                y = float(vp["sortYear"])
            except Exception:
                issues.append(f"[chrono] [{b.get('id')}] Invalid sortYear={vp['sortYear']}.")
                continue
            if prev_year is not None and y < prev_year:
                issues.append(f"[chrono] Chronology went backwards at [{b.get('id')}] (sortYear={y} < [{prev_bid}] {prev_year}).")
            prev_year = y
            prev_bid = str(b.get("id") or f"b{idx + 1}")

    # 5. Anti-AI-tic & repetition prose audit
    all_nar = " ".join(str(b.get("narration") or "").strip() for b in beats).strip()
    low_all = all_nar.lower()
    for tic in BANNED_AI_TICS:
        if tic in low_all:
            issues.append(f"[prose] Banned AI verbal tic found: '{tic}'.")

    gloss_hits = len(re.findall(r"(?:—\s*tức|,\s*tức|\btức là\b)", low_all))
    if gloss_hits > 3:
        issues.append(f"[prose] Overused mechanical glossary ('tức' / 'tức là') {gloss_hits}x (> 3 max).")

    num_tokens = {"năm", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười", "mươi", "nghìn", "trăm", "lẻ", "linh", "tháng", "mùng", "ngày"}
    words = re.findall(r"[^\s,.!?;:\"“”()—–-]+", low_all)
    if len(words) >= 5:
        ngrams = collections.Counter(tuple(words[i : i + 5]) for i in range(len(words) - 4))
        for ng, cnt in ngrams.most_common(12):
            non_num = [w for w in ng if w not in num_tokens]
            if cnt >= 3 and len(non_num) >= 2:
                issues.append(f"[prose] 5-word phrase repeated {cnt}x: '{' '.join(ng)}'.")

    openers = collections.Counter()
    for b in beats:
        bw = re.findall(r"[^\s,.!?;:\"“”()—–-]+", str(b.get("narration") or "").lower())
        if len(bw) >= 3:
            openers[tuple(bw[:3])] += 1
    for op, cnt in openers.most_common(3):
        if cnt >= 3:
            issues.append(f"[prose] Beat opener repeated {cnt}x: '{' '.join(op)}'.")

    # 6. VI TTS cleanliness
    if is_vi:
        digits = re.findall(r"\d", all_nar)
        if digits:
            issues.append(f"[tts] Raw digits found in VI narration: {digits[:8]}.")
        for b in beats:
            for sent in re.split(r"[.!?]+", str(b.get("narration") or "")):
                st = sent.strip()
                if len(st) > 145:
                    issues.append(f"[tts] [{b.get('id')}] Sentence length {len(st)} > 145 chars: '{st[:60]}...'")
                    break
        audit = subprocess.run(
            [sys.executable, str(PIPELINE_DIR / "tts_vieneu.py"), slug, "--audit-only"],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
        )
        if audit.returncode != 0:
            issues.append(f"[tts] tts_vieneu --audit-only failed: {(audit.stderr or audit.stdout)[:200]}")

    stats = {
        "beats": len(beats),
        "words": len(all_nar.split()),
        "distinct_images": distinct_images,
        "distinct_modules": distinct_mods,
        "map_ratio": round(map_cnt / max(1, len(beats)), 3),
        "news_ratio": round(news_cnt / max(1, len(beats)), 3),
        "glossary_tuc_count": gloss_hits,
    }
    return len(issues) == 0, issues, stats


def main() -> int:
    ap = argparse_mod = __import__("argparse")
    parser = argparse_mod.ArgumentParser(description=__doc__)
    parser.add_argument("episode_json", help="Path to long-form history episode.json")
    args = parser.parse_args()

    ep_path = Path(args.episode_json)
    if not ep_path.is_file():
        print(f"File not found: {ep_path}")
        return 2

    ok, issues, stats = validate_longform_history(ep_path)
    print(f"QA_LONGFORM_HISTORY [{ep_path.parent.name}]: {'PASS' if ok else 'FAIL'} | stats={json.dumps(stats, ensure_ascii=False)}")
    for iss in issues:
        print(f"  - {iss}")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
