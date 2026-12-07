"""Zero-AI Batch Render Queue for Bò Học Tâm Lý & MindBull.

Workflow:
  Phase 1 (Fast, Creative): Author multiple episode scripts (.md) + fetch archival
    photos first, review scripts/stills in minutes.
  Phase 2 (Unattended / Overnight, ZERO AI token usage): Run this queue script on
    one or more machines to synthesize TTS + render 16:9 Long-form + Outros +
    Derived 9:16 Shorts sequentially, skipping episodes already rendered.

Examples:
  # Render all unrendered episodes under content/episodes/
  python pipeline/batch_render_queue.py

  # Render specific channel or files
  python pipeline/batch_render_queue.py --channel bhtl --concurrency 8
  python pipeline/batch_render_queue.py content/episodes/bhtl/bhtl-l05-*.md --mode full_pipeline

  # Fast preview pass (covers + 3 QA stills only, ~25s per episode)
  python pipeline/batch_render_queue.py --mode stills_qa
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTENT_DIR = ROOT / "content" / "episodes"
EPISODES_DIR = ROOT / "episodes"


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
        if mode == "short_only":
            return any(exports_dir.glob("*.mp4"))
        return any(exports_dir.glob("*.mp4"))
    except Exception:
        return False


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("scripts", nargs="*", help="Specific .md episode files (default: scan content/episodes/)")
    ap.add_argument("--channel", choices=["all", "bhtl", "mindbull"], default="all")
    ap.add_argument("--mode", choices=["auto", "full_pipeline", "short_only", "stills_qa"], default="auto")
    ap.add_argument("--precision", choices=["fp32", "fp16"], default="fp32")
    ap.add_argument("--pace", type=float, default=1.0)
    ap.add_argument("--concurrency", type=int, default=8)
    ap.add_argument("--force", action="store_true", help="Re-render even if exports/qa/qa_summary.json already passed")
    ap.add_argument("--dry-run", action="store_true", help="List queued episodes without rendering")
    args = ap.parse_args()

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
        proc = subprocess.run(cmd, cwd=str(ROOT))
        elapsed = round(time.time() - t0, 1)
        ok = proc.returncode == 0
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
