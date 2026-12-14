#!/usr/bin/env python3
"""Resumable Autonomous Render + >=95/100 Self-QA + Live Supabase Sync Queue.

Runs ONE Remotion render at a time (`render_v5.py --concurrency 6`), runs `qa_score_95.py --stage post`,
extracts `qa_contact_sheet.jpg`, and updates `public.episodes` & `public.qa_reports` on Supabase.

Usage:
  python pipeline/autonomous_factory_v9.py --channels vn-lit vn-history vn-sport --concurrency 6
  python pipeline/autonomous_factory_v9.py --slugs vl-s01-... vh-s11-... --concurrency 6
  python pipeline/autonomous_factory_v9.py --all-ready --concurrency 6
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

import requests

ROOT = Path(__file__).resolve().parents[1]
PIPELINE_DIR = ROOT / "pipeline"
MANIFEST_PATH = ROOT / "content" / "factory_80_manifest.json"
EXPANSION_CHANNELS = (
    "vn-sport",
    "vn-history",
    "vn-lit",
    "vn-geo",
    "vn-teardown",
    "global-history",
    "global-geo",
    "global-biz",
)


def _load_supabase_creds() -> tuple[str, str] | None:
    env: dict[str, str] = {}
    env_file = ROOT / ".env"
    if env_file.is_file():
        for raw in env_file.read_text(encoding="utf-8").splitlines():
            s = raw.strip()
            if s and not s.startswith("#") and "=" in s:
                k, v = s.split("=", 1)
                env[k.strip()] = v.strip().strip('"').strip("'")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or env.get("SUPABASE_SERVICE_ROLE_KEY", "")
    url = os.environ.get("SUPABASE_URL") or env.get("SUPABASE_URL", "")
    if not key:
        return None
    if not url.startswith("http"):
        if "." not in key:
            return None
        p = key.split(".")[1]
        ref = json.loads(base64.urlsafe_b64decode(p + "=" * (-len(p) % 4)).decode("utf-8"))["ref"]
        url = f"https://{ref}.supabase.co"
    return url.rstrip("/"), key


def _sync_supabase(ep_id: str, qa_data: dict[str, Any], sb: tuple[str, str] | None) -> None:
    if not sb or not ep_id:
        return
    base, key = sb
    headers = {"apikey": key, "Authorization": f"Bearer {key}", "Content-Type": "application/json"}
    passed = bool(qa_data.get("passed"))
    new_status = "approved" if passed else "qa_review"
    metrics = qa_data.get("metrics") or {}
    metrics["qa_score_95"] = qa_data.get("total_score")

    try:
        requests.patch(
            f"{base}/rest/v1/episodes?id=eq.{ep_id}",
            headers=headers,
            json={
                "status": new_status,
                "metrics": metrics,
                "production_note": f"QA95={qa_data.get('total_score')}/100 ({'PASS' if passed else 'NEEDS_FIX'})",
            },
            timeout=20,
        )
        requests.post(
            f"{base}/rest/v1/qa_reports",
            headers={**headers, "Prefer": "return=minimal"},
            json={
                "episode_id": ep_id,
                "passed": passed,
                "lufs": metrics.get("lufs"),
                "true_peak_db": metrics.get("true_peak_db"),
                "duration_sec": metrics.get("duration_sec"),
                "warnings": (qa_data.get("pre_issues") or []) + (qa_data.get("post_issues") or []),
                "reviewer_decision": "approved" if passed else "pending",
                "reviewer_notes": f"Autonomous Factory v9 QA Score: {qa_data.get('total_score')}/100",
            },
            timeout=20,
        )
    except Exception as exc:
        print(f"  [supabase warn] {ep_id}: {exc}", flush=True)


def discover_bundles(channels: list[str], slugs: list[str]) -> list[Path]:
    found: list[Path] = []
    if slugs:
        for ch in EXPANSION_CHANNELS:
            for s in slugs:
                p = ROOT / "ep" / ch / "short" / s / "episode.json"
                if p.is_file():
                    found.append(p)
        return found

    target_chs = channels or list(EXPANSION_CHANNELS)
    for ch in target_chs:
        base = ROOT / "ep" / ch / "short"
        if base.is_dir():
            for ep_json in sorted(base.glob("*/episode.json")):
                found.append(ep_json)
    return found


def _flush_manifest(items: list[dict[str, Any]]) -> None:
    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(
        json.dumps({"items": items, "total": len(items)}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--channels", nargs="*", default=[])
    ap.add_argument("--slugs", nargs="*", default=[])
    ap.add_argument("--all-ready", action="store_true")
    ap.add_argument("--only-missing", action="store_true", help="Skip bundles that already have an output MP4 + cover")
    ap.add_argument("--concurrency", type=int, default=6)
    ap.add_argument("--limit", type=int, default=0, help="Stop after N processed episodes (0=unlimited)")
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()

    bundles = discover_bundles(args.channels, args.slugs)
    print(f"[factory_v9] Discovered {len(bundles)} episode bundles.", flush=True)
    sb = _load_supabase_creds()
    manifest_items: list[dict[str, Any]] = []
    processed = 0

    for idx, ep_json in enumerate(bundles, 1):
        slug = ep_json.parent.name
        data = json.loads(ep_json.read_text(encoding="utf-8"))
        ep_id = str(data.get("episodeId") or slug.upper())
        ch = str(data.get("channel") or "")
        out_dir = ep_json.parent / "outputs"
        qa_file = out_dir / "qa_score_95.json"
        mp4 = out_dir / f"{slug}-9x16.mp4"
        cover = out_dir / f"{slug}-cover-9x16.png"

        if args.only_missing and not args.force and mp4.is_file() and cover.is_file():
            print(f"[{idx}/{len(bundles)}] SKIP EXISTING {ep_id} ({slug})", flush=True)
            old_score = None
            old_passed = None
            if qa_file.is_file():
                try:
                    q = json.loads(qa_file.read_text(encoding="utf-8"))
                    old_score = q.get("total_score")
                    old_passed = q.get("passed")
                except Exception:
                    pass
            manifest_items.append({"episode_id": ep_id, "channel": ch, "slug": slug, "score": old_score, "passed": old_passed, "stage": "existing"})
            _flush_manifest(manifest_items)
            continue

        if not args.force and qa_file.is_file() and mp4.is_file() and cover.is_file():
            try:
                old_qa = json.loads(qa_file.read_text(encoding="utf-8"))
                if old_qa.get("passed") and int(old_qa.get("total_score") or 0) >= 95:
                    print(f"[{idx}/{len(bundles)}] SKIP PASS {ep_id} ({slug}): {old_qa['total_score']}/100", flush=True)
                    manifest_items.append({"episode_id": ep_id, "channel": ch, "slug": slug, "score": old_qa["total_score"], "passed": True})
                    _flush_manifest(manifest_items)
                    continue
            except Exception:
                pass

        # 1. Pre-render 55-pt check
        pre = subprocess.run(
            [sys.executable, str(PIPELINE_DIR / "qa_score_95.py"), "--stage", "pre", str(ep_json)],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
        )
        if pre.returncode != 0:
            print(f"[{idx}/{len(bundles)}] PRE-FAIL {ep_id} ({slug}):\n{pre.stdout}", flush=True)
            manifest_items.append({"episode_id": ep_id, "channel": ch, "slug": slug, "score": 0, "passed": False, "stage": "pre_fail"})
            _flush_manifest(manifest_items)
            continue

        # 2. Render 9x16
        t0 = time.time()
        print(f"[{idx}/{len(bundles)}] RENDERING {ep_id} ({ch} / {slug})...", flush=True)
        try:
            ren = subprocess.run(
                [sys.executable, str(PIPELINE_DIR / "render_v5.py"), slug, "--mode", "short9x16", "--concurrency", str(args.concurrency)],
                cwd=str(ROOT),
            )
            ren_rc = ren.returncode
        except Exception as exc:
            print(f"[{idx}/{len(bundles)}] RENDER-EXC {ep_id} ({slug}): {exc}", flush=True)
            ren_rc = 1

        if ren_rc != 0:
            print(f"[{idx}/{len(bundles)}] RENDER-ERR {ep_id} ({slug})", flush=True)
            manifest_items.append({"episode_id": ep_id, "channel": ch, "slug": slug, "score": 0, "passed": False, "stage": "render_err"})
            _flush_manifest(manifest_items)
            continue

        # 3. Post-render 100-pt QA
        try:
            post = subprocess.run(
                [sys.executable, str(PIPELINE_DIR / "qa_score_95.py"), "--stage", "post", str(ep_json)],
                cwd=str(ROOT),
                capture_output=True,
                text=True,
            )
            print(post.stdout.strip(), flush=True)
        except Exception as exc:
            print(f"[{idx}/{len(bundles)}] POST-QA-EXC {ep_id}: {exc}", flush=True)
        qa_data = json.loads(qa_file.read_text(encoding="utf-8")) if qa_file.is_file() else {"total_score": 0, "passed": False}
        _sync_supabase(ep_id, qa_data, sb)
        dt = time.time() - t0
        print(f"[{idx}/{len(bundles)}] DONE {ep_id} in {dt:.1f}s -> {qa_data.get('total_score')}/100", flush=True)
        manifest_items.append({"episode_id": ep_id, "channel": ch, "slug": slug, "score": qa_data.get("total_score"), "passed": qa_data.get("passed")})
        _flush_manifest(manifest_items)

        processed += 1
        if args.limit and processed >= args.limit:
            break

    _flush_manifest(manifest_items)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
