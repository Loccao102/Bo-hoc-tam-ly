#!/usr/bin/env python3
"""Render any Remotion V4 Showrunner Short (9:16) episode to MP4 + thumbnail still.

Usage:
    python pipeline/render_v4_short.py <slug> [--concurrency 6] [--skip-tts] [--no-music]
"""
from __future__ import annotations

import argparse
from ep_paths import resolve_episode_dir
import asyncio
import json
import math
import os
import re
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

EN_CHANNELS = {"global-biz", "global-geo", "global-history"}
VI_CHANNELS = {"vn-teardown", "vn-history", "vn-sport", "vn-geo"}


def sanitize_filename(name: str) -> str:
    cleaned = re.sub(r'[<>:"/\\|?*\r\n]+', " ", name or "").strip()
    cleaned = re.sub(r"\s+", " ", cleaned)
    return cleaned[:90].strip(" .") or "episode"


def get_wav_duration(wav_path: Path) -> float:
    with wave.open(str(wav_path), "rb") as wf:
        frames = wf.getnframes()
        rate = wf.getframerate()
        return frames / float(rate or 48000)


def normalize_bundle(raw: dict[str, Any], slug: str) -> dict[str, Any]:
    channel = str(raw.get("channel") or "global-biz").strip().lower()
    ep_id = str(raw.get("episodeId") or raw.get("id") or slug.upper()).strip()
    title = str(raw.get("title") or ep_id).strip()
    fps = int(raw.get("fps") or 30)
    raw_beats = raw.get("beats") or []

    beats: list[dict[str, Any]] = []
    cursor = 0
    for idx, b in enumerate(raw_beats):
        narration = str(b.get("narration") or b.get("say") or b.get("sayTts") or "").strip()
        dur = int(b.get("durationFrames") or 90)
        beat_out = {
            "id": str(b.get("id") or f"b{idx + 1}"),
            "startFrame": int(b.get("startFrame", cursor)),
            "durationFrames": max(30, dur),
            "visual_module": str(b.get("visual_module") or "KenBurnsPhoto"),
            "headline": str(b.get("headline") or title),
        }
        if b.get("kicker"):
            beat_out["kicker"] = str(b["kicker"])
        if narration:
            beat_out["narration"] = narration
        if b.get("keypoints"):
            beat_out["keypoints"] = [str(k) for k in b["keypoints"]]
        if b.get("statCallout"):
            beat_out["statCallout"] = str(b["statCallout"])
        if b.get("cow_mood"):
            beat_out["cow_mood"] = str(b["cow_mood"])
        if b.get("asset_path"):
            beat_out["asset_path"] = str(b["asset_path"])
        if b.get("source_credit"):
            beat_out["source_credit"] = str(b["source_credit"])
        if isinstance(b.get("visualProps"), dict):
            beat_out["visualProps"] = b["visualProps"]
        beats.append(beat_out)
        cursor += beat_out["durationFrames"]

    return {
        "channel": channel,
        "episodeId": ep_id,
        "title": title,
        "subtitle": str(raw.get("subtitle") or ""),
        "fps": fps,
        "totalFrames": max(30, int(raw.get("totalFrames") or cursor or 90)),
        "beats": beats,
    }


def _generate_edge_tts_wav(text: str, voice: str, out_wav: Path) -> bool:
    try:
        import edge_tts  # type: ignore

        tmp_mp3 = out_wav.with_suffix(".tmp.mp3")

        async def _run() -> None:
            comm = edge_tts.Communicate(text, voice=voice)
            await comm.save(str(tmp_mp3))

        asyncio.run(_run())
        cmd = [
            "ffmpeg",
            "-y",
            "-i",
            str(tmp_mp3),
            "-ar",
            "48000",
            "-ac",
            "1",
            "-c:a",
            "pcm_s16le",
            str(out_wav),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if tmp_mp3.exists():
            tmp_mp3.unlink()
        return res.returncode == 0 and out_wav.is_file() and out_wav.stat().st_size > 1000
    except Exception as exc:
        print(f"[render_v4_short] edge-tts fallback failed: {exc}", flush=True)
        return False


def _generate_sapi_wav(text: str, out_wav: Path) -> bool:
    try:
        safe_txt = text.replace("'", "''").replace("\n", " ")
        ps = (
            "Add-Type -AssemblyName System.Speech; "
            "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
            f"$s.SetOutputToWaveFile('{str(out_wav)}'); "
            f"$s.Speak('{safe_txt}'); "
            "$s.Dispose();"
        )
        res = subprocess.run(["powershell", "-NoProfile", "-Command", ps], capture_output=True, text=True)
        return res.returncode == 0 and out_wav.is_file() and out_wav.stat().st_size > 1000
    except Exception as exc:
        print(f"[render_v4_short] Windows SAPI fallback failed: {exc}", flush=True)
        return False


def generate_tts_audio(slug: str, ep_dir: Path, raw_ep: dict[str, Any], channel: str) -> Path:
    audio_dir = ep_dir / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    target_wav = audio_dir / "narration.wav"
    ep_json = ep_dir / "episode.json"

    # Temporarily ensure each beat has a `say` field so tts_kokoro.py / tts_vieneu.py can read it
    orig_bytes = ep_json.read_bytes()
    patched = json.loads(orig_bytes.decode("utf-8"))
    needs_patch = False
    for b in patched.get("beats", []):
        if not (b.get("sayTts") or b.get("say")):
            text_val = (b.get("narration") or b.get("headline") or "").strip()
            if text_val:
                b["say"] = text_val
                needs_patch = True

    if needs_patch:
        ep_json.write_text(json.dumps(patched, ensure_ascii=False, indent=2), encoding="utf-8")

    try:
        if channel in EN_CHANNELS:
            voice = "am_michael" if channel == "global-geo" else "am_adam"
            cmd = [sys.executable, str(PIPELINE_DIR / "tts_kokoro.py"), slug, "--voice", voice]
            print(f"[render_v4_short] Running Kokoro-82M TTS: {' '.join(cmd)}", flush=True)
            res = subprocess.run(cmd, cwd=str(ROOT))
            kokoro_wav = audio_dir / f"voice_{slug}.wav"
            if res.returncode == 0 and kokoro_wav.is_file():
                shutil.copy2(kokoro_wav, target_wav)
                return target_wav
            print("[render_v4_short] Kokoro failed, trying edge-tts (en-US-AndrewNeural)...", flush=True)
            full_text = " ".join(
                str(b.get("say") or b.get("narration") or b.get("headline") or "").strip()
                for b in patched.get("beats", [])
            )
            if _generate_edge_tts_wav(full_text, "en-US-AndrewNeural", target_wav):
                return target_wav
            print("[render_v4_short] Trying Windows SAPI fallback...", flush=True)
            if _generate_sapi_wav(full_text, target_wav):
                return target_wav
            raise RuntimeError("All EN TTS backends failed")
        else:
            ref_wav = VOICE_REF_LOCCAO if channel == "vn-sport" else VOICE_REF_BHTL
            cmd = [
                sys.executable,
                str(PIPELINE_DIR / "tts_vieneu.py"),
                slug,
                "--out",
                "narration.wav",
            ]
            if ref_wav.is_file():
                cmd.extend(["--ref", str(ref_wav)])
            print(f"[render_v4_short] Running VieNeu-TTS: {' '.join(cmd)}", flush=True)
            res = subprocess.run(cmd, cwd=str(ROOT))
            if res.returncode == 0 and target_wav.is_file():
                return target_wav
            print("[render_v4_short] VieNeu-TTS failed, trying edge-tts (vi-VN-NamMinhNeural)...", flush=True)
            full_text = " ".join(
                str(b.get("say") or b.get("narration") or b.get("headline") or "").strip()
                for b in patched.get("beats", [])
            )
            if _generate_edge_tts_wav(full_text, "vi-VN-NamMinhNeural", target_wav):
                return target_wav
            raise RuntimeError("All VI TTS backends failed")
    finally:
        if needs_patch:
            ep_json.write_bytes(orig_bytes)


def align_beats_to_audio(
    bundle: dict[str, Any],
    duration_sec: float,
    segments_json: Path,
) -> dict[str, Any]:
    fps = int(bundle.get("fps") or 30)
    total_frames = max(60, math.ceil(duration_sec * fps))
    beats = bundle["beats"]
    if not beats:
        bundle["totalFrames"] = total_frames
        return bundle

    # Prefer exact per-beat timing from tts_segments.json if available
    if segments_json.is_file():
        try:
            segs = json.loads(segments_json.read_text(encoding="utf-8"))
            beat_bounds: dict[int, list[float]] = {}
            for s in segs:
                bi = int(s.get("beat_idx", -1))
                if 0 <= bi < len(beats):
                    st = float(s.get("start", 0.0))
                    en = float(s.get("end", st + 1.0)) + float(s.get("pause_after", 0.0))
                    if bi not in beat_bounds:
                        beat_bounds[bi] = [st, en]
                    else:
                        beat_bounds[bi][0] = min(beat_bounds[bi][0], st)
                        beat_bounds[bi][1] = max(beat_bounds[bi][1], en)
            if len(beat_bounds) == len(beats):
                cursor = 0
                for idx, b in enumerate(beats):
                    st, en = beat_bounds[idx]
                    end_f = total_frames if idx == len(beats) - 1 else max(cursor + 15, min(total_frames - 15 * (len(beats) - 1 - idx), round(en * fps)))
                    b["startFrame"] = cursor
                    b["durationFrames"] = max(15, end_f - cursor)
                    cursor = end_f
                bundle["totalFrames"] = cursor
                return bundle
        except Exception as exc:
            print(f"[render_v4_short] Could not use tts_segments.json, falling back to proportional timing: {exc}")

    # Proportional timing by text weight
    weights = [
        max(12, len((b.get("narration") or b.get("headline") or "").strip()))
        for b in beats
    ]
    weight_sum = float(sum(weights))
    cursor = 0
    for idx, (b, w) in enumerate(zip(beats, weights)):
        if idx == len(beats) - 1:
            dur = max(15, total_frames - cursor)
        else:
            dur = max(24, round((w / weight_sum) * total_frames))
            remaining_min = 24 * (len(beats) - 1 - idx)
            if cursor + dur > total_frames - remaining_min:
                dur = max(15, total_frames - remaining_min - cursor)
        b["startFrame"] = cursor
        b["durationFrames"] = dur
        cursor += dur

    bundle["totalFrames"] = cursor
    return bundle


def main() -> None:
    parser = argparse.ArgumentParser(description="Render a V4 Showrunner Short (9:16) to MP4 + thumbnail still.")
    parser.add_argument("slug", help="Episode folder slug inside episodes/")
    parser.add_argument("--composition", default="ShowrunnerShort9x16", help="Remotion composition ID")
    parser.add_argument("--mode", default="short9x16", choices=["short9x16", "long16x9"])
    parser.add_argument("--concurrency", type=int, default=6, help="Remotion render concurrency")
    parser.add_argument("--skip-tts", action="store_true", help="Reuse existing audio/narration.wav if present")
    parser.add_argument("--no-music", action="store_true", help="Set noMusic prop to true")
    parser.add_argument("--thumb-frame", type=int, default=450, help="Frame index for thumbnail still")
    args = parser.parse_args()

    ep_dir = resolve_episode_dir(args.slug)
    ep_json = ep_dir / "episode.json"
    if not ep_json.is_file():
        raise FileNotFoundError(f"Episode JSON not found: {ep_json}")

    raw_ep = json.loads(ep_json.read_text(encoding="utf-8"))
    bundle = normalize_bundle(raw_ep, args.slug)
    channel = bundle["channel"]

    # 1. Generate or reuse TTS audio
    narration_wav = ep_dir / "audio" / "narration.wav"
    if args.skip_tts and narration_wav.is_file():
        print(f"[render_v4_short] Reusing existing audio: {narration_wav}", flush=True)
    else:
        narration_wav = generate_tts_audio(args.slug, ep_dir, raw_ep, channel)

    # 2. Measure duration & align beats
    duration_sec = get_wav_duration(narration_wav)
    print(f"[render_v4_short] Audio duration: {duration_sec:.2f}s ({len(bundle['beats'])} beats)", flush=True)
    segments_json = ep_dir / "generated" / "tts_segments.json"
    bundle = align_beats_to_audio(bundle, duration_sec, segments_json)

    # 3. Copy audio into studio/public/audio/<slug>.wav
    public_audio_dir = STUDIO_DIR / "public" / "audio"
    public_audio_dir.mkdir(parents=True, exist_ok=True)
    public_wav = public_audio_dir / f"{args.slug}.wav"
    shutil.copy2(narration_wav, public_wav)
    bundle["audioFile"] = f"audio/{args.slug}.wav"
    bundle["audioNoMusicFile"] = f"audio/{args.slug}.wav"

    # 4. Write Remotion props JSON
    gen_dir = ep_dir / "generated"
    gen_dir.mkdir(parents=True, exist_ok=True)
    props_path = gen_dir / "render_props.json"
    props_payload = {
        "bundle": bundle,
        "mode": args.mode,
        "noMusic": args.no_music,
    }
    props_path.write_text(json.dumps(props_payload, ensure_ascii=False, indent=2), encoding="utf-8")

    # 5. Render MP4 & Thumbnail Still via Remotion CLI
    exports_dir = ep_dir / "exports"
    exports_dir.mkdir(parents=True, exist_ok=True)
    safe_title = sanitize_filename(bundle["title"])
    base_name = f"{bundle['episodeId']} - {safe_title}"
    out_mp4 = exports_dir / f"{base_name}.mp4"
    out_thumb = exports_dir / f"{base_name}_thumb.png"

    npx_bin = "npx.cmd" if os.name == "nt" else "npx"
    render_cmd = [
        npx_bin,
        "remotion",
        "render",
        "src/index.ts",
        args.composition,
        str(out_mp4),
        f"--props={props_path}",
        f"--concurrency={args.concurrency}",
        f"--frames=0-{max(1, bundle['totalFrames'] - 1)}",
    ]
    print(f"[render_v4_short] Rendering MP4 -> {out_mp4}", flush=True)
    res = subprocess.run(render_cmd, cwd=str(STUDIO_DIR))
    if res.returncode != 0 or not out_mp4.is_file():
        raise RuntimeError(f"Remotion render failed with exit code {res.returncode}")

    thumb_frame = min(max(0, args.thumb_frame), max(0, bundle["totalFrames"] - 1))
    still_cmd = [
        npx_bin,
        "remotion",
        "still",
        "src/index.ts",
        args.composition,
        str(out_thumb),
        f"--props={props_path}",
        f"--frame={thumb_frame}",
    ]
    print(f"[render_v4_short] Rendering Thumbnail -> {out_thumb}", flush=True)
    subprocess.run(still_cmd, cwd=str(STUDIO_DIR))

    mp4_mb = out_mp4.stat().st_size / (1024 * 1024)
    thumb_kb = out_thumb.stat().st_size / 1024 if out_thumb.is_file() else 0.0
    print(
        f"[render_v4_short] DONE | {bundle['episodeId']} | "
        f"MP4={out_mp4} ({mp4_mb:.2f} MB) | THUMB={out_thumb} ({thumb_kb:.1f} KB)",
        flush=True,
    )


if __name__ == "__main__":
    main()
