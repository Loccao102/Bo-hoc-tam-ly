#!/usr/bin/env python3
"""Download and credit authentic archival images (Wikimedia Commons / Wikipedia / verified URL)
into studio/public/art/<subdir>/<slug>.jpg and convert cleanly to RGB JPEG.
"""
import argparse
import io
import json
import os
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART_ROOT = os.path.join(ROOT, "studio", "public", "art")
UA = "BoHocTamLyEducationalBot/1.0 (https://github.com/bo-hoc-tam-ly; educational science explainer)"


def http_get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=25) as resp:
        return resp.read()


def resolve_commons_file(filename, width=900):
    title = filename if filename.startswith("File:") else f"File:{filename}"
    params = urllib.parse.urlencode({
        "action": "query",
        "titles": title,
        "prop": "imageinfo",
        "iiprop": "url|size|extmetadata",
        "iiurlwidth": str(width),
        "format": "json",
    })
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    data = json.loads(http_get(url).decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    for p in pages.values():
        infos = p.get("imageinfo")
        if infos:
            info = infos[0]
            return info.get("thumburl") or info.get("url"), info
    raise RuntimeError(f"Commons file not found: {title}")


def resolve_wiki_main_image(wiki_title, width=900):
    params = urllib.parse.urlencode({
        "action": "query",
        "titles": wiki_title,
        "prop": "pageimages",
        "pithumbsize": str(width),
        "format": "json",
        "redirects": "1",
    })
    url = f"https://en.wikipedia.org/w/api.php?{params}"
    data = json.loads(http_get(url).decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    for p in pages.values():
        thumb = p.get("thumbnail", {})
        if thumb.get("source"):
            return thumb["source"], p
    raise RuntimeError(f"No pageimage found on Wikipedia for: {wiki_title}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("slug", help="Output filename stem (without .jpg)")
    ap.add_argument("--subdir", default="scientists", help="scientists | experiments | archival")
    ap.add_argument("--commons", help="Exact Wikimedia Commons file name (e.g. 'Sheena Iyengar.jpg')")
    ap.add_argument("--wiki", help="English Wikipedia article title")
    ap.add_argument("--url", help="Direct verified archival image URL")
    ap.add_argument("--credit", default="", help="Attribution credit note")
    args = ap.parse_args()

    if args.commons:
        img_url, meta = resolve_commons_file(args.commons)
    elif args.wiki:
        img_url, meta = resolve_wiki_main_image(args.wiki)
    elif args.url:
        img_url, meta = args.url, {}
    else:
        raise SystemExit("Provide one of --commons, --wiki, or --url")

    print(f"Downloading: {img_url}")
    raw = http_get(img_url)
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    # Cap max dimension to 1080px to keep bundle fast and sharp
    if max(im.size) > 1080:
        im.thumbnail((1080, 1080), Image.Resampling.LANCZOS)

    out_dir = os.path.join(ART_ROOT, args.subdir)
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, f"{args.slug}.jpg")
    im.save(out_path, "JPEG", quality=92, optimize=True)

    credits_path = os.path.join(ART_ROOT, "credits.json")
    credits = {}
    if os.path.exists(credits_path):
        with open(credits_path, encoding="utf-8") as f:
            credits = json.load(f)
    rel_key = f"art/{args.subdir}/{args.slug}.jpg"
    credits[rel_key] = {
        "source_url": img_url,
        "credit": args.credit,
        "size": list(im.size),
    }
    with open(credits_path, "w", encoding="utf-8") as f:
        json.dump(credits, f, ensure_ascii=False, indent=2)

    print(f"Saved {out_path} ({im.size[0]}x{im.size[1]}) | rel={rel_key}")


if __name__ == "__main__":
    main()
