#!/usr/bin/env python3
"""Offline Topographic Shaded Relief + Satellite Tile Stitcher for v6 Tactile Maps.

Fetches real Esri World_Shaded_Relief + World_Imagery / NatGeo_World_Map tiles,
blends & color-grades them into a single crisp high-res JPEG cached under
`studio/public/maps/<slug>/<beat_id>.jpg`, and records exact Web Mercator geographic
bounds `[west, south, east, north]` so `TactileReliefMapV6.tsx` projects SVG borders,
3D extruded territories, and hand-inked callouts with pixel-accurate alignment.

Usage:
  python pipeline/fetch_relief_tiles_v6.py gg-s01-bir-tawil-land-nobody-wants
  python pipeline/fetch_relief_tiles_v6.py vh-s05-tran-chi-lang-1427-bay-nui-da
  python pipeline/fetch_relief_tiles_v6.py vg-s01-eo-bien-malacca-viet-nam
"""
from __future__ import annotations

import io
import json
import math
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image, ImageEnhance

from ep_paths import resolve_episode_dir

ROOT = Path(__file__).resolve().parents[1]
MAPS_PUB = ROOT / "studio" / "public" / "maps"

ESRI_SERVICES = {
    "relief": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}",
    "satellite": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    "physical": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}",
    "natgeo": "https://server.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer/tile/{z}/{y}/{x}",
}

MAP_MODULES = {"GeoMapV5", "TacticalMap", "VietnamMap", "TacticalBattleV5", "MapLibre3DFlyover"}


def lon_lat_to_tile(lon: float, lat: float, z: int) -> tuple[int, int]:
    lat_rad = math.radians(max(-85.0, min(85.0, lat)))
    n = 2.0 ** z
    x = int((lon + 180.0) / 360.0 * n)
    y = int((1.0 - math.asinh(math.tan(lat_rad)) / math.pi) / 2.0 * n)
    return max(0, min(int(n) - 1, x)), max(0, min(int(n) - 1, y))


def tile_to_lon_lat(x: int, y: int, z: int) -> tuple[float, float]:
    n = 2.0 ** z
    lon = x / n * 360.0 - 180.0
    lat_rad = math.atan(math.sinh(math.pi * (1.0 - 2.0 * y / n)))
    return lon, math.degrees(lat_rad)


def fetch_tile_img(service_key: str, z: int, x: int, y: int) -> Image.Image:
    url = ESRI_SERVICES[service_key].format(z=z, y=y, x=x)
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (AntigravityCarto/6.0)"})
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            return Image.open(io.BytesIO(resp.read())).convert("RGB")
    except Exception:
        return Image.new("RGB", (256, 256), (40, 48, 56))


def stitch_layer(service_key: str, z: int, x0: int, x1: int, y0: int, y1: int) -> Image.Image:
    cols = x1 - x0 + 1
    rows = y1 - y0 + 1
    canvas = Image.new("RGB", (cols * 256, rows * 256))
    coords = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    with ThreadPoolExecutor(max_workers=8) as ex:
        imgs = list(ex.map(lambda xy: fetch_tile_img(service_key, z, xy[0], xy[1]), coords))
    for (x, y), im in zip(coords, imgs):
        canvas.paste(im, ((x - x0) * 256, (y - y0) * 256))
    return canvas


def grade_cartographic(relief_im: Image.Image, sat_im: Image.Image, channel: str) -> Image.Image:
    """Blend real hillshade topography with satellite/physical imagery & channel color grade."""
    r_arr = np.asarray(relief_im, dtype=np.float32)
    s_arr = np.asarray(sat_im, dtype=np.float32)

    if channel == "global-geo":
        # Johnny Harris Tactile Editorial: crisp satellite terrain + strong shaded relief + warm film grade
        # Multiply hillshade luminance into satellite for ultra-tactile 3D mountains & deserts
        shade = np.mean(r_arr, axis=2, keepdims=True) / 215.0
        shade = np.clip(shade, 0.55, 1.28)
        blended = (s_arr * 0.62 + r_arr * 0.38) * shade
        # Subtle warm archival cartography lift
        blended[:, :, 0] *= 1.07
        blended[:, :, 1] *= 1.02
        blended[:, :, 2] *= 0.90
        out = Image.fromarray(np.clip(blended, 0, 255).astype(np.uint8))
        out = ImageEnhance.Contrast(out).enhance(1.16)
        out = ImageEnhance.Color(out).enhance(0.82)
        return out

    if channel == "vn-geo":
        # National Geographic / Vox Maritime Geopolitics: rich satellite bathymetry + relief
        shade = np.mean(r_arr, axis=2, keepdims=True) / 210.0
        shade = np.clip(shade, 0.55, 1.25)
        blended = (s_arr * 0.72 + r_arr * 0.28) * shade
        blended[:, :, 0] *= 0.94
        blended[:, :, 1] *= 1.03
        blended[:, :, 2] *= 1.08
        out = Image.fromarray(np.clip(blended, 0, 255).astype(np.uint8))
        out = ImageEnhance.Contrast(out).enhance(1.18)
        out = ImageEnhance.Color(out).enhance(1.08)
        return out

    if channel == "vn-history":
        # Epic Antique Topographic War Table: deep bronze-sepia relief mountains + dark lacquer ocean
        shade = np.mean(r_arr, axis=2, keepdims=True) / 195.0
        shade = np.clip(shade, 0.45, 1.32)
        blended = (s_arr * 0.48 + r_arr * 0.52) * shade
        blended[:, :, 0] *= 1.06
        blended[:, :, 1] *= 0.92
        blended[:, :, 2] *= 0.72
        out = Image.fromarray(np.clip(blended, 0, 255).astype(np.uint8))
        out = ImageEnhance.Contrast(out).enhance(1.24)
        out = ImageEnhance.Brightness(out).enhance(0.82)
        out = ImageEnhance.Color(out).enhance(0.76)
        return out

    # global-history (Chronos & Crown): moody cinema slate/umber relief
    shade = np.mean(r_arr, axis=2, keepdims=True) / 195.0
    shade = np.clip(shade, 0.45, 1.32)
    blended = (s_arr * 0.52 + r_arr * 0.48) * shade
    blended[:, :, 0] *= 0.96
    blended[:, :, 1] *= 0.93
    blended[:, :, 2] *= 0.88
    out = Image.fromarray(np.clip(blended, 0, 255).astype(np.uint8))
    out = ImageEnhance.Contrast(out).enhance(1.22)
    out = ImageEnhance.Brightness(out).enhance(0.78)
    out = ImageEnhance.Color(out).enhance(0.68)
    return out


def compute_tile_window(center: list[float], scale: float) -> tuple[int, int, int, int, int]:
    """Compute Esri zoom & tile bounds covering a generous margin around d3-geo Mercator view."""
    # d3 geoMercator scale ~= (256 * 2^z) / (2 * pi)
    # Use a crisp zoom level matching d3 scale, capped safely at 4..9 so tile count stays <= 36
    z_float = math.log2(max(200.0, scale) * 2.0 * math.pi / 256.0)
    z = max(4, min(9, int(round(z_float))))

    lon, lat = float(center[0]), float(center[1])
    # Angular span visible across ~1400px diagonal with 3D camera tilt headroom
    lon_span = min(75.0, max(3.0, (1350.0 / max(200.0, scale)) * (180.0 / math.pi)))
    lat_span = min(55.0, max(2.5, lon_span * 0.92 * math.cos(math.radians(abs(lat)))))

    west = max(-175.0, lon - lon_span * 0.72)
    east = min(175.0, lon + lon_span * 0.72)
    north = min(80.0, lat + lat_span * 0.78)
    south = max(-75.0, lat - lat_span * 0.78)

    x0, y0 = lon_lat_to_tile(west, north, z)
    x1, y1 = lon_lat_to_tile(east, south, z)
    # Keep stitched image fast & crisp (max 6x6 = 36 tiles = 1536x1536)
    while (x1 - x0 + 1) > 6 or (y1 - y0 + 1) > 6:
        z -= 1
        if z < 3:
            break
        x0, y0 = lon_lat_to_tile(west, north, z)
        x1, y1 = lon_lat_to_tile(east, south, z)

    return z, min(x0, x1), max(x0, x1), min(y0, y1), max(y0, y1)


def process_episode(slug: str) -> dict[str, Any]:
    ep_dir = resolve_episode_dir(slug)
    ep_path = ep_dir / "episode.json"
    slug = ep_dir.name
    if not ep_path.is_file():
        raise FileNotFoundError(f"Episode not found: {ep_path}")

    data = json.loads(ep_path.read_text(encoding="utf-8"))
    channel = str(data.get("channel") or "global-geo").lower()
    out_dir = MAPS_PUB / slug
    out_dir.mkdir(parents=True, exist_ok=True)
    manifest: dict[str, Any] = {}

    for beat in data.get("beats") or []:
        mod = str(beat.get("visual_module") or "")
        if mod not in MAP_MODULES:
            continue
        vp = beat.get("visualProps") or {}
        if vp.get("projection") == "orthographic":
            continue  # orthographic globe uses vector sphere + procedural relief shading

        bid = str(beat.get("id") or "b01")
        center = vp.get("center") or ([107.8, 16.2] if "vn" in channel else [33.7, 21.8])
        from_center = vp.get("fromCenter") or center
        mid_center = [(center[0] + from_center[0]) / 2.0, (center[1] + from_center[1]) / 2.0]
        inferred_scale = (2.0 ** float(vp["zoom"]) * 42.0) if (vp.get("scale") is None and vp.get("zoom") is not None) else None
        raw_scale = vp.get("scale") or inferred_scale or 1200
        raw_from_scale = vp.get("fromScale") or (
            (2.0 ** float(vp["fromZoom"]) * 42.0) if vp.get("fromZoom") is not None else raw_scale
        )
        scale = float(min(raw_scale, raw_from_scale))

        z, x0, x1, y0, y1 = compute_tile_window(mid_center, scale)
        west, north = tile_to_lon_lat(x0, y0, z)
        east, south = tile_to_lon_lat(x1 + 1, y1 + 1, z)

        print(f"[{slug}/{bid}] z={z} tiles=({x0}..{x1}, {y0}..{y1}) -> {(x1-x0+1)*(y1-y0+1)} tiles")
        relief_im = stitch_layer("relief", z, x0, x1, y0, y1)
        sat_im = stitch_layer("satellite", z, x0, x1, y0, y1)
        graded = grade_cartographic(relief_im, sat_im, channel)

        # Resize gracefully if huge while keeping crisp 1400px+ detail
        if max(graded.size) > 1536:
            graded.thumbnail((1536, 1536), Image.Resampling.LANCZOS)

        rel_pub = f"maps/{slug}/{bid}_relief.jpg"
        graded.save(ROOT / "studio" / "public" / rel_pub, "JPEG", quality=88, optimize=True)
        entry = {
            "src": rel_pub,
            "bounds": [round(west, 5), round(south, 5), round(east, 5), round(north, 5)],
            "zoom": z,
        }
        manifest[bid] = entry
        vp["reliefMap"] = entry
        beat["visualProps"] = vp

    manifest_path = out_dir / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    # Save enriched reliefMap metadata into episode.json so both preview_v5.py & render_v5.py pick it up automatically
    ep_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[DONE] Cached {len(manifest)} relief maps -> {out_dir}")
    return manifest


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python pipeline/fetch_relief_tiles_v6.py <slug> [<slug2> ...]")
        return 2
    for slug in sys.argv[1:]:
        process_episode(slug)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
