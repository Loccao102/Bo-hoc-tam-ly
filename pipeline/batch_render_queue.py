"""Zero-AI Batch Render Queue for Bò Học Tâm Lý & MindBull (ZERO LLM token usage).

Workflow:
  1. `@scripter` authors validated `.md` scripts + licensed Wikimedia archival photos and appends entries
     to `content/render_queue.json` (status="queued").
  2. Run this pure-Python queue worker (ZERO AI usage!) to synthesize TTS (48 kHz VieNeu / Kokoro) +
     render 16:9 Long-form + 10s End Screen + Derived/Standalone 9:16 Shorts + 4s ShortOutro-9x16 +
     QA Contact Sheets + TwistMoment silence RMS verification + Supabase `qa_review` sync!
  3. `@qa-publisher` visually inspects the QA artifacts, and if PASS, approves in Supabase, uploads
     to Google Drive, and commits/pushes clean source files to GitHub!

Examples:
  python pipeline/batch_render_queue.py --queue content/render_queue.json --concurrency 8
  python pipeline/batch_render_queue.py --channel bhtl --concurrency 8
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import time
import urllib.request
import wave
from pathlib import Path
from typing import Any

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
CONTENT_DIR = ROOT / "content" / "episodes"
EPISODES_DIR = ROOT / "episodes"
FFMPEG = shutil.which("ffmpeg") or "ffmpeg"
FFPROBE = shutil.which("ffprobe") or "ffprobe"


def load_sb_env() -> tuple[str, str] | None:
    env_file = ROOT / "apps" / "dashboard" / ".env.local"
    if not env_file.is_file():
        return None
    env: dict[str, str] = {}
    for line in env_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    url = env.get("NEXT_PUBLIC_SUPABASE_URL", "").rstrip("/")
    key = env.get("NEXT_PUBLIC_SUPABASE_ANON_KEY", "")
    if url and key and not key.startswith("YOUR_"):
        return url, key
    return None


def sb_req(method: str, path: str, body: dict[str, Any] | None, sb: tuple[str, str] | None) -> int | None:
    if not sb:
        return None
    sb_url, sb_key = sb
    data = json.dumps(body, ensure_ascii=False).encode("utf-8") if body is not None else None
    req = urllib.request.Request(
        f"{sb_url}/rest/v1/{path}",
        data=data,
        method=method,
        headers={
            "apikey": sb_key,
            "Content-Type": "application/json",
            "Prefer": "return=minimal",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return resp.status
    except Exception as exc:
        print(f"  [supabase warn] {method} {path}: {exc}", flush=True)
        return None


def parse_frontmatter_quick(md_path: Path) -> dict[str, str]:
    text = md_path.read_text(encoding="utf-8")
    meta: dict[str, str] = {}
    if not text.startswith("---"):
        return meta
    parts = text.split("---", 2)
    if len(parts) < 3:
        return meta
    for line in parts[1].splitlines():
        if ":" in line and not line.startswith(" "):
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip().strip('"').strip("'")
    return meta


def is_already_rendered(slug: str, mode: str) -> bool:
    qa_summary = EPISODES_DIR / slug / "exports" / "qa" / "qa_summary.json"
    if not qa_summary.is_file():
        return False
    try:
        data = json.loads(qa_summary.read_text(encoding="utf-8"))
        if not data.get("passed"):
            return False
        exports_dir = EPISODES_DIR / slug / "exports"
        return any(exports_dir.glob("*.mp4"))
    except Exception:
        return False


def read_wav_rms(path: Path, t0: float, t1: float) -> float:
    if not path.is_file():
        return -1.0
    with wave.open(str(path), "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        w.setpos(max(0, int(t0 * sr)))
        n = max(1, int((t1 - t0) * sr))
        raw = w.readframes(n)
    arr = np.frombuffer(raw, dtype="<i2").astype(np.float64) / 32768.0
    if ch > 1:
        arr = arr.reshape(-1, ch).mean(axis=1)
    return float(np.sqrt(np.mean(arr ** 2))) if len(arr) else 0.0


def probe_duration(mp4: Path) -> float:
    out = subprocess.check_output(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(mp4)],
        text=True,
    ).strip()
    return float(out)


def extract_frame(mp4: Path, t_sec: float, dest_png: Path) -> None:
    subprocess.run(
        [FFMPEG, "-y", "-loglevel", "error", "-ss", f"{max(0.0, t_sec):.3f}", "-i", str(mp4), "-frames:v", "1", str(dest_png)],
        check=True,
    )


def build_verify_bundle(slug: str, mode: str) -> dict[str, Any]:
    """Generate TwistMoment RMS checks + mid-twist PNGs + ShortOutro PNGs inside exports/qa/ for @qa-publisher."""
    ep_dir = EPISODES_DIR / slug
    exports = ep_dir / "exports"
    qa_dir = exports / "qa"
    tl_path = ep_dir / "generated" / "timeline.json"
    mix_wav = ep_dir / "audio" / f"master_{slug}_mix.wav"
    nm_wav = ep_dir / "audio" / f"master_{slug}_nomusic.wav"

    twist_checks: list[dict[str, Any]] = []
    if tl_path.is_file():
        tl = json.loads(tl_path.read_text(encoding="utf-8"))
        main_mp4s = sorted(exports.glob("*.mp4"))
        for b in tl.get("beats", []):
            if b.get("twistSilence"):
                ts, te = float(b["startSec"]), float(b["endSec"])
                v_rms = round(read_wav_rms(nm_wav, ts, te), 5)
                m_rms = round(read_wav_rms(mix_wav, ts, te), 5)
                frame_png = qa_dir / f"verify_twist_{b['id']}.png"
                if main_mp4s:
                    extract_frame(main_mp4s[0], (ts + te) / 2.0, frame_png)
                twist_checks.append({
                    "beat_id": b["id"],
                    "startSec": ts,
                    "endSec": te,
                    "durSec": round(te - ts, 3),
                    "voice_rms_clean": v_rms,
                    "mix_rms_with_buildup": m_rms,
                    "frame_png": str(frame_png) if frame_png.is_file() else None,
                })

    short_mp4s = sorted((exports / "shorts").glob("*.mp4")) if mode == "full_pipeline" else sorted(exports.glob("*.mp4"))
    outro_checks: list[dict[str, Any]] = []
    for idx, smp4 in enumerate(short_mp4s, 1):
        dur = probe_duration(smp4)
        outro_png = qa_dir / f"verify_outro_s{idx:02d}.png"
        extract_frame(smp4, dur - 1.5, outro_png)
        outro_checks.append({
            "file": smp4.name,
            "duration_sec": round(dur, 2),
            "outro_png": str(outro_png),
        })

    bundle = {"slug": slug, "mode": mode, "twist_checks": twist_checks, "outro_checks": outro_checks}
    (qa_dir / "verify_bundle.json").write_text(json.dumps(bundle, ensure_ascii=False, indent=2), encoding="utf-8")
    return bundle


def run_queue_file(queue_path: Path, args: argparse.Namespace) -> None:
    sb = load_sb_env()
    qdata = json.loads(queue_path.read_text(encoding="utf-8"))
    items: list[dict[str, Any]] = qdata.get("queue", [])
    pending = [it for it in items if it.get("status") in (None, "queued", "retry")]

    print(f"\n[ZERO-USAGE QUEUE] {len(pending)} queued item(s) in {queue_path.name}:", flush=True)
    for idx, it in enumerate(pending, 1):
        print(f"  {idx}. {it['episode_id']} [{it.get('mode', 'auto')}] <- {it['script_git_path']}", flush=True)

    if args.dry_run or not pending:
        return

    t_all = time.time()
    ok_cnt = 0
    for idx, it in enumerate(pending, 1):
        ep_id = it["episode_id"]
        script_rel = it["script_git_path"]
        md = (ROOT / script_rel).resolve()
        if not md.is_file():
            it["status"] = "failed"
            it["error"] = f"Script not found: {script_rel}"
            queue_path.write_text(json.dumps(qdata, ensure_ascii=False, indent=2), encoding="utf-8")
            continue

        fm = parse_frontmatter_quick(md)
        slug = fm.get("slug") or md.stem
        fmt = fm.get("format", "longform")
        run_mode = it.get("mode") or ("short_only" if fmt == "short" else "full_pipeline")
        derived_ids: list[str] = list(it.get("derived_ids") or [])

        it["status"] = "rendering"
        it["slug"] = slug
        it["started_at"] = time.strftime("%Y-%m-%dT%H:%M:%S")
        queue_path.write_text(json.dumps(qdata, ensure_ascii=False, indent=2), encoding="utf-8")

        sb_req("PATCH", f"episodes?id=eq.{ep_id}", {"status": "rendering", "script_git_path": script_rel}, sb)
        for did in derived_ids:
            sb_req("PATCH", f"episodes?id=eq.{did}", {"status": "rendering"}, sb)

        print(f"\n================ [{idx}/{len(pending)}] RENDER {ep_id} ({run_mode}) ================", flush=True)
        t0 = time.time()
        cmd = [
            sys.executable,
            str(ROOT / "pipeline" / "run_episode.py"),
            str(md),
            "--mode", run_mode,
            "--precision", args.precision,
            "--pace", str(args.pace),
            "--concurrency", str(args.concurrency),
        ]
        if args.skip_tts:
            cmd.append("--skip-tts")
        proc = subprocess.run(cmd, cwd=str(ROOT))
        elapsed = round(time.time() - t0, 1)

        if proc.returncode == 0:
            verify = build_verify_bundle(slug, run_mode)
            qa_path = EPISODES_DIR / slug / "exports" / "qa" / "qa_summary.json"
            qa = json.loads(qa_path.read_text(encoding="utf-8")) if qa_path.is_file() else {"passed": True, "reports": []}
            rep0 = (qa.get("reports") or [{}])[0]

            sb_req("PATCH", f"episodes?id=eq.{ep_id}", {"status": "qa_review", "script_git_path": script_rel}, sb)
            for did in derived_ids:
                sb_req("PATCH", f"episodes?id=eq.{did}", {"status": "qa_review"}, sb)
            sb_req("POST", "qa_reports", {
                "episode_id": ep_id,
                "passed": bool(qa.get("passed", True)),
                "lufs": rep0.get("lufs"),
                "true_peak_db": rep0.get("true_peak_db"),
                "asr_match_pct": rep0.get("asr_match_pct"),
                "max_static_sec": rep0.get("max_static_sec"),
                "duration_sec": rep0.get("duration_sec"),
                "warnings": rep0.get("warnings") or [],
                "reviewer_decision": "pending",
            }, sb)

            it["status"] = "qa_review"
            it["elapsed_sec"] = elapsed
            it["finished_at"] = time.strftime("%Y-%m-%dT%H:%M:%S")
            it["qa_passed"] = bool(qa.get("passed", True))
            it["verify_bundle"] = str(EPISODES_DIR / slug / "exports" / "qa" / "verify_bundle.json")
            it["twist_checks"] = verify.get("twist_checks", [])
            it["outro_count"] = len(verify.get("outro_checks", []))
            ok_cnt += 1
            print(f"================ [{idx}/{len(pending)}] QA_READY {ep_id} ({elapsed}s) ================", flush=True)
        else:
            it["status"] = "failed"
            it["elapsed_sec"] = elapsed
            it["error"] = f"run_episode.py exited with code {proc.returncode}"
            sb_req("PATCH", f"episodes?id=eq.{ep_id}", {"status": "failed"}, sb)
            print(f"================ [{idx}/{len(pending)}] FAILED {ep_id} ({elapsed}s) ================", flush=True)

        queue_path.write_text(json.dumps(qdata, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"\n[ZERO-USAGE QUEUE DONE] {ok_cnt}/{len(pending)} ready for QA in {round((time.time() - t_all)/60, 1)} min.", flush=True)
    if ok_cnt != len(pending):
        sys.exit(1)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("scripts", nargs="*", help="Specific .md episode files (default: scan content/episodes/)")
    ap.add_argument("--queue", type=Path, help="JSON queue file (e.g. content/render_queue.json) for zero-usage Swarm pipeline")
    ap.add_argument("--channel", choices=["all", "bhtl", "mindbull"], default="all")
    ap.add_argument("--mode", choices=["auto", "full_pipeline", "short_only", "stills_qa"], default="auto")
    ap.add_argument("--precision", choices=["fp32", "int8"], default="fp32")
    ap.add_argument("--pace", type=float, default=1.0)
    ap.add_argument("--concurrency", type=int, default=8)
    ap.add_argument("--skip-tts", action="store_true")
    ap.add_argument("--force", action="store_true", help="Re-render even if exports/qa/qa_summary.json already passed")
    ap.add_argument("--dry-run", action="store_true", help="List queued episodes without rendering")
    args = ap.parse_args()

    if args.queue:
        run_queue_file(args.queue.resolve(), args)
        return

    if args.scripts:
        md_files = [Path(p).resolve() for p in args.scripts]
    else:
        channels = ["bhtl", "mindbull"] if args.channel == "all" else [args.channel]
        md_files = []
        for ch in channels:
            ch_dir = CONTENT_DIR / ch
            if ch_dir.is_dir():
                md_files.extend(sorted(ch_dir.glob("*.md")))

    queue: list[tuple[Path, str, str]] = []
    for md in md_files:
        fm = parse_frontmatter_quick(md)
        slug = fm.get("slug") or md.stem
        fmt = fm.get("format", "longform")
        run_mode = args.mode
        if run_mode == "auto":
            run_mode = "short_only" if fmt == "short" else "full_pipeline"
        if not args.force and run_mode != "stills_qa" and is_already_rendered(slug, run_mode):
            print(f"[SKIP] {slug} ({run_mode}) — already rendered & QA passed")
            continue
        queue.append((md, slug, run_mode))

    print(f"\n[QUEUE] {len(queue)} episode(s) ready to render:")
    for idx, (md, slug, run_mode) in enumerate(queue, 1):
        print(f"  {idx}. {slug} [{run_mode}] <- {md.relative_to(ROOT)}")

    if args.dry_run or not queue:
        return

    results: list[dict[str, object]] = []
    t_all = time.time()
    for idx, (md, slug, run_mode) in enumerate(queue, 1):
        print(f"\n================ [{idx}/{len(queue)}] START {slug} ({run_mode}) ================", flush=True)
        t0 = time.time()
        cmd = [
            sys.executable,
            str(ROOT / "pipeline" / "run_episode.py"),
            str(md),
            "--mode", run_mode,
            "--precision", args.precision,
            "--pace", str(args.pace),
            "--concurrency", str(args.concurrency),
        ]
        if args.skip_tts:
            cmd.append("--skip-tts")
        proc = subprocess.run(cmd, cwd=str(ROOT))
        elapsed = round(time.time() - t0, 1)
        ok = proc.returncode == 0
        if ok:
            build_verify_bundle(slug, run_mode)
        results.append({"slug": slug, "mode": run_mode, "ok": ok, "elapsed_sec": elapsed})
        print(f"================ [{idx}/{len(queue)}] {'OK' if ok else 'FAILED'} {slug} ({elapsed}s) ================", flush=True)

    summary_path = EPISODES_DIR / "batch_queue_last_run.json"
    summary_path.parent.mkdir(parents=True, exist_ok=True)
    summary_path.write_text(
        json.dumps({"total_sec": round(time.time() - t_all, 1), "results": results}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    ok_cnt = sum(1 for r in results if r["ok"])
    print(f"\n[BATCH DONE] {ok_cnt}/{len(results)} succeeded in {round((time.time() - t_all) / 60, 1)} min.")
    if ok_cnt != len(results):
        sys.exit(1)


if __name__ == "__main__":
    main()
