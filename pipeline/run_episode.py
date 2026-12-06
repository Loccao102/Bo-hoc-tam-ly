#!/usr/bin/env python3
"""Unified Media Factory v3 Episode Runner (zero hardcode, 16:9 + Direct-Sliced 9:16 + QA Gate).

Called both directly on CLI and by the multi-machine `worker/media_worker.py`.
Emits structured `[PROGRESS stage=<name> pct=<0..100>]` lines so the distributed
worker can stream live progress straight to Supabase Realtime -> Vercel Dashboard!
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

from audio_v3 import write_srt
from qa_gate import run_qa

ROOT = Path(__file__).resolve().parents[1]
STUDIO = ROOT / "studio"


def emit_progress(stage: str, pct: int, msg: str = "") -> None:
    print(f"[PROGRESS stage={stage} pct={pct}] {msg}", flush=True)


def run(cmd: list[str], cwd: Path | None = None) -> None:
    print("+", subprocess.list2cmdline([str(x) for x in cmd]), flush=True)
    env = {**__import__("os").environ, "PYTHONUNBUFFERED": "1", "PYTHONUTF8": "1"}
    subprocess.run([str(x) for x in cmd], cwd=str(cwd or ROOT), env=env, check=True)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("script", type=Path, help="Episode Script DSL (.md)")
    ap.add_argument("--mode", choices=("full_pipeline", "short_only", "stills_qa", "re_slice_shorts", "audio_only"), default="full_pipeline")
    ap.add_argument("--skip-tts", action="store_true")
    ap.add_argument("--precision", choices=("fp32", "int8"), default="fp32")
    ap.add_argument("--pace", type=float, default=1.0)
    ap.add_argument("--concurrency", type=int, default=8)
    ap.add_argument("--scale", type=float, default=1.0)
    args = ap.parse_args()

    script = args.script.resolve()
    if not script.is_file():
        ap.error(f"Script not found: {script}")

    emit_progress("import_dsl", 8, f"Parsing {script.name}")
    run([sys.executable, ROOT / "pipeline" / "import_episode_dsl.py", script])

    # Determine slug from parsed frontmatter
    import yaml, re
    raw = script.read_text(encoding="utf-8")
    fm = yaml.safe_load(re.match(r"^---\s*\n(.*?)\n---", raw, re.DOTALL).group(1))
    slug = str(fm.get("slug") or script.stem)
    ep_dir = ROOT / "episodes" / slug
    episode = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))

    if not args.skip_tts and args.mode != "re_slice_shorts":
        emit_progress("tts", 18, f"Synthesizing voice ({episode['lang']})")
        if episode.get("lang") == "en":
            raise SystemExit("English Kokoro ONNX model not yet configured on this node. Install kokoro_onnx + models first.")
        run([sys.executable, ROOT / "pipeline" / "tts_vieneu.py", slug, "--precision", args.precision])

    emit_progress("asr_align", 34, "Running ASR word-sync, procedural music/SFX & LUFS mix")
    run([sys.executable, ROOT / "pipeline" / "audio_v3.py", slug, "--pace", str(args.pace)])

    if args.mode == "audio_only":
        emit_progress("completed", 100, "Audio only complete")
        return

    bundle = json.loads((ep_dir / "generated" / "timeline.json").read_text(encoding="utf-8"))
    exports = ep_dir / "exports"
    exports.mkdir(parents=True, exist_ok=True)

    remotion = ["node", STUDIO / "node_modules" / "@remotion" / "cli" / "remotion-cli.js"]
    run(["node", STUDIO / "node_modules" / "typescript" / "bin" / "tsc", "--noEmit"], cwd=STUDIO)

    # Always render covers first (fast!)
    cover_16 = exports / f"{slug}-cover-16x9.png"
    cover_9 = exports / f"{slug}-cover-9x16.png"
    emit_progress("render_master", 44, "Rendering High-CTR 16:9 & 9:16 covers")
    run([*remotion, "still", "src/index.ts", "Longform-Cover-16x9", cover_16, "--scale", args.scale], cwd=STUDIO)
    run([*remotion, "still", "src/index.ts", "Episode-Cover-9x16", cover_9, "--scale", args.scale], cwd=STUDIO)

    if args.mode == "stills_qa":
        # Render 3 sample stills across timeline
        for frac, tag in ((0.08, "open"), (0.48, "mid"), (0.85, "close")):
            fnum = max(0, min(bundle["totalFrames"] - 1, int(bundle["totalFrames"] * frac)))
            run([*remotion, "still", "src/index.ts", "Longform-16x9", exports / f"{slug}-still-{tag}-16x9.png", "--frame", str(fnum)], cwd=STUDIO)
        emit_progress("completed", 100, "Stills QA complete")
        return

    master_mp4 = exports / f"{slug}-16x9.mp4"
    master_nm_mp4 = exports / f"{slug}-16x9-khong-nhac.mp4"
    qa_outputs: list[dict] = []

    if args.mode == "full_pipeline":
        emit_progress("render_master", 52, f"Rendering 16:9 master ({bundle['totalFrames']} frames)")
        run([
            *remotion, "render", "src/index.ts", "Longform-16x9", master_mp4,
            "--concurrency", str(args.concurrency), "--scale", str(args.scale),
            "--codec", "h264", "--crf", "18",
        ], cwd=STUDIO)
        # Fast mux no-music master without re-rendering video frames!
        nomusic_wav = ep_dir / "audio" / f"master_{slug}_nomusic.wav"
        ffmpeg = shutil.which("ffmpeg") or "ffmpeg"
        run([
            ffmpeg, "-y", "-loglevel", "error",
            "-i", master_mp4, "-i", nomusic_wav,
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
            master_nm_mp4,
        ])

    # Render Direct-Sliced Derived Shorts (Zero-re-TTS & Zero-re-ASR!) or standalone 9:16
    emit_progress("slice_shorts", 76, "Rendering 9:16 vertical Shorts (Zero-re-TTS)")
    aligned = {b["id"]: b for b in bundle["beats"]}
    mix_wav = ep_dir / "audio" / f"master_{slug}_mix.wav"
    nomusic_wav = ep_dir / "audio" / f"master_{slug}_nomusic.wav"
    ffmpeg = shutil.which("ffmpeg") or "ffmpeg"

    clips = bundle.get("shortClips", [])
    if args.mode == "short_only" and not clips:
        clips = [{
            "id": slug,
            "title": bundle["meta"]["title"],
            "beatIds": [b["id"] for b in bundle["beats"]],
            "parent_episode_id": None,
            "source_type": "independent",
        }]

    shorts_manifest = []
    for c_idx, clip in enumerate(clips):
        c_beats = [aligned[bid] for bid in clip.get("beatIds", []) if bid in aligned]
        if not c_beats:
            continue
        sf = int(c_beats[0]["startFrame"])
        ef = int(c_beats[-1]["startFrame"] + c_beats[-1]["durationFrames"] - 1)
        start_s = sf / bundle["fps"]
        dur_s = (ef - sf + 1) / bundle["fps"]

        pic = exports / f"{clip['id']}-pic.mp4"
        out_mix = exports / f"{clip['id']}-9x16.mp4"
        out_nm = exports / f"{clip['id']}-9x16-khong-nhac.mp4"

        run([
            *remotion, "render", "src/index.ts", "Episode-9x16", pic,
            "--frames", f"{sf}-{ef}",
            "--concurrency", str(args.concurrency), "--scale", str(args.scale),
            "--muted", "--codec", "h264", "--crf", "18",
        ], cwd=STUDIO)

        # Mux already two-pass linear normalized (-14.5 LUFS) Audio 01 + gentle music directly — ZERO double-loudnorm pumping!
        for wav_src, out_mp4 in ((mix_wav, out_mix), (nomusic_wav, out_nm)):
            run([
                ffmpeg, "-y", "-loglevel", "error",
                "-i", pic, "-ss", f"{start_s:.4f}", "-i", wav_src, "-t", f"{dur_s:.4f}",
                "-map", "0:v:0", "-map", "1:a:0",
                "-c:v", "copy",
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
                out_mp4,
            ])
        pic.unlink(missing_ok=True)

        clip_chunks = [ch for b in c_beats for ch in b.get("chunks", [])]
        write_srt(clip_chunks, exports / f"{clip['id']}-9x16.srt", offset=start_s)
        shorts_manifest.append({
            "id": clip["id"],
            "title": clip.get("title", ""),
            "parent_episode_id": clip.get("parent_episode_id"),
            "source_type": clip.get("source_type", "longform_derived"),
            "startSec": round(start_s, 3),
            "durationSec": round(dur_s, 3),
            "fileMix": out_mix.name,
            "fileNoMusic": out_nm.name,
        })

    (exports / "shorts_manifest.json").write_text(json.dumps(shorts_manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    # Automated QA Gate + Contact Sheets
    emit_progress("qa_gate", 90, "Running automated QA gate and generating contact sheets")
    tl_path = ep_dir / "generated" / "timeline.json"
    if master_mp4.is_file():
        qa_outputs.append(run_qa(master_mp4, tl_path, target_lufs=float(episode.get("targetLufs", -15.5)), is_short=False))
    for sm in shorts_manifest:
        sp = exports / sm["fileMix"]
        if sp.is_file():
            qa_outputs.append(run_qa(sp, tl_path, target_lufs=float(episode.get("targetLufs", -14.5)), is_short=True))

    qa_summary = {
        "slug": slug,
        "episode_id": episode.get("id", slug),
        "passed": all(q["passed"] for q in qa_outputs) if qa_outputs else False,
        "cover_16x9": str(cover_16) if cover_16.is_file() else None,
        "cover_9x16": str(cover_9) if cover_9.is_file() else None,
        "reports": qa_outputs,
    }
    (exports / "qa_summary.json").write_text(json.dumps(qa_summary, ensure_ascii=False, indent=2), encoding="utf-8")
    emit_progress("completed", 100, f"Finished {slug} (QA passed={qa_summary['passed']})")


if __name__ == "__main__":
    main()
