#!/usr/bin/env python3
"""Xem giao diện v5 của một tập mà KHÔNG cần TTS, ffmpeg hay SFX.

Dùng đúng normalize_bundle_v6() của render_v5.py nên hình ảnh giống bản render thật
(chỉ thiếu tiếng). Mặc định mở Remotion Studio; --stills xuất mỗi beat một ảnh PNG.

  python pipeline/preview_v5.py <slug>                      # mở Studio, 9:16
  python pipeline/preview_v5.py <slug> --mode long16x9
  python pipeline/preview_v5.py <slug> --stills             # PNG vào episodes/<slug>/outputs/preview/
  python pipeline/preview_v5.py <slug> --props-only         # chỉ ghi file props
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ep_paths import iter_episode_dirs, resolve_episode_dir  # noqa: E402
from render_v5 import ROOT, STUDIO_DIR, normalize_bundle_v6  # noqa: E402

COMPOSITIONS = {"short9x16": "ShowrunnerShort9x16", "long16x9": "ShowrunnerLong16x9"}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug", help="Thư mục trong episodes/ (phải có episode.json)")
    ap.add_argument("--mode", choices=list(COMPOSITIONS), default="short9x16")
    ap.add_argument("--stills", action="store_true", help="Xuất 1 PNG giữa mỗi beat thay vì mở Studio")
    ap.add_argument("--props-only", action="store_true", help="Chỉ ghi file props rồi thoát")
    args = ap.parse_args()

    ep_dir = resolve_episode_dir(args.slug)
    ep_json = ep_dir / "episode.json"
    if not ep_json.is_file():
        avail = sorted(p.relative_to(ROOT).as_posix() for p in iter_episode_dirs())
        ap.error(f"Không có {ep_json}. Các tập có sẵn:\n  " + "\n  ".join(avail))

    bundle = normalize_bundle_v6(json.loads(ep_json.read_text(encoding="utf-8")), args.slug)
    bundle["audioFile"] = ""  # UniversalShowrunnerVideo bỏ qua <Audio> khi rỗng
    bundle["audioNoMusicFile"] = ""

    props_path = ep_dir / "generated" / "preview_props.json"
    props_path.parent.mkdir(parents=True, exist_ok=True)
    props_path.write_text(
        json.dumps({"bundle": bundle, "mode": args.mode, "noMusic": True}, ensure_ascii=False),
        encoding="utf-8",
    )
    comp = COMPOSITIONS[args.mode]
    print(f"[preview] {bundle['channel']} | {len(bundle['beats'])} beats | {bundle['totalFrames']} frames | {comp}")
    print(f"[preview] props: {props_path}")
    if args.props_only:
        return 0

    npx = "npx.cmd" if sys.platform == "win32" else "npx"
    if args.stills:
        out_dir = ep_dir / "outputs" / "preview"
        out_dir.mkdir(parents=True, exist_ok=True)
        for b in bundle["beats"]:
            frame = b["startFrame"] + b["durationFrames"] // 2
            png = out_dir / f"{b['id']}_{b['visual_module']}.png"
            subprocess.run(
                [npx, "remotion", "still", "src/index.ts", comp, str(png),
                 f"--props={props_path}", f"--frame={frame}"],
                cwd=str(STUDIO_DIR), check=True,
            )
        print(f"[preview] Ảnh: {out_dir}")
        return 0

    print(f"[preview] Mở Studio, chọn composition '{comp}' ở thanh bên trái (http://localhost:3000)")
    subprocess.run(
        [npx, "remotion", "studio", "src/index.ts", f"--props={props_path}"],
        cwd=str(STUDIO_DIR),
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
