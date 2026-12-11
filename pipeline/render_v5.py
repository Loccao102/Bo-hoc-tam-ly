#!/usr/bin/env python3
"""Unified Broadcast Render Pipeline v6 (Short 9:16 + Long 16:9 + Dual + Auto SFX + High-CTR Cover).

Fixes all v4 pipeline gaps for Geo & History channels (and supports all 7 expansion channels):
  1. Runs strict pre-render qa_gate_v5.py isolation check before wasting compute.
  2. Routes per-channel isolated voices (Kokoro bm_george/bm_lewis/am_michael + VieNeu refs).
  3. Preserves cutout_path, highlight_words, and wordTimings in normalize_bundle().
  4. Runs sfx_geo_history_v5.py AFTER TTS beat alignment and mixes via FFmpeg amix + -14 LUFS loudnorm.
  5. Auto-renders High-CTR GeoHistoryCover-9x16 / GeoHistoryCover-16x9 stills & chapters.txt.

Usage:
  python pipeline/render_v5.py <slug> --mode short9x16 --concurrency 6
  python pipeline/render_v5.py <slug> --mode long16x9 --concurrency 6
  python pipeline/render_v5.py <slug> --mode dual --concurrency 6
"""
from __future__ import annotations

import argparse
import json
import math
import shutil
import subprocess
import sys
import wave
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
STUDIO_DIR = ROOT / "studio"
PIPELINE_DIR = ROOT / "pipeline"
VOICE_REF_BHTL = ROOT / "assets" / "voice_ref" / "bo_hoc_tam_ly_ref.wav"
VOICE_REF_LOCCAO = ROOT / "assets" / "voice_ref" / "loc_cao_ref.wav"

EN_VOICE_MAP = {
    "global-geo": "bm_george",
    "global-history": "bm_lewis",
    "global-biz": "am_michael",
}
VI_CHANNELS = {"vn-geo", "vn-history", "vn-sport", "vn-teardown"}
GEO_HIST_CHANNELS = {"global-geo", "vn-geo", "vn-history", "global-history"}


def get_wav_duration(wav_path: Path) -> float:
    with wave.open(str(wav_path), "rb") as wf:
        return wf.getnframes() / float(wf.getframerate() or 48000)


def normalize_bundle_v6(raw: dict[str, Any], slug: str) -> dict[str, Any]:
    channel = str(raw.get("channel") or "global-geo").strip().lower()
    ep_id = str(raw.get("episodeId") or raw.get("id") or slug.upper()).strip()
    title = str(raw.get("title") or ep_id).strip()
    fps = int(raw.get("fps") or 30)
    beats: list[dict[str, Any]] = []
    cursor = 0
    for idx, b in enumerate(raw.get("beats") or []):
        dur = max(30, int(b.get("durationFrames") or 120))
        beat_out: dict[str, Any] = {
            "id": str(b.get("id") or f"b{idx + 1:02d}"),
            "startFrame": int(b.get("startFrame", cursor)),
            "durationFrames": dur,
            "visual_module": str(b.get("visual_module") or "GeoMapV5"),
            "headline": str(b.get("headline") or title),
        }
        for opt_key in (
            "kicker",
            "narration",
            "keypoints",
            "statCallout",
            "cow_mood",
            "asset_path",
            "cutout_path",
            "source_credit",
            "highlight_words",
            "wordTimings",
            "visualProps",
        ):
            if b.get(opt_key) is not None:
                beat_out[opt_key] = b[opt_key]
        beats.append(beat_out)
        cursor = beat_out["startFrame"] + dur

    return {
        "channel": channel,
        "episodeId": ep_id,
        "title": title,
        "subtitle": str(raw.get("subtitle") or ""),
        "fps": fps,
        "totalFrames": max(cursor, int(raw.get("totalFrames") or cursor or 90)),
        "beats": beats,
    }


def generate_voice(slug: str, ep_dir: Path, channel: str) -> Path:
    audio_dir = ep_dir / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    target_wav = audio_dir / "narration.wav"
    ep_json = ep_dir / "episode.json"

    orig_bytes = ep_json.read_bytes()
    patched = json.loads(orig_bytes.decode("utf-8"))
    dirty = False
    for b in patched.get("beats") or []:
        if not (b.get("sayTts") or b.get("say")):
            txt = str(b.get("narration") or b.get("headline") or "").strip()
            if txt:
                b["say"] = txt
                dirty = True
    if dirty:
        ep_json.write_text(json.dumps(patched, ensure_ascii=False, indent=2), encoding="utf-8")

    try:
        if channel in EN_VOICE_MAP:
            voice = EN_VOICE_MAP[channel]
            cmd = [sys.executable, str(PIPELINE_DIR / "tts_kokoro.py"), slug, "--voice", voice]
            subprocess.run(cmd, cwd=str(ROOT), check=True)
            out_wav = audio_dir / f"voice_{slug}.wav"
            shutil.copy2(out_wav, target_wav)
        else:
            ref = VOICE_REF_LOCCAO if channel == "vn-sport" else VOICE_REF_BHTL
            cmd = [sys.executable, str(PIPELINE_DIR / "tts_vieneu.py"), slug, "--out", "narration.wav"]
            if ref.is_file():
                cmd.extend(["--ref", str(ref)])
            subprocess.run(cmd, cwd=str(ROOT), check=True)
        return target_wav
    finally:
        if dirty:
            ep_json.write_bytes(orig_bytes)


def align_and_mix_sfx(ep_dir: Path, bundle: dict[str, Any], voice_wav: Path, no_sfx: bool) -> Path:
    dur_sec = get_wav_duration(voice_wav)
    fps = int(bundle.get("fps") or 30)
    total_frames = max(60, math.ceil(dur_sec * fps))
    beats = bundle["beats"]

    # Proportional word-weighted alignment fallback if tts_segments.json not present
    weights = [max(4, len(str(b.get("narration") or b.get("headline") or "").split())) for b in beats]
    w_sum = sum(weights) or 1
    cursor = 0
    for i, b in enumerate(beats):
        bf = max(45, round((weights[i] / w_sum) * total_frames))
        if i == len(beats) - 1:
            bf = max(45, total_frames - cursor)
        b["startFrame"] = cursor
        b["durationFrames"] = bf
        cursor += bf
    bundle["totalFrames"] = cursor

    aligned_json = ep_dir / "generated" / "aligned_bundle_v6.json"
    aligned_json.parent.mkdir(parents=True, exist_ok=True)
    aligned_json.write_text(json.dumps(bundle, ensure_ascii=False, indent=2), encoding="utf-8")

    final_wav = ep_dir / "audio" / "mix_v6.wav"
    if no_sfx:
        shutil.copy2(voice_wav, final_wav)
        return final_wav

    # Generate aligned contextual SFX AFTER beat alignment
    subprocess.run(
        [sys.executable, str(PIPELINE_DIR / "sfx_geo_history_v5.py"), str(aligned_json)],
        cwd=str(ROOT),
        check=True,
    )
    sfx_wav = aligned_json.parent / "audio" / "sfx_v5.wav"
    if not sfx_wav.is_file():
        shutil.copy2(voice_wav, final_wav)
        return final_wav

    # Mix voice + aligned SFX with EBU R128 broadcast loudness (-14 LUFS)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(voice_wav),
            "-i",
            str(sfx_wav),
            "-filter_complex",
            "[0:a]volume=1.0[v];[1:a]volume=0.38[s];[v][s]amix=inputs=2:duration=first:dropout_transition=2,loudnorm=I=-14.0:TP=-1.0:LRA=7[out]",
            "-map",
            "[out]",
            "-ar",
            "48000",
            "-ac",
            "2",
            str(final_wav),
        ],
        check=True,
    )
    return final_wav


def export_chapters(bundle: dict[str, Any], out_txt: Path) -> None:
    fps = int(bundle.get("fps") or 30)
    lines = []
    for b in bundle["beats"]:
        sec = int(b["startFrame"] / fps)
        mm, ss = divmod(sec, 60)
        lines.append(f"{mm:02d}:{ss:02d} {b.get('headline', '')}")
    out_txt.write_text("\n".join(lines) + "\n", encoding="utf-8")


def render_target(
    slug: str,
    bundle: dict[str, Any],
    mode: str,
    out_dir: Path,
    concurrency: int,
    props_path: Path,
) -> None:
    comp_id = "ShowrunnerLong16x9" if mode == "long16x9" else "ShowrunnerShort9x16"
    suffix = "16x9" if mode == "long16x9" else "9x16"
    out_mp4 = out_dir / f"{slug}-{suffix}.mp4"
    npx = "npx.cmd" if sys.platform == "win32" else "npx"

    props_payload = {"bundle": bundle, "mode": mode, "noMusic": False}
    props_path.write_text(json.dumps(props_payload, ensure_ascii=False), encoding="utf-8")

    subprocess.run(
        [
            npx,
            "remotion",
            "render",
            "src/index.ts",
            comp_id,
            str(out_mp4),
            f"--props={props_path}",
            f"--concurrency={concurrency}",
        ],
        cwd=str(STUDIO_DIR),
        check=True,
    )

    # Auto-render High-CTR GeoHistoryCover for v5 Geo/History channels
    if bundle["channel"] in GEO_HIST_CHANNELS:
        cover_comp = "GeoHistoryCover-16x9" if mode == "long16x9" else "GeoHistoryCover-9x16"
        cover_png = out_dir / f"{slug}-cover-{suffix}.png"
        subprocess.run(
            [
                npx,
                "remotion",
                "still",
                "src/index.ts",
                cover_comp,
                str(cover_png),
                f"--props={props_path}",
            ],
            cwd=str(STUDIO_DIR),
            check=True,
        )


def main() -> int:
    parser = argparse.ArgumentParser(description="Media Factory v6 Unified Broadcast Renderer")
    parser.add_argument("slug", help="Episode folder slug inside episodes/")
    parser.add_argument("--mode", choices=["short9x16", "long16x9", "dual"], default="short9x16")
    parser.add_argument("--concurrency", type=int, default=6)
    parser.add_argument("--skip-tts", action="store_true")
    parser.add_argument("--no-sfx", action="store_true")
    args = parser.parse_args()

    ep_dir = ROOT / "episodes" / args.slug
    ep_json = ep_dir / "episode.json"
    if not ep_json.is_file():
        print(f"Missing episode.json: {ep_json}")
        return 2

    # 1. Enforce strict channel isolation QA Gate before rendering
    subprocess.run([sys.executable, str(PIPELINE_DIR / "qa_gate_v5.py"), str(ep_json)], cwd=str(ROOT), check=True)

    raw = json.loads(ep_json.read_text(encoding="utf-8"))
    bundle = normalize_bundle_v6(raw, args.slug)

    # 2. TTS + aligned SFX mix
    voice_wav = ep_dir / "audio" / "narration.wav"
    if not args.skip_tts or not voice_wav.is_file():
        voice_wav = generate_voice(args.slug, ep_dir, bundle["channel"])

    final_wav = align_and_mix_sfx(ep_dir, bundle, voice_wav, args.no_sfx)
    pub_audio = STUDIO_DIR / "public" / "audio" / f"{args.slug}_v6.wav"
    pub_audio.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(final_wav, pub_audio)
    bundle["audioFile"] = f"audio/{args.slug}_v6.wav"
    bundle["audioNoMusicFile"] = f"audio/{args.slug}_v6.wav"

    # 3. Render requested format(s) + covers + chapters.txt
    out_dir = ep_dir / "outputs"
    out_dir.mkdir(parents=True, exist_ok=True)
    export_chapters(bundle, out_dir / "chapters.txt")
    props_path = ep_dir / "generated" / "remotion_props_v6.json"

    modes = ["long16x9", "short9x16"] if args.mode == "dual" else [args.mode]
    for m in modes:
        render_target(args.slug, bundle, m, out_dir, args.concurrency, props_path)

    print(f"RENDER V6 COMPLETE: {out_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
