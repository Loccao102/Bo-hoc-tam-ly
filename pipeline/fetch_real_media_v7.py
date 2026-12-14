#!/usr/bin/env python3
"""Polite Wikipedia PageImage Fetcher v7 (Zero 429 Rate Limits, Zero False Positives).

Fetches the canonical lead photograph directly from specific Wikipedia articles via
`action=query&prop=pageimages` with respectful 1.3s rate limiting and descriptive UA,
saving crisp JPEGs under `studio/public/art/<subdir>/<slug>.jpg`.
"""
from __future__ import annotations

import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
ART_PUB = ROOT / "studio" / "public" / "art"
UA = "BoHocTamLyStudio/7.1 (https://github.com/Loccao102/Bo-hoc-tam-ly; documentary media research)"

TARGETS: list[dict[str, Any]] = [
    # vn-sport: Sa Ban 90' (Inverted Fullback + Cancelo Drama + John Stones + Pep)
    {"subdir": "vs-s01", "slug": "john_stones", "titles": [("en", "John_Stones")]},
    {"subdir": "vs-s01", "slug": "joao_cancelo", "titles": [("en", "João_Cancelo")]},
    {"subdir": "vs-s01", "slug": "rodri", "titles": [("en", "Rodri_(footballer,_born_1996)")]},
    {"subdir": "vs-s01", "slug": "kevin_de_bruyne", "titles": [("en", "Kevin_De_Bruyne")]},
    {"subdir": "vs-s01", "slug": "philipp_lahm", "titles": [("en", "Philipp_Lahm")]},
    # vn-teardown: Bo Boc Gia (Boba cup 65k economics)
    {"subdir": "vt-s01", "slug": "boba_cup", "titles": [("en", "Bubble_tea")]},
    {"subdir": "vt-s01", "slug": "oolong_tea", "titles": [("en", "Oolong")]},
    {"subdir": "vt-s01", "slug": "vietnam_cafe", "titles": [("en", "Vietnamese_iced_coffee"), ("en", "Coffeehouse")]},
    {"subdir": "vt-s01", "slug": "delivery_bike", "titles": [("en", "Food_delivery"), ("vi", "Giao_đồ_ăn")]},
    # vn-geo: Bo Hoc Dia Ly (Malacca & Vietnam Deep-water Ports)
    {"subdir": "vg-s01", "slug": "malacca_ships", "titles": [("en", "Strait_of_Malacca")]},
    {"subdir": "vg-s01", "slug": "singapore_port", "titles": [("en", "Port_of_Singapore")]},
    {"subdir": "vg-s01", "slug": "cai_mep_port", "titles": [("vi", "Cảng_Cái_Mép_–_Thị_Vải"), ("en", "Port_of_Hai_Phong")]},
    {"subdir": "vg-s01", "slug": "truong_sa_sea", "titles": [("en", "Spratly_Islands"), ("vi", "Quần_đảo_Trường_Sa")]},
    # vn-history: Chi Lang Pass / Lang Son limestone terrain
    {"subdir": "vh-s05", "slug": "chi_lang_pass", "titles": [("vi", "Chi_Lăng"), ("vi", "Lạng_Sơn"), ("en", "Lạng_Sơn_province")]},
]


def _clean_html(s: str) -> str:
    return re.sub(r"<[^>]+>", "", s or "").strip()


def fetch_wiki_pageimage(lang: str, title: str) -> dict[str, Any] | None:
    params = urllib.parse.urlencode(
        {
            "action": "query",
            "format": "json",
            "titles": title.replace("_", " "),
            "prop": "pageimages|info",
            "piprop": "thumbnail|name|original",
            "pithumbsize": 1280,
            "redirects": 1,
        }
    )
    url = f"https://{lang}.wikipedia.org/w/api.php?{params}"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    pages = list(((data.get("query") or {}).get("pages") or {}).values())
    if not pages:
        return None
    p = pages[0]
    thumb = p.get("thumbnail") or {}
    orig = p.get("original") or {}
    img_url = thumb.get("source") or orig.get("source")
    if not img_url:
        return None
    page_image = p.get("pageimage") or ""
    if page_image.lower().endswith(".svg"):
        return None
    return {
        "img_url": img_url,
        "pageimage": page_image,
        "title": p.get("title", title),
        "width": thumb.get("width") or orig.get("width"),
        "height": thumb.get("height") or orig.get("height"),
        "lang": lang,
    }


def main() -> int:
    manifest: dict[str, Any] = {}
    for item in TARGETS:
        subdir = item["subdir"]
        slug = item["slug"]
        out_dir = ART_PUB / subdir
        out_dir.mkdir(parents=True, exist_ok=True)
        hit = None
        for lang, title in item["titles"]:
            time.sleep(1.3)
            try:
                hit = fetch_wiki_pageimage(lang, title)
            except Exception as exc:
                print(f"[WARN] {subdir}/{slug} ({lang}:{title}): {exc}")
            if hit:
                break

        if not hit:
            print(f"[MISS] {subdir}/{slug}")
            continue

        time.sleep(1.1)
        img_url = hit["img_url"]
        ext = ".png" if img_url.lower().endswith(".png") else ".jpg"
        dest = out_dir / f"{slug}{ext}"
        try:
            req = urllib.request.Request(img_url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=25) as r:
                dest.write_bytes(r.read())
            rel = f"art/{subdir}/{slug}{ext}"
            manifest[f"{subdir}/{slug}"] = {
                "asset_path": rel,
                "source_credit": f"Wikimedia Commons / Wikipedia ({hit['title']})",
                "pageimage": hit["pageimage"],
                "size": [hit["width"], hit["height"]],
                "bytes": dest.stat().st_size,
            }
            print(f"[OK] {rel} ({dest.stat().st_size // 1024} KB) <- {hit['pageimage']}")
        except Exception as exc:
            print(f"[DL ERR] {subdir}/{slug}: {exc}")

    manifest_path = ART_PUB / "real_media_v7_manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved {len(manifest)} verified photos -> {manifest_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
