"""Procedural high-res UV OBJ meshes + PBR JPG/RGBA-PNG textures for WI-L02 (What If the Sun Suddenly Went Out)."""
from __future__ import annotations

import math
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent / "scenes"
OUT.mkdir(parents=True, exist_ok=True)


def fbm2(h: int, w: int, octaves: int = 5, base_freq: int = 4, seed: int = 1, tile: bool = True) -> np.ndarray:
    rng = np.random.default_rng(seed)
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 1.0
    total_amp = 0.0
    for o in range(octaves):
        f = max(2, base_freq * (2 ** o))
        gh, gw = min(h, f), min(w, f)
        grid = rng.random((gh, gw), dtype=np.float32)
        ys = np.linspace(0, gh, h, endpoint=False)
        xs = np.linspace(0, gw, w, endpoint=False)
        y0 = np.floor(ys).astype(np.int32)
        x0 = np.floor(xs).astype(np.int32)
        y1 = (y0 + 1) % gh if tile else np.minimum(y0 + 1, gh - 1)
        x1 = (x0 + 1) % gw if tile else np.minimum(x0 + 1, gw - 1)
        fy = (ys - y0).astype(np.float32)[:, None]
        fx = (xs - x0).astype(np.float32)[None, :]
        fy = fy * fy * (3.0 - 2.0 * fy)
        fx = fx * fx * (3.0 - 2.0 * fx)
        v00 = grid[y0[:, None], x0[None, :]]
        v10 = grid[y0[:, None], x1[None, :]]
        v01 = grid[y1[:, None], x0[None, :]]
        v11 = grid[y1[:, None], x1[None, :]]
        val = (v00 * (1 - fx) + v10 * fx) * (1 - fy) + (v01 * (1 - fx) + v11 * fx) * fy
        acc += val * amp
        total_amp += amp
        amp *= 0.52
    acc /= max(1e-6, total_amp)
    return (acc - acc.min()) / max(1e-6, acc.max() - acc.min())


def write_obj(path: Path, verts: np.ndarray, uvs: np.ndarray, faces: list[tuple[int, int, int]]) -> None:
    normals = np.zeros_like(verts, dtype=np.float64)
    f_arr = np.asarray(faces, dtype=np.int32)
    fn = np.cross(verts[f_arr[:, 1]] - verts[f_arr[:, 0]], verts[f_arr[:, 2]] - verts[f_arr[:, 0]])
    np.add.at(normals, f_arr[:, 0], fn)
    np.add.at(normals, f_arr[:, 1], fn)
    np.add.at(normals, f_arr[:, 2], fn)
    nlen = np.linalg.norm(normals, axis=1, keepdims=True)
    normals = normals / np.maximum(nlen, 1e-8)

    lines = ["# Procedural Bob v1.4 UV OBJ"]
    for v in verts:
        lines.append(f"v {v[0]:.5f} {v[1]:.5f} {v[2]:.5f}")
    for uv in uvs:
        lines.append(f"vt {uv[0]:.5f} {uv[1]:.5f}")
    for vn in normals:
        lines.append(f"vn {vn[0]:.5f} {vn[1]:.5f} {vn[2]:.5f}")
    for a, b, c in faces:
        lines.append(f"f {a+1}/{a+1}/{a+1} {b+1}/{b+1}/{b+1} {c+1}/{c+1}/{c+1}")
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def make_uv_sphere(radius: float, lat_n: int = 44, lon_n: int = 72, disp_fn=None):
    verts, uvs = [], []
    for i in range(lat_n + 1):
        v = i / lat_n
        theta = v * math.pi
        st, ct = math.sin(theta), math.cos(theta)
        for j in range(lon_n + 1):
            u = j / lon_n
            phi = u * 2.0 * math.pi
            sp, cp = math.sin(phi), math.cos(phi)
            nx, ny, nz = st * cp, st * sp, ct
            r = radius * (disp_fn(nx, ny, nz) if disp_fn else 1.0)
            verts.append((nx * r, ny * r, nz * r))
            uvs.append((u, 1.0 - v))
    faces = []
    stride = lon_n + 1
    for i in range(lat_n):
        for j in range(lon_n):
            a = i * stride + j
            b = a + 1
            c = a + stride
            d = c + 1
            if i > 0:
                faces.append((a, c, b))
            if i < lat_n - 1:
                faces.append((b, c, d))
    return np.asarray(verts, dtype=np.float64), np.asarray(uvs, dtype=np.float64), faces


def build_solar_assets() -> None:
    sv, suv, sf = make_uv_sphere(1.55, lat_n=48, lon_n=80)
    write_obj(OUT / "sun_sphere.obj", sv, suv, sf)

    # Turbulent solar photosphere with granules + dark dimming sunspots + fiery amber arcs
    g1 = fbm2(512, 1024, octaves=6, base_freq=8, seed=201)
    g2 = fbm2(512, 1024, octaves=5, base_freq=24, seed=202)
    cell = np.abs(fbm2(512, 1024, octaves=3, base_freq=10, seed=203) - 0.5) * 2.0
    spot = np.clip((g1 - 0.62) * 3.8, 0.0, 1.0)
    heat = np.clip(0.55 * g1 + 0.35 * g2 + 0.25 * (1.0 - cell) - 0.58 * spot, 0.0, 1.0)
    r = np.clip(75 + 185 * (heat ** 0.72), 30, 255)
    g = np.clip(18 + 225 * (heat ** 1.35), 10, 245)
    b = np.clip(8 + 145 * (heat ** 2.65), 4, 175)
    Image.fromarray(np.stack([r, g, b], axis=-1).astype(np.uint8)).save(OUT / "sun_photosphere_tex.jpg", quality=92)

    # Frosted pale-blue rogue Earth texture (derived from copied earth_bluemarble.jpg!)
    src_e = OUT / "earth_bluemarble.jpg"
    if src_e.is_file():
        e_arr = np.asarray(Image.open(src_e).convert("RGB"), dtype=np.float32)
        h, w, _ = e_arr.shape
        frost_n = fbm2(h, w, octaves=5, base_freq=6, seed=209)
        lum = 0.299 * e_arr[:, :, 0] + 0.587 * e_arr[:, :, 1] + 0.114 * e_arr[:, :, 2]
        # Shift oceans & continents toward eerie frozen glacier blue-white with faint continental outlines
        ice_mix = np.clip(0.55 + 0.35 * frost_n, 0.0, 0.90)
        fr = np.clip(e_arr[:, :, 0] * (1 - ice_mix) + (115 + 0.42 * lum) * ice_mix, 0, 255)
        fg = np.clip(e_arr[:, :, 1] * (1 - ice_mix) + (165 + 0.35 * lum) * ice_mix, 0, 255)
        fb = np.clip(e_arr[:, :, 2] * (1 - ice_mix) + (215 + 0.25 * lum) * ice_mix, 0, 255)
        Image.fromarray(np.stack([fr, fg, fb], axis=-1).astype(np.uint8)).save(OUT / "earth_frozen_tex.jpg", quality=90)


def build_frozen_ocean_and_ridges() -> None:
    # Cracked Atlantic sea-ice sheet mesh with sharp pressure ridges
    nx, ny = 68, 68
    n_ridge = fbm2(ny, nx, octaves=5, base_freq=5, seed=301, tile=False)
    n_fine = fbm2(ny, nx, octaves=3, base_freq=14, seed=302, tile=False)
    verts, uvs, faces = [], [], []
    for j in range(ny):
        v = j / (ny - 1)
        y = (v - 0.5) * 28.0
        for i in range(nx):
            u = i / (nx - 1)
            x = (u - 0.5) * 28.0
            # Pressure ridge seams where noise crosses 0.5
            seam = max(0.0, 1.0 - abs(float(n_ridge[j, i]) - 0.5) * 14.0)
            ridge = 1.65 * (seam ** 1.7) + 0.28 * float(n_fine[j, i])
            # Open dark fissure trench running near diagonal
            crack = math.exp(-((x * 0.6 + y * 0.45 - 0.8 * math.sin(y * 0.35)) / 0.95) ** 2)
            z = ridge - 0.58 * crack
            verts.append((x, y, z))
            uvs.append((u * 2.0, v * 2.0))
    for j in range(ny - 1):
        for i in range(nx - 1):
            a = j * nx + i
            faces.append((a, a + 1, a + nx))
            faces.append((a + 1, a + nx + 1, a + nx))
    write_obj(OUT / "frozen_ice_sheet.obj", np.asarray(verts), np.asarray(uvs), faces)

    # Glacier ice albedo + bump maps
    in1 = fbm2(512, 512, octaves=5, base_freq=7, seed=305)
    in2 = np.abs(fbm2(512, 512, octaves=3, base_freq=8, seed=306) - 0.5) * 2.0
    crack = np.clip(1.0 - in2 * 10.0, 0.0, 1.0)
    r = np.clip(175 + 68 * in1 - 155 * crack, 12, 248)
    g = np.clip(212 + 40 * in1 - 145 * crack, 34, 252)
    b = np.clip(236 + 18 * in1 - 115 * crack, 72, 255)
    Image.fromarray(np.stack([r, g, b], axis=-1).astype(np.uint8)).save(OUT / "sea_ice_tex.jpg", quality=92)
    bmp = np.clip((0.65 * in1 + 0.35 * (1.0 - crack)) * 255, 0, 255).astype(np.uint8)
    Image.fromarray(np.stack([bmp, bmp, bmp], axis=-1)).save(OUT / "sea_ice_bump.jpg", quality=88)


def build_smoker_and_milkyway() -> None:
    # Dark hydrothermal smoker plume RGBA cone mesh
    lat_n, lon_n = 24, 32
    verts, uvs, faces = [], [], []
    for i in range(lat_n + 1):
        v = i / lat_n  # 0 bottom nozzle, 1 top plume
        z = v * 4.8
        rad = 0.14 + 0.95 * (v ** 0.72)
        for j in range(lon_n + 1):
            u = j / lon_n
            phi = u * 2.0 * math.pi
            wob = 1.0 + 0.18 * math.sin(phi * 3.0 + v * 7.0) + 0.09 * math.cos(phi * 5.0 - v * 5.0)
            verts.append((rad * wob * math.cos(phi) + 0.35 * math.sin(v * 3.2), rad * wob * math.sin(phi), z))
            uvs.append((u, 1.0 - v))
    stride = lon_n + 1
    for i in range(lat_n):
        for j in range(lon_n):
            a = i * stride + j
            faces.append((a, a + 1, a + stride))
            faces.append((a + 1, a + stride + 1, a + stride))
    write_obj(OUT / "smoker_plume.obj", np.asarray(verts), np.asarray(uvs), faces)

    sn = fbm2(512, 512, octaves=5, base_freq=7, seed=401)
    yy, _ = np.mgrid[0:512, 0:512]
    vy = 1.0 - yy / 511.0  # 0 at bottom nozzle, 1 at top
    # Glowing mineral rim at bottom fading into dense dark-indigo billowing mineral smoke
    glow = np.exp(-((vy - 0.08) / 0.14) ** 2)
    r = np.clip(28 + 205 * glow * sn + 34 * sn, 18, 250)
    g = np.clip(30 + 108 * glow * sn + 38 * sn, 20, 175)
    b = np.clip(38 + 38 * glow + 46 * sn, 24, 120)
    a = np.clip((1.05 - 0.72 * vy) * np.clip(sn * 1.45 - 0.30, 0.0, 1.0) * 238, 0, 238)
    Image.fromarray(np.stack([r, g, b, a], axis=-1).astype(np.uint8), mode="RGBA").save(OUT / "smoker_plume_rgba.png")

    # Milky Way ribbon backdrop texture (subtle cosmic dust lanes + cyan/violet/gold nebula glow)
    mn = fbm2(512, 1024, octaves=6, base_freq=5, seed=501)
    mn2 = fbm2(512, 1024, octaves=4, base_freq=14, seed=502)
    yy, xx = np.mgrid[0:512, 0:1024]
    ny = (yy / 511.0) - 0.5
    nx = (xx / 1023.0) - 0.5
    band = np.exp(-((ny - 0.22 * np.sin(nx * 4.5)) / 0.18) ** 2)
    core = np.exp(-((nx + 0.05) / 0.28) ** 2) * band
    rng = np.random.default_rng(503)
    stars = (rng.random((512, 1024)) > 0.9965).astype(np.float32) * rng.uniform(0.55, 1.0, (512, 1024))
    r = np.clip(8 + 88 * band * mn + 145 * core * mn2 + 235 * stars, 0, 255)
    g = np.clip(14 + 108 * band * mn + 125 * core * mn2 + 240 * stars, 0, 255)
    b = np.clip(28 + 165 * band * (0.45 + 0.55 * mn) + 150 * core + 255 * stars, 0, 255)
    Image.fromarray(np.stack([r, g, b], axis=-1).astype(np.uint8)).save(OUT / "milkyway_ribbon.jpg", quality=92)


def main() -> None:
    build_solar_assets()
    build_frozen_ocean_and_ridges()
    build_smoker_and_milkyway()
    files = sorted(OUT.iterdir())
    print(f"WI-L02 assets ready ({len(files)} files in {OUT}):")
    for p in files:
        if p.suffix in (".obj", ".jpg", ".png"):
            print(f"  {p.name:30s} {p.stat().st_size/1024:8.1f} KB")


if __name__ == "__main__":
    main()
