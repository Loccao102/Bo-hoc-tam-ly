#!/usr/bin/env python3
"""Multi-Machine Render Worker Daemon (GitHub + Supabase RPC + Remotion + Google Drive).

Run on ANY number of PCs simultaneously:
  python worker/media_worker.py --machine-name PC-Main --concurrency 10

Each worker:
  1. Sends heartbeats every 15s to Supabase `worker_machines`
  2. Claims queued jobs atomically via Postgres `claim_next_render_job` (SKIP LOCKED)
  3. Pulls latest code/scripts from GitHub (`git pull --ff-only`)
  4. Runs `pipeline/run_episode.py` while streaming live % progress & logs to Supabase Realtime
  5. Uploads lightweight QA Contact Sheet & Cover previews to Supabase Storage (`qa-assets`)
  6. Uploads rendered MP4s/SRTs/Covers to Google Drive (if `gdrive` CLI is authenticated)
  7. Marks job `done` -> Episode enters `qa_review` on Vercel Dashboard!
"""
from __future__ import annotations

import argparse
import json
import os
import platform
import re
import shutil
import socket
import subprocess
import sys
import threading
import time
from pathlib import Path
from typing import Any

import requests

ROOT = Path(__file__).resolve().parents[1]
PROGRESS_RE = re.compile(r"\[PROGRESS\s+stage=([\w\-]+)\s+pct=(\d+)\]\s*(.*)")


def load_dotenv(path: Path) -> None:
    if not path.is_file():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def detect_capabilities() -> list[str]:
    caps = ["remotion", "ffmpeg"]
    import importlib.util
    if importlib.util.find_spec("vieneu"):
        caps.append("vieneu_vi")
    if importlib.util.find_spec("kokoro_onnx") or (
        importlib.util.find_spec("sherpa_onnx")
        and (Path.home() / ".cache" / "loc-podcast-shorts" / "tts" / "kokoro-multi-lang-v1_0" / "model.onnx").is_file()
    ):
        caps.append("kokoro_en")
    if shutil.which("gdrive"):
        caps.append("gdrive")
    return caps


def detect_ram_gb() -> float:
    try:
        import ctypes
        class MEMORYSTATUSEX(ctypes.Structure):
            _fields_ = [
                ("dwLength", ctypes.c_ulong),
                ("dwMemoryLoad", ctypes.c_ulong),
                ("ullTotalPhys", ctypes.c_ulonglong),
                ("ullAvailPhys", ctypes.c_ulonglong),
                ("ullTotalPageFile", ctypes.c_ulonglong),
                ("ullAvailPageFile", ctypes.c_ulonglong),
                ("ullTotalVirtual", ctypes.c_ulonglong),
                ("ullAvailVirtual", ctypes.c_ulonglong),
                ("ullAvailExtendedVirtual", ctypes.c_ulonglong),
            ]
        st = MEMORYSTATUSEX()
        st.dwLength = ctypes.sizeof(MEMORYSTATUSEX)
        ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(st))
        return round(st.ullTotalPhys / (1024 ** 3), 1)
    except Exception:
        return 16.0


def current_git_sha() -> str:
    try:
        return subprocess.check_output(["git", "rev-parse", "--short", "HEAD"], cwd=str(ROOT), text=True).strip()
    except Exception:
        return "local"


class SupabaseRPC:
    def __init__(self, url: str, key: str) -> None:
        self.url = url.rstrip("/")
        self.key = key
        self.headers = {
            "apikey": key,
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
        }

    def rpc(self, fn: str, payload: dict[str, Any]) -> Any:
        r = requests.post(f"{self.url}/rest/v1/rpc/{fn}", headers=self.headers, json=payload, timeout=25)
        r.raise_for_status()
        if not r.text.strip():
            return None
        return r.json()

    def upload_qa_asset(self, local_path: Path, remote_key: str) -> str | None:
        if not local_path.is_file():
            return None
        ct = "image/png" if local_path.suffix.lower() == ".png" else "image/jpeg"
        headers = {
            "apikey": self.key,
            "Authorization": f"Bearer {self.key}",
            "Content-Type": ct,
            "x-upsert": "true",
        }
        r = requests.post(
            f"{self.url}/storage/v1/object/qa-assets/{remote_key}",
            headers=headers,
            data=local_path.read_bytes(),
            timeout=30,
        )
        if r.status_code in (200, 201):
            return f"{self.url}/storage/v1/object/public/qa-assets/{remote_key}"
        return None


def main() -> None:
    load_dotenv(ROOT / ".env")
    load_dotenv(ROOT / "apps" / "dashboard" / ".env.local")

    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--machine-id", default=re.sub(r"[^a-z0-9\-]", "-", socket.gethostname().lower()))
    ap.add_argument("--machine-name", default=socket.gethostname())
    ap.add_argument("--concurrency", type=int, default=max(2, (os.cpu_count() or 8) - 2))
    ap.add_argument("--poll-interval", type=int, default=10)
    ap.add_argument("--skip-git-pull", action="store_true")
    ap.add_argument("--no-drive", action="store_true")
    ap.add_argument("--once", action="store_true", help="Claim and process at most 1 job then exit")
    args = ap.parse_args()

    sb_url = os.environ.get("SUPABASE_URL") or os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
    sb_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")
    if not sb_url or not sb_key:
        raise SystemExit(
            "Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in .env.\n"
            "For offline local render without Supabase, run:\n"
            "  python pipeline/run_episode.py content/episodes/bhtl/bhtl-asch-demo.md"
        )

    sb = SupabaseRPC(sb_url, sb_key)
    caps = detect_capabilities()
    os_str = f"{platform.system()} {platform.release()}"
    cpus = os.cpu_count() or 4
    ram = detect_ram_gb()
    state: dict[str, Any] = {"job_id": None, "stage": "idle", "progress": 0, "log_tail": ""}
    stop_event = threading.Event()

    def send_hb() -> None:
        try:
            sb.rpc("worker_heartbeat", {
                "p_machine_id": args.machine_id,
                "p_name": args.machine_name,
                "p_hostname": socket.gethostname(),
                "p_os": os_str,
                "p_cpu_cores": cpus,
                "p_ram_gb": ram,
                "p_capabilities": caps,
                "p_git_sha": current_git_sha(),
                "p_job_id": state["job_id"],
                "p_stage": state["stage"],
                "p_progress": state["progress"],
                "p_log_tail": state["log_tail"][-2000:] if state["log_tail"] else None,
            })
        except Exception as exc:
            print(f"[heartbeat warning] {exc}", flush=True)

    def hb_loop() -> None:
        while not stop_event.is_set():
            send_hb()
            stop_event.wait(15)

    t_hb = threading.Thread(target=hb_loop, daemon=True)
    t_hb.start()
    print(f"[worker] Online as '{args.machine_name}' ({args.machine_id}) | caps={caps} | polling every {args.poll_interval}s", flush=True)

    try:
        while True:
            claimed = sb.rpc("claim_next_render_job", {
                "p_machine_id": args.machine_id,
                "p_capabilities": caps,
                "p_lease_minutes": 45,
            })
            if not claimed:
                if args.once:
                    print("[worker] Queue empty (--once exiting).")
                    break
                time.sleep(args.poll_interval)
                continue

            job = claimed[0] if isinstance(claimed, list) else claimed
            job_id = job["job_id"]
            ep_id = job["episode_id"]
            script_rel = job.get("script_git_path") or f"content/episodes/{job['channel_id']}/{ep_id.lower()}.md"
            job_type = job.get("job_type") or "full_pipeline"

            state.update({"job_id": job_id, "stage": "git_pull", "progress": 4, "log_tail": f"Claimed {ep_id}\n"})
            send_hb()
            print(f"[worker] Claimed job {job_id} -> {ep_id} ({job_type})", flush=True)

            try:
                if not args.skip_git_pull:
                    subprocess.run(["git", "pull", "--ff-only"], cwd=str(ROOT), check=False)

                script_path = (ROOT / script_rel).resolve()
                if not script_path.is_file():
                    raise FileNotFoundError(f"Script file not in Git repo: {script_rel}")

                cmd = [
                    sys.executable,
                    str(ROOT / "pipeline" / "run_episode.py"),
                    str(script_path),
                    "--mode", job_type,
                    "--concurrency", str(args.concurrency),
                ]
                proc = subprocess.Popen(
                    cmd, cwd=str(ROOT),
                    stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                    text=True, encoding="utf-8", errors="replace",
                )
                logs: list[str] = []
                assert proc.stdout is not None
                for line in proc.stdout:
                    print(line, end="", flush=True)
                    logs.append(line)
                    state["log_tail"] = "".join(logs[-40:])
                    mp = PROGRESS_RE.search(line)
                    if mp:
                        state["stage"] = mp.group(1)
                        state["progress"] = int(mp.group(2))
                        send_hb()
                rc = proc.wait()
                if rc != 0:
                    raise RuntimeError(f"run_episode.py exited with code {rc}")

                # Locate slug & QA summary
                import yaml
                fm = yaml.safe_load(re.match(r"^---\s*\n(.*?)\n---", script_path.read_text(encoding="utf-8"), re.DOTALL).group(1))
                slug = str(fm.get("slug") or script_path.stem)
                qa_file = ROOT / "episodes" / slug / "exports" / "qa_summary.json"
                qa_data = json.loads(qa_file.read_text(encoding="utf-8")) if qa_file.is_file() else {"passed": True, "reports": []}

                # Upload lightweight QA images to Supabase Storage for Vercel Dashboard preview
                primary_rep = (qa_data.get("reports") or [{}])[0]
                sheet_url = sb.upload_qa_asset(Path(primary_rep["contact_sheet"]), f"{slug}/qa-sheet.jpg") if primary_rep.get("contact_sheet") else None
                c16_url = sb.upload_qa_asset(Path(qa_data["cover_16x9"]), f"{slug}/cover-16x9.png") if qa_data.get("cover_16x9") else None
                c9_url = sb.upload_qa_asset(Path(qa_data["cover_9x16"]), f"{slug}/cover-9x16.png") if qa_data.get("cover_9x16") else None

                # Upload heavy MP4s to Google Drive
                drive_folder_url = None
                drive_links = []
                if not args.no_drive and "gdrive" in caps:
                    state["stage"] = "drive_upload"
                    state["progress"] = 95
                    send_hb()
                    from drive_sync import upload_episode_to_drive
                    dres = upload_episode_to_drive(slug)
                    drive_folder_url = dres.get("folder_url")
                    drive_links = [{"label": f["label"], "url": f["url"]} for f in dres.get("files", [])]

                qa_payload = {
                    "passed": qa_data.get("passed", True),
                    "lufs": primary_rep.get("lufs"),
                    "true_peak_db": primary_rep.get("true_peak_db"),
                    "duration_sec": primary_rep.get("duration_sec"),
                    "asr_match_pct": primary_rep.get("asr_match_pct"),
                    "max_static_sec": primary_rep.get("max_static_sec"),
                    "contact_sheet_url": sheet_url,
                    "cover_16x9_url": c16_url,
                    "cover_9x16_url": c9_url,
                    "drive_links": drive_links,
                    "warnings": primary_rep.get("warnings", []),
                }
                sb.rpc("complete_render_job", {
                    "p_job_id": job_id,
                    "p_machine_id": args.machine_id,
                    "p_success": True,
                    "p_drive_folder_url": drive_folder_url,
                    "p_qa_payload": qa_payload,
                })
                print(f"[worker] Completed {ep_id} -> QA Review ready on Vercel Dashboard!", flush=True)

            except Exception as exc:
                print(f"[worker ERROR] {ep_id}: {exc}", flush=True)
                sb.rpc("complete_render_job", {
                    "p_job_id": job_id,
                    "p_machine_id": args.machine_id,
                    "p_success": False,
                    "p_error": str(exc)[:1000],
                })
            finally:
                state.update({"job_id": None, "stage": "idle", "progress": 0, "log_tail": ""})
                send_hb()

            if args.once:
                break
    finally:
        stop_event.set()


if __name__ == "__main__":
    main()
