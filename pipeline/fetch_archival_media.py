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


def _apply_remove_bg(im: Image.Image) -> tuple[Image.Image, bool]:
    """Attempt background removal using rembg; gracefully skip with warning if unavailable."""
    try:
        from rembg import remove  # type: ignore
    except ImportError:
        print("  [warning] `rembg` is not installed; skipping remove_bg (pip install rembg to enable).", flush=True)
        return im, False
    try:
        buf = io.BytesIO()
        im.convert("RGBA").save(buf, format="PNG")
        out_bytes = remove(buf.getvalue())
        return Image.open(io.BytesIO(out_bytes)).convert("RGBA"), True
    except Exception as exc:
        print(f"  [warning] remove_bg failed ({exc}); saving original image.", flush=True)
        return im, False


def download_image(url: str, dest: Path, max_dim: int = 1100, remove_bg: bool = False) -> tuple[tuple[int, int], bool]:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read()
    im = Image.open(io.BytesIO(raw))
    bg_removed = False
    if remove_bg:
        im, bg_removed = _apply_remove_bg(im)
    if dest.suffix.lower() == ".png" or bg_removed:
        if bg_removed and dest.suffix.lower() != ".png":
            dest = dest.with_suffix(".png")
        im = im.convert("RGBA")
        im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
        im.save(dest, "PNG", optimize=True)
    else:
        im = im.convert("RGB")
        im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
        im.save(dest, "JPEG", quality=88)
    return im.size, bg_removed


def _relative_art_path(dest: Path) -> str:
    pub = ROOT / "studio" / "public"
    try:
        return dest.resolve().relative_to(pub.resolve()).as_posix()
    except Exception:
        try:
            return dest.resolve().relative_to(ROOT.resolve()).as_posix()
        except Exception:
            return str(dest)


def process_manifest(manifest_path: Path, out_dir_override: str | None = None, default_pick: int = 0, dry_run: bool = False) -> list[dict[str, Any]]:
    """Fetch all assets listed in a Step-5 Asset Manifest JSON (Wikimedia Commons or direct URLs)."""
    raw = json.loads(manifest_path.read_text(encoding="utf-8"))
    if isinstance(raw, list):
        items = raw
        manifest_out_dir = None
    elif isinstance(raw, dict):
        items = raw.get("items") or raw.get("assets") or []
        manifest_out_dir = raw.get("out_dir")
    else:
        raise ValueError(f"Unsupported asset manifest structure in {manifest_path}")

    if out_dir_override:
        out_dir = Path(out_dir_override)
    elif manifest_out_dir:
        p = Path(str(manifest_out_dir))
        out_dir = p if p.is_absolute() else (ROOT / p)
    else:
        out_dir = OUT_DIR

    if not dry_run:
        out_dir.mkdir(parents=True, exist_ok=True)

    results: list[dict[str, Any]] = []
    for idx, item in enumerate(items, 1):
        if not isinstance(item, dict):
            continue
        fname = str(item.get("filename") or item.get("file") or item.get("name") or f"asset_{idx:02d}.jpg").strip()
        source = str(item.get("source") or "").strip().lower()
        direct_url = str(item.get("url") or "").strip()
        file_title = str(item.get("file_title") or "").strip()
        query = str(item.get("query") or "").strip()
        remove_bg = bool(item.get("remove_bg", False))
        max_dim = int(item.get("max_dim") or 1100)
        pick = int(item.get("pick") if item.get("pick") is not None else default_pick)
        custom_attr = str(item.get("attribution") or item.get("credit") or "").strip()

        if not source:
            if direct_url.startswith(("http://", "https://")):
                source = "url"
            elif file_title or query.startswith("File:"):
                source = "wikimedia_file"
            else:
                source = "wikimedia"

        dest = out_dir / fname
        if dry_run:
            results.append(
                {
                    "filename": fname,
                    "source": source,
                    "target": direct_url or file_title or query,
                    "remove_bg": remove_bg,
                    "dest": _relative_art_path(dest),
                    "dry_run": True,
                }
            )
            continue

        chosen: dict[str, Any] | None = None
        if source == "url" and direct_url:
            chosen = {
                "title": fname,
                "url": direct_url,
                "license": custom_attr or "Direct URL",
                "artist": custom_attr,
                "source_url": direct_url,
            }
            print(f"\n[manifest {idx}/{len(items)}] {fname} <- URL {direct_url}", flush=True)
        elif source == "wikimedia_file" or file_title or query.startswith("File:"):
            target_title = file_title or query
            chosen = fetch_by_title(target_title)
            if not chosen:
                print(f"\n[manifest {idx}/{len(items)}] {fname} <- '{target_title}' NOT FOUND", flush=True)
                continue
            chosen["source_url"] = f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(chosen['title'].replace(' ', '_'))}"
            print(f"\n[manifest {idx}/{len(items)}] {fname} <- EXACT {chosen['title']} | {chosen['license']}", flush=True)
        else:
            if not query:
                print(f"\n[manifest {idx}/{len(items)}] {fname} <- SKIPPED (missing query/url)", flush=True)
                continue
            hits = search_commons(query)
            print(f"\n[manifest {idx}/{len(items)}] {fname} <- '{query}' ({len(hits)} cleared candidates)", flush=True)
            if not hits:
                print("  WARNING: No rights-cleared hit found!", flush=True)
                continue
            chosen = hits[min(pick, len(hits) - 1)]
            chosen["source_url"] = f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(chosen['title'].replace(' ', '_'))}"

        size, bg_removed = download_image(chosen["url"], dest, max_dim=max_dim, remove_bg=remove_bg)
        final_dest = dest.with_suffix(".png") if (bg_removed and dest.suffix.lower() != ".png") else dest
        entry = {
            "local_path": _relative_art_path(final_dest),
            "title": chosen["title"],
            "source_url": chosen.get("source_url") or chosen["url"],
            "license": chosen.get("license") or custom_attr,
            "artist": chosen.get("artist") or custom_attr,
            "saved_size": list(size),
            "remove_bg_requested": remove_bg,
            "bg_removed": bg_removed,
        }
        results.append(entry)
        print(f"  SAVED -> {_relative_art_path(final_dest)} ({size[0]}x{size[1]}) [bg_removed={bg_removed}]", flush=True)

    return results


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument(
        "items",
        nargs="*",
        help="Pairs of filename=search_query, e.g. yale_hall.jpg='Linsly-Chittenden Hall Yale'",
    )
    ap.add_argument("--manifest", default=None, help="Path to Step-5 asset_manifest.json for batch fetching")
    ap.add_argument("--out-dir", default=None, help=f"Output directory (default: manifest out_dir or {OUT_DIR})")
    ap.add_argument("--pick", type=int, default=0, help="Candidate index to save (default 0)")
    ap.add_argument("--dry-run", action="store_true", help="Parse manifest and print planned fetches without downloading")
    args = ap.parse_args()

    if args.manifest:
        mpath = Path(args.manifest)
        if not mpath.is_file():
            raise FileNotFoundError(f"Asset manifest not found: {mpath}")
        manifest = process_manifest(mpath, out_dir_override=args.out_dir, default_pick=args.pick, dry_run=args.dry_run)
        print("\n=== ARCHIVAL MANIFEST JSON ===")
        print(json.dumps(manifest, ensure_ascii=False, indent=2))
        return

    if not args.items:
        ap.error("Provide positional filename=query items or --manifest <path_to_asset_manifest.json>")

    out_dir = Path(args.out_dir) if args.out_dir else OUT_DIR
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
        size, _ = download_image(chosen["url"], dest)
        entry = {
            "local_path": _relative_art_path(dest),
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
