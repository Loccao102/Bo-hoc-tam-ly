#!/usr/bin/env python3
"""Build a Bò Học Tâm Lý long-form master plus direct-derived portrait Shorts."""
from __future__ import annotations

import argparse
from ep_paths import resolve_episode_dir
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STUDIO = ROOT / "studio"


def run(cmd: list[str], cwd: Path | None = None) -> None:
    print("+", subprocess.list2cmdline([str(x) for x in cmd]), flush=True)
    subprocess.run([str(x) for x in cmd], cwd=str(cwd or ROOT), check=True)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("script", type=Path, help="Approved Markdown episode script")
    ap.add_argument("--slug", default="bhtl-l01")
    ap.add_argument("--skip-tts", action="store_true", help="Reuse existing narration WAV and segment metadata")
    ap.add_argument("--no-render", action="store_true", help="Generate episode JSON, narration alignment, captions, and clip plan only")
    ap.add_argument("--precision", choices=("fp32", "int8"), default="int8")
    ap.add_argument("--playback-rate", type=float, default=0.67, help="Pitch-preserving TTS playback rate; 0.67 targets the approved 10-minute episode pace")
    ap.add_argument("--concurrency", type=int, default=10, help="Remotion render workers (default 10 for this 12-core workstation)")
    ap.add_argument("--scale", type=float, default=1.0, help="Remotion output scale; use 0.5 for a 960x540 review render")
    ap.add_argument("--resume-after-master", action="store_true", help="Reuse an already-rendered master and continue with cover/Shorts")
    ap.add_argument("--media-manifest", type=Path, help="Optional rights-cleared evidence media manifest")
    args = ap.parse_args()
    script = args.script.resolve()
    if not script.is_file():
        ap.error(f"Script does not exist: {script}")

    import_cmd = [sys.executable, ROOT / "pipeline" / "import_longform_markdown.py", script, "--slug", args.slug]
    if args.media_manifest:
        import_cmd.extend(["--media-manifest", args.media_manifest.resolve()])
    run(import_cmd)
    if not args.skip_tts:
        run([sys.executable, ROOT / "pipeline" / "tts_vieneu.py", args.slug, "--precision", args.precision])
    run([sys.executable, ROOT / "pipeline" / "align_longform.py", args.slug, "--playback-rate", args.playback_rate])

    ep_dir = resolve_episode_dir(args.slug)
    bundle = json.loads((ep_dir / "generated" / "timeline.json").read_text(encoding="utf-8"))
    out = ep_dir / "exports"
    out.mkdir(parents=True, exist_ok=True)
    run([sys.executable, ROOT / "pipeline" / "export_delivery_metadata.py", args.slug])
    if args.no_render:
        print(f"Prepared only. Timeline and episode plan: {ep_dir / 'generated' / 'timeline.json'}")
        return

    remotion = ["node", STUDIO / "node_modules" / "@remotion" / "cli" / "remotion-cli.js"]
    run(["node", STUDIO / "node_modules" / "typescript" / "bin" / "tsc", "--noEmit"], cwd=STUDIO)
    long_mp4 = out / f"{args.slug}-longform-16x9.mp4"
    if args.resume_after_master and not long_mp4.is_file():
        ap.error(f"Cannot resume after master because it is missing: {long_mp4}")
    if not args.resume_after_master:
        run([*remotion, "render", "src/index.ts", "Longform-16x9", long_mp4, "--concurrency", args.concurrency, "--scale", args.scale, "--codec", "h264", "--crf", "18"], cwd=STUDIO)
    cover = out / f"{args.slug}-cover.png"
    run([*remotion, "still", "src/index.ts", "Longform-Cover-16x9", cover, "--scale", args.scale], cwd=STUDIO)

    aligned = {b["id"]: b for b in bundle["beats"]}
    source_audio = ep_dir / "audio" / f"voice_{args.slug}_playback.wav"
    ffmpeg = shutil.which("ffmpeg") or "ffmpeg"
    clip_manifest = []
    for clip in bundle.get("shortClips", []):
        clip_beats = [aligned[x] for x in clip.get("beatIds", []) if x in aligned]
        if not clip_beats:
            continue
        first, last = clip_beats[0], clip_beats[-1]
        start_frame = int(first["startFrame"])
        end_frame = int(last["startFrame"] + last["durationFrames"] - 1)
        start = start_frame / bundle["fps"]
        duration = (end_frame - start_frame + 1) / bundle["fps"]
        silent = out / f"{clip['id']}-picture.mp4"
        final = out / f"{clip['id']}.mp4"
        run([*remotion, "render", "src/index.ts", "Episode-9x16", silent, "--frames", f"{start_frame}-{end_frame}", "--concurrency", args.concurrency, "--scale", args.scale, "--muted", "--codec", "h264", "--crf", "18"], cwd=STUDIO)
        run([ffmpeg, "-y", "-loglevel", "error", "-i", silent, "-ss", f"{start:.4f}", "-i", source_audio, "-t", f"{duration:.4f}", "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", final])
        silent.unlink(missing_ok=True)
        clip_manifest.append({
            "id": clip["id"], "title": clip["title"], "parent_episode_id": args.slug,
            "source_type": "longform_derived", "startSec": round(start, 3),
            "durationSec": round(duration, 3), "startFrame": start_frame, "endFrame": end_frame,
            "audio": "direct slice from parent voice WAV; no re-TTS or re-ASR",
            "file": final.name,
        })
    (out / "shorts_manifest.json").write_text(json.dumps(clip_manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Long-form: {long_mp4}")
    print(f"Cover: {cover}")
    print(f"Derived Shorts: {len(clip_manifest)}")
    print("Audio bed is narration-only until a cleared channel music bed is configured.")


if __name__ == "__main__":
    main()
