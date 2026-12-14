#!/usr/bin/env python3
"""Write master/chapter and direct-derived Short subtitle sidecars from the aligned timeline."""
from __future__ import annotations

import argparse
from ep_paths import resolve_episode_dir
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def stamp(seconds: float) -> str:
    ms = max(0, round(seconds * 1000))
    hh, ms = divmod(ms, 3_600_000)
    mm, ms = divmod(ms, 60_000)
    ss, ms = divmod(ms, 1_000)
    return f"{hh:02}:{mm:02}:{ss:02},{ms:03}"


def make_srt(rows: list[tuple[float, float, str]]) -> str:
    out = []
    for i, (start, end, text) in enumerate(rows, 1):
        if end <= start or not text.strip():
            continue
        out.extend([str(i), f"{stamp(start)} --> {stamp(end)}", text.strip(), ""])
    return "\n".join(out)


def beat_rows(beat: dict, offset: float = 0.0) -> list[tuple[float, float, str]]:
    return [
        (max(0, float(c["start"]) - offset), max(0, float(c["end"]) - offset), " ".join(w["word"] for w in c["words"]))
        for c in beat.get("chunks", [])
    ]


def main(slug: str) -> None:
    ep = resolve_episode_dir(slug)
    bundle = json.loads((ep / "generated" / "timeline.json").read_text(encoding="utf-8"))
    generated = ep / "generated"
    exports = ep / "exports"
    exports.mkdir(parents=True, exist_ok=True)
    master_rows = [row for beat in bundle["beats"] for row in beat_rows(beat)]
    (generated / f"{slug}.srt").write_text(make_srt(master_rows), encoding="utf-8-sig")
    (exports / f"{slug}-captions.srt").write_text(make_srt(master_rows), encoding="utf-8-sig")
    with (exports / f"{slug}-chapters.csv").open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.writer(f)
        writer.writerow(["start_seconds", "start_hhmmss", "chapter_id", "chapter_title"])
        for c in bundle["chapters"]:
            sec = c["startFrame"] / bundle["fps"]
            writer.writerow([f"{sec:.3f}", stamp(sec).replace(",000", ""), c["id"], c["title"]])
    lookup = {b["id"]: b for b in bundle["beats"]}
    for clip in bundle.get("shortClips", []):
        beats = [lookup[x] for x in clip.get("beatIds", []) if x in lookup]
        if not beats:
            continue
        offset = float(beats[0]["startSec"])
        rows = [row for beat in beats for row in beat_rows(beat, offset)]
        (exports / f"{clip['id']}.srt").write_text(make_srt(rows), encoding="utf-8-sig")
    print(f"Exported master captions, chapter markers, and {len(bundle.get('shortClips', []))} Short subtitle sidecars")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("slug", nargs="?", default="bhtl-l01")
    main(parser.parse_args().slug)
