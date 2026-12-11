#!/usr/bin/env python3
"""Official TikTok Content Posting API v2 uploader (0 hosting cost — direct FILE_UPLOAD).

Supports:
- Per-channel OAuth 2.0 tokens stored locally in secrets/publish/tt_token_<channel>.json
- Shared TikTok App credentials in secrets/publish/tiktok_app.json:
  {
    "client_key": "...",
    "client_secret": "...",
    "redirect_uri": "http://127.0.0.1:8766/callback/"
  }
- Two upload modes:
  - `inbox` (default): uploads MP4 directly to creator's TikTok Drafts/Inbox (works immediately even before TikTok App Audit!)
  - `direct`: direct post via /v2/post/publish/video/init/ (SELF_ONLY before Audit, PUBLIC_TO_EVERYONE after Audit)
"""
import argparse
import base64
import hashlib
import http.server
import json
import math
import os
import secrets
import time
import urllib.error
import urllib.parse
import urllib.request
import webbrowser
from pathlib import Path

from publish_youtube import ROOT, SECRETS_DIR, get_channel_config, list_channel_ids, load_episode_bundle

TIKTOK_APP_PATH = SECRETS_DIR / "tiktok_app.json"
DEFAULT_REDIRECT = "https://example.com/callback"
SCOPES = "user.info.basic,video.upload,video.publish"


def tt_token_path(channel: str) -> Path:
    return SECRETS_DIR / f"tt_token_{channel.lower().strip()}.json"


def tt_pkce_path(channel: str) -> Path:
    return SECRETS_DIR / f"tt_pkce_{channel.lower().strip()}.json"


def load_tiktok_app() -> dict:
    if TIKTOK_APP_PATH.is_file():
        return json.loads(TIKTOK_APP_PATH.read_text(encoding="utf-8"))
    return {}


def _http_json(url: str, data: bytes | None = None, headers: dict | None = None, method: str = "POST") -> dict:
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"TikTok API HTTP {e.code}: {body}") from e


def _exchange_code(client_key: str, client_secret: str, code: str, redirect_uri: str, code_verifier: str) -> dict:
    payload = urllib.parse.urlencode({
        "client_key": client_key,
        "client_secret": client_secret,
        "code": code,
        "grant_type": "authorization_code",
        "redirect_uri": redirect_uri,
        "code_verifier": code_verifier,
    }).encode("utf-8")
    res = _http_json(
        "https://open.tiktokapis.com/v2/oauth/token/",
        data=payload,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )
    if "access_token" not in res:
        raise RuntimeError(f"TikTok OAuth token exchange failed: {res}")
    res["obtained_at"] = int(time.time())
    return res


def _refresh_token(client_key: str, client_secret: str, refresh_token: str) -> dict:
    payload = urllib.parse.urlencode({
        "client_key": client_key,
        "client_secret": client_secret,
        "grant_type": "refresh_token",
        "refresh_token": refresh_token,
    }).encode("utf-8")
    res = _http_json(
        "https://open.tiktokapis.com/v2/oauth/token/",
        data=payload,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )
    if "access_token" not in res:
        raise RuntimeError(f"TikTok token refresh failed: {res}")
    res["obtained_at"] = int(time.time())
    return res


def start_tiktok_oauth_url(channel: str, open_browser: bool = True) -> dict:
    app = load_tiktok_app()
    client_key = str(app.get("client_key") or "").strip()
    client_secret = str(app.get("client_secret") or "").strip()
    redirect_uri = str(app.get("redirect_uri") or DEFAULT_REDIRECT).strip()
    if not client_key or not client_secret:
        raise FileNotFoundError(
            f"Chưa cấu hình TikTok Client Key / Client Secret tại {TIKTOK_APP_PATH}."
        )
    state = secrets.token_urlsafe(16)
    code_verifier = secrets.token_urlsafe(48)
    code_challenge = base64.urlsafe_b64encode(hashlib.sha256(code_verifier.encode("ascii")).digest()).rstrip(b"=").decode("ascii")

    SECRETS_DIR.mkdir(parents=True, exist_ok=True)
    tt_pkce_path(channel).write_text(
        json.dumps({"state": state, "code_verifier": code_verifier, "redirect_uri": redirect_uri}, indent=2),
        encoding="utf-8",
    )

    auth_params = urllib.parse.urlencode({
        "client_key": client_key,
        "scope": SCOPES,
        "response_type": "code",
        "redirect_uri": redirect_uri,
        "state": state,
        "code_challenge": code_challenge,
        "code_challenge_method": "S256",
    })
    auth_url = f"https://www.tiktok.com/v2/auth/authorize/?{auth_params}"
    if open_browser:
        webbrowser.open(auth_url)
    return {"ok": True, "auth_url": auth_url, "redirect_uri": redirect_uri}


def complete_tiktok_oauth(channel: str, callback_url_or_code: str) -> dict:
    app = load_tiktok_app()
    client_key = str(app.get("client_key") or "").strip()
    client_secret = str(app.get("client_secret") or "").strip()
    raw = callback_url_or_code.strip()
    state_param = ""
    if "code=" in raw:
        parsed = urllib.parse.urlparse(raw)
        q = urllib.parse.parse_qs(parsed.query)
        code = (q.get("code") or [""])[0]
        state_param = (q.get("state") or [""])[0]
    else:
        code = raw
    if not code:
        raise RuntimeError("Không tìm thấy tham số `code=` trong URL bạn dán.")

    # Match PKCE file by channel or by state across any channel
    pkce_file = tt_pkce_path(channel)
    pkce = {}
    if state_param:
        for cand in SECRETS_DIR.glob("tt_pkce_*.json"):
            try:
                d = json.loads(cand.read_text(encoding="utf-8"))
                if d.get("state") == state_param:
                    pkce = d
                    pkce_file = cand
                    break
            except Exception:
                continue
    if not pkce and pkce_file.is_file():
        pkce = json.loads(pkce_file.read_text(encoding="utf-8"))

    redirect_uri = str(pkce.get("redirect_uri") or app.get("redirect_uri") or DEFAULT_REDIRECT).strip()
    code_verifier = str(pkce.get("code_verifier") or "")

    tok = _exchange_code(client_key, client_secret, code, redirect_uri, code_verifier)
    display_name = channel
    try:
        uinfo = _http_json(
            "https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,username",
            headers={"Authorization": f"Bearer {tok['access_token']}"},
            method="GET",
        )
        user_data = (uinfo.get("data") or {}).get("user") or {}
        display_name = user_data.get("display_name") or user_data.get("username") or channel
        tok["display_name"] = display_name
        tok["username"] = user_data.get("username") or ""
    except Exception:
        pass

    SECRETS_DIR.mkdir(parents=True, exist_ok=True)
    tpath = tt_token_path(channel)
    tpath.write_text(json.dumps(tok, ensure_ascii=False, indent=2), encoding="utf-8")
    if pkce_file.is_file():
        pkce_file.unlink(missing_ok=True)
    return {"ok": True, "channel": channel, "tiktok_name": display_name, "token": str(tpath)}


def auth_tiktok_interactive(channel: str) -> dict:
    app = load_tiktok_app()
    client_key = str(app.get("client_key") or "").strip()
    client_secret = str(app.get("client_secret") or "").strip()
    redirect_uri = str(app.get("redirect_uri") or DEFAULT_REDIRECT).strip()
    if not client_key or not client_secret:
        raise FileNotFoundError(
            f"Chưa cấu hình TikTok Client Key / Client Secret tại {TIKTOK_APP_PATH}. Xem docs/AUTO_PUBLISH_SETUP.md."
        )

    parsed_redir = urllib.parse.urlparse(redirect_uri)
    host = parsed_redir.hostname or "127.0.0.1"
    port = parsed_redir.port or 8766

    state = secrets.token_urlsafe(16)
    code_verifier = secrets.token_urlsafe(48)
    code_challenge = base64.urlsafe_b64encode(hashlib.sha256(code_verifier.encode("ascii")).digest()).rstrip(b"=").decode("ascii")

    auth_params = urllib.parse.urlencode({
        "client_key": client_key,
        "scope": SCOPES,
        "response_type": "code",
        "redirect_uri": redirect_uri,
        "state": state,
        "code_challenge": code_challenge,
        "code_challenge_method": "S256",
    })
    auth_url = f"https://www.tiktok.com/v2/auth/authorize/?{auth_params}"

    holder: dict = {"code": None, "error": None}

    class CallbackHandler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            if "error" in q:
                holder["error"] = q.get("error_description", q["error"])[0]
            elif q.get("state", [""])[0] != state:
                holder["error"] = "OAuth state mismatch"
            elif "code" in q:
                holder["code"] = q["code"][0]
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            msg = "Kết nối TikTok thành công! Bạn có thể đóng tab này và quay lại Dashboard." if holder["code"] else f"Lỗi đăng nhập TikTok: {holder['error']}"
            self.wfile.write(f"<html><body style='font-family:sans-serif;padding:40px'><h2>{msg}</h2></body></html>".encode("utf-8"))

        def log_message(self, format, *args):
            return

    server = http.server.HTTPServer((host, port), CallbackHandler)
    server.timeout = 180
    webbrowser.open(auth_url)
    server.handle_request()
    server.server_close()

    if holder["error"] or not holder["code"]:
        raise RuntimeError(f"Đăng nhập TikTok thất bại: {holder['error'] or 'Hết thời gian chờ (180s)'}")

    tok = _exchange_code(client_key, client_secret, holder["code"], redirect_uri, code_verifier)

    # Fetch creator display name
    display_name = channel
    try:
        uinfo = _http_json(
            "https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,username",
            headers={"Authorization": f"Bearer {tok['access_token']}"},
            method="GET",
        )
        user_data = (uinfo.get("data") or {}).get("user") or {}
        display_name = user_data.get("display_name") or user_data.get("username") or channel
        tok["display_name"] = display_name
        tok["username"] = user_data.get("username") or ""
    except Exception:
        pass

    SECRETS_DIR.mkdir(parents=True, exist_ok=True)
    tpath = tt_token_path(channel)
    tpath.write_text(json.dumps(tok, ensure_ascii=False, indent=2), encoding="utf-8")
    return {"ok": True, "channel": channel, "tiktok_name": display_name, "token": str(tpath)}


def get_tiktok_access_token(channel: str) -> str:
    tpath = tt_token_path(channel)
    if not tpath.is_file():
        raise RuntimeError(
            f"Kênh '{channel}' chưa đăng nhập TikTok OAuth. Bấm 'Đăng nhập TikTok' trên Dashboard hoặc chạy: python pipeline/publish_tiktok.py --auth --channel {channel}"
        )
    tok = json.loads(tpath.read_text(encoding="utf-8"))
    obtained = int(tok.get("obtained_at") or 0)
    expires_in = int(tok.get("expires_in") or 86400)
    if time.time() >= obtained + expires_in - 300:
        app = load_tiktok_app()
        if app.get("client_key") and app.get("client_secret") and tok.get("refresh_token"):
            refreshed = _refresh_token(app["client_key"], app["client_secret"], tok["refresh_token"])
            refreshed.setdefault("display_name", tok.get("display_name", ""))
            refreshed.setdefault("username", tok.get("username", ""))
            tpath.write_text(json.dumps(refreshed, ensure_ascii=False, indent=2), encoding="utf-8")
            tok = refreshed
    return str(tok["access_token"])


def publish_to_tiktok(
    episode: str,
    channel: str | None = None,
    title: str | None = None,
    description: str | None = None,
    mode: str = "inbox",
    privacy: str = "SELF_ONLY",
    dry_run: bool = False,
) -> dict:
    bundle = load_episode_bundle(episode, allow_drive_download=not dry_run)
    ch = (channel or bundle["channel"]).strip().lower()
    ch_cfg = get_channel_config(ch)
    mp4_path = bundle["mp4"]
    file_size = os.path.getsize(mp4_path) if os.path.isfile(mp4_path) else 0

    caption = (description or bundle.get("social_caption") or title or bundle["title"]).strip()[:2200]
    # TikTok v2 chunk rules:
    # - Single chunk if video_size <= 64MB
    # - Otherwise 5MB <= chunk_size <= 64MB, total_chunk_count = floor(video_size / chunk_size),
    #   and the final chunk carries any trailing remainder (up to 128MB).
    if file_size <= 64 * 1024 * 1024:
        chunk_size = file_size
        total_chunks = 1
    else:
        chunk_size = 10 * 1024 * 1024
        total_chunks = file_size // chunk_size

    if dry_run:
        return {
            "ok": True,
            "dry_run": True,
            "platform": "tiktok",
            "channel": ch,
            "channel_name": ch_cfg.get("name", ch),
            "lang": ch_cfg.get("lang", bundle.get("lang", "vi")),
            "episode_id": bundle["id"],
            "mp4": mp4_path,
            "file_size_bytes": file_size,
            "mode": mode,
            "token_configured": tt_token_path(ch).is_file(),
            "caption_preview": caption[:200],
        }

    access_token = get_tiktok_access_token(ch)
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json; charset=UTF-8",
    }

    source_info = {
        "source": "FILE_UPLOAD",
        "video_size": file_size,
        "chunk_size": chunk_size,
        "total_chunk_count": total_chunks,
    }

    if mode == "direct":
        init_url = "https://open.tiktokapis.com/v2/post/publish/video/init/"
        init_body = {
            "post_info": {
                "title": caption,
                "privacy_level": privacy if privacy in ("PUBLIC_TO_EVERYONE", "MUTUAL_FOLLOW_FRIENDS", "FOLLOWER_OF_CREATOR", "SELF_ONLY") else "SELF_ONLY",
                "disable_duet": False,
                "disable_comment": False,
                "disable_stitch": False,
            },
            "source_info": source_info,
        }
    else:
        init_url = "https://open.tiktokapis.com/v2/post/publish/inbox/video/init/"
        init_body = {"source_info": source_info}

    init_res = _http_json(init_url, data=json.dumps(init_body).encode("utf-8"), headers=headers)
    err = init_res.get("error") or {}
    if err.get("code") not in (None, "ok"):
        raise RuntimeError(f"TikTok init failed: {init_res}")

    data = init_res.get("data") or {}
    publish_id = data.get("publish_id")
    upload_url = data.get("upload_url")
    if not publish_id or not upload_url:
        raise RuntimeError(f"TikTok init missing upload_url: {init_res}")

    print(f"[tiktok] Initialized upload publish_id={publish_id} ({file_size / (1024*1024):.1f} MB, {total_chunks} chunk(s))", flush=True)

    with open(mp4_path, "rb") as f:
        offset = 0
        for idx in range(total_chunks):
            # Final chunk absorbs any remainder bytes per TikTok v2 spec
            read_len = (file_size - offset) if idx == total_chunks - 1 else chunk_size
            chunk = f.read(read_len)
            end = offset + len(chunk) - 1
            req = urllib.request.Request(
                upload_url,
                data=chunk,
                method="PUT",
                headers={
                    "Content-Type": "video/mp4",
                    "Content-Length": str(len(chunk)),
                    "Content-Range": f"bytes {offset}-{end}/{file_size}",
                },
            )
            with urllib.request.urlopen(req, timeout=300):
                pass
            offset += len(chunk)
            print(f"[tiktok] Uploaded chunk {idx + 1}/{total_chunks}", flush=True)

    return {
        "ok": True,
        "dry_run": False,
        "platform": "tiktok",
        "channel": ch,
        "episode_id": bundle["id"],
        "publish_id": publish_id,
        "mode": mode,
        "url": "https://www.tiktok.com/tiktokstudio/content",
        "note": "Video đã gửi vào TikTok Drafts/Inbox (mở TikTok App/Studio để bấm Đăng hoặc Hẹn giờ)" if mode == "inbox" else "Video đã đẩy trực tiếp lên TikTok",
    }


def main():
    ap = argparse.ArgumentParser(description="Upload episode MP4 to TikTok via Content Posting API v2")
    ap.add_argument("--auth", action="store_true", help="Run 1-time TikTok OAuth login for a channel")
    ap.add_argument("--auth-url", action="store_true", help="Generate & open TikTok OAuth URL (for HTTPS redirect)")
    ap.add_argument("--exchange-url", default=None, help="Complete TikTok OAuth using pasted callback URL or code")
    ap.add_argument("--channel", default=None, help=f"Channel key: {' | '.join(list_channel_ids())}")
    ap.add_argument("--episode", default=None)
    ap.add_argument("--title", default=None)
    ap.add_argument("--description", default=None)
    ap.add_argument("--mode", default="inbox", choices=("inbox", "direct"))
    ap.add_argument("--privacy", default="SELF_ONLY")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    if args.auth_url:
        ch = (args.channel or "bhtl").strip().lower()
        res = start_tiktok_oauth_url(ch, open_browser=True)
        print(json.dumps(res, ensure_ascii=False, indent=2))
        return

    if args.exchange_url:
        ch = (args.channel or "bhtl").strip().lower()
        res = complete_tiktok_oauth(ch, args.exchange_url)
        print(json.dumps(res, ensure_ascii=False, indent=2))
        return

    if args.auth:
        ch = (args.channel or "bhtl").strip().lower()
        res = auth_tiktok_interactive(ch)
        print(json.dumps(res, ensure_ascii=False, indent=2))
        return

    if not args.episode:
        ap.error("--episode is required unless --auth is set")

    res = publish_to_tiktok(
        episode=args.episode,
        channel=args.channel,
        title=args.title,
        description=args.description,
        mode=args.mode,
        privacy=args.privacy,
        dry_run=args.dry_run,
    )
    print(json.dumps(res, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
