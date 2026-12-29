#!/usr/bin/env python3
"""Unified Auto-Publish Dispatcher for Media Factory (YouTube + Facebook Reels; IG & TikTok ready).

Called by Dashboard App (`POST /api/local/publish`) or CLI:
  python pipeline/publish_dispatcher.py --episode LC-01 --platforms youtube,facebook --privacy private --dry-run
"""
import argparse
import datetime
import json
import os
import urllib.parse
import urllib.request
from pathlib import Path

from publish_facebook import publish_to_facebook_reels
from publish_tiktok import publish_to_tiktok
from publish_youtube import ROOT, load_episode_bundle, publish_to_youtube
from production_ledger import canonical_episode_id, claim_lock, complete_checkin

LOG_PATH = ROOT / "content" / "publish_log.json"


def append_publish_log(entry: dict):
    entries = []
    if LOG_PATH.is_file():
        try:
            entries = json.loads(LOG_PATH.read_text(encoding="utf-8"))
        except Exception:
            entries = []
    entries.insert(0, entry)
    entries = entries[:200]
    LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    LOG_PATH.write_text(json.dumps(entries, ensure_ascii=False, indent=2), encoding="utf-8")


def sync_published_status(episode_id: str, scheduled: bool):
    pub_label = "Đã lên lịch" if scheduled else "Đã đăng"
    new_status = "published"
    for rel in [Path("content") / "backlog.json", Path("apps") / "dashboard" / "src" / "data" / "backlog.json"]:
        p = ROOT / rel
        if not p.is_file():
            continue
        data = json.loads(p.read_text(encoding="utf-8"))
        changed = False
        for ep in data.get("episodes", []):
            if ep.get("id") == episode_id:
                ep["status"] = new_status
                ep["publish_status"] = pub_label
                changed = True
        if changed:
            p.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

    # Sync Supabase
    env_path = ROOT / "apps" / "dashboard" / ".env.local"
    env = {}
    if env_path.is_file():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                env[k.strip()] = v.strip().strip('"').strip("'")
    sb_url = env.get("NEXT_PUBLIC_SUPABASE_URL") or env.get("SUPABASE_URL")
    sb_key = env.get("SUPABASE_SERVICE_ROLE_KEY") or env.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")
    if sb_url and sb_key:
        url = f"{sb_url.rstrip('/')}/rest/v1/episodes?id=eq.{urllib.parse.quote(episode_id)}"
        payload = json.dumps({"status": new_status, "publish_status": pub_label}).encode("utf-8")
        req = urllib.request.Request(
            url, data=payload, method="PATCH",
            headers={
                "apikey": sb_key,
                "Authorization": f"Bearer {sb_key}",
                "Content-Type": "application/json",
                "Prefer": "return=minimal",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=15):
                pass
        except Exception:
            pass


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--episode", required=True)
    ap.add_argument("--platforms", required=True, help="Comma-separated: youtube,facebook")
    ap.add_argument("--channel", default=None)
    ap.add_argument("--title", default=None)
    ap.add_argument("--description", default=None)
    ap.add_argument("--privacy", default="private", choices=("public", "unlisted", "private"))
    ap.add_argument("--publish-at", default=None)
    ap.add_argument("--post-comment", action="store_true")
    ap.add_argument("--tiktok-mode", default="inbox", choices=("inbox", "direct"))
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--force", action="store_true", help="Override active multi-machine lock or already-published platform guard")
    ap.add_argument("--no-ledger", action="store_true", help="Skip Supabase production ledger check-in")
    args = ap.parse_args()

    bundle = load_episode_bundle(args.episode)
    canon_id = canonical_episode_id(args.episode)
    ch_id = (args.channel or bundle["channel"]).strip().lower()
    platforms = [p.strip().lower() for p in args.platforms.split(",") if p.strip()]
    results = {}
    any_ok = False
    all_ok = True

    for plat in platforms:
        claimed_here = False
        try:
            if not args.dry_run and not args.no_ledger:
                lk = claim_lock(
                    canon_id,
                    "publish",
                    ttl_minutes=30,
                    force=args.force,
                    platform=plat,
                    channel_id=ch_id,
                    format_type=bundle.get("format", "short"),
                    title=args.title or bundle.get("title"),
                    slug=bundle.get("slug"),
                )
                if not lk.get("ok"):
                    results[plat] = {"ok": False, "platform": plat, "blocked_by_ledger": True, **lk}
                    all_ok = False
                    continue
                claimed_here = True

            if plat == "youtube":
                r = publish_to_youtube(
                    episode=args.episode,
                    channel=args.channel,
                    title=args.title,
                    description=args.description,
                    privacy=args.privacy,
                    publish_at=args.publish_at,
                    post_comment=args.post_comment,
                    dry_run=args.dry_run,
                )
            elif plat == "facebook":
                r = publish_to_facebook_reels(
                    episode=args.episode,
                    channel=args.channel,
                    description=args.description,
                    publish_at=args.publish_at,
                    dry_run=args.dry_run,
                )
            elif plat == "tiktok":
                r = publish_to_tiktok(
                    episode=args.episode,
                    channel=args.channel,
                    title=args.title,
                    description=args.description,
                    mode=args.tiktok_mode,
                    privacy="PUBLIC_TO_EVERYONE" if args.privacy == "public" else "SELF_ONLY",
                    dry_run=args.dry_run,
                )
            else:
                r = {"ok": False, "platform": plat, "error": f"Nền tảng '{plat}' chưa được hỗ trợ"}
            results[plat] = r
            if r.get("ok"):
                any_ok = True
                if claimed_here:
                    complete_checkin(
                        canon_id,
                        "publish",
                        success=True,
                        new_status="published",
                        publish_status="Đã lên lịch" if args.publish_at else "Đã đăng",
                        youtube_url=r.get("url") if plat == "youtube" else None,
                        facebook_url=r.get("url") if plat == "facebook" else None,
                        tiktok_status="inbox" if plat == "tiktok" else None,
                        scheduled_at=args.publish_at,
                        platform_state={plat: {"ok": True, "url": r.get("url"), "video_id": r.get("video_id"), "scheduled_at": args.publish_at}},
                    )
            else:
                all_ok = False
                if claimed_here:
                    complete_checkin(canon_id, "publish", success=False, note=str(r.get("error") or "")[:200])
        except Exception as e:
            results[plat] = {"ok": False, "platform": plat, "error": str(e)}
            all_ok = False
            if claimed_here:
                try:
                    complete_checkin(canon_id, "publish", success=False, note=str(e)[:200])
                except Exception:
                    pass

    record = {
        "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "episode_id": bundle["id"],
        "channel": args.channel or bundle["channel"],
        "platforms": platforms,
        "dry_run": args.dry_run,
        "scheduled_at": args.publish_at,
        "ok": all_ok,
        "results": results,
    }
    if not args.dry_run:
        append_publish_log(record)
        if any_ok:
            sync_published_status(bundle["id"], scheduled=bool(args.publish_at))

    print(json.dumps(record, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
