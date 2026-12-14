#!/usr/bin/env python3
"""Official Meta Graph API v21.0 Facebook Page Photo & Carousel/Album Publisher.

Pure Python standard library (`urllib` only) — 0 external dependencies, 0 VND hosting cost.

Supported publishing flows:
1. Single Photo Post (1 image):
   - POST https://graph.facebook.com/v21.0/{page_id}/photos (multipart/form-data binary upload)
   - Immediate: published=true, caption=<message>
   - Scheduled: published=false, scheduled_publish_time=<unix_ts>, caption=<message>

2. Multi-Photo Album / Carousel Post (2-10 images):
   - Step 1: Upload each image to POST https://graph.facebook.com/v21.0/{page_id}/photos
             with published=false, temporary=true -> returns `id` (media_fbid)
   - Step 2: Create feed post via POST https://graph.facebook.com/v21.0/{page_id}/feed
             with message=<message>, attached_media[0]={"media_fbid":"..."}, ...
             and optional published=false + scheduled_publish_time=<unix_ts>

3. Optional First Comment (e.g. YouTube Long-form link):
   - POST https://graph.facebook.com/v21.0/{post_id}/comments
   - Executed only on immediate publish (clearly noted and skipped on scheduled posts).

Credentials are stored locally in `secrets/publish/channels.json` (gitignored):
{
  "bhtl": { "fb_page_id": "...", "fb_page_token": "..." }
}
"""
from __future__ import annotations

import argparse
import datetime
import json
import mimetypes
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path
from typing import Any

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
SECRETS_DIR = ROOT / "secrets" / "publish"
CHANNELS_CFG_PATH = SECRETS_DIR / "channels.json"
CHANNELS_REGISTRY_PATH = ROOT / "content" / "channels_registry.json"
PUBLISH_LOG_PATH = ROOT / "content" / "publish_log.json"
FB_POSTS_DIR = ROOT / "content" / "fb_posts"

GRAPH_VER = "v21.0"
GRAPH_BASE = f"https://graph.facebook.com/{GRAPH_VER}"
MIN_SCHEDULE_LEAD_SEC = 10 * 60  # Meta requires >= 10 minutes ahead
MAX_SCHEDULE_LEAD_SEC = 75 * 24 * 3600  # Meta Page feed/photo scheduling limit (~75 days)
MAX_CAROUSEL_IMAGES = 10


def load_channels_registry() -> dict[str, dict[str, Any]]:
    """Load channel definitions from content/channels_registry.json keyed by channel id."""
    if CHANNELS_REGISTRY_PATH.is_file():
        try:
            raw = json.loads(CHANNELS_REGISTRY_PATH.read_text(encoding="utf-8"))
            items = raw.get("channels") if isinstance(raw, dict) else raw
            if isinstance(items, list):
                out: dict[str, dict[str, Any]] = {}
                for item in items:
                    if isinstance(item, dict) and item.get("id"):
                        out[str(item["id"]).strip().lower()] = item
                if out:
                    return out
            elif isinstance(items, dict):
                return {str(k).strip().lower(): v for k, v in items.items() if isinstance(v, dict)}
        except Exception:
            pass
    return {}


def load_channels_cfg() -> dict[str, dict[str, Any]]:
    if CHANNELS_CFG_PATH.is_file():
        try:
            data = json.loads(CHANNELS_CFG_PATH.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                return data
        except Exception:
            pass
    return {}


def get_channel_info(channel: str) -> dict[str, Any]:
    ch = channel.strip().lower()
    registry = load_channels_registry()
    if ch in registry:
        return registry[ch]
    return {"id": ch, "name": ch, "lang": "vi"}


def parse_schedule_iso(iso_str: str | None) -> tuple[int | None, str | None]:
    """Parse ISO-8601 timestamp into (unix_ts, normalized_iso)."""
    if not iso_str or not iso_str.strip():
        return None, None
    raw = iso_str.strip()
    dt = datetime.datetime.fromisoformat(raw.replace("Z", "+00:00"))
    if dt.tzinfo is None:
        # Default to Asia/Ho_Chi_Minh (+07:00) if timezone omitted
        dt = dt.replace(tzinfo=datetime.timezone(datetime.timedelta(hours=7)))
    return int(dt.timestamp()), dt.isoformat()


def validate_schedule_ts(sched_ts: int | None) -> tuple[bool, str | None]:
    """Validate Meta scheduling window (10 minutes .. 75 days in the future)."""
    if sched_ts is None:
        return True, None
    now_ts = int(datetime.datetime.now(datetime.timezone.utc).timestamp())
    delta = sched_ts - now_ts
    if delta < MIN_SCHEDULE_LEAD_SEC:
        return (
            False,
            f"Thời gian hẹn đăng phải cách hiện tại ít nhất 10 phút (hiện chênh {delta // 60} phút).",
        )
    if delta > MAX_SCHEDULE_LEAD_SEC:
        return (
            False,
            f"Thời gian hẹn đăng vượt quá giới hạn tối đa 75 ngày của Meta Graph API.",
        )
    return True, None


def resolve_image_path(raw_path: str) -> Path:
    p = Path(raw_path.strip())
    if p.is_absolute():
        return p
    return (ROOT / p).resolve()


def default_batch_path(channel: str) -> Path:
    return FB_POSTS_DIR / channel.strip().lower() / "posts_batch_01.json"


def find_post_in_batches(channel: str, post_id: str, batch_file: str | None = None) -> tuple[Path, dict[str, Any], dict[str, Any]]:
    """Locate a post by ID in the channel's fb_posts batch JSON."""
    ch = channel.strip().lower()
    candidates: list[Path] = []
    if batch_file:
        bf = Path(batch_file)
        candidates.append(bf if bf.is_absolute() else (ROOT / bf).resolve())
    else:
        primary = default_batch_path(ch)
        if primary.is_file():
            candidates.append(primary)
        ch_dir = FB_POSTS_DIR / ch
        if ch_dir.is_dir():
            for p in sorted(ch_dir.glob("*.json")):
                if p not in candidates:
                    candidates.append(p)

    target_id = post_id.strip().upper()
    for path in candidates:
        if not path.is_file():
            continue
        batch = json.loads(path.read_text(encoding="utf-8"))
        posts = batch.get("posts") if isinstance(batch, dict) else None
        if not isinstance(posts, list):
            continue
        for post in posts:
            if isinstance(post, dict) and str(post.get("id", "")).strip().upper() == target_id:
                return path, batch, post

    searched = ", ".join(str(p) for p in candidates) if candidates else str(default_batch_path(ch))
    raise FileNotFoundError(f"Không tìm thấy bài viết '{post_id}' cho kênh '{ch}' (đã kiểm tra: {searched}).")


def build_multipart_form_data(
    fields: dict[str, str],
    file_field: str,
    file_path: Path,
) -> tuple[bytes, str]:
    """Encode multipart/form-data payload using pure stdlib."""
    boundary = f"----AntigravityMetaBoundary{uuid.uuid4().hex}"
    crlf = b"\r\n"
    chunks: list[bytes] = []

    for key, val in fields.items():
        chunks.append(f"--{boundary}".encode("ascii"))
        chunks.append(f'Content-Disposition: form-data; name="{key}"'.encode("utf-8"))
        chunks.append(b"")
        chunks.append(str(val).encode("utf-8"))

    mime_type, _ = mimetypes.guess_type(file_path.name)
    if not mime_type:
        mime_type = "application/octet-stream"
    file_bytes = file_path.read_bytes()
    safe_name = file_path.name.replace('"', "_")

    chunks.append(f"--{boundary}".encode("ascii"))
    chunks.append(
        f'Content-Disposition: form-data; name="{file_field}"; filename="{safe_name}"'.encode("utf-8")
    )
    chunks.append(f"Content-Type: {mime_type}".encode("ascii"))
    chunks.append(b"")
    chunks.append(file_bytes)

    chunks.append(f"--{boundary}--".encode("ascii"))
    chunks.append(b"")

    body = crlf.join(chunks)
    content_type = f"multipart/form-data; boundary={boundary}"
    return body, content_type


def _http_json(
    url: str,
    data: bytes | None = None,
    headers: dict[str, str] | None = None,
    method: str = "POST",
    timeout: int = 120,
) -> dict[str, Any]:
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            return json.loads(raw) if raw.strip() else {}
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Meta Graph API HTTP {e.code}: {body}") from e
    except urllib.error.URLError as e:
        raise RuntimeError(f"Lỗi kết nối Meta Graph API: {e.reason}") from e


def append_publish_log(entry: dict[str, Any]) -> None:
    entries: list[dict[str, Any]] = []
    if PUBLISH_LOG_PATH.is_file():
        try:
            loaded = json.loads(PUBLISH_LOG_PATH.read_text(encoding="utf-8"))
            if isinstance(loaded, list):
                entries = loaded
        except Exception:
            entries = []
    entries.insert(0, entry)
    entries = entries[:200]
    PUBLISH_LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    PUBLISH_LOG_PATH.write_text(json.dumps(entries, ensure_ascii=False, indent=2), encoding="utf-8")


def update_batch_post_status(
    batch_path: Path,
    post_id: str,
    status: str,
    publish_result: dict[str, Any],
) -> None:
    if not batch_path.is_file():
        return
    batch = json.loads(batch_path.read_text(encoding="utf-8"))
    target_id = post_id.strip().upper()
    changed = False
    for post in batch.get("posts", []):
        if isinstance(post, dict) and str(post.get("id", "")).strip().upper() == target_id:
            post["status"] = status
            post["publish_result"] = publish_result
            changed = True
            break
    if changed:
        batch["updated_at"] = datetime.datetime.now(datetime.timezone.utc).isoformat()
        batch_path.write_text(json.dumps(batch, ensure_ascii=False, indent=2), encoding="utf-8")


def build_post_url(page_id: str, post_id: str) -> str:
    pid = str(post_id).strip()
    if "_" in pid:
        return f"https://www.facebook.com/{pid}"
    if page_id:
        return f"https://www.facebook.com/{page_id}/posts/{pid}"
    return f"https://www.facebook.com/{pid}"


def publish_facebook_post(
    channel: str,
    post_id: str | None = None,
    images: list[str] | None = None,
    message: str | None = None,
    publish_at: str | None = None,
    first_comment: str | None = None,
    no_first_comment: bool = False,
    batch_file: str | None = None,
    use_suggested_slot: bool = False,
    dry_run: bool = False,
) -> dict[str, Any]:
    ch = channel.strip().lower()
    registry = load_channels_registry()
    ch_registered = ch in registry
    ch_info = get_channel_info(ch)

    channels_cfg = load_channels_cfg()
    fb_cfg = channels_cfg.get(ch) or {}
    page_id = str(fb_cfg.get("fb_page_id") or "").strip()
    page_token = str(fb_cfg.get("fb_page_token") or "").strip()
    page_configured = bool(page_id and page_token)

    batch_path: Path | None = None
    loaded_post: dict[str, Any] | None = None
    if post_id:
        batch_path, _, loaded_post = find_post_in_batches(ch, post_id, batch_file=batch_file)

    # Resolve images list
    raw_images: list[str] = []
    if images:
        raw_images = [img.strip() for img in images if img and img.strip()]
    elif loaded_post:
        if isinstance(loaded_post.get("images"), list):
            raw_images = [str(x).strip() for x in loaded_post["images"] if str(x).strip()]
        elif loaded_post.get("image"):
            raw_images = [str(loaded_post["image"]).strip()]

    if not raw_images:
        raise ValueError("Cần ít nhất 1 ảnh (qua --post-id hoặc --images).")
    if len(raw_images) > MAX_CAROUSEL_IMAGES:
        raise ValueError(f"Meta Graph API chỉ hỗ trợ tối đa {MAX_CAROUSEL_IMAGES} ảnh mỗi bài đăng (nhận {len(raw_images)}).")

    # Resolve message
    final_message = (
        message
        if message is not None and message.strip() != ""
        else str((loaded_post or {}).get("message") or "").strip()
    )
    if not final_message:
        raise ValueError("Nội dung bài viết (message) không được để trống.")

    # Resolve first comment
    final_first_comment: str | None = None
    if not no_first_comment:
        if first_comment is not None and first_comment.strip() != "":
            final_first_comment = first_comment.strip()
        elif loaded_post and loaded_post.get("first_comment"):
            fc = str(loaded_post["first_comment"]).strip()
            final_first_comment = fc if fc else None

    # Resolve schedule timestamp
    effective_publish_at = publish_at
    if not effective_publish_at and use_suggested_slot and loaded_post:
        effective_publish_at = loaded_post.get("suggested_slot")

    sched_ts, normalized_publish_at = parse_schedule_iso(effective_publish_at)
    schedule_valid, schedule_warning = validate_schedule_ts(sched_ts)
    is_scheduled = sched_ts is not None
    post_mode = "single_photo" if len(raw_images) == 1 else "carousel_album"

    # Inspect image files
    image_checks: list[dict[str, Any]] = []
    missing_images: list[str] = []
    for raw_img in raw_images:
        resolved = resolve_image_path(raw_img)
        exists = resolved.is_file()
        size = resolved.stat().st_size if exists else 0
        mime_type, _ = mimetypes.guess_type(resolved.name)
        if not exists:
            missing_images.append(raw_img)
        image_checks.append(
            {
                "input_path": raw_img,
                "resolved_path": str(resolved),
                "exists": exists,
                "file_size_bytes": size,
                "mime_type": mime_type or "application/octet-stream",
            }
        )

    all_images_exist = len(missing_images) == 0

    # Build request plan for dry-run inspection
    target_page_placeholder = page_id or "{page_id}"
    if post_mode == "single_photo":
        single_fields: dict[str, Any] = {
            "caption": final_message,
            "published": "false" if is_scheduled else "true",
            "access_token": "<REDACTED>",
        }
        if is_scheduled:
            single_fields["scheduled_publish_time"] = sched_ts
        request_plan: list[dict[str, Any]] = [
            {
                "step": 1,
                "action": "upload_single_photo",
                "method": "POST",
                "endpoint": f"{GRAPH_BASE}/{target_page_placeholder}/photos",
                "content_type": "multipart/form-data",
                "file": image_checks[0]["input_path"],
                "fields": single_fields,
            }
        ]
    else:
        request_plan = []
        for idx, chk in enumerate(image_checks):
            request_plan.append(
                {
                    "step": idx + 1,
                    "action": f"upload_unpublished_photo_{idx + 1}",
                    "method": "POST",
                    "endpoint": f"{GRAPH_BASE}/{target_page_placeholder}/photos",
                    "content_type": "multipart/form-data",
                    "file": chk["input_path"],
                    "fields": {
                        "published": "false",
                        "temporary": "true",
                        "access_token": "<REDACTED>",
                    },
                }
            )
        feed_fields: dict[str, Any] = {
            "message": final_message,
            "published": "false" if is_scheduled else "true",
            "access_token": "<REDACTED>",
        }
        for idx in range(len(image_checks)):
            feed_fields[f"attached_media[{idx}]"] = {"media_fbid": f"<media_fbid_{idx + 1}>"}
        if is_scheduled:
            feed_fields["scheduled_publish_time"] = sched_ts
        request_plan.append(
            {
                "step": len(image_checks) + 1,
                "action": "create_multi_photo_feed_post",
                "method": "POST",
                "endpoint": f"{GRAPH_BASE}/{target_page_placeholder}/feed",
                "content_type": "application/x-www-form-urlencoded",
                "fields": feed_fields,
            }
        )

    first_comment_plan: dict[str, Any] | None = None
    if final_first_comment:
        if is_scheduled:
            first_comment_plan = {
                "status": "skipped_scheduled",
                "note": "Bình luận đầu tiên chỉ tự động đăng khi xuất bản ngay (published=true). Với bài hẹn lịch, Meta Graph API không cho phép comment trước khi bài lên sóng.",
                "comment_preview": final_first_comment,
            }
        else:
            first_comment_plan = {
                "status": "will_post",
                "method": "POST",
                "endpoint": f"{GRAPH_BASE}/{{post_id}}/comments",
                "fields": {
                    "message": final_first_comment,
                    "access_token": "<REDACTED>",
                },
            }

    if dry_run:
        warnings: list[str] = []
        if not ch_registered:
            warnings.append(f"Kênh '{ch}' chưa có trong content/channels_registry.json.")
        if not page_configured:
            warnings.append(
                f"Kênh '{ch}' chưa cấu hình fb_page_id / fb_page_token trong secrets/publish/channels.json."
            )
        if missing_images:
            warnings.append(f"Thiếu {len(missing_images)} file ảnh: {', '.join(missing_images)}")
        if schedule_warning:
            warnings.append(schedule_warning)

        return {
            "ok": True,
            "dry_run": True,
            "ready_to_publish": all_images_exist and page_configured and schedule_valid,
            "platform": "facebook_post",
            "graph_version": GRAPH_VER,
            "channel": ch,
            "channel_name": ch_info.get("name", ch),
            "channel_registered": ch_registered,
            "post_id": (loaded_post or {}).get("id") or post_id,
            "post_mode": post_mode,
            "image_count": len(image_checks),
            "all_images_exist": all_images_exist,
            "missing_images": missing_images,
            "images": image_checks,
            "page_configured": page_configured,
            "page_id": page_id or "(chưa cấu hình)",
            "publish_state": "SCHEDULED" if is_scheduled else "PUBLISHED",
            "publish_at": normalized_publish_at,
            "scheduled_publish_time": sched_ts,
            "schedule_valid": schedule_valid,
            "suggested_slot": (loaded_post or {}).get("suggested_slot"),
            "message_char_count": len(final_message),
            "message_preview": final_message[:280],
            "first_comment": first_comment_plan,
            "request_plan": request_plan,
            "warnings": warnings,
        }

    # Live publish validations
    if not page_configured:
        raise RuntimeError(
            f"Kênh '{ch}' chưa cấu hình Facebook Page ID / Page Access Token trong {CHANNELS_CFG_PATH} (hoặc tab Cài đặt Tự Đăng trên Dashboard)."
        )
    if missing_images:
        raise FileNotFoundError(
            f"Không thể đăng vì thiếu file ảnh: {', '.join(missing_images)}"
        )
    if is_scheduled and not schedule_valid:
        raise ValueError(schedule_warning or "Thời gian hẹn đăng không hợp lệ.")

    media_fbids: list[str] = []
    published_post_id: str = ""
    raw_response: dict[str, Any] = {}

    if post_mode == "single_photo":
        img_path = Path(image_checks[0]["resolved_path"])
        fields: dict[str, str] = {
            "access_token": page_token,
            "caption": final_message,
            "published": "false" if is_scheduled else "true",
        }
        if is_scheduled and sched_ts is not None:
            fields["scheduled_publish_time"] = str(sched_ts)

        body, content_type = build_multipart_form_data(fields, "source", img_path)
        res = _http_json(
            f"{GRAPH_BASE}/{page_id}/photos",
            data=body,
            headers={"Content-Type": content_type},
            method="POST",
        )
        photo_id = str(res.get("id") or "")
        published_post_id = str(res.get("post_id") or photo_id)
        if photo_id:
            media_fbids.append(photo_id)
        raw_response = res
        if not published_post_id:
            raise RuntimeError(f"Meta single photo upload không trả về post_id: {res}")
    else:
        # Multi-photo album / carousel (2-10 images)
        for idx, chk in enumerate(image_checks):
            img_path = Path(chk["resolved_path"])
            up_fields = {
                "access_token": page_token,
                "published": "false",
                "temporary": "true",
            }
            body, content_type = build_multipart_form_data(up_fields, "source", img_path)
            up_res = _http_json(
                f"{GRAPH_BASE}/{page_id}/photos",
                data=body,
                headers={"Content-Type": content_type},
                method="POST",
            )
            fbid = str(up_res.get("id") or "").strip()
            if not fbid:
                raise RuntimeError(f"Upload ảnh thứ {idx + 1} thất bại (không có media_fbid): {up_res}")
            media_fbids.append(fbid)

        feed_params: dict[str, str] = {
            "access_token": page_token,
            "message": final_message,
            "published": "false" if is_scheduled else "true",
        }
        for idx, fbid in enumerate(media_fbids):
            feed_params[f"attached_media[{idx}]"] = json.dumps({"media_fbid": fbid})
        if is_scheduled and sched_ts is not None:
            feed_params["scheduled_publish_time"] = str(sched_ts)

        feed_body = urllib.parse.urlencode(feed_params).encode("utf-8")
        feed_res = _http_json(
            f"{GRAPH_BASE}/{page_id}/feed",
            data=feed_body,
            headers={"Content-Type": "application/x-www-form-urlencoded"},
            method="POST",
        )
        published_post_id = str(feed_res.get("id") or "").strip()
        raw_response = feed_res
        if not published_post_id:
            raise RuntimeError(f"Meta multi-photo feed post không trả về id: {feed_res}")

    # Optional First Comment (only on immediate publish)
    first_comment_result: dict[str, Any] | None = None
    if final_first_comment:
        if is_scheduled:
            first_comment_result = {
                "ok": True,
                "status": "skipped_scheduled",
                "note": "Đã bỏ qua bình luận đầu tiên vì bài viết đang ở chế độ hẹn giờ (Meta Graph API chỉ cho phép đăng comment sau khi bài xuất bản).",
            }
        else:
            try:
                cmt_body = urllib.parse.urlencode(
                    {
                        "access_token": page_token,
                        "message": final_first_comment,
                    }
                ).encode("utf-8")
                cmt_res = _http_json(
                    f"{GRAPH_BASE}/{published_post_id}/comments",
                    data=cmt_body,
                    headers={"Content-Type": "application/x-www-form-urlencoded"},
                    method="POST",
                )
                first_comment_result = {
                    "ok": True,
                    "status": "posted",
                    "comment_id": str(cmt_res.get("id") or ""),
                }
            except Exception as e:
                first_comment_result = {
                    "ok": False,
                    "status": "failed",
                    "error": str(e),
                }

    post_url = build_post_url(page_id, published_post_id)
    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
    final_status = "scheduled" if is_scheduled else "published"

    result: dict[str, Any] = {
        "ok": True,
        "dry_run": False,
        "platform": "facebook_post",
        "graph_version": GRAPH_VER,
        "channel": ch,
        "channel_name": ch_info.get("name", ch),
        "post_id": (loaded_post or {}).get("id") or post_id,
        "post_mode": post_mode,
        "image_count": len(image_checks),
        "fb_post_id": published_post_id,
        "media_fbids": media_fbids,
        "url": post_url,
        "publish_state": "SCHEDULED" if is_scheduled else "PUBLISHED",
        "status": final_status,
        "published_at": now_iso,
        "scheduled_at": normalized_publish_at,
        "scheduled_publish_time": sched_ts,
        "first_comment": first_comment_result,
        "meta_response": raw_response,
    }

    if batch_path and loaded_post and loaded_post.get("id"):
        update_batch_post_status(
            batch_path=batch_path,
            post_id=str(loaded_post["id"]),
            status=final_status,
            publish_result={
                "fb_post_id": published_post_id,
                "url": post_url,
                "publish_state": result["publish_state"],
                "published_at": now_iso,
                "scheduled_at": normalized_publish_at,
                "media_fbids": media_fbids,
                "first_comment": first_comment_result,
            },
        )

    append_publish_log(
        {
            "timestamp": now_iso,
            "episode_id": str((loaded_post or {}).get("id") or post_id or f"FB-POST-{ch.upper()}"),
            "channel": ch,
            "platforms": ["facebook_post"],
            "dry_run": False,
            "scheduled_at": normalized_publish_at,
            "ok": True,
            "results": {
                "facebook_post": {
                    "ok": True,
                    "url": post_url,
                    "fb_post_id": published_post_id,
                    "post_mode": post_mode,
                    "image_count": len(image_checks),
                }
            },
        }
    )

    return result


def main() -> None:
    ap = argparse.ArgumentParser(
        description="Publish or schedule Facebook Page Single Photo / Multi-Photo Carousel Posts via Meta Graph API v21.0"
    )
    ap.add_argument("--channel", default="bhtl", help="Channel ID from content/channels_registry.json (e.g. bhtl)")
    ap.add_argument("--post-id", default=None, help="Post ID from content/fb_posts/<channel>/posts_batch_01.json")
    ap.add_argument("--batch-file", default=None, help="Optional custom path to posts batch JSON")
    ap.add_argument("--images", default=None, help="Comma-separated image paths (1 for photo, 2-10 for carousel/album)")
    ap.add_argument("--message", default=None, help="Post caption/message text (overrides JSON message if provided)")
    ap.add_argument("--publish-at", default=None, help="ISO-8601 schedule time (e.g. 2026-12-15T21:00:00+07:00)")
    ap.add_argument("--use-suggested-slot", action="store_true", help="Use suggested_slot from batch JSON when --publish-at is omitted")
    ap.add_argument("--first-comment", default=None, help="Optional first comment text (posted on immediate publish only)")
    ap.add_argument("--no-first-comment", action="store_true", help="Skip first_comment even if defined in batch JSON")
    ap.add_argument("--dry-run", action="store_true", help="Validate files, schedule, and config without calling Meta API")
    args = ap.parse_args()

    image_list = [s.strip() for s in args.images.split(",") if s.strip()] if args.images else None

    try:
        res = publish_facebook_post(
            channel=args.channel,
            post_id=args.post_id,
            images=image_list,
            message=args.message,
            publish_at=args.publish_at,
            first_comment=args.first_comment,
            no_first_comment=args.no_first_comment,
            batch_file=args.batch_file,
            use_suggested_slot=args.use_suggested_slot,
            dry_run=args.dry_run,
        )
        print(json.dumps(res, ensure_ascii=False, indent=2))
    except Exception as exc:
        err_payload = {
            "ok": False,
            "dry_run": args.dry_run,
            "platform": "facebook_post",
            "channel": args.channel,
            "post_id": args.post_id,
            "error": str(exc),
        }
        print(json.dumps(err_payload, ensure_ascii=False, indent=2))
        sys.exit(1)


if __name__ == "__main__":
    main()
