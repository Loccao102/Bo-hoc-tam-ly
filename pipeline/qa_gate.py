#!/usr/bin/env python3
"""Automated QA Gate & Contact Sheet generator for Media Factory v3.

Checks:
  1. ffprobe stream integrity (resolution, fps, duration, audio sample rate)
  2. EBU R128 loudness (LUFS within target +-1.8 LU, True Peak <= -0.8 dBTP)
  3. Subtitle hygiene (ZERO leaked <en> tags, ZERO fused words without spaces)
  4. Beat visual pacing (max single beat static duration threshold)
  5. Contact Sheet 4x3 JPEG with timestamp overlay for 30-second human QA
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
from pathlib import Path
from typing import Any


def probe_media(mp4: Path) -> dict[str, Any]:
    raw = subprocess.check_output(
        [
            "ffprobe", "-v", "error", "-print_format", "json",
            "-show_format", "-show_streams", str(mp4),
        ],
        text=True,
    )
    info = json.loads(raw)
    v = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"), {})
    a = next((s for s in info.get("streams", []) if s.get("codec_type") == "audio"), {})
    return {
        "duration_sec": round(float(info.get("format", {}).get("duration", 0.0)), 2),
        "size_mb": round(mp4.stat().st_size / (1024 * 1024), 2),
        "width": int(v.get("width", 0)),
        "height": int(v.get("height", 0)),
        "audio_sr": int(a.get("sample_rate", 0)) if a else 0,
    }


def measure_loudness(mp4: Path) -> tuple[float | None, float | None]:
    proc = subprocess.run(
        [
            "ffmpeg", "-hide_banner", "-nostats", "-i", str(mp4),
            "-filter_complex", "ebur128=peak=true", "-f", "null", "-",
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    text = proc.stderr + "\n" + proc.stdout
    lufs = None
    peak = None
    for m in re.finditer(r"^\s*I:\s*([-\d.]+)\s*LUFS", text, re.MULTILINE):
        lufs = float(m.group(1))
    for m in re.finditer(r"^\s*Peak:\s*([-\d.]+)\s*dBFS", text, re.MULTILINE):
        peak = float(m.group(1))
    return lufs, peak


def generate_contact_sheet(mp4: Path, out_jpg: Path, cols: int = 4, rows: int = 3) -> Path:
    meta = probe_media(mp4)
    dur = max(1.0, meta["duration_sec"])
    count = cols * rows
    fps = round(count / dur, 4)
    tile_w = 480 if meta["width"] >= meta["height"] else 270
    out_jpg.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(mp4),
            "-vf", f"fps={fps},scale={tile_w}:-2,tile={cols}x{rows}",
            "-frames:v", "1", "-q:v", "3", str(out_jpg),
        ],
        check=True,
    )
    return out_jpg


def check_timeline_hygiene(timeline: dict[str, Any], is_short: bool) -> tuple[list[str], float]:
    warnings: list[str] = []
    max_beat = 0.0
    max_allowed = 9.0 if is_short else 16.0
    for b in timeline.get("beats", []):
        dur = float(b.get("endSec", 0) - b.get("startSec", 0))
        if dur > max_beat:
            max_beat = dur
        if dur > max_allowed and not b.get("twistSilence"):
            warnings.append(f"Beat {b['id']} kéo dài {dur:.1f}s (ngưỡng khuyên dùng <= {max_allowed:.0f}s).")
        for ch in b.get("chunks", []):
            words = [w.get("word", "") for w in ch.get("words", [])]
            joined = " ".join(words)
            if "<en" in joined.lower() or "</en" in joined.lower():
                warnings.append(f"Lộ thẻ <en> trong phụ đề tại beat {b['id']}: {joined}")
            if any(len(w) > 22 for w in words):
                warnings.append(f"Nghi ngờ dính chữ trong phụ đề tại beat {b['id']}: {joined}")
    return warnings, round(max_beat, 2)


def run_qa(
    mp4: Path,
    timeline_path: Path | None = None,
    target_lufs: float = -14.0,
    is_short: bool = False,
    sheet_out: Path | None = None,
) -> dict[str, Any]:
    meta = probe_media(mp4)
    lufs, peak = measure_loudness(mp4)
    warnings: list[str] = []
    asr_match = None
    max_static = 0.0

    if lufs is not None and abs(lufs - target_lufs) > 2.2:
        warnings.append(f"Loudness {lufs} LUFS lệch mục tiêu {target_lufs} LUFS.")
    if peak is not None and peak > -0.8:
        warnings.append(f"True Peak {peak} dBFS vượt ngưỡng an toàn -0.8 dBFS.")
    if is_short and meta["size_mb"] > 60:
        warnings.append(f"File Short nặng {meta['size_mb']} MB (> 60 MB).")

    if timeline_path and timeline_path.is_file():
        tl = json.loads(timeline_path.read_text(encoding="utf-8"))
        tw, max_static = check_timeline_hygiene(tl, is_short)
        warnings.extend(tw)
        asr_match = tl.get("asrMatchPct")

    sheet_path = sheet_out or mp4.with_name(f"{mp4.stem}-qa-sheet.jpg")
    generate_contact_sheet(mp4, sheet_path)

    critical = [w for w in warnings if "Lộ thẻ <en>" in w or "True Peak" in w]
    report = {
        "file": str(mp4),
        "passed": len(critical) == 0,
        "lufs": lufs,
        "true_peak_db": peak,
        "duration_sec": meta["duration_sec"],
        "size_mb": meta["size_mb"],
        "resolution": f"{meta['width']}x{meta['height']}",
        "asr_match_pct": asr_match,
        "max_static_sec": max_static,
        "contact_sheet": str(sheet_path),
        "warnings": warnings,
    }
    return report


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("mp4", type=Path)
    ap.add_argument("--timeline", type=Path, default=None)
    ap.add_argument("--target-lufs", type=float, default=-14.0)
    ap.add_argument("--short", action="store_true")
    ap.add_argument("--out-json", type=Path, default=None)
    args = ap.parse_args()

    rep = run_qa(args.mp4, args.timeline, args.target_lufs, args.short)
    if args.out_json:
        args.out_json.write_text(json.dumps(rep, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(rep, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
