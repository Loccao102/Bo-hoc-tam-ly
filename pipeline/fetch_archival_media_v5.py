#!/usr/bin/env python3
"""Archival Media Fetcher v5 with Automatic 2.5D Parallax Cutout (--cutout via rembg).

Searches Wikimedia Commons for rights-cleared historical & geographic photos,
saves the base background JPG to studio/public/art/<subdir>/<slug>.jpg, and when
--cutout is passed, automatically runs rembg to create <slug>_cutout.png for
ParallaxArchive25D.

Usage:
  python pipeline/fetch_archival_media_v5.py --query "Strait of Malacca tanker" --slug malacca_tanker --subdir geo --cutout
"""
from __future__ import annotations

import argparse
import io
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

from PIL import Image, ImageFile

ImageFile.LOAD_TRUNCATED_IMAGES = True

ROOT = Path(__file__).resolve().parents[1]
UA = "BoHocTamLyStudio/5.5 (https://github.com/Loccao102/Bo-hoc-tam-ly; documentary media pipeline)"
SAFE_LICENSES = ("PUBLIC DOMAIN", "PD", "CC0", "CC BY", "CC-BY")


def _clean_html(text: str) -> str:
    return re.sub(r"<[^>]+>", "", text or "").strip()


def search_commons(query: str, limit: int = 8, min_width: int = 600) -> list[dict[str, Any]]:
    params = urllib.parse.urlencode(
        {
            "action": "query",
            "format": "json",
            "generator": "search",
            "gsrnamespace": 6,
            "gsrsearch": query,
            "gsrlimit": limit,
            "prop": "imageinfo",
            "iiprop": "url|extmetadata|mime|size",
        }
    )
    req = urllib.request.Request(
        f"https://commons.wikimedia.org/w/api.php?{params}",
        headers={"User-Agent": UA},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    pages = (data.get("query") or {}).get("pages") or {}
    results: list[dict[str, Any]] = []
    for p in pages.values():
        infos = p.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        mime = str(info.get("mime") or "")
        if not mime.startswith("image/") or "svg" in mime:
            continue
        w = int(info.get("width") or 0)
        if w < min_width:
            continue
        meta = info.get("extmetadata") or {}
        lic = _clean_html((meta.get("LicenseShortName") or {}).get("value", "")).upper()
        if not any(tag in lic for tag in SAFE_LICENSES):
            continue
        results.append(
            {
                "title": p.get("title", ""),
                "url": info.get("url", ""),
                "width": w,
                "height": int(info.get("height") or 0),
                "license": lic,
                "artist": _clean_html((meta.get("Artist") or {}).get("value", "Wikimedia Commons")),
            }
        )
    results.sort(key=lambda r: r["width"], reverse=True)
    return results


def download_and_process(url: str, out_jpg: Path, make_cutout: bool) -> dict[str, str]:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw_bytes = resp.read()

    img = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
    img.thumbnail((1920, 1920), Image.Resampling.LANCZOS)
    out_jpg.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_jpg, format="JPEG", quality=92)
    out = {"asset_path": out_jpg.relative_to(ROOT / "studio" / "public").as_posix()}

    if make_cutout:
        try:
            from rembg import remove  # type: ignore

            cutout_png = out_jpg.with_name(f"{out_jpg.stem}_cutout.png")
            fg_bytes = remove(raw_bytes)
            fg_img = Image.open(io.BytesIO(fg_bytes)).convert("RGBA")
            fg_img.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
            fg_img.save(cutout_png, format="PNG")
            out["cutout_path"] = cutout_png.relative_to(ROOT / "studio" / "public").as_posix()
        except ImportError:
            print("WARNING: rembg not installed. Run 'pip install rembg onnxruntime' to enable --cutout.")

    return out


def main() -> int:
    parser = argparse.ArgumentParser(description="Fetch Wikimedia archival photo + optional 2.5D rembg cutout.")
    parser.add_argument("--query", required=True, help="Search query on Wikimedia Commons")
    parser.add_argument("--slug", required=True, help="Output filename slug (without extension)")
    parser.add_argument("--subdir", default="archival", help="Subdirectory under studio/public/art/")
    parser.add_argument("--cutout", action="store_true", help="Also generate transparent foreground PNG via rembg")
    args = parser.parse_args()

    hits = search_commons(args.query)
    if not hits:
        print(f"No rights-cleared Wikimedia images found for: {args.query}")
        return 1

    best = hits[0]
    out_jpg = ROOT / "studio" / "public" / "art" / args.subdir / f"{args.slug}.jpg"
    paths = download_and_process(best["url"], out_jpg, args.cutout)
    result = {
        **paths,
        "source_credit": f"{best['artist']} · {best['license']} (Wikimedia Commons)",
        "source_url": best["url"],
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
