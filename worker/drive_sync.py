#!/usr/bin/env python3
"""Upload rendered episode deliverables (MP4s, covers, SRTs, QA summary) to Google Drive via `gdrive` CLI."""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_ROOT_ID = os.environ.get("DRIVE_ROOT_FOLDER_ID", "1om9KqEZx3oDT8n5fHDmf20kJm59ehjVS")


def run_gdrive(args: list[str], retries: int = 4) -> str:
    exe = shutil.which("gdrive")
    if not exe:
        raise RuntimeError("`gdrive` CLI not found in PATH.")
    delay = 2.0
    for attempt in range(retries):
        proc = subprocess.run([exe, *args], capture_output=True, text=True)
        if proc.returncode == 0:
            return proc.stdout
        err = (proc.stderr or "") + (proc.stdout or "")
        if "RATE_LIMIT" in err or "429" in err or "userRateLimitExceeded" in err:
            time.sleep(delay)
            delay *= 2.0
            continue
        raise RuntimeError(f"gdrive failed ({proc.returncode}): {err.strip()}")
    raise RuntimeError("gdrive failed after retries")


def _parse_gdrive_id(out: str) -> str | None:
    out = out.lstrip("\ufeff").strip()
    if not out:
        return None
    try:
        data = json.loads(out)
        if isinstance(data, dict):
            return data.get("id") or (data.get("file") or {}).get("id")
    except json.JSONDecodeError:
        pass
    import re
    m = re.search(r"\b([A-Za-z0-9_-]{25,})\b", out)
    return m.group(1) if m else None


def find_or_create_folder(name: str, parent_id: str) -> str:
    out = run_gdrive(["readonly", "ls", parent_id, "--json"])
    try:
        items = json.loads(out.lstrip("\ufeff"))
        if isinstance(items, dict):
            items = items.get("files", [])
        for it in items:
            if it.get("mimeType") == "application/vnd.google-apps.folder" and it.get("name") == name:
                return it["id"]
    except json.JSONDecodeError:
        pass
    out = run_gdrive(["mutate", "mkdir", name, "--parent", parent_id, "--json"])
    fid = _parse_gdrive_id(out)
    if fid:
        return fid
    refreshed = json.loads(run_gdrive(["readonly", "ls", parent_id, "--json"]).lstrip("\ufeff"))
    for it in (refreshed if isinstance(refreshed, list) else refreshed.get("files", [])):
        if it.get("mimeType") == "application/vnd.google-apps.folder" and it.get("name") == name:
            return it["id"]
    raise RuntimeError(f"Could not find created Drive folder '{name}'")


def upload_episode_to_drive(slug: str, root_folder_id: str = DEFAULT_ROOT_ID) -> dict:
    ep_dir = ROOT / "episodes" / slug
    ep = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    exports = ep_dir / "exports"
    label = ep.get("meta", {}).get("episodeLabel") or ep.get("id") or slug
    title = ep.get("meta", {}).get("title") or slug
    folder_name = f"{label} - {title[:60]}".strip()

    channel_folder_map = {
        "bhtl": "Bò Học Tâm Lý",
        "mindbull": "MindBull EN",
        "loccao": "Loc Cao",
    }
    ch_name = channel_folder_map.get(ep.get("channel", "bhtl"), "Bò Học Tâm Lý")
    ch_id = find_or_create_folder(ch_name, root_folder_id)
    ep_folder_id = find_or_create_folder(folder_name, ch_id)

    files_to_upload: list[Path] = []
    for ext in ("*.mp4", "*.wav", "*.png", "*.jpg", "*.srt", "*.txt"):
        files_to_upload.extend(sorted(exports.glob(ext)))
    if (ep_dir / "script.md").is_file():
        files_to_upload.append(ep_dir / "script.md")

    uploaded = []
    for fpath in files_to_upload:
        out = run_gdrive(["mutate", "upload", str(fpath), "--parent", ep_folder_id, "--json"])
        fid = _parse_gdrive_id(out)
        uploaded.append({
            "label": fpath.name,
            "file_id": fid,
            "url": f"https://drive.google.com/file/d/{fid}/view" if fid else f"https://drive.google.com/drive/folders/{ep_folder_id}",
        })

    return {
        "folder_id": ep_folder_id,
        "folder_url": f"https://drive.google.com/drive/folders/{ep_folder_id}",
        "files": uploaded,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("slug")
    ap.add_argument("--root-folder", default=DEFAULT_ROOT_ID)
    args = ap.parse_args()
    res = upload_episode_to_drive(args.slug, args.root_folder)
    print(json.dumps(res, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
