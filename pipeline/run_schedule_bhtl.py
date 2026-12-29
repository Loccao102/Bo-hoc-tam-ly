#!/usr/bin/env python3
"""Resumable batch scheduler for Bò Học Tâm Lý (YouTube + Facebook Reels).

Reads content/schedule_bhtl_14d.json, skips any platform already marked done,
saves progress after every single upload, and gracefully stops YouTube uploads
if Google's 10,000-unit daily quota (~6 videos/day) is reached while continuing
all Facebook Reels uploads.

Usage:
  python pipeline/run_schedule_bhtl.py
  python pipeline/run_schedule_bhtl.py --platforms facebook
  python pipeline/run_schedule_bhtl.py --platforms youtube
  python pipeline/run_schedule_bhtl.py --dry-run
"""
import argparse
import datetime
import json
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "pipeline"))

from publish_dispatcher import append_publish_log
from publish_facebook import publish_to_facebook_reels
from publish_tiktok import publish_to_tiktok
from publish_youtube import load_channels_registry, publish_to_youtube
from production_ledger import canonical_episode_id, claim_lock, complete_checkin


def load_schedule_map() -> dict[str, Path]:
    reg = load_channels_registry()
    smap: dict[str, Path] = {}
    for cid, cfg in reg.items():
        rel = cfg.get("schedule_file") or (
            "content/schedule_bhtl_14d.json" if cid == "bhtl" else f"content/schedule_{cid}.json"
        )
        p = Path(rel)
        smap[cid] = p if p.is_absolute() else (ROOT / p)
    return smap


SCHEDULE_MAP = load_schedule_map()


def save_schedule(path: Path, data: dict):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def main():
    schedule_map = load_schedule_map()
    ap = argparse.ArgumentParser()
    ap.add_argument("--channel", default="bhtl", choices=tuple(schedule_map.keys()))
    ap.add_argument("--platforms", default="youtube,facebook", help="Comma-separated platforms to process")
    ap.add_argument("--limit", type=int, default=0, help="Max total uploads this run (0 = unlimited)")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--force", action="store_true", help="Override multi-machine lock or already-published ledger guard")
    ap.add_argument("--no-ledger", action="store_true", help="Skip Supabase production ledger check-in")
    args = ap.parse_args()

    ch = args.channel.lower().strip()
    schedule_path = schedule_map[ch]
    if not schedule_path.is_file():
        raise FileNotFoundError(f"Schedule file not found for channel '{ch}': {schedule_path}")
    target_platforms = {p.strip().lower() for p in args.platforms.split(",") if p.strip()}
    data = json.loads(schedule_path.read_text(encoding="utf-8"))
    items = data.get("items", [])

    yt_quota_hit = False
    tt_limit_hit = False
    uploads_done = 0
    summary = {"youtube_ok": 0, "facebook_ok": 0, "tiktok_ok": 0, "skipped": 0, "errors": [], "yt_quota_hit": False, "tt_limit_hit": False}

    for item in items:
        ep = item["episode"]
        slot = item["slot"]
        title = item.get("title")
        fmt = item.get("format", "short")
        st = item.setdefault("status", {})

        for plat in item.get("platforms", []):
            if plat not in target_platforms:
                continue
            if st.get(plat, {}).get("ok") is True:
                summary["skipped"] += 1
                continue
            if plat == "youtube" and yt_quota_hit:
                continue
            if plat == "tiktok" and tt_limit_hit:
                continue
            if args.limit and uploads_done >= args.limit:
                break

            yt_title = title
            if plat == "youtube" and fmt == "short" and yt_title and "#shorts" not in yt_title.lower():
                if len(yt_title) <= 92:
                    yt_title = f"{yt_title} #Shorts"

            print(f"\n>>> [{plat.upper()}] {ep} @ {slot}", flush=True)
            canon_ep = canonical_episode_id(ep)
            ledger_claimed = False
            try:
                if not args.dry_run and not args.no_ledger:
                    lk = claim_lock(
                        canon_ep,
                        "publish",
                        ttl_minutes=30,
                        force=args.force,
                        platform=plat,
                        channel_id=ch,
                        format_type=fmt,
                        title=title,
                    )
                    if not lk.get("ok"):
                        reason = lk.get("reason")
                        if reason == "already_published_on_platform":
                            pe = lk.get("platform_entry") or {}
                            st[plat] = {
                                "ok": True,
                                "url": pe.get("url"),
                                "video_id": pe.get("video_id"),
                                "scheduled_at": pe.get("scheduled_at") or slot,
                                "uploaded_at": pe.get("uploaded_at"),
                                "synced_from_ledger": True,
                            }
                            save_schedule(schedule_path, data)
                            summary["skipped"] += 1
                            print(f"    [ledger] Already published on {plat} by another machine -> synced locally & skipped ({pe.get('url')})", flush=True)
                            continue
                        print(f"    [ledger] BLOCKED ({reason}): {lk}", flush=True)
                        summary["skipped"] += 1
                        continue
                    ledger_claimed = True

                if plat == "youtube":
                    res = publish_to_youtube(
                        episode=ep,
                        channel=ch,
                        title=yt_title,
                        privacy="private",
                        publish_at=slot,
                        dry_run=args.dry_run,
                    )
                elif plat == "facebook":
                    res = publish_to_facebook_reels(
                        episode=ep,
                        channel=ch,
                        publish_at=slot,
                        dry_run=args.dry_run,
                    )
                elif plat == "tiktok":
                    res = publish_to_tiktok(
                        episode=ep,
                        channel=ch,
                        title=title,
                        mode="inbox",
                        dry_run=args.dry_run,
                    )
                else:
                    continue

                if args.dry_run:
                    print(f"    DRY-RUN OK: {res.get('mp4')}", flush=True)
                    uploads_done += 1
                    continue

                now_utc = datetime.datetime.now(datetime.timezone.utc).isoformat()
                st[plat] = {
                    "ok": True,
                    "url": res.get("url"),
                    "video_id": res.get("video_id"),
                    "scheduled_at": slot,
                    "uploaded_at": now_utc,
                }
                save_schedule(schedule_path, data)
                if ledger_claimed:
                    try:
                        complete_checkin(
                            canon_ep,
                            "publish",
                            success=True,
                            new_status="published",
                            publish_status="Đã lên lịch",
                            youtube_url=res.get("url") if plat == "youtube" else None,
                            facebook_url=res.get("url") if plat == "facebook" else None,
                            tiktok_status="inbox" if plat == "tiktok" else None,
                            scheduled_at=slot,
                            platform_state={plat: st[plat]},
                        )
                    except Exception as lexc:
                        print(f"    [ledger warning] Check-out failed: {lexc}", flush=True)
                append_publish_log({
                    "timestamp": now_utc,
                    "episode_id": ep,
                    "channel": ch,
                    "platforms": [plat],
                    "dry_run": False,
                    "scheduled_at": slot,
                    "ok": True,
                    "results": {plat: res},
                })
                uploads_done += 1
                summary[f"{plat}_ok"] += 1
                print(f"    OK -> {res.get('url')}", flush=True)
                time.sleep(1.5)
            except Exception as e:
                err_str = str(e)
                print(f"    ERROR ({plat} {ep}): {err_str}", flush=True)
                if ledger_claimed:
                    try:
                        complete_checkin(canon_ep, "publish", success=False, note=err_str[:200])
                    except Exception:
                        pass
                if plat == "youtube" and ("quotaExceeded" in err_str or "uploadLimitExceeded" in err_str):
                    yt_quota_hit = True
                    summary["yt_quota_hit"] = True
                    st[plat] = {"ok": False, "quota_wait": True, "error": err_str[:300]}
                elif plat == "tiktok" and ("spam_risk_too_many_pending_share" in err_str or "rate_limit" in err_str.lower()):
                    tt_limit_hit = True
                    summary["tt_limit_hit"] = True
                    st[plat] = {"ok": False, "quota_wait": True, "error": "TikTok Sandbox giới hạn tối đa 5 bản nháp chờ / 24h"}
                else:
                    st[plat] = {"ok": False, "error": err_str[:300]}
                if not args.dry_run:
                    save_schedule(schedule_path, data)
                summary["errors"].append({"platform": plat, "episode": ep, "error": err_str[:200]})

        if args.limit and uploads_done >= args.limit:
            break

    print("\n=== BATCH SUMMARY ===", flush=True)
    print(json.dumps(summary, ensure_ascii=False, indent=2), flush=True)


if __name__ == "__main__":
    main()
