#!/usr/bin/env python3
"""Batch upload all rendered episodes (BHTL, Loc Cao, MindBull) to Google Drive
and bind `drive_folder_url` into:
  1. content/drive_links.json
  2. content/backlog.json & apps/dashboard/src/data/backlog.json
  3. Supabase `episodes` table (`drive_folder_url`)

Idempotent & resumable: skips files already present in each episode's Drive folder.
"""
from __future__ import annotations

import argparse
import datetime
import json
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "worker"))

from drive_sync import DEFAULT_ROOT_ID, _parse_gdrive_id, find_or_create_folder, run_gdrive

DRIVE_LINKS_PATH = ROOT / "content" / "drive_links.json"
CHANNEL_FOLDER_MAP = {
    "bhtl": "Bò Học Tâm Lý",
    "mindbull": "MindBull EN",
    "loccao": "Loc Cao",
}


def load_supabase_env() -> tuple[str, str]:
    env: dict[str, str] = {}
    for p in [ROOT / "apps" / "dashboard" / ".env.local", ROOT / ".env"]:
        if not p.is_file():
            continue
        for line in p.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                env.setdefault(k.strip(), v.strip().strip('"').strip("'"))
    url = env.get("NEXT_PUBLIC_SUPABASE_URL") or env.get("SUPABASE_URL") or ""
    key = env.get("SUPABASE_SERVICE_ROLE_KEY") or env.get("SUPABASE_ANON_KEY") or env.get("NEXT_PUBLIC_SUPABASE_ANON_KEY") or ""
    return url, key


def patch_supabase_drive_url(sb_url: str, sb_key: str, ep_id: str, folder_url: str) -> bool:
    if not sb_url or not sb_key:
        return False
    url = f"{sb_url.rstrip('/')}/rest/v1/episodes?id=eq.{urllib.parse.quote(ep_id)}"
    payload = json.dumps({"drive_folder_url": folder_url}).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        method="PATCH",
        headers={
            "apikey": sb_key,
            "Authorization": f"Bearer {sb_key}",
            "Content-Type": "application/json",
            "Prefer": "return=minimal",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=15):
            return True
    except Exception:
        return False


def sync_backlogs(drive_links: dict[str, dict]) -> None:
    by_id = {k.upper(): v["folder_url"] for k, v in drive_links.items() if v.get("folder_url")}
    for rel in [Path("content") / "backlog.json", Path("apps") / "dashboard" / "src" / "data" / "backlog.json"]:
        p = ROOT / rel
        if not p.is_file():
            continue
        data = json.loads(p.read_text(encoding="utf-8"))
        changed = False
        for ep in data.get("episodes", []):
            eid = str(ep.get("id", "")).upper()
            if eid in by_id and ep.get("drive_folder_url") != by_id[eid]:
                ep["drive_folder_url"] = by_id[eid]
                changed = True
        if changed:
            p.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def list_folder_files(folder_id: str) -> dict[str, str]:
    out = run_gdrive(["readonly", "ls", folder_id, "--json"])
    try:
        items = json.loads(out.lstrip("\ufeff"))
        if isinstance(items, dict):
            items = items.get("files", [])
        return {it.get("name", ""): it.get("id", "") for it in items if it.get("name")}
    except Exception:
        return {}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--channel", default="all", choices=("all", "bhtl", "loccao", "mindbull"))
    ap.add_argument("--root-folder", default=DEFAULT_ROOT_ID)
    args = ap.parse_args()

    drive_links: dict[str, dict] = {}
    if DRIVE_LINKS_PATH.is_file():
        try:
            drive_links = json.loads(DRIVE_LINKS_PATH.read_text(encoding="utf-8"))
        except Exception:
            drive_links = {}

    sb_url, sb_key = load_supabase_env()
    ch_folder_cache: dict[str, str] = {}
    ep_folder_cache: dict[str, dict[str, str]] = {}

    eps_root = ROOT / "episodes"
    targets: list[tuple[Path, dict, list[Path]]] = []
    for d in sorted(eps_root.iterdir()):
        if not d.is_dir():
            continue
        ej = d / "episode.json"
        ex = d / "exports"
        if not ej.is_file() or not ex.is_dir():
            continue
        mp4s = sorted([p for p in ex.iterdir() if p.is_file() and p.suffix.lower() == ".mp4" and not p.name.startswith("tmp-")])
        if not mp4s:
            continue
        ep = json.loads(ej.read_text(encoding="utf-8"))
        ch = str(ep.get("channel") or "bhtl").strip().lower()
        if args.channel != "all" and ch != args.channel:
            continue
        files: list[Path] = []
        for ext in ("*.mp4", "*thumb.png", "*.srt", "*.txt"):
            for f in sorted(ex.glob(ext)):
                if not f.name.startswith("tmp-"):
                    files.append(f)
        if (d / "script.md").is_file():
            files.append(d / "script.md")
        targets.append((d, ep, files))

    print(f"Found {len(targets)} rendered episodes to sync to Google Drive (root={args.root_folder})", flush=True)
    uploaded_eps = 0
    errors: list[dict] = []

    for idx, (ep_dir, ep, files) in enumerate(targets, 1):
        ep_id = str(ep.get("id") or ep_dir.name).upper()
        ch = str(ep.get("channel") or "bhtl").strip().lower()
        ch_name = CHANNEL_FOLDER_MAP.get(ch, "Bò Học Tâm Lý")
        label = ep.get("meta", {}).get("episodeLabel") or ep_id
        title = (ep.get("meta", {}).get("title") or ep_dir.name).replace("/", "-").replace("\\", "-").replace(":", " -")
        folder_name = f"{label} - {title[:60]}".strip()

        print(f"\n[{idx}/{len(targets)}] {ep_id} ({ch_name}) -> {folder_name}", flush=True)
        try:
            if ch_name not in ch_folder_cache:
                ch_folder_cache[ch_name] = find_or_create_folder(ch_name, args.root_folder)
                ep_folder_cache[ch_name] = list_folder_files(ch_folder_cache[ch_name])

            ch_id = ch_folder_cache[ch_name]
            ep_folder_id = ep_folder_cache[ch_name].get(folder_name)
            if not ep_folder_id:
                ep_folder_id = find_or_create_folder(folder_name, ch_id)
                ep_folder_cache[ch_name][folder_name] = ep_folder_id

            existing_files = list_folder_files(ep_folder_id)
            file_entries = []
            mp4_url = None
            for fpath in files:
                if fpath.name in existing_files:
                    fid = existing_files[fpath.name]
                    print(f"  SKIP (exists): {fpath.name}", flush=True)
                else:
                    print(f"  UP ({fpath.stat().st_size / (1024*1024):.1f} MB): {fpath.name}", flush=True)
                    out = run_gdrive(["mutate", "upload", str(fpath), "--parent", ep_folder_id, "--json"])
                    fid = _parse_gdrive_id(out)
                furl = f"https://drive.google.com/file/d/{fid}/view" if fid else f"https://drive.google.com/drive/folders/{ep_folder_id}"
                if fpath.suffix.lower() == ".mp4":
                    mp4_url = furl
                file_entries.append({"name": fpath.name, "id": fid, "url": furl})

            folder_url = f"https://drive.google.com/drive/folders/{ep_folder_id}"
            drive_links[ep_id] = {
                "id": ep_id,
                "slug": ep_dir.name,
                "channel": ch,
                "folder_id": ep_folder_id,
                "folder_url": folder_url,
                "mp4_url": mp4_url,
                "files": file_entries,
                "synced_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            }
            DRIVE_LINKS_PATH.write_text(json.dumps(drive_links, ensure_ascii=False, indent=2), encoding="utf-8")
            patch_supabase_drive_url(sb_url, sb_key, ep_id, folder_url)
            uploaded_eps += 1
        except Exception as e:
            print(f"  ERROR {ep_id}: {e}", flush=True)
            errors.append({"episode": ep_id, "error": str(e)[:250]})

    sync_backlogs(drive_links)
    print("\n=== DRIVE SYNC SUMMARY ===", flush=True)
    print(json.dumps({"synced": uploaded_eps, "total": len(targets), "errors": errors}, ensure_ascii=False, indent=2), flush=True)


if __name__ == "__main__":
    main()
