#!/usr/bin/env python3
"""Unified Multi-Machine Production Ledger & Mandatory Check-In Gate (v10).

Single Source of Truth backed by Supabase (`public.episodes` + `public.production_events`),
shared across ALL production machines (PC-1, PC-2, etc.).

Every render script (`run_episode.py`, `render_toon.py`, `render_v5.py`, `render_sleep_v1.py`)
and publisher (`publish_dispatcher.py`, `run_schedule_bhtl.py`) automatically checks in here
via `production_guard()` / `claim_lock()` / `complete_checkin()`.

CLI Usage:
  python pipeline/production_ledger.py status [--channel bhtl] [--active-locks]
  python pipeline/production_ledger.py check LC-42
  python pipeline/production_ledger.py claim LC-52 --action script
  python pipeline/production_ledger.py release LC-52 --status scripted
  python pipeline/production_ledger.py sync-all [--dry-run]
"""
from __future__ import annotations

import argparse
import contextlib
import json
import os
import re
import socket
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Iterator

if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
if hasattr(sys.stderr, "reconfigure"):
    try:
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

ROOT = Path(__file__).resolve().parent.parent
ENV_PATHS = [ROOT / ".env", ROOT / "apps" / "dashboard" / ".env.local"]
VALID_STATUSES = {
    "idea",
    "duplicate_blocked",
    "researched",
    "scripted",
    "queued",
    "rendering",
    "qa_review",
    "approved",
    "published",
}
STATUS_RANK = {
    "idea": 0,
    "duplicate_blocked": 0,
    "researched": 1,
    "scripted": 2,
    "queued": 3,
    "rendering": 4,
    "qa_review": 5,
    "approved": 6,
    "published": 7,
}

# Match canonical prefixes like BHTL-SLEEP-01-S01, BHTL-L01-S02, BHTL-S111, LC-42, VH-L05, VH-SLEEP-02, VS-S05, GH-S01, GG-SLEEP-01
_CANON_RE = re.compile(
    r"^([A-Za-z]+-(?:SLEEP-?\d+|L\d+|S\d+|\d+)(?:-S\d+)?)(?:$|[-_])",
    re.I,
)


def _load_env_map() -> dict[str, str]:
    env: dict[str, str] = {}
    for p in reversed(ENV_PATHS):  # .env overrides .env.local
        if not p.is_file():
            continue
        for raw in p.read_text(encoding="utf-8", errors="replace").splitlines():
            s = raw.strip()
            if not s or s.startswith("#") or "=" not in s:
                continue
            k, v = s.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    for k in (
        "SUPABASE_URL",
        "NEXT_PUBLIC_SUPABASE_URL",
        "SUPABASE_SERVICE_ROLE_KEY",
        "SUPABASE_PUBLISHABLE_KEY",
        "NEXT_PUBLIC_SUPABASE_ANON_KEY",
        "MEDIA_MACHINE_NAME",
    ):
        if os.environ.get(k):
            env[k] = os.environ[k]
    return env


def get_machine_id() -> str:
    env = _load_env_map()
    raw = (env.get("MEDIA_MACHINE_NAME") or socket.gethostname() or "unknown-pc").strip()
    clean = re.sub(r"[^A-Za-z0-9._\-]+", "-", raw).strip("-")
    return clean or "unknown-pc"


def _sb_creds() -> tuple[str, str]:
    env = _load_env_map()
    url = (env.get("SUPABASE_URL") or env.get("NEXT_PUBLIC_SUPABASE_URL") or "").rstrip("/")
    key = (
        env.get("SUPABASE_SERVICE_ROLE_KEY")
        or env.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")
        or env.get("SUPABASE_PUBLISHABLE_KEY")
        or ""
    ).strip()
    if not url or not key:
        raise RuntimeError(
            "Thiếu SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY trong .env (hoặc apps/dashboard/.env.local). "
            "Cài lại secrets hoặc dùng --no-ledger khi chạy offline."
        )
    return url, key


def _http_json(
    method: str,
    path: str,
    payload: Any = None,
    extra_headers: dict[str, str] | None = None,
    timeout: int = 20,
) -> Any:
    url, key = _sb_creds()
    full_url = f"{url}{path}"
    headers = {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
    }
    if extra_headers:
        headers.update(extra_headers)
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(full_url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw) if raw.strip() else None
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Supabase HTTP {exc.code} on {method} {path}: {body[:400]}") from exc


def canonical_episode_id(raw: str, ep_dir: Path | None = None) -> str:
    """Normalize any slug or episode code into one canonical uppercase ID shared across machines."""
    candidates: list[str] = []
    if ep_dir and ep_dir.is_dir():
        for fn in ("toon_full.json", "toon.json", "episode.json"):
            fp = ep_dir / fn
            if fp.is_file():
                try:
                    d = json.loads(fp.read_text(encoding="utf-8"))
                    if d.get("id"):
                        candidates.append(str(d["id"]).strip())
                except Exception:
                    pass
        candidates.append(ep_dir.name)
    if raw:
        candidates.insert(0, str(raw).strip())

    for cand in candidates:
        c = cand.strip()
        if not c:
            continue
        m = _CANON_RE.match(c)
        if m:
            code = m.group(1).upper()
            # Normalize SLEEP01 -> SLEEP-01
            code = re.sub(r"-SLEEP(\d+)", r"-SLEEP-\1", code)
            return code
    return (candidates[0] if candidates else raw).strip().upper()


def fetch_episode(episode_id: str) -> dict[str, Any] | None:
    cid = canonical_episode_id(episode_id)
    q = urllib.parse.quote(cid, safe="")
    rows = _http_json("GET", f"/rest/v1/episodes?id=eq.{q}&select=*&limit=1")
    if rows:
        return rows[0]
    # Fallback lookup by slug
    q_slug = urllib.parse.quote(episode_id.strip().lower(), safe="")
    rows = _http_json("GET", f"/rest/v1/episodes?slug=eq.{q_slug}&select=*&limit=1")
    return rows[0] if rows else None


def fetch_recent_events(episode_id: str, limit: int = 6) -> list[dict[str, Any]]:
    cid = canonical_episode_id(episode_id)
    q = urllib.parse.quote(cid, safe="")
    return _http_json(
        "GET",
        f"/rest/v1/production_events?episode_id=eq.{q}&order=created_at.desc&limit={limit}",
    ) or []


def ensure_episode_registered(
    episode_id: str,
    *,
    channel_id: str,
    format_type: str = "short",
    title: str | None = None,
    slug: str | None = None,
    script_git_path: str | None = None,
    parent_episode_id: str | None = None,
    language: str | None = None,
) -> str:
    """Idempotently register an episode in Supabase if missing (never overwrites existing rows)."""
    cid = canonical_episode_id(episode_id)
    ch = (channel_id or "bhtl").strip().lower()
    fmt = "longform" if str(format_type).lower() in ("long", "longform", "long16x9", "dual") else "short"
    lang = language or ("en" if ch in ("mindbull", "global-history", "global-geo", "global-biz") else "vi")
    row = {
        "id": cid,
        "channel_id": ch,
        "format": fmt,
        "source_type": "longform_derived" if parent_episode_id else "independent",
        "parent_episode_id": canonical_episode_id(parent_episode_id) if parent_episode_id else None,
        "title": (title or slug or cid)[:240],
        "slug": slug,
        "language": lang,
        "status": "scripted",
        "script_git_path": script_git_path,
    }
    _http_json(
        "POST",
        "/rest/v1/episodes?on_conflict=id",
        payload=[row],
        extra_headers={"Prefer": "resolution=ignore-duplicates,return=minimal"},
    )
    return cid


def claim_lock(
    episode_id: str,
    action: str,
    *,
    machine_id: str | None = None,
    ttl_minutes: int = 90,
    force: bool = False,
    platform: str | None = None,
    channel_id: str | None = None,
    format_type: str = "short",
    title: str | None = None,
    slug: str | None = None,
    script_git_path: str | None = None,
) -> dict[str, Any]:
    cid = canonical_episode_id(episode_id)
    mid = machine_id or get_machine_id()
    if channel_id:
        ensure_episode_registered(
            cid,
            channel_id=channel_id,
            format_type=format_type,
            title=title,
            slug=slug,
            script_git_path=script_git_path,
        )
    res = _http_json(
        "POST",
        "/rest/v1/rpc/claim_episode_lock",
        payload={
            "p_episode_id": cid,
            "p_machine_id": mid,
            "p_action": action,
            "p_ttl_minutes": int(ttl_minutes),
            "p_force": bool(force),
            "p_platform": platform,
        },
    )
    return res if isinstance(res, dict) else {"ok": False, "reason": "unexpected_response", "raw": res}


def complete_checkin(
    episode_id: str,
    action: str,
    *,
    success: bool = True,
    machine_id: str | None = None,
    new_status: str | None = None,
    publish_status: str | None = None,
    drive_url: str | None = None,
    youtube_url: str | None = None,
    facebook_url: str | None = None,
    tiktok_status: str | None = None,
    scheduled_at: str | None = None,
    platform_state: dict[str, Any] | None = None,
    note: str | None = None,
) -> dict[str, Any]:
    cid = canonical_episode_id(episode_id)
    mid = machine_id or get_machine_id()
    res = _http_json(
        "POST",
        "/rest/v1/rpc/complete_episode_checkin",
        payload={
            "p_episode_id": cid,
            "p_machine_id": mid,
            "p_action": action,
            "p_success": bool(success),
            "p_new_status": new_status,
            "p_publish_status": publish_status,
            "p_drive_url": drive_url,
            "p_youtube_url": youtube_url,
            "p_facebook_url": facebook_url,
            "p_tiktok_status": tiktok_status,
            "p_scheduled_at": scheduled_at,
            "p_platform_state": platform_state,
            "p_note": note,
        },
    )
    return res if isinstance(res, dict) else {"ok": False, "raw": res}


@contextlib.contextmanager
def production_guard(
    episode_id: str,
    action: str,
    *,
    channel: str | None = None,
    format_type: str = "short",
    title: str | None = None,
    slug: str | None = None,
    script_git_path: str | None = None,
    ttl_minutes: int = 90,
    force: bool = False,
    disabled: bool = False,
    platform: str | None = None,
) -> Iterator[dict[str, Any]]:
    """Mandatory pre-flight check-in + atomic lock + guaranteed post-flight release."""
    checkin: dict[str, Any] = {}
    if disabled:
        print(f"[ledger] --no-ledger active: skipping Supabase check-in for {episode_id}", flush=True)
        yield checkin
        return

    cid = canonical_episode_id(episode_id)
    mid = get_machine_id()
    res = claim_lock(
        cid,
        action,
        machine_id=mid,
        ttl_minutes=ttl_minutes,
        force=force,
        platform=platform,
        channel_id=channel,
        format_type=format_type,
        title=title,
        slug=slug,
        script_git_path=script_git_path,
    )
    if not res.get("ok"):
        reason = res.get("reason", "blocked")
        print(f"\n[LEDGER BLOCKED] Không thể chạy '{action}' cho tập {cid} (máy: {mid})!", file=sys.stderr)
        print(f"  Lý do: {reason}", file=sys.stderr)
        if reason == "locked_by_other":
            print(
                f"  -> Đang bị khóa bởi máy '{res.get('lock_machine_id')}' "
                f"(action={res.get('lock_action')}, hết hạn={res.get('lock_expires_at')}).",
                file=sys.stderr,
            )
        elif reason == "already_published":
            print(
                f"  -> Tập này ĐÃ ĐĂNG/LÊN LỊCH (YT={res.get('youtube_url')}, FB={res.get('facebook_url')}, "
                f"rendered_by={res.get('rendered_by_machine')}).",
                file=sys.stderr,
            )
        elif reason == "already_published_on_platform":
            print(
                f"  -> Tập này ĐÃ ĐĂNG trên '{res.get('platform')}': {json.dumps(res.get('platform_entry'), ensure_ascii=False)}",
                file=sys.stderr,
            )
        print("  -> Nếu cố ý làm lại/ghi đè, truyền thêm cờ `--force`.", file=sys.stderr)
        raise SystemExit(2)

    print(
        f"[ledger] CHECK-IN OK: {cid} | action={action} | machine={mid} | lease_until={res.get('lock_expires_at')}",
        flush=True,
    )
    succeeded = False
    try:
        yield checkin
        succeeded = True
    finally:
        try:
            complete_checkin(
                cid,
                action,
                success=succeeded,
                machine_id=mid,
                new_status=checkin.get("new_status"),
                publish_status=checkin.get("publish_status"),
                drive_url=checkin.get("drive_url"),
                youtube_url=checkin.get("youtube_url"),
                facebook_url=checkin.get("facebook_url"),
                tiktok_status=checkin.get("tiktok_status"),
                scheduled_at=checkin.get("scheduled_at"),
                platform_state=checkin.get("platform_state"),
                note=checkin.get("note"),
            )
            print(
                f"[ledger] CHECK-OUT ({'OK' if succeeded else 'RELEASED/FAILED'}): {cid} | machine={mid}",
                flush=True,
            )
        except Exception as exc:
            print(f"[ledger warning] Failed to release lock for {cid}: {exc}", file=sys.stderr)


# ============================================================================
# AUTHORITATIVE SYNC-ALL (ep/ + content/schedule_*.json + content/drive_links.json -> Supabase)
# ============================================================================

def _rel_git(p: Path) -> str:
    try:
        return p.resolve().relative_to(ROOT.resolve()).as_posix()
    except Exception:
        return p.as_posix()


def _fetch_all_remote_episodes() -> dict[str, dict[str, Any]]:
    out: dict[str, dict[str, Any]] = {}
    offset = 0
    step = 500
    while True:
        rows = _http_json("GET", f"/rest/v1/episodes?select=*&limit={step}&offset={offset}") or []
        for r in rows:
            out[str(r["id"]).upper()] = r
        if len(rows) < step:
            break
        offset += step
    return out


def sync_all(dry_run: bool = False) -> dict[str, Any]:
    """Reconcile ALL local episodes, schedules (YT/FB/TikTok), and Drive links into Supabase."""
    mid = get_machine_id()
    remote = _fetch_all_remote_episodes()
    merged: dict[str, dict[str, Any]] = {}

    def _get_entry(cid: str, channel_id: str, fmt: str, title: str, slug: str | None = None, parent_id: str | None = None) -> dict[str, Any]:
        cid = canonical_episode_id(cid)
        if cid in merged:
            return merged[cid]
        rem = remote.get(cid) or {}
        lang = rem.get("language") or ("en" if channel_id in ("mindbull", "global-history", "global-geo", "global-biz") else "vi")
        entry = {
            "id": cid,
            "channel_id": rem.get("channel_id") or channel_id,
            "format": rem.get("format") or ("longform" if fmt in ("long", "longform") else "short"),
            "source_type": rem.get("source_type") or ("longform_derived" if parent_id else "independent"),
            "parent_episode_id": rem.get("parent_episode_id") or parent_id,
            "title": (title or rem.get("title") or slug or cid)[:240],
            "slug": slug or rem.get("slug"),
            "language": lang,
            "status": rem.get("status") or "scripted",
            "publish_status": rem.get("publish_status"),
            "script_git_path": rem.get("script_git_path"),
            "drive_folder_url": rem.get("drive_folder_url"),
            "youtube_url": rem.get("youtube_url"),
            "facebook_url": rem.get("facebook_url"),
            "tiktok_status": rem.get("tiktok_status"),
            "scheduled_at": rem.get("scheduled_at"),
            "rendered_by_machine": rem.get("rendered_by_machine"),
            "platform_state": dict(rem.get("platform_state") or {}),
        }
        merged[cid] = entry
        return entry

    def _upgrade_status(entry: dict[str, Any], target: str) -> None:
        if target not in VALID_STATUSES:
            return
        cur = entry.get("status") or "idea"
        if STATUS_RANK.get(target, 0) > STATUS_RANK.get(cur, 0):
            entry["status"] = target

    # 1. Scan all ep/<channel>/<short|long>/*
    ep_root = ROOT / "ep"
    if ep_root.is_dir():
        for ch_dir in sorted(d for d in ep_root.iterdir() if d.is_dir()):
            ch = ch_dir.name.lower()
            for fmt_dir_name in ("long", "short"):
                fdir = ch_dir / fmt_dir_name
                if not fdir.is_dir():
                    continue
                for ep_dir in sorted(d for d in fdir.iterdir() if d.is_dir()):
                    meta_file = None
                    for fn in ("toon_full.json", "toon.json", "episode.json"):
                        if (ep_dir / fn).is_file():
                            meta_file = ep_dir / fn
                            break
                    if not meta_file:
                        continue
                    try:
                        d = json.loads(meta_file.read_text(encoding="utf-8"))
                    except Exception:
                        continue
                    cid = canonical_episode_id(str(d.get("id") or ep_dir.name), ep_dir=ep_dir)
                    title = str(
                        d.get("title")
                        or (d.get("meta") or {}).get("title")
                        or (d.get("packaging") or {}).get("titleYt")
                        or ep_dir.name
                    ).strip()
                    entry = _get_entry(cid, ch, fmt_dir_name, title, slug=ep_dir.name)
                    entry["slug"] = ep_dir.name
                    entry["script_git_path"] = _rel_git(meta_file)
                    has_mp4 = any(
                        p.is_file() and p.suffix.lower() == ".mp4" and not p.name.startswith("tmp-")
                        for sub in (ep_dir / "outputs", ep_dir / "exports")
                        if sub.is_dir()
                        for p in sub.iterdir()
                    )
                    if has_mp4:
                        _upgrade_status(entry, "approved")
                        if not entry.get("publish_status"):
                            entry["publish_status"] = "Sẵn sàng đăng"
                        if not entry.get("rendered_by_machine"):
                            entry["rendered_by_machine"] = mid
                    else:
                        _upgrade_status(entry, "scripted")

                    # Companion shorts under outputs/shorts/ (Sleep) or shorts/<SID>/ (Toon)
                    out_shorts = ep_dir / "outputs" / "shorts"
                    if fmt_dir_name == "long" and out_shorts.is_dir():
                        s_mp4s = sorted(
                            p for p in out_shorts.iterdir()
                            if p.is_file() and p.suffix.lower() == ".mp4" and not p.name.startswith("tmp-")
                        )
                        for idx, smp4 in enumerate(s_mp4s, start=1):
                            scid = f"{cid}-S{idx:02d}"
                            stitle = smp4.stem
                            sjson = smp4.with_suffix(".json")
                            if sjson.is_file():
                                try:
                                    stitle = json.loads(sjson.read_text(encoding="utf-8")).get("title") or stitle
                                except Exception:
                                    pass
                            se = _get_entry(scid, ch, "short", stitle, slug=f"{ep_dir.name}-s{idx:02d}", parent_id=cid)
                            _upgrade_status(se, "approved")
                            if not se.get("rendered_by_machine"):
                                se["rendered_by_machine"] = mid

                    toon_shorts = ep_dir / "shorts"
                    if fmt_dir_name == "long" and toon_shorts.is_dir():
                        for sd in sorted(x for x in toon_shorts.iterdir() if x.is_dir()):
                            scid = canonical_episode_id(sd.name, ep_dir=sd)
                            stitle = sd.name
                            tj = sd / "toon.json"
                            if tj.is_file():
                                try:
                                    stitle = json.loads(tj.read_text(encoding="utf-8")).get("title") or stitle
                                except Exception:
                                    pass
                            se = _get_entry(scid, ch, "short", stitle, slug=sd.name.lower(), parent_id=cid)
                            if (sd / "outputs").is_dir() and any((sd / "outputs").glob("*.mp4")):
                                _upgrade_status(se, "approved")
                                if not se.get("rendered_by_machine"):
                                    se["rendered_by_machine"] = mid

    # 2. Merge content/drive_links.json
    dl_path = ROOT / "content" / "drive_links.json"
    if dl_path.is_file():
        try:
            dlinks = json.loads(dl_path.read_text(encoding="utf-8"))
            for raw_k, v in dlinks.items():
                if not isinstance(v, dict):
                    continue
                cid = canonical_episode_id(raw_k)
                furl = v.get("folder_url")
                if not furl:
                    continue
                if cid in merged:
                    merged[cid]["drive_folder_url"] = furl
                elif cid in remote:
                    e = _get_entry(cid, remote[cid]["channel_id"], remote[cid]["format"], remote[cid]["title"])
                    e["drive_folder_url"] = furl
        except Exception:
            pass

    # 3. Merge all content/schedule_*.json (YouTube / Facebook / TikTok URLs + slots!)
    for sched_path in sorted((ROOT / "content").glob("schedule_*.json")):
        try:
            sd = json.loads(sched_path.read_text(encoding="utf-8"))
        except Exception:
            continue
        ch = str(sd.get("channel") or "").strip().lower()
        if not ch:
            continue
        for it in sd.get("items") or []:
            ep_raw = str(it.get("episode") or "").strip()
            if not ep_raw:
                continue
            cid = canonical_episode_id(ep_raw)
            fmt = str(it.get("format") or "short").lower()
            title = str(it.get("title") or cid).strip()
            parent_m = re.match(r"^([A-Z]+-(?:L|SLEEP-)\d+)-S\d+$", cid)
            entry = _get_entry(cid, ch, fmt, title, parent_id=parent_m.group(1) if parent_m else None)
            slot = it.get("slot")
            st = it.get("status") or {}
            pstate = entry["platform_state"]
            any_pub = False
            for plat in ("youtube", "facebook", "tiktok"):
                pi = st.get(plat)
                if isinstance(pi, dict) and pi.get("ok") is True:
                    any_pub = True
                    pstate[plat] = {
                        "ok": True,
                        "url": pi.get("url"),
                        "video_id": pi.get("video_id"),
                        "scheduled_at": pi.get("scheduled_at") or slot,
                        "uploaded_at": pi.get("uploaded_at"),
                    }
                    if plat == "youtube" and pi.get("url"):
                        entry["youtube_url"] = pi["url"]
                    elif plat == "facebook" and pi.get("url"):
                        entry["facebook_url"] = pi["url"]
                    elif plat == "tiktok":
                        entry["tiktok_status"] = "inbox"
            if slot and (any_pub or not entry.get("scheduled_at")):
                entry["scheduled_at"] = slot
            if any_pub:
                _upgrade_status(entry, "published")
                entry["publish_status"] = "Đã lên lịch"

    rows = list(merged.values())
    # Ensure parent rows come before child derived rows to satisfy FK parent_episode_id
    all_ids = set(remote.keys()) | {r["id"] for r in rows}
    for r in rows:
        if r.get("parent_episode_id") and r["parent_episode_id"] not in all_ids:
            r["parent_episode_id"] = None
    rows.sort(key=lambda r: (0 if not r.get("parent_episode_id") else 1, r["id"]))

    yt_n = sum(1 for r in rows if r.get("youtube_url"))
    fb_n = sum(1 for r in rows if r.get("facebook_url"))
    tt_n = sum(1 for r in rows if r.get("tiktok_status"))
    drv_n = sum(1 for r in rows if r.get("drive_folder_url"))

    if dry_run:
        return {"dry_run": True, "upserted": len(rows), "youtube": yt_n, "facebook": fb_n, "tiktok": tt_n, "drive": drv_n}

    # Batch upsert in chunks of 100
    chunk = 100
    for i in range(0, len(rows), chunk):
        batch = rows[i : i + chunk]
        _http_json(
            "POST",
            "/rest/v1/episodes?on_conflict=id",
            payload=batch,
            extra_headers={"Prefer": "resolution=merge-duplicates,return=minimal"},
            timeout=30,
        )

    return {"dry_run": False, "upserted": len(rows), "youtube": yt_n, "facebook": fb_n, "tiktok": tt_n, "drive": drv_n}


# ============================================================================
# CLI ENTRYPOINT
# ============================================================================

def _cmd_check(args: argparse.Namespace) -> int:
    ep = fetch_episode(args.episode)
    if not ep:
        print(f"[NOT FOUND] '{args.episode}' chưa có trong Supabase ledger (canonical={canonical_episode_id(args.episode)}).")
        return 1
    print(f"=== LEDGER CHECK: {ep['id']} ({ep.get('channel_id')}) ===")
    print(f"  Title        : {ep.get('title')}")
    print(f"  Format/Slug  : {ep.get('format')} | {ep.get('slug') or '-'}")
    print(f"  Status       : {ep.get('status')} ({ep.get('publish_status') or '-'})")
    if ep.get("lock_machine_id"):
        print(f"  ACTIVE LOCK  : machine={ep['lock_machine_id']} action={ep.get('lock_action')} expires={ep.get('lock_expires_at')}")
    else:
        print("  ACTIVE LOCK  : none (free)")
    print(f"  Rendered By  : {ep.get('rendered_by_machine') or '-'} @ {ep.get('rendered_at') or '-'}")
    print(f"  Scheduled At : {ep.get('scheduled_at') or '-'}")
    print(f"  YouTube      : {ep.get('youtube_url') or '-'}")
    print(f"  Facebook     : {ep.get('facebook_url') or '-'}")
    print(f"  TikTok       : {ep.get('tiktok_status') or '-'}")
    print(f"  Google Drive : {ep.get('drive_folder_url') or '-'}")
    evts = fetch_recent_events(ep["id"], limit=5)
    if evts:
        print("  Recent Events:")
        for e in evts:
            print(f"    - {str(e.get('created_at',''))[:19]} | {e.get('machine_id')} | {e.get('action')}:{e.get('status')} | {json.dumps(e.get('details') or {}, ensure_ascii=False)[:100]}")
    return 0


def _cmd_status(args: argparse.Namespace) -> int:
    _http_json("POST", "/rest/v1/rpc/reap_expired_episode_locks", payload={})
    eps = list(_fetch_all_remote_episodes().values())
    if args.channel:
        ch = args.channel.strip().lower()
        eps = [e for e in eps if (e.get("channel_id") or "").lower() == ch]

    locks = [e for e in eps if e.get("lock_machine_id")]
    print(f"=== PRODUCTION LEDGER STATUS (this machine: {get_machine_id()}) ===")
    print(f"Active locks across all machines: {len(locks)}")
    for e in locks:
        print(f"  [LOCK] {e['id']:20s} | {e.get('channel_id'):14s} | machine={e['lock_machine_id']} | action={e.get('lock_action')} | until={e.get('lock_expires_at')}")
    if args.active_locks:
        return 0

    by_ch: dict[str, dict[str, int]] = {}
    for e in eps:
        c = e.get("channel_id") or "?"
        b = by_ch.setdefault(c, {"total": 0, "scripted": 0, "approved": 0, "published": 0, "yt": 0, "fb": 0, "tt": 0})
        b["total"] += 1
        st = e.get("status") or ""
        if st in ("scripted", "queued", "rendering"):
            b["scripted"] += 1
        elif st in ("qa_review", "approved"):
            b["approved"] += 1
        elif st == "published":
            b["published"] += 1
        if e.get("youtube_url"):
            b["yt"] += 1
        if e.get("facebook_url"):
            b["fb"] += 1
        if e.get("tiktok_status"):
            b["tt"] += 1

    print(f"\n{'Channel':16s} {'Total':>6s} {'Script':>7s} {'Ready':>6s} {'Pub':>5s} {'YT':>5s} {'FB':>5s} {'TT':>5s}")
    print("-" * 62)
    for c in sorted(by_ch):
        b = by_ch[c]
        print(f"{c:16s} {b['total']:6d} {b['scripted']:7d} {b['approved']:6d} {b['published']:5d} {b['yt']:5d} {b['fb']:5d} {b['tt']:5d}")
    print("-" * 62)
    print(
        f"{'TOTAL':16s} {len(eps):6d} "
        f"{sum(v['scripted'] for v in by_ch.values()):7d} "
        f"{sum(v['approved'] for v in by_ch.values()):6d} "
        f"{sum(v['published'] for v in by_ch.values()):5d} "
        f"{sum(v['yt'] for v in by_ch.values()):5d} "
        f"{sum(v['fb'] for v in by_ch.values()):5d} "
        f"{sum(v['tt'] for v in by_ch.values()):5d}"
    )
    return 0


def _cmd_claim(args: argparse.Namespace) -> int:
    res = claim_lock(
        args.episode,
        args.action,
        ttl_minutes=args.ttl,
        force=args.force,
        platform=args.platform,
        channel_id=args.channel,
        title=args.title,
    )
    print(json.dumps(res, ensure_ascii=False, indent=2))
    return 0 if res.get("ok") else 2


def _cmd_release(args: argparse.Namespace) -> int:
    res = complete_checkin(
        args.episode,
        args.action,
        success=not args.failed,
        new_status=args.status,
        note=args.note,
    )
    print(json.dumps(res, ensure_ascii=False, indent=2))
    return 0 if res.get("ok") else 1


def _cmd_sync_all(args: argparse.Namespace) -> int:
    res = sync_all(dry_run=args.dry_run)
    print(json.dumps(res, ensure_ascii=False, indent=2))
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_chk = sub.add_parser("check", help="Check unified status & lock for 1 episode")
    p_chk.add_argument("episode")
    p_chk.set_defaults(fn=_cmd_check)

    p_st = sub.add_parser("status", help="Show active locks & per-channel counts across all machines")
    p_st.add_argument("--channel", default=None)
    p_st.add_argument("--active-locks", action="store_true")
    p_st.set_defaults(fn=_cmd_status)

    p_cl = sub.add_parser("claim", help="Acquire cross-machine lock on an episode")
    p_cl.add_argument("episode")
    p_cl.add_argument("--action", required=True, choices=("script", "render", "publish"))
    p_cl.add_argument("--ttl", type=int, default=90)
    p_cl.add_argument("--platform", default=None)
    p_cl.add_argument("--channel", default=None)
    p_cl.add_argument("--title", default=None)
    p_cl.add_argument("--force", action="store_true")
    p_cl.set_defaults(fn=_cmd_claim)

    p_rl = sub.add_parser("release", help="Release lock & check in completion")
    p_rl.add_argument("episode")
    p_rl.add_argument("--action", default="script", choices=("script", "render", "publish"))
    p_rl.add_argument("--status", default=None)
    p_rl.add_argument("--note", default=None)
    p_rl.add_argument("--failed", action="store_true")
    p_rl.set_defaults(fn=_cmd_release)

    p_sy = sub.add_parser("sync-all", help="Sync all local ep/, schedules & Drive links into Supabase")
    p_sy.add_argument("--dry-run", action="store_true")
    p_sy.set_defaults(fn=_cmd_sync_all)

    args = ap.parse_args()
    return int(args.fn(args))


if __name__ == "__main__":
    raise SystemExit(main())
