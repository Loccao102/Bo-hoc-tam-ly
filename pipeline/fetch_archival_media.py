"""Proactive Web Archival Media Fetcher (Wikimedia Commons API + License Clearance).

Searches Wikimedia Commons for authentic, rights-cleared archival photographs of
real scientists, experiments, historic documents, lab buildings, and case studies,
verifies Public Domain / CC0 / CC-BY / CC-BY-SA licenses, downloads and resizes
them locally into studio/public/art/experiments/, and outputs attribution metadata.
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
OUT_DIR = ROOT / "studio" / "public" / "art" / "experiments"
UA = "BoHocTamLyStudio/3.0 (https://github.com/Loccao102/Bo-hoc-tam-ly; educational psychology documentary)"
SAFE_LICENSES = ("PUBLIC DOMAIN", "PD", "CC0", "CC BY", "CC-BY")


def _clean_html(text: str) -> str:
    return re.sub(r"<[^>]+>", "", text or "").strip()


def search_commons(query: str, limit: int = 8, min_width: int = 500) -> list[dict[str, Any]]:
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

    pages = list((data.get("query") or {}).get("pages", {}).values())
    results: list[dict[str, Any]] = []
    for page in pages:
        ii = (page.get("imageinfo") or [{}])[0]
        mime = ii.get("mime", "")
        if mime not in ("image/jpeg", "image/png"):
            continue
        w = int(ii.get("width") or 0)
        h = int(ii.get("height") or 0)
        if w < min_width or h < 300:
            continue
        meta = ii.get("extmetadata") or {}
        lic = _clean_html((meta.get("LicenseShortName") or {}).get("value", ""))
        artist = _clean_html((meta.get("Artist") or {}).get("value", ""))[:140]
        desc = _clean_html((meta.get("ImageDescription") or {}).get("value", ""))[:200]
        if not any(tag in lic.upper() for tag in SAFE_LICENSES):
            continue
        if "NC" in lic.upper() or "ND" in lic.upper():
            continue
        results.append(
            {
                "title": page.get("title", ""),
                "url": ii.get("url", ""),
                "width": w,
                "height": h,
                "license": lic,
                "artist": artist,
                "description": desc,
            }
        )
    return results


def fetch_by_title(file_title: str) -> dict[str, Any] | None:
    title = file_title if file_title.startswith("File:") else f"File:{file_title}"
    params = urllib.parse.urlencode(
        {
            "action": "query",
            "format": "json",
            "titles": title,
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
    pages = list((data.get("query") or {}).get("pages", {}).values())
    if not pages or "imageinfo" not in pages[0]:
        return None
    p = pages[0]
    ii = p["imageinfo"][0]
    meta = ii.get("extmetadata") or {}
    return {
        "title": p.get("title", title),
        "url": ii.get("url", ""),
        "width": int(ii.get("width") or 0),
        "height": int(ii.get("height") or 0),
        "license": _clean_html((meta.get("LicenseShortName") or {}).get("value", "")),
        "artist": _clean_html((meta.get("Artist") or {}).get("value", ""))[:140],
        "description": _clean_html((meta.get("ImageDescription") or {}).get("value", ""))[:200],
    }


def download_image(url: str, dest: Path, max_dim: int = 1100) -> tuple[int, int]:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read()
    im = Image.open(io.BytesIO(raw))
    if dest.suffix.lower() == ".png":
        im = im.convert("RGBA")
        im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
        im.save(dest, "PNG", optimize=True)
    else:
        im = im.convert("RGB")
        im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
        im.save(dest, "JPEG", quality=88)
    return im.size


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument(
        "items",
        nargs="+",
        help="Pairs of filename=search_query, e.g. yale_hall.jpg='Linsly-Chittenden Hall Yale'",
    )
    ap.add_argument("--out-dir", default=str(OUT_DIR))
    ap.add_argument("--pick", type=int, default=0, help="Candidate index to save (default 0)")
    args = ap.parse_args()

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    manifest: list[dict[str, Any]] = []

    for item in args.items:
        if "=" not in item:
            raise ValueError(f"Expected filename=query, got: {item}")
        fname, query = item.split("=", 1)
        if query.startswith("File:"):
            chosen = fetch_by_title(query)
            if not chosen:
                print(f"\n[archival] {fname} <- '{query}' NOT FOUND")
                continue
            print(f"\n[archival] {fname} <- EXACT {chosen['title']} | {chosen['license']} | {chosen['width']}x{chosen['height']}")
        else:
            hits = search_commons(query)
            print(f"\n[archival] {fname} <- '{query}' ({len(hits)} cleared candidates)")
            for idx, h in enumerate(hits[:4]):
                print(f"  [{idx}] {h['title']} | {h['license']} | {h['width']}x{h['height']}")
            if not hits:
                print("  WARNING: No rights-cleared hit found!")
                continue
            chosen = hits[min(args.pick, len(hits) - 1)]
        dest = out_dir / fname
        size = download_image(chosen["url"], dest)
        entry = {
            "local_path": f"art/experiments/{fname}",
            "title": chosen["title"],
            "source_url": f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(chosen['title'].replace(' ', '_'))}",
            "license": chosen["license"],
            "artist": chosen["artist"],
            "saved_size": list(size),
        }
        manifest.append(entry)
        print(f"  SAVED -> {dest.relative_to(ROOT)} ({size[0]}x{size[1]}) [{chosen['license']}]")

    print("\n=== ARCHIVAL MANIFEST JSON ===")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
