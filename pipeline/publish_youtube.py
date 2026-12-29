#!/usr/bin/env python3
"""Official YouTube Data API v3 uploader for Media Factory (all channels in content/channels_registry.json).

Features:
- Per-channel OAuth 2.0 refresh tokens stored locally under secrets/publish/yt_token_<channel>.json
- Resumable MP4 upload (Shorts 9:16 & Long-form 16:9) with native `publishAt` scheduling
- Auto-parses Caption & Prompt.txt / Packaging.txt / episode.json
- Optional thumbnail upload & first-comment posting
- Safe `--dry-run` mode for verification before touching live channels
"""
import argparse
from ep_paths import iter_episode_dirs, resolve_episode_dir
import glob
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SECRETS_DIR = ROOT / "secrets" / "publish"
CLIENT_SECRET_PATH = SECRETS_DIR / "youtube_client_secret.json"
DRIVE_LINKS_PATH = ROOT / "content" / "drive_links.json"
CHANNELS_REGISTRY_PATH = ROOT / "content" / "channels_registry.json"
DRIVE_ACCOUNT = os.environ.get("AGY_ACCOUNT", "loccao102@gmail.com")
SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.force-ssl",
]

_FALLBACK_CHANNELS: dict[str, dict] = {
    "bhtl": {
        "id": "bhtl",
        "name": "Bò Học Tâm Lý",
        "lang": "vi",
        "yt_category_id": "27",
        "tags": ["Bò Học Tâm Lý", "tâm lý học", "tâm lý xã hội", "Gen Z", "tâm lý tình yêu"],
        "hashtag_short": "#BoHocTamLy #TamLyHoc #tamly #shortvideo #Shorts",
        "hashtag_long": "#BoHocTamLy #TamLyHoc #TamLyXaHoi #PodcastTamLy",
        "schedule_file": "content/schedule_bhtl_14d.json",
    },
    "loccao": {
        "id": "loccao",
        "name": "Loc Cao",
        "lang": "vi",
        "yt_category_id": "28",
        "tags": ["Loc Cao", "AI thực chiến", "tự động hóa", "công việc 2027", "prompt AI"],
        "hashtag_short": "#LocCao #ThucChienAI #CongViec2027 #AIThucChien #Shorts",
        "hashtag_long": "#LocCao #ThucChienAI #CongViec2027 #AIThucChien",
        "schedule_file": "content/schedule_loccao.json",
    },
    "mindbull": {
        "id": "mindbull",
        "name": "MindBull",
        "lang": "en",
        "yt_category_id": "27",
        "tags": ["MindBull", "psychology", "cognitive bias", "brain science", "human behavior"],
        "hashtag_short": "#Psychology #HumanBehavior #BrainScience #Mindbull #Shorts",
        "hashtag_long": "#Psychology #HumanBehavior #BrainScience #Mindbull",
        "schedule_file": "content/schedule_mindbull.json",
    },
}


def load_channels_registry() -> dict[str, dict]:
    """Load channel definitions from content/channels_registry.json keyed by channel id."""
    if CHANNELS_REGISTRY_PATH.is_file():
        try:
            raw = json.loads(CHANNELS_REGISTRY_PATH.read_text(encoding="utf-8"))
            items = raw.get("channels") if isinstance(raw, dict) else raw
            if isinstance(items, list):
                out: dict[str, dict] = {}
                for item in items:
                    if isinstance(item, dict) and item.get("id"):
                        out[str(item["id"]).strip().lower()] = item
                if out:
                    return out
            elif isinstance(items, dict):
                return {str(k).strip().lower(): v for k, v in items.items() if isinstance(v, dict)}
        except Exception:
            pass
    return dict(_FALLBACK_CHANNELS)


def get_channel_config(channel: str) -> dict:
    ch = str(channel or "bhtl").strip().lower()
    reg = load_channels_registry()
    return reg.get(ch) or _FALLBACK_CHANNELS.get(ch) or {}


def list_channel_ids() -> list[str]:
    return list(load_channels_registry().keys())


def _lookup_drive_entry(ep_id: str, slug: str) -> dict | None:
    if not DRIVE_LINKS_PATH.is_file():
        return None
    try:
        links = json.loads(DRIVE_LINKS_PATH.read_text(encoding="utf-8"))
    except Exception:
        return None
    if ep_id.upper() in links:
        return links[ep_id.upper()]
    for v in links.values():
        if str(v.get("slug", "")).lower() == slug.lower():
            return v
    return None


def _fetch_mp4_from_drive(entry: dict, exports: Path) -> tuple[Path, Path | None]:
    """Download MP4 (and optional thumb.png) from Google Drive into exports/ when missing locally."""
    exe = shutil.which("gdrive")
    if not exe:
        raise FileNotFoundError("Không có MP4 trên máy và chưa cài `gdrive` CLI để tự tải từ Google Drive.")
    env = {**os.environ, "AGY_ACCOUNT": DRIVE_ACCOUNT}
    exports.mkdir(parents=True, exist_ok=True)

    mp4_id = None
    mp4_name = None
    thumb_id = None
    thumb_name = None

    for f in entry.get("files") or []:
        name = str(f.get("name") or "")
        fid = f.get("id")
        if not fid:
            continue
        if name.lower().endswith(".mp4") and not mp4_id:
            mp4_id, mp4_name = fid, name
        elif name.lower().endswith("thumb.png") and not thumb_id:
            thumb_id, thumb_name = fid, name

    if not mp4_id and entry.get("folder_id"):
        proc = subprocess.run(
            [exe, "readonly", "ls", entry["folder_id"], "--max", "0", "--json"],
            capture_output=True, text=True, env=env, check=True,
        )
        items = json.loads(proc.stdout.lstrip("\ufeff"))
        if isinstance(items, dict):
            items = items.get("files", [])
        for it in items:
            name = str(it.get("name") or "")
            fid = it.get("id")
            if not fid:
                continue
            if name.lower().endswith(".mp4") and not name.startswith("tmp-") and not mp4_id:
                mp4_id, mp4_name = fid, name
            elif name.lower().endswith("thumb.png") and not thumb_id:
                thumb_id, thumb_name = fid, name

    if not mp4_id or not mp4_name:
        raise FileNotFoundError(f"Không tìm thấy file .mp4 trên Google Drive folder {entry.get('folder_url')}")

    mp4_dest = exports / mp4_name
    print(f"[drive-fallback] Downloading {mp4_name} from Google Drive...", flush=True)
    subprocess.run([exe, "readonly", "download", mp4_id, "--out", str(mp4_dest)], env=env, check=True)

    thumb_dest = None
    if thumb_id and thumb_name:
        thumb_dest = exports / thumb_name
        try:
            subprocess.run([exe, "readonly", "download", thumb_id, "--out", str(thumb_dest)], env=env, check=True)
        except Exception:
            thumb_dest = None

    return mp4_dest, thumb_dest


def token_path(channel: str) -> Path:
    return SECRETS_DIR / f"yt_token_{channel.lower().strip()}.json"


def load_episode_bundle(episode_id_or_slug: str, allow_drive_download: bool = True) -> dict:
    """Locate episode directory, MP4 (falling back to Google Drive if missing locally), thumbnail, and metadata."""
    ep_dir = None
    target = episode_id_or_slug.strip()
    sat_match = re.match(r"^([A-Za-z]+-(?:L|SLEEP-?)\d+)-(S\d+)$", target, re.I)
    sat_code = target.upper() if sat_match else None
    sat_idx = (int(sat_match.group(2)[1:]) - 1) if sat_match else None
    lookup_target = sat_match.group(1) if sat_match else target

    direct = resolve_episode_dir(lookup_target)
    if direct.is_dir():
        ep_dir = direct
    else:
        candidates = list(iter_episode_dirs())
        legacy_root = ROOT / "episodes"
        if legacy_root.is_dir():
            candidates.extend(Path(d) for d in sorted(glob.glob(str(legacy_root / "*"))))
        lt_low = lookup_target.lower()
        for d in candidates:
            if d.name.lower() == lt_low or d.name.lower().startswith(lt_low + "-"):
                ep_dir = d
                break
            ej = d / "episode.json"
            if ej.is_file():
                try:
                    data = json.loads(ej.read_text(encoding="utf-8"))
                    if str(data.get("id", "")).upper() == lookup_target.upper() or str(data.get("slug", "")).lower() == lt_low:
                        ep_dir = d
                        break
                except Exception:
                    continue
    if not ep_dir:
        raise FileNotFoundError(f"Episode not found under ep/ or episodes/: {episode_id_or_slug}")

    ep_json_path = ep_dir / "episode.json"
    ep_data = json.loads(ep_json_path.read_text(encoding="utf-8")) if ep_json_path.is_file() else {}
    ep_id_str = sat_code or str(ep_data.get("id") or ep_dir.name)
    exports = (ep_dir / "exports" / "shorts") if sat_code else (ep_dir / "exports")
    outputs = (ep_dir / "outputs" / "shorts") if sat_code else (ep_dir / "outputs")
    media_dir = exports
    sat_meta: dict = {}
    if sat_code:
        mp4s = (
            sorted([p for p in exports.iterdir() if p.is_file() and p.suffix.lower() == ".mp4" and p.name.upper().startswith(sat_code)])
            if exports.is_dir()
            else []
        )
        if not mp4s and outputs.is_dir():
            out_all = sorted([p for p in outputs.iterdir() if p.is_file() and p.suffix.lower() == ".mp4" and not p.name.startswith("tmp-")])
            if sat_idx is not None and 0 <= sat_idx < len(out_all):
                mp4s = [out_all[sat_idx]]
                media_dir = outputs
    else:
        mp4s = (
            sorted([p for p in exports.iterdir() if p.is_file() and p.suffix.lower() == ".mp4" and not p.name.startswith("tmp-")])
            if exports.is_dir()
            else []
        )
        if not mp4s and outputs.is_dir():
            out_mp4s = sorted([p for p in outputs.iterdir() if p.is_file() and p.suffix.lower() == ".mp4" and not p.name.startswith("tmp-")])
            if out_mp4s:
                mp4s = out_mp4s
                media_dir = outputs
    thumbs = (
        sorted([p for p in media_dir.iterdir() if p.is_file() and (p.name.lower().endswith("thumb.png") or p.name.lower().endswith("cover-9x16.png") or p.name.lower().endswith("cover-16x9.png"))])
        if media_dir.is_dir()
        else []
    )

    drive_entry = _lookup_drive_entry(ep_id_str, ep_dir.name)
    from_drive = False
    if mp4s:
        mp4 = mp4s[0]
        sib_thumb = mp4.with_name(f"{mp4.stem} - thumb.png")
        thumb = sib_thumb if sib_thumb.is_file() else (thumbs[0] if thumbs else None)
        if sat_code:
            sib_json = mp4.with_suffix(".json")
            if sib_json.is_file():
                try:
                    sat_meta = json.loads(sib_json.read_text(encoding="utf-8"))
                except Exception:
                    sat_meta = {}
    elif drive_entry:
        if allow_drive_download:
            mp4, thumb = _fetch_mp4_from_drive(drive_entry, exports)
            from_drive = True
        else:
            mp4 = exports / f"{ep_id_str} (from Google Drive).mp4"
            thumb = None
            from_drive = True
    else:
        raise FileNotFoundError(f"No rendered MP4 found locally in {exports} or in content/drive_links.json")

    pkg = ep_data.get("packaging") or {}
    meta = ep_data.get("meta") or {}
    channel = str(ep_data.get("channel") or "bhtl").strip().lower()
    inferred_fmt = "longform" if ep_dir.parent.name.lower() == "long" else "short"
    fmt = "short" if sat_code else str(ep_data.get("format") or inferred_fmt).strip().lower()
    if not sat_code and ep_dir.parent.name.lower() == "long" and "sleep" in ep_dir.name.lower():
        fmt = "longform"

    if sat_code:
        if sat_meta.get("title"):
            yt_title = str(sat_meta["title"]).strip()
        else:
            raw_stem = mp4.stem
            yt_title = raw_stem.split(" - ", 1)[1].strip() if " - " in raw_stem else raw_stem
    else:
        yt_title = (pkg.get("titleYt") or meta.get("title") or mp4.stem).strip()
    if fmt == "short" and "#shorts" not in yt_title.lower() and len(yt_title) <= 92:
        yt_title = f"{yt_title} #Shorts"
    yt_title = yt_title[:100].strip()

    # Build clean description following each channel's exact established formula
    cap_file = ep_dir / "caption_and_prompt.txt"
    desc_parts = []
    short_caption_only = ""
    if cap_file.is_file():
        raw_cap = cap_file.read_text(encoding="utf-8").strip()
        m_cap = re.search(r"=== CAPTION ĐĂNG.*?===\s*(.*?)(?:\n=== TIÊU ĐỀ|\Z)", raw_cap, re.S)
        if m_cap:
            short_caption_only = m_cap.group(1).strip()
            desc_parts.append(short_caption_only)
        m_prompt = re.search(r"=== PROMPT COPY-PASTE ===\s*(.*?)(?:\n=== LƯU Ý|\Z)", raw_cap, re.S)
        if m_prompt:
            desc_parts.append("--- PROMPT COPY-PASTE ---\n" + m_prompt.group(1).strip())

    # Load YouTube chapters for long-form videos if present
    chapters_text = ""
    if fmt != "short" and media_dir.is_dir():
        chap_files = sorted([p for p in media_dir.iterdir() if p.is_file() and p.name.lower().endswith("chapters.txt")])
        if chap_files:
            raw_ch = chap_files[0].read_text(encoding="utf-8").strip()
            if raw_ch:
                chapters_text = raw_ch

    if not desc_parts:
        clean_title = (pkg.get("titleYt") or meta.get("title") or mp4.stem).strip()
        ch_cfg = get_channel_config(channel)
        ch_lang = str(ch_cfg.get("lang") or ("en" if channel == "mindbull" else "vi")).lower()
        if channel == "mindbull":
            if meta.get("subtitle"):
                desc_parts.append(str(meta["subtitle"]).strip())
            if chapters_text:
                desc_parts.append("CHAPTERS:\n" + chapters_text)
            desc_parts.append(
                "Welcome to Mindbull! 🧠🐂\n\n"
                "Explore the fascinating world of psychology, human behavior, brain science, and self-improvement.\n\n"
                "Discover why we think, feel, and behave the way we do.\n\n"
                "Subscribe for more fascinating insights into the human mind!\n\n"
                "Understand Your Mind. Understand Your Life."
            )
            if fmt == "short":
                desc_parts.append(ch_cfg.get("hashtag_short") or "#Psychology #HumanBehavior #BrainScience #Mindbull #Shorts")
            else:
                desc_parts.append(ch_cfg.get("hashtag_long") or "#Psychology #HumanBehavior #BrainScience #Mindbull")
        elif channel == "loccao":
            desc_parts.append(clean_title)
            if meta.get("subtitle"):
                desc_parts.append(str(meta["subtitle"]).strip())
            if pkg.get("pinComment"):
                desc_parts.append(str(pkg["pinComment"]).strip())
            if fmt == "short":
                desc_parts.append(ch_cfg.get("hashtag_short") or "#LocCao #ThucChienAI #CongViec2027 #AIThucChien #Shorts")
            else:
                desc_parts.append(ch_cfg.get("hashtag_long") or "#LocCao #ThucChienAI #CongViec2027 #AIThucChien")
        elif channel == "bhtl":
            # Bò Học Tâm Lý (bhtl): Line 1 = main title/question, then hook/subtitle + chapters (for long) + hashtags
            desc_parts.append(clean_title)
            if meta.get("subtitle") and str(meta["subtitle"]).strip() != clean_title:
                desc_parts.append(str(meta["subtitle"]).strip())
            if chapters_text:
                desc_parts.append("MỤC LỤC:\n" + chapters_text)
            if pkg.get("pinComment"):
                desc_parts.append(str(pkg["pinComment"]).strip())
            if fmt == "short":
                desc_parts.append(ch_cfg.get("hashtag_short") or "#BoHocTamLy #TamLyHoc #tamly #shortvideo #Shorts")
            else:
                desc_parts.append(ch_cfg.get("hashtag_long") or "#BoHocTamLy #TamLyHoc #TamLyXaHoi #PodcastTamLy")
        else:
            # Expansion & registry-defined channels (global-biz, global-geo, vn-sport, vn-history, vn-teardown, etc.)
            desc_parts.append(clean_title)
            if meta.get("subtitle") and str(meta["subtitle"]).strip() != clean_title:
                desc_parts.append(str(meta["subtitle"]).strip())
            if chapters_text:
                chap_header = "CHAPTERS:\n" if ch_lang == "en" else "MỤC LỤC:\n"
                desc_parts.append(chap_header + chapters_text)
            if pkg.get("pinComment"):
                desc_parts.append(str(pkg["pinComment"]).strip())
            hashtags = (
                ch_cfg.get("hashtag_short") if fmt == "short" else ch_cfg.get("hashtag_long")
            ) or ch_cfg.get("hashtag_short") or ""
            if hashtags:
                desc_parts.append(str(hashtags).strip())

    if sat_meta.get("caption"):
        description = str(sat_meta["caption"]).strip()[:4900]
        social_caption = str(sat_meta["caption"]).strip()[:2200]
    else:
        description = "\n\n".join(p for p in desc_parts if p).strip()[:4900]
        social_caption = (short_caption_only or description).strip()[:2200]
    pin_comment = str(sat_meta.get("pinned_comment") or pkg.get("pinComment") or "").strip()

    ch_cfg_meta = get_channel_config(channel)
    tags = list(ch_cfg_meta.get("tags") or [])

    return {
        "id": str(ep_data.get("id") or ep_dir.name),
        "slug": str(ep_data.get("slug") or ep_dir.name),
        "channel": channel,
        "format": fmt,
        "mp4": str(mp4),
        "from_drive": from_drive,
        "drive_folder_url": drive_entry.get("folder_url") if drive_entry else None,
        "thumb": str(thumb) if thumb else None,
        "title": yt_title,
        "description": description,
        "social_caption": social_caption,
        "pin_comment": pin_comment,
        "tags": tags,
        "yt_category_id": str(ch_cfg_meta.get("yt_category_id") or ("27" if channel in ("bhtl", "mindbull") else "28")),
        "lang": str(ch_cfg_meta.get("lang") or ("en" if channel == "mindbull" else "vi")),
    }


def get_youtube_service(channel: str, interactive_auth: bool = False):
    try:
        from google.auth.transport.requests import Request
        from google.oauth2.credentials import Credentials
        from google_auth_oauthlib.flow import InstalledAppFlow
        from googleapiclient.discovery import build
    except ImportError as exc:
        raise RuntimeError(
            "Thiếu thư viện Google API. Chạy: pip install google-api-python-client google-auth-oauthlib google-auth-httplib2"
        ) from exc

    SECRETS_DIR.mkdir(parents=True, exist_ok=True)
    tpath = token_path(channel)
    creds = None
    if tpath.is_file() and not interactive_auth:
        creds = Credentials.from_authorized_user_file(str(tpath), SCOPES)

    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
            tpath.write_text(creds.to_json(), encoding="utf-8")
        elif interactive_auth:
            if not CLIENT_SECRET_PATH.is_file():
                raise FileNotFoundError(
                    f"Chưa có file OAuth Client Secret tại {CLIENT_SECRET_PATH}. Xem docs/AUTO_PUBLISH_SETUP.md."
                )
            raw_cfg = json.loads(CLIENT_SECRET_PATH.read_text(encoding="utf-8"))
            is_web = "web" in raw_cfg and "installed" not in raw_cfg
            flow = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET_PATH), SCOPES)
            creds = flow.run_local_server(port=8765 if is_web else 0, prompt="consent", timeout_seconds=120)
            tpath.write_text(creds.to_json(), encoding="utf-8")
        else:
            raise RuntimeError(
                f"Kênh '{channel}' chưa đăng nhập YouTube OAuth. Chạy: python pipeline/publish_youtube.py --auth --channel {channel}"
            )

    return build("youtube", "v3", credentials=creds)


def publish_to_youtube(
    episode: str,
    channel: str | None = None,
    title: str | None = None,
    description: str | None = None,
    privacy: str = "private",
    publish_at: str | None = None,
    post_comment: bool = False,
    dry_run: bool = False,
) -> dict:
    bundle = load_episode_bundle(episode, allow_drive_download=not dry_run)
    ch = (channel or bundle["channel"]).strip().lower()
    final_title = (title or bundle["title"]).replace("<", "[").replace(">", "]")[:100].strip()
    final_desc = (description or bundle["description"]).replace("<", "[").replace(">", "]")[:4900].strip()

    status_body: dict = {"selfDeclaredMadeForKids": False}
    if publish_at:
        # YouTube requires privacyStatus='private' when setting publishAt
        status_body["privacyStatus"] = "private"
        status_body["publishAt"] = publish_at
    else:
        status_body["privacyStatus"] = privacy if privacy in ("public", "unlisted", "private") else "private"

    ch_cfg = get_channel_config(ch)
    final_tags = list(ch_cfg.get("tags") or []) if ch != bundle["channel"] else bundle["tags"]
    category_id = str(ch_cfg.get("yt_category_id") or ("27" if ch in ("bhtl", "mindbull") else "28"))
    default_lang = str(ch_cfg.get("lang") or ("en" if ch == "mindbull" else "vi"))

    body = {
        "snippet": {
            "title": final_title,
            "description": final_desc,
            "tags": final_tags,
            "categoryId": category_id,
            "defaultLanguage": default_lang,
        },
        "status": status_body,
    }

    if dry_run:
        return {
            "ok": True,
            "dry_run": True,
            "platform": "youtube",
            "channel": ch,
            "episode_id": bundle["id"],
            "mp4": bundle["mp4"],
            "thumb": bundle["thumb"],
            "token_configured": token_path(ch).is_file(),
            "payload": body,
        }

    from googleapiclient.http import MediaFileUpload

    yt = get_youtube_service(ch, interactive_auth=False)
    media = MediaFileUpload(bundle["mp4"], chunksize=8 * 1024 * 1024, resumable=True, mimetype="video/mp4")
    req = yt.videos().insert(part="snippet,status", body=body, media_body=media)

    resp = None
    while resp is None:
        status, resp = req.next_chunk()
        if status:
            print(f"[youtube] Uploading {bundle['id']}: {int(status.progress() * 100)}%", flush=True)

    video_id = resp["id"]
    url = f"https://youtube.com/shorts/{video_id}" if bundle["format"] == "short" else f"https://youtu.be/{video_id}"

    # Upload custom thumbnail for long-form (and optionally shorts if allowed)
    thumb_uploaded = False
    if bundle["thumb"] and bundle["format"] != "short":
        try:
            yt.thumbnails().set(
                videoId=video_id,
                media_body=MediaFileUpload(bundle["thumb"], mimetype="image/png"),
            ).execute()
            thumb_uploaded = True
        except Exception as e:
            print(f"[youtube] Thumbnail skipped: {e}", flush=True)

    comment_id = None
    if post_comment and bundle["pin_comment"]:
        try:
            c_resp = yt.commentThreads().insert(
                part="snippet",
                body={
                    "snippet": {
                        "videoId": video_id,
                        "topLevelComment": {"snippet": {"textOriginal": bundle["pin_comment"]}},
                    }
                },
            ).execute()
            comment_id = c_resp.get("id")
        except Exception as e:
            print(f"[youtube] Comment skipped: {e}", flush=True)

    return {
        "ok": True,
        "dry_run": False,
        "platform": "youtube",
        "channel": ch,
        "episode_id": bundle["id"],
        "video_id": video_id,
        "url": url,
        "scheduled_at": publish_at,
        "privacy": status_body["privacyStatus"],
        "thumb_uploaded": thumb_uploaded,
        "comment_id": comment_id,
    }


def main():
    ap = argparse.ArgumentParser(description="Upload episode MP4 to YouTube via official Data API v3")
    ap.add_argument("--auth", action="store_true", help="Run 1-time OAuth browser login for a channel")
    ap.add_argument("--channel", default=None, help=f"Channel key: {' | '.join(list_channel_ids())}")
    ap.add_argument("--episode", default=None, help="Episode ID (e.g. LC-01) or slug")
    ap.add_argument("--title", default=None)
    ap.add_argument("--description", default=None)
    ap.add_argument("--privacy", default="private", choices=("public", "unlisted", "private"))
    ap.add_argument("--publish-at", default=None, help="ISO-8601 schedule time, e.g. 2026-12-11T19:00:00+07:00")
    ap.add_argument("--post-comment", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    if args.auth:
        ch = (args.channel or "loccao").strip().lower()
        yt = get_youtube_service(ch, interactive_auth=True)
        me = yt.channels().list(part="snippet", mine=True).execute()
        items = me.get("items") or []
        cname = items[0]["snippet"]["title"] if items else "Unknown"
        print(json.dumps({"ok": True, "channel": ch, "youtube_title": cname, "token": str(token_path(ch))}, ensure_ascii=False, indent=2))
        return

    if not args.episode:
        ap.error("--episode is required unless --auth is set")

    res = publish_to_youtube(
        episode=args.episode,
        channel=args.channel,
        title=args.title,
        description=args.description,
        privacy=args.privacy,
        publish_at=args.publish_at,
        post_comment=args.post_comment,
        dry_run=args.dry_run,
    )
    print(json.dumps(res, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
