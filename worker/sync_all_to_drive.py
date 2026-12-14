#!/usr/bin/env python3
"""Smart, idempotent Google Drive sync & link binder for all Media Factory channels
defined in content/channels_registry.json:
  - Core channels keep their fixed parent folder IDs (BHTL Long/Short, MindBull, Loc Cao).
  - Expansion channels with `drive_parent_id: null` auto-create (or reuse) a dedicated
    channel folder under Google Drive `root` on first sync.

Reuses existing episode folders matched by episode ID (e.g. BHTL-S85, MB-L09, LC-01),
uploads only missing rendered episodes/files, and binds `drive_folder_url` into:
  1. content/drive_links.json
  2. content/backlog.json & apps/dashboard/src/data/backlog.json
  3. Supabase `episodes` table (`drive_folder_url`)
"""
from __future__ import annotations

import argparse
import datetime
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DRIVE_LINKS_PATH = ROOT / "content" / "drive_links.json"
CHANNELS_REGISTRY_PATH = ROOT / "content" / "channels_registry.json"
DEFAULT_ACCOUNT = os.environ.get("AGY_ACCOUNT", "loccao102@gmail.com")

_FALLBACK_CHANNEL_PARENTS: dict[tuple[str, str], str] = {
    ("bhtl", "longform"): "1om9KqEZx3oDT8n5fHDmf20kJm59ehjVS",
    ("bhtl", "short"): "1S0yNmBK1Q_-yUnkIBkuHRZF2iACYnxJH",
    ("mindbull", "longform"): "1IJbXLEyz9j42UQGcoDQka00Ovf0ePQMX",
    ("mindbull", "short"): "1IJbXLEyz9j42UQGcoDQka00Ovf0ePQMX",
    ("loccao", "short"): "1d2h0jIOgeWp31k2j87dhx4M6QRz0gBbj",
    ("loccao", "longform"): "1d2h0jIOgeWp31k2j87dhx4M6QRz0gBbj",
}


def load_channels_registry() -> dict[str, dict]:
    if CHANNELS_REGISTRY_PATH.is_file():
        try:
            raw = json.loads(CHANNELS_REGISTRY_PATH.read_text(encoding="utf-8"))
            items = raw.get("channels") if isinstance(raw, dict) else raw
            if isinstance(items, list):
                out = {
                    str(it["id"]).strip().lower(): it
                    for it in items
                    if isinstance(it, dict) and it.get("id")
                }
                if out:
                    return out
        except Exception:
            pass
    return {
        "bhtl": {"id": "bhtl", "name": "Bò Học Tâm Lý", "drive_parent_id": {"longform": "1om9KqEZx3oDT8n5fHDmf20kJm59ehjVS", "short": "1S0yNmBK1Q_-yUnkIBkuHRZF2iACYnxJH"}},
        "loccao": {"id": "loccao", "name": "Loc Cao", "drive_parent_id": "1d2h0jIOgeWp31k2j87dhx4M6QRz0gBbj"},
        "mindbull": {"id": "mindbull", "name": "MindBull", "drive_parent_id": "1IJbXLEyz9j42UQGcoDQka00Ovf0ePQMX"},
    }


def resolve_configured_parent_id(registry: dict[str, dict], ch: str, fmt: str) -> str | None:
    cfg = registry.get(ch) or {}
    raw_pid = cfg.get("drive_parent_id")
    if isinstance(raw_pid, dict):
        pid = raw_pid.get(fmt) or raw_pid.get("default") or raw_pid.get("short") or raw_pid.get("longform")
        return str(pid) if pid else None
    if isinstance(raw_pid, str) and raw_pid.strip():
        return raw_pid.strip()
    return _FALLBACK_CHANNEL_PARENTS.get((ch, fmt))


def ensure_channel_root_folder(
    ch: str,
    registry: dict[str, dict],
    root_items_cache: list[dict] | None,
    account: str,
) -> tuple[str, list[dict]]:
    """Find or create a channel folder under Drive `root` when drive_parent_id is null."""
    if root_items_cache is None:
        root_items_cache = list_folder_items("root", account)
    cfg = registry.get(ch) or {}
    ch_name = str(cfg.get("name") or ch).strip()
    folder_name = f"{ch_name} ({ch})"
    for it in root_items_cache:
        if it.get("mimeType") == "application/vnd.google-apps.folder":
            name = str(it.get("name") or "").strip()
            if name.lower() in (folder_name.lower(), ch_name.lower(), ch.lower()):
                print(f"[drive] Reusing root channel folder for '{ch}': {name} ({it['id']})", flush=True)
                return str(it["id"]), root_items_cache
    print(f"[drive] Auto-creating root channel folder for '{ch}': {folder_name}", flush=True)
    out = run_gdrive(["mutate", "mkdir", folder_name, "--parent", "root", "--json"], account=account)
    fid = _parse_id(out)
    if not fid:
        raise RuntimeError(f"Failed to auto-create Drive root folder '{folder_name}': {out}")
    root_items_cache.append({
        "id": fid,
        "name": folder_name,
        "mimeType": "application/vnd.google-apps.folder",
    })
    return fid, root_items_cache


def run_gdrive(args: list[str], account: str = DEFAULT_ACCOUNT, retries: int = 5) -> str:
    exe = shutil.which("gdrive")
    if not exe:
        raise RuntimeError("`gdrive` CLI not found in PATH.")
    env = {**os.environ, "AGY_ACCOUNT": account}
    delay = 3.0
    for _ in range(retries):
        proc = subprocess.run([exe, *args], capture_output=True, text=True, env=env)
        if proc.returncode == 0:
            return proc.stdout
        err = (proc.stderr or "") + (proc.stdout or "")
        if "RATE_LIMIT" in err or "429" in err or "rateLimitExceeded" in err or "userRateLimitExceeded" in err:
            time.sleep(delay)
            delay *= 2.0
            continue
        raise RuntimeError(f"gdrive failed ({proc.returncode}): {err.strip()}")
    raise RuntimeError("gdrive failed after retries")


def _parse_id(out: str) -> str | None:
    out = out.lstrip("\ufeff").strip()
    if not out:
        return None
    try:
        d = json.loads(out)
        if isinstance(d, dict):
            return d.get("id") or (d.get("file") or {}).get("id")
    except json.JSONDecodeError:
        pass
    m = re.search(r"\b([A-Za-z0-9_-]{25,})\b", out)
    return m.group(1) if m else None


def list_folder_items(folder_id: str, account: str) -> list[dict]:
    out = run_gdrive(["readonly", "ls", folder_id, "--max", "0", "--json"], account=account)
    try:
        items = json.loads(out.lstrip("\ufeff"))
        return items if isinstance(items, list) else items.get("files", [])
    except Exception:
        return []


def match_existing_folder(items: list[dict], ep_id: str) -> dict | None:
    pat = re.compile(rf"(?<![A-Za-z0-9]){re.escape(ep_id)}(?![A-Za-z0-9])", re.I)
    for it in items:
        if it.get("mimeType") == "application/vnd.google-apps.folder" and pat.search(it.get("name", "")):
            return it
    return None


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


def main() -> None:
    registry = load_channels_registry()
    valid_channels = ("all", *registry.keys())
    ap = argparse.ArgumentParser()
    ap.add_argument("--channel", default="all", choices=valid_channels)
    ap.add_argument("--account", default=DEFAULT_ACCOUNT)
    args = ap.parse_args()

    drive_links: dict[str, dict] = {}
    if DRIVE_LINKS_PATH.is_file():
        try:
            drive_links = json.loads(DRIVE_LINKS_PATH.read_text(encoding="utf-8"))
        except Exception:
            drive_links = {}

    sb_url, sb_key = load_supabase_env()

    targets: list[tuple[Path, dict, list[Path]]] = []
    seen_slugs: set[str] = set()
    candidate_dirs: list[Path] = []
    ep_root = ROOT / "ep"
    if ep_root.is_dir():
        candidate_dirs.extend(sorted(p.parent for p in ep_root.glob("*/*/*/episode.json")))
    episodes_root = ROOT / "episodes"
    if episodes_root.is_dir():
        candidate_dirs.extend(sorted(d for d in episodes_root.iterdir() if d.is_dir()))
    for d in candidate_dirs:
        if d.name.lower() in seen_slugs:
            continue
        ej = d / "episode.json"
        if not ej.is_file():
            continue
        ex = d / "exports"
        mp4s = sorted([p for p in ex.iterdir() if p.is_file() and p.suffix.lower() == ".mp4" and not p.name.startswith("tmp-")]) if ex.is_dir() else []
        if not mp4s and (d / "outputs").is_dir():
            ex = d / "outputs"
            mp4s = sorted([p for p in ex.iterdir() if p.is_file() and p.suffix.lower() == ".mp4" and not p.name.startswith("tmp-")])
        if not mp4s:
            continue
        seen_slugs.add(d.name.lower())
        ep = json.loads(ej.read_text(encoding="utf-8"))
        ch = str(ep.get("channel") or "bhtl").strip().lower()
        if args.channel != "all" and ch != args.channel:
            continue
        files: list[Path] = []
        for ext in ("*.mp4", "*thumb.png", "*cover-*.png", "*.srt", "*.txt"):
            for f in sorted(ex.glob(ext)):
                if not f.name.startswith("tmp-"):
                    files.append(f)
        if (d / "script.md").is_file():
            files.append(d / "script.md")
        targets.append((d, ep, files))

    print(f"Total rendered episodes to bind/upload: {len(targets)}", flush=True)

    # Resolve & preload only needed parent folders (auto-creating under Drive root when drive_parent_id is null)
    parent_cache: dict[str, list[dict]] = {}
    resolved_parents: dict[tuple[str, str], str] = {}
    root_items_cache: list[dict] | None = None

    for _, ep, _ in targets:
        ch = str(ep.get("channel") or "bhtl").strip().lower()
        fmt = "longform" if str(ep.get("format") or "").lower() in ("longform", "long") else "short"
        if (ch, fmt) in resolved_parents:
            continue
        pid = resolve_configured_parent_id(registry, ch, fmt)
        if not pid:
            pid, root_items_cache = ensure_channel_root_folder(ch, registry, root_items_cache, args.account)
        resolved_parents[(ch, fmt)] = pid
        if pid not in parent_cache:
            parent_cache[pid] = list_folder_items(pid, args.account)
            print(f"Loaded parent {pid} ({ch}/{fmt}): {len(parent_cache[pid])} items", flush=True)

    reused = 0
    uploaded_new = 0
    errors: list[dict] = []

    for idx, (ep_dir, ep, files) in enumerate(targets, 1):
        ep_id = str(ep.get("id") or ep_dir.name).upper()
        ch = str(ep.get("channel") or "bhtl").strip().lower()
        fmt = "longform" if str(ep.get("format") or "").lower() in ("longform", "long") else "short"
        parent_id = resolved_parents[(ch, fmt)]

        try:
            existing_folder = match_existing_folder(parent_cache[parent_id], ep_id)
            if existing_folder:
                ep_folder_id = existing_folder["id"]
                folder_url = f"https://drive.google.com/drive/folders/{ep_folder_id}"
                print(f"[{idx}/{len(targets)}] BIND EXISTING: {ep_id} -> {existing_folder['name']}", flush=True)
                drive_links[ep_id] = {
                    "id": ep_id,
                    "slug": ep_dir.name,
                    "channel": ch,
                    "folder_id": ep_folder_id,
                    "folder_name": existing_folder["name"],
                    "folder_url": folder_url,
                    "synced_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                }
                patch_supabase_drive_url(sb_url, sb_key, ep_id, folder_url)
                reused += 1
            else:
                title = (ep.get("meta", {}).get("title") or ep_dir.name).replace("/", "-").replace("\\", "-").replace(":", " -")
                folder_name = f"{ep_id} - {title[:65]}".strip()
                print(f"[{idx}/{len(targets)}] UPLOAD NEW: {ep_id} -> {folder_name}", flush=True)
                out = run_gdrive(["mutate", "mkdir", folder_name, "--parent", parent_id, "--json"], account=args.account)
                ep_folder_id = _parse_id(out)
                if not ep_folder_id:
                    raise RuntimeError(f"Failed to parse folder id from mkdir output: {out}")
                parent_cache[parent_id].append({
                    "id": ep_folder_id,
                    "name": folder_name,
                    "mimeType": "application/vnd.google-apps.folder",
                })
                file_entries = []
                mp4_url = None
                for fpath in files:
                    print(f"    UP ({fpath.stat().st_size / (1024*1024):.1f} MB): {fpath.name}", flush=True)
                    uout = run_gdrive(["mutate", "upload", str(fpath), "--parent", ep_folder_id, "--json"], account=args.account)
                    fid = _parse_id(uout)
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
                    "folder_name": folder_name,
                    "folder_url": folder_url,
                    "mp4_url": mp4_url,
                    "files": file_entries,
                    "synced_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                }
                patch_supabase_drive_url(sb_url, sb_key, ep_id, folder_url)
                uploaded_new += 1

            DRIVE_LINKS_PATH.write_text(json.dumps(drive_links, ensure_ascii=False, indent=2), encoding="utf-8")
        except Exception as e:
            print(f"  ERROR {ep_id}: {e}", flush=True)
            errors.append({"episode": ep_id, "error": str(e)[:250]})

    sync_backlogs(drive_links)
    print("\n=== DRIVE SYNC SUMMARY ===", flush=True)
    print(json.dumps({"reused_existing": reused, "uploaded_new": uploaded_new, "total": len(targets), "errors": errors}, ensure_ascii=False, indent=2), flush=True)


if __name__ == "__main__":
    main()
