#!/usr/bin/env python3
"""Unified Media Factory v3 Episode Runner (zero hardcode, descriptive filename exports, QA Gate).

User-locked export bundle rules (named by descriptive episode title so you know the caption at a glance):
  - Short-form (`--mode short_only`):
      1. `<Tên tập>.mp4`            (9:16 video with gentle background music under Audio 01 voice)
      2. `<Tên tập>.wav`            (clean 48kHz Audio 01 voice WAV)
      3. `<Tên tập> - thumb.png`    (9:16 cover thumbnail)
  - Long-form (`--mode full_pipeline`):
      1. `<Tên tập Long>.mp4`       (16:9 video with gentle background music)
      2. `<Tên tập Long>.wav`       (clean 48kHz voice WAV)
      3. `<Tên tập Long>.srt`       (subtitles + chapters.txt)
      4. `<Tên tập Long> - thumb.png` (16:9 cover thumbnail)
      5. 1..3 Derived Shorts (Zero-re-TTS), each exporting `<Tên Short>.mp4`, `<Tên Short>.wav`, `<Tên Short> - thumb.png`
"""
from __future__ import annotations

import argparse
from ep_paths import resolve_episode_dir
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

from audio_v3 import write_srt
from qa_gate import run_qa
from title_sanitizer import clean_filename, clean_viewer_title

ROOT = Path(__file__).resolve().parents[1]
STUDIO = ROOT / "studio"


def emit_progress(stage: str, pct: int, msg: str = "") -> None:
    print(f"[PROGRESS stage={stage} pct={pct}] {msg}", flush=True)


def run(cmd: list[str], cwd: Path | None = None) -> None:
    cmd_strs = [str(x) for x in cmd]
    if (
        any("remotion-cli.js" in s for s in cmd_strs)
        and ("render" in cmd_strs or "still" in cmd_strs)
        and not any(s.startswith("--timeout") for s in cmd_strs)
    ):
        cmd_strs.append("--timeout=90000")
    print("+", subprocess.list2cmdline(cmd_strs), flush=True)
    env = {**__import__("os").environ, "PYTHONUNBUFFERED": "1", "PYTHONUTF8": "1"}
    subprocess.run(cmd_strs, cwd=str(cwd or ROOT), env=env, check=True)


def run_remotion_render(base_cmd: list, concurrency: int, cwd: Path) -> None:
    """Run a Remotion render command, retrying at lower concurrency on Windows Chrome 0xC0000005 crashes."""
    attempts = [max(1, concurrency)]
    if concurrency > 4:
        attempts.append(4)
    if min(attempts) > 2:
        attempts.append(2)
    last_err: subprocess.CalledProcessError | None = None
    for idx, conc in enumerate(attempts):
        cmd = [*base_cmd, "--concurrency", str(conc)]
        if idx > 0:
            print(f"[retry] Remotion crashed (exit {last_err.returncode if last_err else '?'}), retrying with --concurrency {conc}...", flush=True)
        try:
            run(cmd, cwd=cwd)
            return
        except subprocess.CalledProcessError as exc:
            last_err = exc
            if exc.returncode not in (3221225477, -1073741819, 1) or idx == len(attempts) - 1:
                raise
    if last_err:
        raise last_err


def render_outro_piano_wav(dest: Path, dur_s: float = 4.0, is_sleep: bool = False, is_loccao: bool = False) -> None:
    """Synthesize a clean warm Felt Piano / Rhodes arpeggio fadeout (ZERO stray voice!) for Short or Long-form Outros."""
    import numpy as np
    from audio_v3 import SR, _add_stereo, _felt_note, _lp, _mtof, write_wav_stereo

    n = int(dur_s * SR)
    bed = np.zeros((n, 2), dtype=np.float64)
    if is_sleep:
        prog = [[53, 60, 64, 69, 72], [50, 57, 60, 64, 69], [48, 55, 60, 64, 67]]
    elif is_loccao:
        prog = [[52, 59, 62, 66, 71], [48, 55, 59, 64, 67], [55, 62, 66, 69, 74]]
    else:
        prog = [[50, 57, 60, 64, 69], [46, 53, 57, 62, 65], [48, 55, 60, 64, 67]]
    step = 0.44
    t = 0.0
    bar = 0
    while t < dur_s - 0.8:
        chord = prog[bar % len(prog)]
        for idx, midi in enumerate(chord):
            nt = t + idx * step
            if nt >= dur_s - 0.5:
                break
            note = _felt_note(_mtof(midi), min(3.2, dur_s - nt), sr=SR, warm=True)
            _add_stereo(bed, note, nt, pan=-0.3 + 0.15 * idx, gain=0.22, sr=SR)
        t += len(chord) * step + 0.45
        bar += 1
    bed = _lp(bed, 1800.0, sr=SR, order=2)
    fi = min(n, int(0.22 * SR))
    fo = min(n, int(min(2.2, dur_s * 0.32) * SR))
    bed[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    bed[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]
    write_wav_stereo(dest, bed, sr=SR)


def safe_episode_filename(ep_id: str, title: str, max_len: int = 88) -> str:
    """Create a clean Windows/Drive-safe filename from pure video title (zero internal ID prefix)."""
    return clean_filename(clean_viewer_title(title or ep_id or "video"), max_len=max_len)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("script", type=Path, help="Episode Script DSL (.md)")
    ap.add_argument("--mode", choices=("full_pipeline", "short_only", "stills_qa", "re_slice_shorts", "audio_only"), default="full_pipeline")
    ap.add_argument("--skip-tts", action="store_true")
    ap.add_argument("--precision", choices=("fp32", "int8"), default="fp32")
    ap.add_argument("--pace", type=float, default=1.0)
    ap.add_argument("--concurrency", type=int, default=8)
    ap.add_argument("--scale", type=float, default=1.0)
    ap.add_argument("--force", action="store_true", help="Override active multi-machine lock or already-published block")
    ap.add_argument("--no-ledger", action="store_true", help="Emergency offline escape hatch: skip Supabase production ledger check-in")
    args = ap.parse_args()

    script = args.script.resolve()
    if not script.is_file():
        ap.error(f"Script not found: {script}")

    # Smart unified router: Sleep Mode v2 OR ToonEngine v5 (Long -> Auto Companion Shorts!)
    probe_dir: Path | None = None
    probe_slug = ""
    if script.suffix.lower() == ".json":
        probe_dir = script.parent
        probe_slug = probe_dir.name
    else:
        raw_head = script.read_text(encoding="utf-8", errors="ignore")
        m_slug = re.search(r"^\s*slug:\s*['\"]?([^\r\n'\"]+)", raw_head, re.MULTILINE)
        if m_slug:
            probe_slug = m_slug.group(1).strip()
        else:
            m_md_slug = re.search(r"\*\*Slug:\*\*\s*`([^`]+)`", raw_head)
            probe_slug = m_md_slug.group(1).strip() if m_md_slug else script.stem
        try:
            cand_dir = resolve_episode_dir(probe_slug)
            if cand_dir.is_dir():
                probe_dir = cand_dir
        except Exception:
            probe_dir = None

    if probe_dir is not None and args.mode in ("full_pipeline", "short_only"):
        # 1. Sleep Mode v2 Router (>15 min 16:9 + Auto 9:16 Companion Shorts)
        ep_json_p = probe_dir / "episode.json"
        ep_meta_id = ""
        if ep_json_p.is_file():
            try:
                ep_meta_id = str(json.loads(ep_json_p.read_text(encoding="utf-8")).get("episodeId") or "")
            except Exception:
                ep_meta_id = ""
        if "sleep" in probe_slug.lower() or "sleep" in ep_meta_id.lower():
            emit_progress("sleep_router", 12, f"Routing Sleep Mode v2 -> {probe_slug}")
            cmd = [sys.executable, ROOT / "pipeline" / "render_sleep_v1.py", probe_slug]
            if args.skip_tts:
                cmd.append("--skip-tts")
            if args.force:
                cmd.append("--force")
            if args.no_ledger:
                cmd.append("--no-ledger")
            run(cmd, cwd=ROOT)
            emit_progress("done", 100, "Sleep Long + Companion Shorts complete!")
            return

        # 2. ToonEngine v5 Router (Long -> Auto 5-7 Companion Shorts into outputs/shorts/)
        toon_full = probe_dir / "toon_full.json"
        toon_single = probe_dir / "toon.json"
        chosen_toon = toon_full if toon_full.is_file() else (toon_single if toon_single.is_file() else None)
        if chosen_toon is not None:
            emit_progress("toon_router", 12, f"Routing ToonEngine v5 -> {chosen_toon.name}")
            cmd = [sys.executable, ROOT / "pipeline" / "render_toon.py", chosen_toon, "--concurrency", str(args.concurrency)]
            if args.skip_tts:
                cmd.append("--skip-tts")
            if args.mode == "short_only":
                cmd.append("--no-shorts")
            if args.force:
                cmd.append("--force")
            if args.no_ledger:
                cmd.append("--no-ledger")
            run(cmd, cwd=ROOT)
            emit_progress("done", 100, "Toon episode + Companion Shorts complete!")
            return

    if script.suffix.lower() == ".json":
        emit_progress("import_dsl", 8, f"Using prebuilt {script.name}")
        episode = json.loads(script.read_text(encoding="utf-8"))
        slug = str(episode.get("slug") or script.parent.name)
        ep_dir = script.parent
    else:
        emit_progress("import_dsl", 8, f"Parsing {script.name}")
        run([sys.executable, ROOT / "pipeline" / "import_episode_dsl.py", script])

        import yaml
        raw = script.read_text(encoding="utf-8")
        fm = yaml.safe_load(re.match(r"^---\s*\n(.*?)\n---", raw, re.DOTALL).group(1))
        slug = str(fm.get("slug") or script.stem)
        ep_dir = resolve_episode_dir(slug)
        episode = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))

    import contextlib
    from production_ledger import canonical_episode_id, production_guard

    _ep_canon = canonical_episode_id(str(episode.get("id") or slug), ep_dir=ep_dir)
    _ch_id = str(episode.get("channel") or "bhtl").strip().lower()
    _fmt_id = "short" if args.mode == "short_only" else str(episode.get("format") or "short").strip().lower()
    _title_str = str((episode.get("meta") or {}).get("title") or (episode.get("packaging") or {}).get("titleYt") or slug)
    _rel_script = script.relative_to(ROOT).as_posix() if script.is_relative_to(ROOT) else str(script)

    with contextlib.ExitStack() as _stack:
        _checkin = _stack.enter_context(
            production_guard(
                _ep_canon,
                "render",
                channel=_ch_id,
                format_type=_fmt_id,
                title=_title_str,
                slug=slug,
                script_git_path=_rel_script,
                force=args.force,
                disabled=args.no_ledger,
            )
        )
        _run_episode_body(args, episode, slug, ep_dir, _checkin)


def _run_episode_body(args: argparse.Namespace, episode: dict, slug: str, ep_dir: Path, _checkin: dict) -> None:
    if not args.skip_tts and args.mode != "re_slice_shorts":
        emit_progress("tts", 18, f"Synthesizing voice ({episode['lang']})")
        if episode.get("lang") == "en":
            run([sys.executable, ROOT / "pipeline" / "tts_kokoro.py", slug])
        else:
            run([sys.executable, ROOT / "pipeline" / "tts_vieneu.py", slug, "--precision", args.precision])

    if args.skip_tts and not (ep_dir / "generated" / "tts_segments.json").is_file():
        raise SystemExit(
            f"--skip-tts needs an existing {ep_dir / 'generated' / 'tts_segments.json'} "
            "(generated/ is gitignored). Run once without --skip-tts first."
        )

    emit_progress("asr_align", 34, "Running ASR word-sync, gentle Felt Piano bed & LUFS mix")
    run([sys.executable, ROOT / "pipeline" / "audio_v3.py", slug, "--pace", str(args.pace)])

    if args.mode == "audio_only":
        emit_progress("completed", 100, "Audio only complete")
        return

    bundle = json.loads((ep_dir / "generated" / "timeline.json").read_text(encoding="utf-8"))
    exports = ep_dir / "exports"
    qa_dir = exports / "qa"
    exports.mkdir(parents=True, exist_ok=True)
    qa_dir.mkdir(parents=True, exist_ok=True)

    ep_id = str(episode.get("id") or slug).upper()
    ep_title = str(bundle["meta"].get("title") or slug)
    base_name = safe_episode_filename(ep_id, ep_title)
    channel = str(episode.get("channel") or bundle.get("channel") or "bhtl").strip().lower()
    is_loccao = channel == "loccao"
    short_comp = "LocCao-9x16" if is_loccao else "Episode-9x16"
    short_cover_comp = "LocCao-Cover-9x16" if is_loccao else "Episode-Cover-9x16"
    short_outro_comp = "LocCaoOutro-9x16" if is_loccao else "ShortOutro-9x16"
    longform_comp = "LocCao-16x9" if is_loccao else "Longform-16x9"
    longform_cover_comp = "LocCao-Cover-16x9" if is_loccao else "Longform-Cover-16x9"
    longform_outro_comp = "LocCaoOutro-16x9" if is_loccao else "LongformOutro-16x9"
    short_outro_dur_s = 3.5 if is_loccao else 4.0
    default_target_lufs = -14.0 if is_loccao else -14.5

    # Export Prompt Kit, Packaging & combined Caption & Prompt companion files when declared in DSL frontmatter
    if (ep_dir / "caption_and_prompt.txt").is_file():
        shutil.copy2(ep_dir / "caption_and_prompt.txt", exports / f"{base_name} - Caption & Prompt.txt")
    if (ep_dir / "prompt_kit.txt").is_file():
        shutil.copy2(ep_dir / "prompt_kit.txt", exports / f"{base_name} - Prompt Kit.txt")
    if (ep_dir / "packaging.txt").is_file():
        shutil.copy2(ep_dir / "packaging.txt", exports / f"{base_name} - Packaging.txt")

    remotion = ["node", STUDIO / "node_modules" / "@remotion" / "cli" / "remotion-cli.js"]
    run(["node", STUDIO / "node_modules" / "typescript" / "bin" / "tsc", "--noEmit"], cwd=STUDIO)

    ffmpeg = shutil.which("ffmpeg") or "ffmpeg"
    mix_wav = ep_dir / "audio" / f"master_{slug}_mix.wav"
    nomusic_wav = ep_dir / "audio" / f"master_{slug}_nomusic.wav"
    qa_outputs: list[dict] = []

    cover_16: Path | None = None
    cover_9: Path | None = None

    if args.mode == "stills_qa":
        cover_9 = qa_dir / f"{base_name} - thumb-9x16.png"
        if episode.get("format") == "longform" or not is_loccao:
            cover_16 = qa_dir / f"{base_name} - thumb-16x9.png"
            run([*remotion, "still", "src/index.ts", longform_cover_comp, cover_16, "--scale", str(args.scale)], cwd=STUDIO)
        run([*remotion, "still", "src/index.ts", short_cover_comp, cover_9, "--scale", str(args.scale)], cwd=STUDIO)
        for frac, tag in ((0.08, "open"), (0.48, "mid"), (0.85, "close")):
            fnum = max(0, min(bundle["totalFrames"] - 1, int(bundle["totalFrames"] * frac)))
            comp = longform_comp if episode.get("format") == "longform" else short_comp
            run([*remotion, "still", "src/index.ts", comp, qa_dir / f"{slug}-still-{tag}.png", "--frame", str(fnum)], cwd=STUDIO)
        emit_progress("completed", 100, "Stills QA complete")
        return

    # -------------------------------------------------------------------------
    # LONG-FORM MASTER BUNDLE: <Tên tập>.mp4 (16:9) + .wav + .srt + - thumb.png
    # -------------------------------------------------------------------------
    master_mp4: Path | None = None
    if args.mode == "full_pipeline":
        cover_16 = exports / f"{base_name} - thumb.png"
        master_mp4 = exports / f"{base_name}.mp4"
        master_wav_out = exports / f"{base_name}.wav"
        master_srt_out = exports / f"{base_name}.srt"
        chapters_out = exports / f"{base_name} - chapters.txt"

        emit_progress("render_master", 44, f"Rendering 16:9 thumb: {cover_16.name}")
        run([*remotion, "still", "src/index.ts", longform_cover_comp, cover_16, "--scale", str(args.scale)], cwd=STUDIO)

        emit_progress("render_master", 52, f"Rendering 16:9 master ({bundle['totalFrames']} frames)")
        master_body = qa_dir / "tmp-master-body.mp4"
        run([
            *remotion, "render", "src/index.ts", longform_comp, master_body,
            "--concurrency", str(args.concurrency), "--scale", str(args.scale),
            "--codec", "h264", "--crf", "18",
        ], cwd=STUDIO)

        # Render 10.0s YouTube End Screen Outro (2 episode/playlist slots + Subscribe ring) and cleanly append!
        emit_progress("render_master", 68, "Rendering 10s YouTube End Screen Outro (16:9)")
        lf_outro_pic = qa_dir / "tmp-lf-outro-pic.mp4"
        lf_outro_wav = qa_dir / "tmp-lf-outro.wav"
        lf_outro_av = qa_dir / "tmp-lf-outro-av.mp4"
        run([
            *remotion, "render", "src/index.ts", longform_outro_comp, lf_outro_pic,
            "--concurrency", str(args.concurrency), "--scale", str(args.scale),
            "--muted", "--codec", "h264", "--crf", "18",
        ], cwd=STUDIO)
        render_outro_piano_wav(lf_outro_wav, dur_s=10.0, is_sleep=(bundle.get("channel") == "mindbull"), is_loccao=is_loccao)
        run([
            ffmpeg, "-y", "-loglevel", "error",
            "-i", lf_outro_pic, "-i", lf_outro_wav, "-t", "10.0",
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            lf_outro_av,
        ])
        lf_concat = qa_dir / "tmp-lf-concat.txt"
        b_esc = master_body.resolve().as_posix().replace("'", "'\\''")
        o_esc = lf_outro_av.resolve().as_posix().replace("'", "'\\''")
        lf_concat.write_text(f"file '{b_esc}'\nfile '{o_esc}'\n", encoding="utf-8")
        run([
            ffmpeg, "-y", "-loglevel", "error",
            "-f", "concat", "-safe", "0", "-i", lf_concat,
            "-c", "copy", "-movflags", "+faststart",
            master_mp4,
        ])
        for tmp_p in (master_body, lf_outro_pic, lf_outro_wav, lf_outro_av, lf_concat):
            tmp_p.unlink(missing_ok=True)

        # Clean WAV + SRT + Chapters named by episode title
        shutil.copy2(nomusic_wav, master_wav_out)
        all_long_chunks = [c for b in bundle["beats"] for c in b.get("chunksLong", [])]
        write_srt(all_long_chunks, master_srt_out, offset=0.0)
        chap_lines = [
            f"{int(ch['startSec'] // 60):02d}:{int(ch['startSec'] % 60):02d} {ch['title']}"
            for ch in bundle.get("chapters", [])
        ]
        chapters_out.write_text("\n".join(chap_lines) + "\n", encoding="utf-8")

    # -------------------------------------------------------------------------
    # SHORT-FORM BUNDLE (Standalone OR 1..3 Derived Shorts from Long-form):
    #   1. <Tên tập>.mp4        (9:16 có lớp nhạc nhẹ)
    #   2. <Tên tập>.wav        (WAV giọng đọc chuẩn)
    #   3. <Tên tập> - thumb.png (Ảnh bìa 9:16)
    # -------------------------------------------------------------------------
    emit_progress("slice_shorts", 72, "Rendering 9:16 Shorts (MP4 + WAV + Thumb)")
    aligned = {b["id"]: b for b in bundle["beats"]}
    clips = list(bundle.get("shortClips", []))
    if args.mode == "short_only" and not clips:
        clips = [{
            "id": ep_id,
            "title": ep_title,
            "beatIds": [b["id"] for b in bundle["beats"]],
            "parent_episode_id": None,
            "source_type": "independent",
        }]
    elif args.mode in ("full_pipeline", "re_slice_shorts"):
        # Enforce 1..3 derived shorts per Long-form
        clips = clips[:3]

    shorts_manifest = []
    shorts_out_dir = exports if args.mode == "short_only" else (exports / "shorts")
    shorts_out_dir.mkdir(parents=True, exist_ok=True)
    active_bundle_path = STUDIO / "src" / "episodes" / "activeBundle.json"
    orig_bundle_text = active_bundle_path.read_text(encoding="utf-8") if active_bundle_path.is_file() else ""

    # Pre-render channel-appropriate branded YouTube CTA Outro for EVERY Short (LocCaoOutro-9x16 for Loc Cao; ShortOutro-9x16 for BHTL/MindBull)
    outro_pic = qa_dir / "tmp-short-outro.mp4"
    outro_dur_s = short_outro_dur_s
    if clips:
        emit_progress("render_shorts", 74, f"Rendering {outro_dur_s:.1f}s branded Short Outro card ({short_outro_comp})")
        run([
            *remotion, "render", "src/index.ts", short_outro_comp, outro_pic,
            "--concurrency", str(args.concurrency), "--scale", str(args.scale),
            "--muted", "--codec", "h264", "--crf", "18",
        ], cwd=STUDIO)

    for c_idx, clip in enumerate(clips):
        c_beats = [aligned[bid] for bid in clip.get("beatIds", []) if bid in aligned]
        if not c_beats:
            continue
        sf = int(c_beats[0]["startFrame"])
        ef = int(c_beats[-1]["startFrame"] + c_beats[-1]["durationFrames"] - 1)
        start_s = sf / bundle["fps"]
        dur_s = (ef - sf + 1) / bundle["fps"]

        clip_prefix = ep_id if args.mode == "short_only" else f"{ep_id}-S{c_idx + 1:02d}"
        clip_base = safe_episode_filename(clip_prefix, str(clip.get("title") or ep_title))
        pic = qa_dir / f"tmp-{c_idx}-pic.mp4"
        out_mix = shorts_out_dir / f"{clip_base}.mp4"
        out_wav = shorts_out_dir / f"{clip_base}.wav"
        out_thumb = shorts_out_dir / f"{clip_base} - thumb.png"

        # Render dedicated 9:16 thumbnail for this Short
        if clip.get("coverTitle") or clip.get("coverHighlight"):
            tmp_bundle = json.loads(json.dumps(bundle))
            if clip.get("coverTitle"):
                tmp_bundle["meta"]["coverTitle"] = clip["coverTitle"]
            if clip.get("coverHighlight"):
                tmp_bundle["meta"]["coverHighlight"] = clip["coverHighlight"]
            if clip.get("subtitle"):
                tmp_bundle["meta"]["subtitle"] = clip["subtitle"]
            if clip.get("episodeLabel"):
                tmp_bundle["meta"]["episodeLabel"] = clip["episodeLabel"]
            if clip.get("coverPhoto"):
                tmp_bundle["meta"]["coverPhoto"] = clip["coverPhoto"]
            active_bundle_path.write_text(json.dumps(tmp_bundle, ensure_ascii=False), encoding="utf-8")
        run([*remotion, "still", "src/index.ts", short_cover_comp, out_thumb, "--scale", str(args.scale)], cwd=STUDIO)
        if orig_bundle_text:
            active_bundle_path.write_text(orig_bundle_text, encoding="utf-8")
        if cover_9 is None:
            cover_9 = out_thumb

        # Render 9:16 frames
        run_remotion_render([
            *remotion, "render", "src/index.ts", short_comp, pic,
            "--frames", f"{sf}-{ef}",
            "--scale", str(args.scale),
            "--muted", "--codec", "h264", "--crf", "18",
        ], int(args.concurrency), cwd=STUDIO)

        # Mux 9:16 with already linear-normalized Audio 01 + gentle Editorial/Felt Piano (ZERO double-loudnorm!)
        # Append channel-branded Short Outro + warm piano/Rhodes fadeout!
        if outro_pic.is_file():
            body_mp4 = qa_dir / f"tmp-{c_idx}-body.mp4"
            outro_av = qa_dir / f"tmp-{c_idx}-outro.mp4"
            run([
                ffmpeg, "-y", "-loglevel", "error",
                "-i", pic, "-ss", f"{start_s:.4f}", "-i", mix_wav, "-t", f"{dur_s:.4f}",
                "-map", "0:v:0", "-map", "1:a:0",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
                body_mp4,
            ])
            # Warm Felt Piano / Rhodes arpeggio fadeout (ZERO stray voice bleed!) for Outro card
            outro_wav = qa_dir / "tmp-outro-piano.wav"
            if not outro_wav.is_file():
                render_outro_piano_wav(
                    outro_wav,
                    dur_s=outro_dur_s,
                    is_sleep=(bundle.get("channel") == "mindbull"),
                    is_loccao=is_loccao,
                )
            run([
                ffmpeg, "-y", "-loglevel", "error",
                "-i", outro_pic, "-i", outro_wav, "-t", f"{outro_dur_s:.4f}",
                "-map", "0:v:0", "-map", "1:a:0",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
                outro_av,
            ])
            concat_txt = qa_dir / f"tmp-{c_idx}-concat.txt"
            b_esc = body_mp4.resolve().as_posix().replace("'", "'\\''")
            o_esc = outro_av.resolve().as_posix().replace("'", "'\\''")
            concat_txt.write_text(f"file '{b_esc}'\nfile '{o_esc}'\n", encoding="utf-8")
            run([
                ffmpeg, "-y", "-loglevel", "error",
                "-f", "concat", "-safe", "0", "-i", concat_txt,
                "-c", "copy", "-movflags", "+faststart",
                out_mix,
            ])
            body_mp4.unlink(missing_ok=True)
            outro_av.unlink(missing_ok=True)
            concat_txt.unlink(missing_ok=True)
            final_dur_s = dur_s + outro_dur_s
        else:
            run([
                ffmpeg, "-y", "-loglevel", "error",
                "-i", pic, "-ss", f"{start_s:.4f}", "-i", mix_wav, "-t", f"{dur_s:.4f}",
                "-map", "0:v:0", "-map", "1:a:0",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
                out_mix,
            ])
            final_dur_s = dur_s
        # Slice clean 48kHz WAV voice deliverable for this Short
        run([
            ffmpeg, "-y", "-loglevel", "error",
            "-ss", f"{start_s:.4f}", "-i", nomusic_wav, "-t", f"{dur_s:.4f}",
            "-c:a", "pcm_s16le", "-ar", "48000",
            out_wav,
        ])
        pic.unlink(missing_ok=True)

        shorts_manifest.append({
            "id": clip["id"],
            "title": clip.get("title", ""),
            "parent_episode_id": clip.get("parent_episode_id"),
            "source_type": clip.get("source_type", "longform_derived"),
            "startSec": round(start_s, 3),
            "durationSec": round(final_dur_s, 3),
            "fileVideo": out_mix.name,
            "fileWav": out_wav.name,
            "fileThumb": out_thumb.name,
        })

    outro_pic.unlink(missing_ok=True)
    (qa_dir / "tmp-outro-piano.wav").unlink(missing_ok=True)

    (qa_dir / "shorts_manifest.json").write_text(json.dumps(shorts_manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    # Automated QA Gate + Contact Sheets (stored cleanly inside exports/qa/)
    emit_progress("qa_gate", 90, "Running automated QA gate and generating contact sheets")
    tl_path = ep_dir / "generated" / "timeline.json"
    if master_mp4 and master_mp4.is_file():
        q_long = run_qa(master_mp4, tl_path, target_lufs=float(episode.get("targetLufs", -14.5)), is_short=False)
        if q_long.get("contact_sheet") and Path(q_long["contact_sheet"]).is_file():
            dst_cs = qa_dir / Path(q_long["contact_sheet"]).name
            shutil.move(q_long["contact_sheet"], dst_cs)
            q_long["contact_sheet"] = str(dst_cs)
        qa_outputs.append(q_long)
    for sm in shorts_manifest:
        sp = shorts_out_dir / sm["fileVideo"]
        if sp.is_file():
            q = run_qa(sp, tl_path, target_lufs=float(episode.get("targetLufs", default_target_lufs)), is_short=True)
            # Move generated QA contact sheet into exports/qa/ so exports/ stays spotless!
            if q.get("contact_sheet") and Path(q["contact_sheet"]).is_file():
                dst_cs = qa_dir / Path(q["contact_sheet"]).name
                shutil.move(q["contact_sheet"], dst_cs)
                q["contact_sheet"] = str(dst_cs)
            qa_outputs.append(q)

    qa_summary = {
        "slug": slug,
        "episode_id": ep_id,
        "base_name": base_name,
        "passed": all(q["passed"] for q in qa_outputs) if qa_outputs else False,
        "cover_16x9": str(cover_16) if cover_16 and cover_16.is_file() else None,
        "cover_9x16": str(cover_9) if cover_9 and cover_9.is_file() else None,
        "reports": qa_outputs,
    }
    (qa_dir / "qa_summary.json").write_text(json.dumps(qa_summary, ensure_ascii=False, indent=2), encoding="utf-8")
    if qa_summary["passed"]:
        _checkin["new_status"] = "qa_review"
    emit_progress("completed", 100, f"Finished {base_name} (QA passed={qa_summary['passed']})")


if __name__ == "__main__":
    main()
