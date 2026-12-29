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

from ep_paths import resolve_episode_dir
from title_sanitizer import clean_filename, clean_viewer_title
from qa_zero_repeat import validate_zero_repeat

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
VI_CHANNELS = {"vn-geo", "vn-history", "vn-sport", "vn-teardown", "vn-lit"}
GEO_HIST_CHANNELS = {"global-geo", "vn-geo", "vn-history", "global-history"}


def get_wav_duration(wav_path: Path) -> float:
    with wave.open(str(wav_path), "rb") as wf:
        return wf.getnframes() / float(wf.getframerate() or 48000)


def normalize_bundle_v6(raw: dict[str, Any], slug: str) -> dict[str, Any]:
    channel = str(raw.get("channel") or "global-geo").strip().lower()
    ep_id = str(raw.get("episodeId") or raw.get("id") or slug.upper()).strip()
    title = clean_viewer_title(str(raw.get("title") or ep_id).strip()) or str(raw.get("title") or slug).strip()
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
            "headline": clean_viewer_title(str(b.get("headline") or title)),
        }
        for opt_key in (
            "chapter",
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
                if opt_key in ("chapter", "kicker") and isinstance(b[opt_key], str):
                    beat_out[opt_key] = clean_viewer_title(b[opt_key])
                else:
                    beat_out[opt_key] = b[opt_key]
        beats.append(beat_out)
        cursor = beat_out["startFrame"] + dur

    return {
        "channel": channel,
        "episodeId": ep_id,
        "title": title,
        "subtitle": clean_viewer_title(str(raw.get("subtitle") or "")),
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
            # Creator-approved Edge Neural voices (EN-01 Andrew, EN-02 Brian, EN-03 Ryan) with Kokoro offline fallback
            try:
                cmd = [sys.executable, str(PIPELINE_DIR / "tts_edge_v6.py"), slug]
                subprocess.run(cmd, cwd=str(ROOT), check=True)
            except Exception as exc:
                print(f"[WARN] Edge Neural TTS failed ({exc}), falling back to local Kokoro-82M...")
                voice = EN_VOICE_MAP[channel]
                cmd = [sys.executable, str(PIPELINE_DIR / "tts_kokoro.py"), slug, "--voice", voice]
                subprocess.run(cmd, cwd=str(ROOT), check=True)
            out_wav = audio_dir / f"voice_{slug}.wav"
            shutil.copy2(out_wav, target_wav)
        elif channel == "vn-history":
            # Dignified documentary baritone with natural sentence pauses
            cmd = [
                sys.executable,
                str(PIPELINE_DIR / "tts_vieneu.py"),
                slug,
                "--out",
                "narration.wav",
                "--voice",
                "Minh Đức",
                "--speed",
                "1.04",
                "--cinema-eq",
            ]
            subprocess.run(cmd, cwd=str(ROOT), check=True)
        elif channel in {"vn-geo", "vn-lit"}:
            # Warm Bò Học Tâm Lý professor voice (brisk for Geo, calmer literary essay pace for Lit)
            spd = "1.05" if channel == "vn-lit" else "1.12"
            cmd = [
                sys.executable,
                str(PIPELINE_DIR / "tts_vieneu.py"),
                slug,
                "--out",
                "narration.wav",
                "--ref",
                str(VOICE_REF_BHTL),
                "--speed",
                spd,
            ]
            subprocess.run(cmd, cwd=str(ROOT), check=True)
        elif channel in {"vn-sport", "vn-teardown"}:
            # Energetic natural creator voice ('Hải Đăng' / Loc Cao style) — measured pace so tactical & teardown insights breathe
            spd = "1.10" if channel == "vn-sport" else "1.12"
            pitch = "1.02" if channel == "vn-sport" else "1.025"
            cmd = [
                sys.executable,
                str(PIPELINE_DIR / "tts_vieneu.py"),
                slug,
                "--out",
                "narration.wav",
                "--voice",
                "Hải Đăng",
                "--speed",
                spd,
                "--pitch",
                pitch,
            ]
            subprocess.run(cmd, cwd=str(ROOT), check=True)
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
    tail_pad_sec = 0.85
    fps = int(bundle.get("fps") or 30)
    total_frames = max(60, math.ceil((dur_sec + tail_pad_sec) * fps))
    beats = bundle["beats"]

    # Prefer exact TTS segment timings (aggregating multi-sentence chunks per beat_idx!)
    seg_path = ep_dir / "generated" / "tts_segments.json"
    beat_spans: dict[int, dict[str, Any]] = {}
    if seg_path.is_file():
        try:
            for seg in json.loads(seg_path.read_text(encoding="utf-8")):
                bi = int(seg.get("beat_idx", -1))
                if bi < 0:
                    continue
                st = float(seg.get("start", 0.0))
                en = float(seg.get("end", st + float(seg.get("duration", 0.5)))) + float(seg.get("pause_after", 0.0))
                if bi not in beat_spans:
                    beat_spans[bi] = {"start": st, "end": en, "wordTimings": seg.get("wordTimings")}
                else:
                    beat_spans[bi]["start"] = min(beat_spans[bi]["start"], st)
                    beat_spans[bi]["end"] = max(beat_spans[bi]["end"], en)
        except Exception:
            beat_spans = {}

    if len(beat_spans) == len(beats):
        cursor = 0
        for i, b in enumerate(beats):
            sp = beat_spans[i]
            end_f = total_frames if i == len(beats) - 1 else max(cursor + 30, min(total_frames - 30 * (len(beats) - 1 - i), round(sp["end"] * fps)))
            bf = max(30, end_f - cursor)
            b["startFrame"] = cursor
            b["durationFrames"] = bf
            if sp.get("wordTimings"):
                b["wordTimings"] = sp["wordTimings"]
            cursor += bf
        bundle["totalFrames"] = cursor
    else:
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

    # Generate aligned contextual SFX + ultra-subtle channel-tailored BGM AFTER beat alignment
    subprocess.run(
        [sys.executable, str(PIPELINE_DIR / "sfx_geo_history_v5.py"), str(aligned_json)],
        cwd=str(ROOT),
        check=True,
    )
    sfx_wav = aligned_json.parent / "audio" / "sfx_v5.wav"
    bgm_wav = aligned_json.parent / "audio" / "bgm_v7.wav"
    if not sfx_wav.is_file():
        shutil.copy2(voice_wav, final_wav)
        return final_wav

    fade_start = max(0.0, dur_sec + 0.10)
    if bgm_wav.is_file():
        # Mix voice (1.0) + ultra-subtle ducked BGM (-27 dB feel) + crisp Shorts SFX (0.34) + 0.85s glide-out tail -> -14 LUFS
        bgm_vol = 0.085 if "history" in str(bundle.get("channel") or "") else 0.11
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-i",
                str(voice_wav),
                "-i",
                str(sfx_wav),
                "-i",
                str(bgm_wav),
                "-filter_complex",
                (
                    f"[0:a]apad=pad_dur=0.85,asplit=2[v_mix][v_sc];"
                    f"[2:a]volume={bgm_vol:.3f}[bgm_low];"
                    f"[bgm_low][v_sc]sidechaincompress=threshold=0.04:ratio=3.5:attack=40:release=420[bgm_duck];"
                    f"[1:a]volume=0.34[s];"
                    f"[v_mix][s][bgm_duck]amix=inputs=3:duration=first:dropout_transition=2:normalize=0,"
                    f"loudnorm=I=-14.0:TP=-1.0:LRA=7,"
                    f"afade=t=out:st={fade_start:.2f}:d=0.75[out]"
                ),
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
    else:
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-i",
                str(voice_wav),
                "-i",
                str(sfx_wav),
                "-filter_complex",
                (
                    f"[0:a]apad=pad_dur=0.85,volume=1.0[v];"
                    f"[1:a]volume=0.34[s];"
                    f"[v][s]amix=inputs=2:duration=first:dropout_transition=2:normalize=0,"
                    f"loudnorm=I=-14.0:TP=-1.0:LRA=7,"
                    f"afade=t=out:st={fade_start:.2f}:d=0.75[out]"
                ),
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
    beats = bundle.get("beats") or []
    has_chapters = any(str(b.get("chapter") or "").strip() for b in beats)
    lines: list[str] = []
    if has_chapters:
        last_ch: str | None = None
        for idx, b in enumerate(beats):
            ch = str(b.get("chapter") or b.get("headline") or "").strip()
            if not ch or ch == last_ch:
                continue
            sec = 0 if idx == 0 else int(b["startFrame"] / fps)
            mm, ss = divmod(sec, 60)
            lines.append(f"{mm:02d}:{ss:02d} {ch}")
            last_ch = ch
    else:
        for b in beats:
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
    is_dual: bool = False,
) -> None:
    comp_id = "ShowrunnerLong16x9" if mode == "long16x9" else "ShowrunnerShort9x16"
    suffix = "16x9" if mode == "long16x9" else "9x16"
    clean_base = clean_filename(clean_viewer_title(str(bundle.get("title") or slug)))
    tag = " (9x16)" if (is_dual and mode == "short9x16") else ""
    out_mp4 = out_dir / f"{clean_base}{tag}.mp4"
    npx = "npx.cmd" if sys.platform == "win32" else "npx"

    props_payload = {"bundle": bundle, "mode": mode, "noMusic": False}
    props_path.write_text(json.dumps(props_payload, ensure_ascii=False), encoding="utf-8")

    # Resilient concurrency attempts with generous timeout for Chrome font/tile loads
    attempts = [min(max(1, concurrency), 4)]
    if attempts[0] > 2:
        attempts.append(2)
    last_err: Exception | None = None
    for idx, conc in enumerate(attempts):
        if idx > 0:
            print(f"[RETRY] Remotion render failed, retrying with --concurrency={conc}...", flush=True)
        try:
            subprocess.run(
                [
                    npx,
                    "remotion",
                    "render",
                    "src/index.ts",
                    comp_id,
                    str(out_mp4),
                    f"--props={props_path}",
                    f"--concurrency={conc}",
                    "--timeout=90000",
                ],
                cwd=str(STUDIO_DIR),
                check=True,
            )
            last_err = None
            break
        except subprocess.CalledProcessError as exc:
            last_err = exc
    if last_err is not None:
        raise last_err

    # Auto-render High-CTR Cover for ALL active Showrunner channels (Geo/History v5 + Sport v4)
    if bundle["channel"] in GEO_HIST_CHANNELS:
        cover_comp = "GeoHistoryCover-16x9" if mode == "long16x9" else "GeoHistoryCover-9x16"
    else:
        cover_comp = "ShowrunnerCoverV4-16x9" if mode == "long16x9" else "ShowrunnerCoverV4-9x16"
    cover_png = out_dir / f"{clean_base}{tag} - thumb.png"
    subprocess.run(
        [
            npx,
            "remotion",
            "still",
            "src/index.ts",
            cover_comp,
            str(cover_png),
            f"--props={props_path}",
            "--timeout=90000",
        ],
        cwd=str(STUDIO_DIR),
        check=True,
    )

    # Write clean viewer-facing publish metadata
    meta_out = {
        "title": clean_viewer_title(str(bundle.get("title") or slug)),
        "subtitle": clean_viewer_title(str(bundle.get("subtitle") or "")),
        "channel": bundle.get("channel"),
        "format": "long" if mode == "long16x9" else "short",
        "videoFile": out_mp4.name,
        "thumbFile": cover_png.name,
    }
    meta_path = out_dir / ("publish_meta_9x16.json" if (is_dual and mode == "short9x16") else "publish_meta.json")
    meta_path.write_text(json.dumps(meta_out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Remove legacy slug/ID-prefixed duplicates if present
    for legacy in (out_dir / f"{slug}-{suffix}.mp4", out_dir / f"{slug}-cover-{suffix}.png"):
        if legacy.is_file() and legacy.resolve() != out_mp4.resolve() and legacy.resolve() != cover_png.resolve():
            legacy.unlink(missing_ok=True)
            print(f"[CLEAN] Removed legacy file: {legacy.name}", flush=True)


def main() -> int:
    parser = argparse.ArgumentParser(description="Media Factory v6 Unified Broadcast Renderer")
    parser.add_argument("slug", help="Episode folder slug inside episodes/")
    parser.add_argument("--mode", choices=["short9x16", "long16x9", "dual"], default="short9x16")
    parser.add_argument("--concurrency", type=int, default=6)
    parser.add_argument("--skip-tts", action="store_true")
    parser.add_argument("--no-sfx", action="store_true")
    parser.add_argument("--force", action="store_true", help="Override active multi-machine lock or already-published block")
    parser.add_argument("--no-ledger", action="store_true", help="Emergency offline escape hatch: skip Supabase production ledger check-in")
    args = parser.parse_args()

    ep_dir = resolve_episode_dir(args.slug)
    ep_json = ep_dir / "episode.json"
    if not ep_json.is_file():
        print(f"Missing episode.json: {ep_json}")
        return 2

    # 1. Enforce strict channel isolation QA Gate before rendering
    subprocess.run([sys.executable, str(PIPELINE_DIR / "qa_gate_v5.py"), str(ep_json)], cwd=str(ROOT), check=True)

    raw = json.loads(ep_json.read_text(encoding="utf-8"))
    if args.mode in ("long16x9", "dual"):
        zr_errors = validate_zero_repeat(raw, ep_dir=ep_dir)
        if zr_errors:
            print(f"ZERO-REPEAT QA FAILED ({len(zr_errors)} issue(s)):", file=sys.stderr)
            for ze in zr_errors[:25]:
                print(f"  [REPEAT] {ze}", file=sys.stderr)
            return 1
    # Auto-prefetch Esri shaded relief tiles for geo/battle map beats if missing
    _map_mods = {"GeoMapV5", "TacticalMap", "VietnamMap", "TacticalBattleV5", "MapLibre3DFlyover"}
    _needs_relief = False
    for _b in raw.get("beats") or []:
        _vp = _b.get("visualProps") or {}
        if _b.get("visual_module") in _map_mods and _vp.get("projection") != "orthographic":
            _rsrc = (_vp.get("reliefMap") or {}).get("src") if isinstance(_vp.get("reliefMap"), dict) else None
            if not _rsrc or not (STUDIO_DIR / "public" / str(_rsrc).lstrip("/")).is_file():
                _needs_relief = True
                break
    if _needs_relief:
        print(f"[{ep_dir.name}] Prefetching Esri relief map tiles...", flush=True)
        _rf = subprocess.run(
            [sys.executable, str(PIPELINE_DIR / "fetch_relief_tiles_v6.py"), ep_dir.name],
            cwd=str(ROOT),
            check=False,
        )
        if _rf.returncode != 0:
            print(f"[WARN] fetch_relief_tiles_v6 returned {_rf.returncode}; continuing with vector/offline map.", flush=True)
        else:
            raw = json.loads(ep_json.read_text(encoding="utf-8"))

    bundle = normalize_bundle_v6(raw, args.slug)

    from production_ledger import canonical_episode_id, production_guard

    _ep_canon = canonical_episode_id(str(raw.get("id") or ep_dir.name), ep_dir=ep_dir)
    _rel_ep = ep_json.relative_to(ROOT).as_posix() if ep_json.is_relative_to(ROOT) else str(ep_json)
    with production_guard(
        _ep_canon,
        "render",
        channel=str(bundle.get("channel") or "vn-history"),
        format_type=args.mode,
        title=str(bundle.get("title") or ep_dir.name),
        slug=ep_dir.name,
        script_git_path=_rel_ep,
        force=args.force,
        disabled=args.no_ledger,
    ) as _checkin:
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
        is_dual = args.mode == "dual"
        try:
            for m in modes:
                render_target(args.slug, bundle, m, out_dir, args.concurrency, props_path, is_dual=is_dual)
        finally:
            pub_audio.unlink(missing_ok=True)

        _checkin["new_status"] = "qa_review"
        _checkin["note"] = f"Showrunner v6 rendered ({args.mode})"

    print(f"RENDER V6 COMPLETE: {out_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
