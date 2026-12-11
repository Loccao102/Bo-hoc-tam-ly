#!/usr/bin/env python3
"""Official Meta Graph API v21.0 Facebook Page Reels publisher (direct binary upload, 0 hosting cost).

Uses Facebook's 3-step Direct Reels Upload flow:
1. POST https://graph.facebook.com/v21.0/{page_id}/video_reels?upload_phase=start
2. POST https://rupload.facebook.com/video-upload/v21.0/{video_id}  (raw local MP4 binary — no S3/R2 needed!)
3. POST https://graph.facebook.com/v21.0/{page_id}/video_reels?upload_phase=finish
   (supports immediate PUBLISHED or native SCHEDULED with scheduled_publish_time!)

Credentials stored locally in secrets/publish/channels.json (gitignored):
{
  "loccao": { "fb_page_id": "...", "fb_page_token": "..." },
  "bhtl":   { "fb_page_id": "...", "fb_page_token": "..." },
  "mindbull": { "fb_page_id": "...", "fb_page_token": "..." }
}
"""
import argparse
import datetime
import json
import os
import urllib.parse
import urllib.request
from pathlib import Path

from publish_youtube import ROOT, SECRETS_DIR, get_channel_config, list_channel_ids, load_episode_bundle

CHANNELS_CFG_PATH = SECRETS_DIR / "channels.json"
GRAPH_VER = "v21.0"


def load_channels_cfg() -> dict:
    if CHANNELS_CFG_PATH.is_file():
        return json.loads(CHANNELS_CFG_PATH.read_text(encoding="utf-8"))
    return {}


def _http_json(url: str, data: bytes | None = None, headers: dict | None = None, method: str = "POST") -> dict:
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Meta Graph API HTTP {e.code}: {body}") from e


def parse_unix_schedule(iso_str: str | None) -> int | None:
    if not iso_str:
        return None
    dt = datetime.datetime.fromisoformat(iso_str.replace("Z", "+00:00"))
    return int(dt.timestamp())


def publish_to_facebook_reels(
    episode: str,
    channel: str | None = None,
    description: str | None = None,
    publish_at: str | None = None,
    dry_run: bool = False,
) -> dict:
    bundle = load_episode_bundle(episode, allow_drive_download=not dry_run)
    ch = (channel or bundle["channel"]).strip().lower()
    ch_cfg = get_channel_config(ch)
    cfg = (load_channels_cfg().get(ch) or {})
    page_id = str(cfg.get("fb_page_id") or "").strip()
    page_token = str(cfg.get("fb_page_token") or "").strip()

    final_desc = (description or bundle.get("social_caption") or bundle["description"])[:2200].strip()
    sched_ts = parse_unix_schedule(publish_at)
    file_size = os.path.getsize(bundle["mp4"]) if os.path.isfile(bundle["mp4"]) else 0

    if dry_run:
        return {
            "ok": True,
            "dry_run": True,
            "platform": "facebook",
            "channel": ch,
            "channel_name": ch_cfg.get("name", ch),
            "lang": ch_cfg.get("lang", bundle.get("lang", "vi")),
            "episode_id": bundle["id"],
            "mp4": bundle["mp4"],
            "file_size_bytes": file_size,
            "page_configured": bool(page_id and page_token),
            "page_id": page_id or "(chưa cấu hình)",
            "video_state": "SCHEDULED" if sched_ts else "PUBLISHED",
            "scheduled_publish_time": sched_ts,
            "description_preview": final_desc[:300],
        }

    if not page_id or not page_token:
        raise RuntimeError(
            f"Kênh '{ch}' chưa cấu hình Facebook Page ID / Page Access Token trong {CHANNELS_CFG_PATH} (hoặc tab Cài đặt Tự Đăng trên App)."
        )

    # Step 1: Initialize upload session
    start_url = f"https://graph.facebook.com/{GRAPH_VER}/{page_id}/video_reels"
    start_payload = urllib.parse.urlencode({
        "upload_phase": "start",
        "access_token": page_token,
    }).encode("utf-8")
    start_res = _http_json(start_url, data=start_payload)
    video_id = start_res.get("video_id")
    upload_url = start_res.get("upload_url") or f"https://rupload.facebook.com/video-upload/{GRAPH_VER}/{video_id}"
    if not video_id:
        raise RuntimeError(f"Meta Reels start failed: {start_res}")
    print(f"[facebook] Initialized Reels upload session video_id={video_id} ({file_size / (1024*1024):.1f} MB)", flush=True)

    # Step 2: Direct binary upload to rupload.facebook.com
    with open(bundle["mp4"], "rb") as f:
        raw_bytes = f.read()
    up_res = _http_json(
        upload_url,
        data=raw_bytes,
        headers={
            "Authorization": f"OAuth {page_token}",
            "offset": "0",
            "file_size": str(file_size),
            "Content-Type": "application/octet-stream",
        },
    )
    if not up_res.get("success", True):
        raise RuntimeError(f"Meta Reels binary upload failed: {up_res}")
    print(f"[facebook] Uploaded binary MP4 cleanly.", flush=True)

    # Step 3: Finish & publish (or schedule)
    finish_params = {
        "upload_phase": "finish",
        "access_token": page_token,
        "video_id": video_id,
        "video_state": "SCHEDULED" if sched_ts else "PUBLISHED",
        "description": final_desc,
    }
    if sched_ts:
        finish_params["scheduled_publish_time"] = str(sched_ts)

    fin_res = _http_json(start_url, data=urllib.parse.urlencode(finish_params).encode("utf-8"))
    if not fin_res.get("success", False):
        raise RuntimeError(f"Meta Reels finish failed: {fin_res}")

    post_id = fin_res.get("post_id") or video_id
    return {
        "ok": True,
        "dry_run": False,
        "platform": "facebook",
        "channel": ch,
        "episode_id": bundle["id"],
        "video_id": str(video_id),
        "post_id": str(post_id),
        "url": f"https://www.facebook.com/reel/{video_id}",
        "video_state": finish_params["video_state"],
        "scheduled_at": publish_at,
    }


def main():
    ap = argparse.ArgumentParser(description="Upload episode MP4 to Facebook Page Reels via Meta Graph API")
    ap.add_argument("--episode", required=True, help="Episode ID (e.g. LC-01) or slug")
    ap.add_argument("--channel", default=None, help=f"Channel key: {' | '.join(list_channel_ids())}")
    ap.add_argument("--description", default=None)
    ap.add_argument("--publish-at", default=None, help="ISO-8601 schedule time (10m..29d ahead)")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    res = publish_to_facebook_reels(
        episode=args.episode,
        channel=args.channel,
        description=args.description,
        publish_at=args.publish_at,
        dry_run=args.dry_run,
    )
    print(json.dumps(res, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
