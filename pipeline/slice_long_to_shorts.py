#!/usr/bin/env python3
"""Long-First -> Auto-Slice Shorts Factory CLI for the Option A Toon Engine.

Reads a Long episode `toon.json` containing `shortSlices[]` (each slice defining
`{ id, title, hookBanner, startBeat, endBeat, ctaLine?, targetDay? }`) and:
  1. Generates `<ep_dir>/shorts/<slice_id>/toon.json` formatted for `ToonShort-9x16`
     (1080x1920), gently mapping 16:9 x-coordinates into 9:16 framing, adding
     `hookBanner`, `format: "short"`, and `longLinkText` on the final beat.
  2. When Long audio exists (`audio/narration_toon.wav` + `generated/tts_segments_toon.json`),
     slices the exact WAV segment with FFmpeg (0.08s fade in/out, ZERO re-TTS!) and shifts
     all segment timestamps cleanly to 0s.
  3. Writes `<slice_dir>/outputs/publish_meta.json` (high-CTR Short title, caption,
     pinned comment linking to Long Hub).
  4. Writes `<ep_dir>/outputs/schedule_plan.json` (7-day rollout: Day 1 = Long 16:9
     + Short #1; Days 2-7 = remaining Shorts spaced 1/day driving traffic to Long Hub).

Examples:
  python pipeline/slice_long_to_shorts.py ep/vn-lit/long/vl-l01-chi-pheo-lang-vu-dai/toon_full.json --dry-run
  python pipeline/slice_long_to_shorts.py ep/vn-lit/long/vl-l01-chi-pheo-lang-vu-dai/toon_full.json --render --slice-ids s01,s02
"""
from __future__ import annotations

import argparse
import copy
import json
import subprocess
import sys
import wave
from pathlib import Path

FPS = 30
LONG_W = 1920.0
SHORT_W = 1080.0
SCALE_X = SHORT_W / LONG_W  # 0.5625
FADE_SEC = 0.08
DEFAULT_LONG_LINK = "Xem tập full ở liên kết!"
DEFAULT_WORDS_PER_SEC = 3.1

PIPELINE_DIR = Path(__file__).resolve().parent
if str(PIPELINE_DIR) not in sys.path:
    sys.path.insert(0, str(PIPELINE_DIR))

from title_sanitizer import clean_filename, clean_link_target, clean_viewer_title


def _clamp_x(val: float, pad: float = 95.0) -> int:
    return int(round(max(pad, min(SHORT_W - pad, val))))


def _convert_beat_to_9x16(beat: dict, is_first: bool, is_last: bool, hook_banner: str, cta_line: str) -> dict:
    """Deep-copy a Long 16:9 beat and gently convert horizontal coordinates for 9:16."""
    nb = copy.deepcopy(beat)

    # Convert actors[].x gently from 1920w to 1080w
    actors = nb.get("actors")
    if isinstance(actors, list):
        for act in actors:
            if isinstance(act, dict) and isinstance(act.get("x"), (int, float)):
                act["x"] = _clamp_x(float(act["x"]) * SCALE_X, pad=110.0)
            if isinstance(act, dict) and isinstance(act.get("scale"), (int, float)):
                # Slightly tighter scale for crisp 9:16 legibility
                act["scale"] = round(min(1.05, float(act["scale"]) * 0.94), 3)

    # Convert camera.cx if explicitly set in 16:9 space
    cam = nb.get("camera")
    if isinstance(cam, dict) and isinstance(cam.get("cx"), (int, float)):
        cam["cx"] = _clamp_x(float(cam["cx"]) * SCALE_X, pad=120.0)

    # Convert FX horizontal anchors
    fx = nb.get("fx")
    if isinstance(fx, dict):
        ib = fx.get("impactBurst")
        if isinstance(ib, dict) and isinstance(ib.get("x"), (int, float)):
            ib["x"] = _clamp_x(float(ib["x"]) * SCALE_X, pad=90.0)
        dust = fx.get("dust")
        if isinstance(dust, dict) and isinstance(dust.get("x"), (int, float)):
            dust["x"] = _clamp_x(float(dust["x"]) * SCALE_X, pad=90.0)
        reactions = fx.get("reactions")
        if isinstance(reactions, list):
            for rx in reactions:
                if isinstance(rx, dict) and isinstance(rx.get("x"), (int, float)):
                    rx["x"] = _clamp_x(float(rx["x"]) * SCALE_X, pad=100.0)

    if is_first:
        nb["hookBanner"] = hook_banner
    if is_last:
        nb["longLinkText"] = cta_line or DEFAULT_LONG_LINK
        nb["ctaButtons"] = True

    return nb


def _load_segments_list(segs_path: Path) -> list[dict]:
    raw = json.loads(segs_path.read_text(encoding="utf-8"))
    if isinstance(raw, dict):
        return list(raw.get("segments") or [])
    if isinstance(raw, list):
        return raw
    return []


def _get_wav_duration(wav_path: Path) -> float:
    with wave.open(str(wav_path), "rb") as wf:
        return wf.getnframes() / float(wf.getframerate() or 48000)


def _compute_slice_time_window(
    start_idx: int,
    end_idx: int,
    total_beats: int,
    segs: list[dict],
    props_beats: list[dict] | None,
    long_wav_dur: float | None,
) -> tuple[float, float] | None:
    """Resolve exact [start_s, end_s] window for beats[start_idx..end_idx] inclusive."""
    matching = [sg for sg in segs if start_idx <= int(sg.get("beat_idx", -1)) <= end_idx]
    if matching:
        first_seg_start = min(float(sg["start"]) for sg in matching)
        last_seg_end = max(float(sg["end"]) for sg in matching)
        start_s = max(0.0, first_seg_start - 0.06)
        next_segs = [float(sg["start"]) for sg in segs if int(sg.get("beat_idx", -1)) > end_idx]
        if next_segs:
            end_s = min(min(next_segs) - 0.03, last_seg_end + 0.35)
        else:
            end_s = last_seg_end + 0.45
        if long_wav_dur is not None:
            end_s = min(long_wav_dur, end_s)
        if end_s > start_s + 0.25:
            return round(start_s, 4), round(end_s, 4)

    if props_beats and len(props_beats) == total_beats:
        start_s = float(props_beats[start_idx].get("startFrame") or 0) / float(FPS)
        eb = props_beats[end_idx]
        end_s = (float(eb.get("startFrame") or 0) + float(eb.get("durationFrames") or 0)) / float(FPS)
        if long_wav_dur is not None:
            end_s = min(long_wav_dur, end_s)
        if end_s > start_s + 0.25:
            return round(start_s, 4), round(end_s, 4)

    return None


def _slice_wav_ffmpeg(src_wav: Path, dst_wav: Path, start_s: float, end_s: float) -> float:
    """Slice WAV cleanly with 0.08s fade-in and fade-out using FFmpeg (0 re-TTS)."""
    dur = max(0.25, end_s - start_s)
    fade_out_st = max(0.0, dur - FADE_SEC)
    af = f"afade=t=in:st=0:d={FADE_SEC:.2f},afade=t=out:st={fade_out_st:.4f}:d={FADE_SEC:.2f}"
    dst_wav.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-ss", f"{start_s:.4f}",
            "-to", f"{end_s:.4f}",
            "-i", str(src_wav),
            "-af", af,
            "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le",
            str(dst_wav),
        ],
        check=True,
    )
    return _get_wav_duration(dst_wav)


def _channel_hashtags(channel: str) -> list[str]:
    if channel == "vn-history":
        return ["#lichsu", "#bohoclichsu", "#lichsuvietnam", "#shorts", "#hoathinh"]
    if channel == "vn-geo":
        return ["#dialy", "#bohocdialy", "#bandothegioi", "#shorts", "#hoathinh"]
    if channel == "vn-sport":
        return ["#bongda", "#saban90", "#huyenthoaibongda", "#shorts", "#hoathinh"]
    return ["#vanhoc", "#bohocvan", "#vanhocvietnam", "#shorts", "#hoathinh"]


def _build_short_publish_meta(
    long_bundle: dict,
    sl: dict,
    slice_id: str,
    est_dur_sec: float,
    target_day: int,
    audio_mode: str,
    cta_line: str,
) -> dict:
    channel = str(long_bundle.get("channel") or "vn-lit")
    topic = clean_viewer_title(str(long_bundle.get("shortTopic") or long_bundle.get("title") or ""), strip_style_tags=True)
    long_id = str(long_bundle.get("id") or "")
    long_title = clean_viewer_title(str(long_bundle.get("title") or topic), strip_style_tags=True)
    title = clean_viewer_title(str(sl["title"]).strip(), strip_style_tags=True)
    hook = clean_viewer_title(str(sl["hookBanner"]).strip(), strip_style_tags=True)
    tags = _channel_hashtags(channel)
    topic_tag = "#" + "".join(ch for ch in topic.lower() if ch.isalnum())

    caption = (
        f"{hook}\n\n"
        f"{title}\n"
        f"Xem trọn tập: {long_title}\n\n"
        f"{' '.join(tags + ([topic_tag] if len(topic_tag) > 2 else []))}"
    )
    pinned = (
        f"Xem trọn tập \"{long_title}\" ngay trên kênh — "
        f"bạn thấy chi tiết này thế nào? Bình luận bên dưới nhé!"
    )
    ep_id = (
        slice_id.upper()
        if slice_id.upper().startswith(long_id.upper())
        else f"{long_id}-{slice_id.upper()}"
    )
    return {
        "slice_id": slice_id,
        "episode_id": ep_id,
        "long_hub_id": long_id,
        "long_hub_title": long_title,
        "channel": channel,
        "format": "short",
        "target_day": target_day,
        "title": title,
        "short_title_variants": [
            title,
            f"{hook} | {topic}",
            f"Bí mật ít ai để ý trong {topic}: {title}",
        ],
        "hook_banner": hook,
        "caption": caption,
        "pinned_comment": pinned,
        "long_link_text": cta_line,
        "estimated_duration_sec": round(est_dur_sec, 2),
        "audio_mode": audio_mode,
        "source_credit": long_bundle.get("sourceCredit"),
    }


def _build_schedule_plan(
    long_bundle: dict,
    toon_path: Path,
    slice_entries: list[dict],
) -> dict:
    """Build 7-day rollout plan: Day 1 = Long 16:9 + Short #1; Days 2-7 = remaining Shorts 1/day."""
    long_id = str(long_bundle.get("id") or "")
    long_title = str(long_bundle.get("title") or long_id)
    max_day = max([7] + [int(e["target_day"]) for e in slice_entries])

    by_day: dict[int, list[dict]] = {d: [] for d in range(1, max_day + 1)}
    by_day[1].append({
        "day": 1,
        "slot": "primary",
        "type": "long",
        "format": "16:9",
        "composition": "ToonLong-16x9",
        "id": long_id,
        "title": long_title,
        "toon_json": str(toon_path),
        "role": "Hub video dài (nguồn traffic chính từ toàn bộ Shorts)",
    })

    for entry in sorted(slice_entries, key=lambda x: (x["target_day"], x["order"])):
        d = int(entry["target_day"])
        by_day.setdefault(d, []).append({
            "day": d,
            "slot": "funnel_short",
            "type": "short",
            "format": "9:16",
            "composition": "ToonShort-9x16",
            "id": entry["episode_id"],
            "slice_id": entry["slice_id"],
            "title": entry["title"],
            "hook_banner": entry["hook_banner"],
            "toon_json": entry["toon_json"],
            "publish_meta": entry["publish_meta"],
            "estimated_duration_sec": entry["estimated_duration_sec"],
            "audio_mode": entry["audio_mode"],
            "links_to_long_id": long_id,
        })

    days_list = [{"day": d, "items": by_day[d]} for d in range(1, max_day + 1) if by_day[d]]
    return {
        "long_hub_id": long_id,
        "long_hub_title": long_title,
        "channel": long_bundle.get("channel"),
        "rollout_strategy": "Day 1: Long 16:9 + Short #1; Days 2-7: 1 Short/day driving viewers to Long Hub",
        "total_shorts": len(slice_entries),
        "total_days": len(days_list),
        "days": days_list,
    }


def _render_short(
    slice_toon: Path,
    slice_dir: Path,
    concurrency: int,
    no_sfx: bool,
    export_shorts_dir: Path | None = None,
    clean_short_title: str = "",
) -> Path | None:
    render_script = PIPELINE_DIR / "render_toon.py"
    has_wav = (slice_dir / "audio" / "narration_toon.wav").is_file()
    out_mp4: Path | None = None
    stem = clean_filename(clean_short_title or slice_dir.name)
    if export_shorts_dir is not None:
        export_shorts_dir.mkdir(parents=True, exist_ok=True)
        out_mp4 = export_shorts_dir / f"{stem}.mp4"
    cmd = [
        sys.executable,
        str(render_script),
        str(slice_toon),
        "--skip-tts",
        f"--concurrency={concurrency}",
    ]
    if out_mp4 is not None:
        cmd.extend(["--out", str(out_mp4)])
    if no_sfx:
        cmd.append("--no-sfx")
    if not has_wav:
        print(f"  [WARN] {slice_dir.name}: No sliced narration_toon.wav — rendering silent preview props.")
    print("Running:", " ".join(cmd))
    subprocess.run(cmd, check=True)
    if export_shorts_dir is not None:
        meta_src = slice_dir / "outputs" / "publish_meta.json"
        if meta_src.is_file():
            import shutil as _sh
            _sh.copy2(meta_src, export_shorts_dir / f"{stem}.json")
    return out_mp4


def _discover_existing_slices(ep_dir: Path) -> list[dict]:
    """Auto-discover companion slices from ep_dir/shorts/*/toon.json (ignores stale absolute paths)."""
    discovered: list[dict] = []
    shorts_root = ep_dir / "shorts"
    if not shorts_root.is_dir():
        return discovered
    for idx, sd in enumerate(sorted(shorts_root.iterdir()), 1):
        tj = sd / "toon.json"
        if not sd.is_dir() or not tj.is_file():
            continue
        try:
            b = json.loads(tj.read_text(encoding="utf-8"))
        except Exception:
            continue
        src = b.get("sliceSource") or {}
        sb = str(src.get("startBeat") or "").strip()
        eb = str(src.get("endBeat") or "").strip()
        if not sb or not eb:
            beats = b.get("beats") or []
            if not beats:
                continue
            sb = str(beats[0].get("id") or "")
            eb = str(beats[-1].get("id") or "")
        discovered.append({
            "id": str(src.get("sliceId") or sd.name),
            "title": clean_viewer_title(str(b.get("title") or sd.name), strip_style_tags=True),
            "hookBanner": clean_viewer_title(str(b.get("hookBanner") or b.get("title") or sd.name), strip_style_tags=True),
            "startBeat": sb,
            "endBeat": eb,
            "targetDay": idx,
        })
    return discovered


def main() -> None:
    ap = argparse.ArgumentParser(description="Auto-slice a Long toon.json into 9:16 Shorts + 7-day rollout plan")
    ap.add_argument("toon_json", help="Path to Long episode toon.json containing shortSlices[]")
    ap.add_argument("--dry-run", action="store_true", help="Generate Short toon.json, publish_meta.json, and schedule_plan.json without slicing WAV or rendering MP4")
    ap.add_argument("--render", action="store_true", help="Render generated Shorts with Remotion ToonShort-9x16")
    ap.add_argument("--slice-ids", help="Comma-separated list of slice IDs to process (default: all)")
    ap.add_argument("--concurrency", type=int, default=6, help="Remotion render concurrency when --render is set")
    ap.add_argument("--no-sfx", action="store_true", help="Skip 4-layer audio mixing when rendering Shorts")
    args = ap.parse_args()

    toon_path = Path(args.toon_json).resolve()
    if not toon_path.is_file():
        print(f"ERROR: File not found: {toon_path}", file=sys.stderr)
        sys.exit(2)

    ep_dir = toon_path.parent
    long_bundle = json.loads(toon_path.read_text(encoding="utf-8"))
    raw_beats: list[dict] = long_bundle.get("beats") or []
    short_slices: list[dict] = long_bundle.get("shortSlices") or _discover_existing_slices(ep_dir)

    if not raw_beats:
        print("ERROR: Long toon.json has empty beats[] array.", file=sys.stderr)
        sys.exit(1)
    if not short_slices:
        print(f"[INFO] Long toon.json has no shortSlices[] and no pre-sliced shorts/ folders under {ep_dir}.")
        return

    beat_idx_by_id = {str(b.get("id") or f"b{i+1:02d}"): i for i, b in enumerate(raw_beats)}

    # Optional pre-rendered props & Long audio for zero-re-TTS slicing
    props_path = ep_dir / "outputs" / "toon_render_props.json"
    props_beats: list[dict] | None = None
    if props_path.is_file():
        try:
            props_data = json.loads(props_path.read_text(encoding="utf-8"))
            pb = (props_data.get("bundle") or {}).get("beats")
            if isinstance(pb, list) and len(pb) == len(raw_beats):
                props_beats = pb
        except Exception as exc:
            print(f"[WARN] Could not parse {props_path}: {exc}")

    long_wav = ep_dir / "audio" / "narration_toon.wav"
    long_segs_path = ep_dir / "generated" / "tts_segments_toon.json"
    can_slice_audio = (not args.dry_run) and long_wav.is_file()
    long_wav_dur = _get_wav_duration(long_wav) if long_wav.is_file() else None
    long_segs = _load_segments_list(long_segs_path) if long_segs_path.is_file() else []

    filter_ids: set[str] | None = None
    if args.slice_ids:
        filter_ids = {s.strip() for s in args.slice_ids.split(",") if s.strip()}

    long_id = str(long_bundle.get("id") or ep_dir.name)
    shorts_root = ep_dir / "shorts"
    slice_entries: list[dict] = []
    errors: list[str] = []

    print(f"\n=== SLICE LONG -> SHORTS: {long_id} ({len(short_slices)} slice(s)) ===")
    print(f"Mode: {'DRY-RUN' if args.dry_run else ('RENDER' if args.render else 'SLICE')} | Long WAV: {'FOUND' if long_wav.is_file() else 'MISSING'} | Props: {'FOUND' if props_beats else 'MISSING'}")

    for order, sl in enumerate(short_slices, 1):
        sid = str(sl.get("id") or "").strip()
        if filter_ids is not None and sid not in filter_ids:
            continue
        sb = str(sl.get("startBeat") or "").strip()
        eb = str(sl.get("endBeat") or "").strip()
        if not sid or sb not in beat_idx_by_id or eb not in beat_idx_by_id:
            errors.append(f"[{sid or order}] Invalid startBeat '{sb}' or endBeat '{eb}'.")
            continue
        s_idx = beat_idx_by_id[sb]
        e_idx = beat_idx_by_id[eb]
        if s_idx > e_idx:
            errors.append(f"[{sid}] startBeat '{sb}' comes after endBeat '{eb}'.")
            continue

        hook_banner = clean_viewer_title(str(sl.get("hookBanner") or sl.get("title") or "").strip(), strip_style_tags=True)
        topic_name = clean_viewer_title(str(long_bundle.get("title") or long_bundle.get("shortTopic") or "").strip(), strip_style_tags=True)
        cta_line = clean_link_target(str(sl.get("ctaLine") or ""), fallback_title=topic_name) or topic_name
        target_day = int(sl["targetDay"]) if sl.get("targetDay") is not None else order

        slice_dir = shorts_root / sid
        slice_dir.mkdir(parents=True, exist_ok=True)

        # Build 9:16 beats (shift startFrame to 0 if props/frame timings exist)
        src_beats = props_beats[s_idx : e_idx + 1] if props_beats else raw_beats[s_idx : e_idx + 1]
        short_beats: list[dict] = []
        frame_cursor = 0
        for bi, b in enumerate(src_beats):
            nb = _convert_beat_to_9x16(
                b,
                is_first=(bi == 0),
                is_last=(bi == len(src_beats) - 1),
                hook_banner=hook_banner,
                cta_line=cta_line,
            )
            dur_f = int(nb.get("durationFrames") or 0)
            if dur_f < 30:
                wc = max(1, len(str(nb.get("narration") or "").split()))
                dur_f = max(60, int(round((wc / DEFAULT_WORDS_PER_SEC) * FPS)))
            nb["startFrame"] = frame_cursor
            nb["durationFrames"] = dur_f
            frame_cursor += dur_f
            short_beats.append(nb)

        # Append a dedicated spoken+visual outro beat (digit-free + 3-part CTA + anti-duplicate shot!)
        outro_text = "Muốn xem trọn vẹn câu chuyện? Bấm liên kết bên dưới, đừng quên thả tim, bình luận và đăng ký kênh nhé!"
        prev_shot = str(short_beats[-1].get("shot") or "") if short_beats else ""
        outro_shot = "wide_stage" if prev_shot == "spotlight_stage" else "spotlight_stage"
        host_preset = (
            "su_gia_host" if long_bundle.get("channel") == "vn-history"
            else "bo_dia_ly" if long_bundle.get("channel") == "vn-geo"
            else "saban_host_presenter" if long_bundle.get("channel") == "vn-sport"
            else "bo_van_host"
        )
        outro_stage = (
            "binh_than_dock" if long_bundle.get("channel") == "vn-history"
            else "atlas_studio" if long_bundle.get("channel") == "vn-geo"
            else "quote_night" if long_bundle.get("channel") == "vn-sport"
            else "vu_dai_village"
        )
        outro_frames = int(round(4.4 * FPS))
        # Disable ctaButtons/longLinkText on the previous beat so ONLY the clean outro beat displays them
        if short_beats:
            short_beats[-1].pop("ctaButtons", None)
            short_beats[-1].pop("longLinkText", None)
        outro_beat = {
            "id": "outro_link",
            "startFrame": frame_cursor,
            "durationFrames": outro_frames,
            "stage": outro_stage,
            **({"worldStage": "sport_legacy_sunset_pitch"} if long_bundle.get("channel") == "vn-sport" else {}),
            "shot": outro_shot,
            "transition": "iris",
            "bgmMood": "warm",
            "narration": outro_text,
            "lines": [{"text": outro_text, "voice": "Hải Đăng", "pauseAfter": 0.45}],
            "actors": [
                {
                    "preset": host_preset,
                    "x": 540,
                    "mood": "happy",
                    "action": "point_up",
                    "prop": "pointer",
                    "facing": 1,
                    "scale": 1.15,
                    "talk": True,
                    "seed": 99,
                }
            ],
            "ctaButtons": True,
            "longLinkText": cta_line,
            "card": {
                "type": "memorial",
                "kicker": "CÙNG THẢO LUẬN",
                "title": topic_name or "Trọn tập trên kênh",
                "body": "Bấm liên kết bên dưới để xem trọn tập từ đầu đến cuối nhé!",
            },
            "foley": ["pop"],
        }
        frame_cursor += outro_frames
        short_beats.append(outro_beat)

        # Audio slicing (0 re-TTS for story beats!) + cached 1-time outro clip when Long WAV exists
        audio_mode = "dry_run_pending" if args.dry_run else "missing_long_wav"
        slice_window = _compute_slice_time_window(s_idx, e_idx, len(raw_beats), long_segs, props_beats, long_wav_dur)
        est_dur_sec = frame_cursor / float(FPS)
        if can_slice_audio and slice_window is not None:
            ws, we = slice_window
            out_wav = slice_dir / "audio" / "narration_toon.wav"
            story_dur_sec = _slice_wav_ffmpeg(long_wav, out_wav, ws, we)
            est_dur_sec = story_dur_sec
            # Shift timestamps cleanly to 0s
            shifted_segs: list[dict] = []
            for sg in long_segs:
                bi_long = int(sg.get("beat_idx", -1))
                if s_idx <= bi_long <= e_idx:
                    nsg = dict(sg)
                    nsg["beat_idx"] = bi_long - s_idx
                    nsg["start"] = round(max(0.0, float(sg["start"]) - ws), 4)
                    nsg["end"] = round(max(nsg["start"] + 0.05, float(sg["end"]) - ws), 4)
                    shifted_segs.append(nsg)

            # Synthesize ONCE per episode and cache short outro WAV, then concat via FFmpeg
            import hashlib
            outro_hash = hashlib.sha256(outro_text.encode("utf-8")).hexdigest()[:12]
            outro_wav = ep_dir / "audio" / "cache" / f"short_outro_{outro_hash}.wav"
            try:
                if not outro_wav.is_file():
                    outro_cache_dir = ep_dir / "audio" / "cache" / f"outro_{outro_hash}"
                    outro_cache_dir.mkdir(parents=True, exist_ok=True)
                    from render_toon import synthesize_with_vieneu  # type: ignore
                    mini_bundle = {
                        "id": f"{long_id}-OUTRO",
                        "channel": long_bundle.get("channel"),
                        "format": "short",
                        "english_terms": [],
                        "beats": [outro_beat],
                    }
                    gen_wav, _ = synthesize_with_vieneu(
                        bundle=mini_bundle,
                        ep_dir=outro_cache_dir,
                        voice_name="Hải Đăng",
                        speed=1.09,
                        pitch=1.015,
                        temperature=0.54,
                        precision="int8",
                        voice_mode="storyteller",
                        no_cache=False,
                    )
                    if Path(gen_wav).is_file():
                        subprocess.run(
                            ["ffmpeg", "-y", "-v", "error", "-i", str(gen_wav), "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(outro_wav)],
                            check=True,
                        )
                if outro_wav.is_file():
                    outro_dur = _get_wav_duration(outro_wav)
                    concat_list = slice_dir / "audio" / "_concat.txt"
                    tmp_out = slice_dir / "audio" / "_merged.wav"
                    concat_list.write_text(
                        f"file '{out_wav.resolve().as_posix()}'\nfile '{outro_wav.resolve().as_posix()}'\n",
                        encoding="utf-8",
                    )
                    subprocess.run(
                        ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(concat_list), "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(tmp_out)],
                        check=True,
                    )
                    tmp_out.replace(out_wav)
                    concat_list.unlink(missing_ok=True)
                    outro_beat["durationFrames"] = max(60, int(round(outro_dur * FPS)))
                    shifted_segs.append({
                        "beat_idx": len(short_beats) - 1,
                        "start": round(story_dur_sec, 4),
                        "end": round(story_dur_sec + outro_dur, 4),
                        "text": outro_text,
                        "voice": "Hải Đăng",
                    })
                    est_dur_sec = story_dur_sec + outro_dur
                    frame_cursor = outro_beat["startFrame"] + outro_beat["durationFrames"]
            except Exception as _exc:
                # Graceful silent outro padding if TTS helper unavailable
                pad_wav = slice_dir / "audio" / "_pad.wav"
                subprocess.run(
                    ["ffmpeg", "-y", "-v", "error", "-i", str(out_wav), "-af", f"apad=pad_dur={outro_frames / FPS:.2f}", "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(pad_wav)],
                    check=True,
                )
                pad_wav.replace(out_wav)
                outro_dur = outro_frames / FPS
                shifted_segs.append({
                    "beat_idx": len(short_beats) - 1,
                    "start": round(story_dur_sec, 4),
                    "end": round(story_dur_sec + outro_dur, 4),
                    "text": outro_text,
                    "voice": "Hải Đăng",
                })
                est_dur_sec = story_dur_sec + outro_dur
                print(f"  [INFO] Using visual outro card ({outro_dur:.1f}s silent tail): {_exc}")

            segs_out = slice_dir / "generated" / "tts_segments_toon.json"
            segs_out.parent.mkdir(parents=True, exist_ok=True)
            segs_out.write_text(json.dumps(shifted_segs, ensure_ascii=False, indent=2), encoding="utf-8")
            audio_mode = "sliced_from_long"
        elif slice_window is not None:
            est_dur_sec = slice_window[1] - slice_window[0]

        short_ep_id = (
            sid.upper()
            if sid.upper().startswith(long_id.upper())
            else f"{long_id}-{sid.upper()}"
        )
        is_legend = bool(long_bundle.get("legendMode"))
        legend_name = str(long_bundle.get("legendName") or "").strip()
        slice_title = str(sl.get("title") or "").strip()
        derived_topic = (
            f"Tự sự {legend_name} · {slice_title}"
            if is_legend and legend_name and f"tự sự {legend_name.lower()}" not in slice_title.lower()
            else long_bundle.get("shortTopic")
        )
        short_bundle = {
            "id": short_ep_id,
            "channel": long_bundle.get("channel"),
            "format": "short",
            "era": long_bundle.get("era"),
            "legendMode": bool(long_bundle.get("legendMode")),
            "legendName": long_bundle.get("legendName"),
            "voiceMode": long_bundle.get("voiceMode"),
            "defaultVoice": long_bundle.get("defaultVoice"),
            "shortTopic": derived_topic,
            "title": str(sl.get("title") or "").strip(),
            "hookBanner": hook_banner,
            "longHubId": long_id,
            "sourceCredit": long_bundle.get("sourceCredit"),
            "english_terms": list(long_bundle.get("english_terms") or []),
            "fps": FPS,
            "totalFrames": frame_cursor,
            "sliceSource": {
                "longId": long_id,
                "longToonPath": str(toon_path),
                "sliceId": sid,
                "startBeat": sb,
                "endBeat": eb,
                "startSec": slice_window[0] if slice_window else None,
                "endSec": slice_window[1] if slice_window else None,
                "audioMode": audio_mode,
            },
            "beats": short_beats,
        }

        slice_toon = slice_dir / "toon.json"
        slice_toon.write_text(json.dumps(short_bundle, ensure_ascii=False, indent=2), encoding="utf-8")

        meta = _build_short_publish_meta(long_bundle, sl, sid, est_dur_sec, target_day, audio_mode, cta_line)
        meta_out = slice_dir / "outputs" / "publish_meta.json"
        meta_out.parent.mkdir(parents=True, exist_ok=True)
        meta_out.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")

        slice_entries.append({
            "order": order,
            "slice_id": sid,
            "episode_id": short_ep_id,
            "title": meta["title"],
            "hook_banner": hook_banner,
            "target_day": target_day,
            "beats": len(short_beats),
            "estimated_duration_sec": round(est_dur_sec, 2),
            "audio_mode": audio_mode,
            "toon_json": str(slice_toon),
            "publish_meta": str(meta_out),
        })
        print(f"  [OK] {sid} (Day {target_day}) | {sb}..{eb} ({len(short_beats)} beats, ~{est_dur_sec:.1f}s, {audio_mode}) -> {slice_toon}")

        if args.render and not args.dry_run:
            _render_short(
                slice_toon,
                slice_dir,
                concurrency=args.concurrency,
                no_sfx=args.no_sfx,
                export_shorts_dir=ep_dir / "outputs" / "shorts",
                clean_short_title=meta["title"],
            )

    if errors:
        for e in errors:
            print(f"  [FAIL] {e}", file=sys.stderr)
        sys.exit(1)

    plan = _build_schedule_plan(long_bundle, toon_path, slice_entries)
    plan_out = ep_dir / "outputs" / "schedule_plan.json"
    plan_out.parent.mkdir(parents=True, exist_ok=True)
    plan_out.write_text(json.dumps(plan, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nWrote {plan['total_days']}-day rollout plan: {plan_out} ({len(slice_entries)} Short(s) + 1 Long Hub)")


if __name__ == "__main__":
    main()
