"""Procedural high-res UV OBJ meshes + PBR JPG/RGBA-PNG textures for WI-L01 (1 km Ocean Asteroid Impact)."""
from __future__ import annotations

import math
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent / "scenes"
OUT.mkdir(parents=True, exist_ok=True)


def fbm2(h: int, w: int, octaves: int = 5, base_freq: int = 4, seed: int = 1, tile: bool = True) -> np.ndarray:
    """Fast vectorized 2D tileable smooth value noise (0..1)."""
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
    """Write UV-mapped OBJ with computed vertex normals (1-indexed)."""
    normals = np.zeros_like(verts, dtype=np.float64)
    f_arr = np.asarray(faces, dtype=np.int32)
    v0 = verts[f_arr[:, 0]]
    v1 = verts[f_arr[:, 1]]
    v2 = verts[f_arr[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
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


def make_uv_sphere(radius: float, lat_n: int = 44, lon_n: int = 72, disp_fn=None) -> tuple[np.ndarray, np.ndarray, list[tuple[int, int, int]]]:
    verts = []
    uvs = []
    for i in range(lat_n + 1):
        v = i / lat_n
        theta = v * math.pi  # 0 (north) .. pi (south)
        st, ct = math.sin(theta), math.cos(theta)
        for j in range(lon_n + 1):
            u = j / lon_n
            phi = u * 2.0 * math.pi
            sp, cp = math.sin(phi), math.cos(phi)
            nx, ny, nz = st * cp, st * sp, ct
            r = radius * (disp_fn(nx, ny, nz, u, v) if disp_fn else 1.0)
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


def build_asteroid() -> None:
    rng = np.random.default_rng(101)
    # 28 random craters stamped in unit-sphere direction space
    dirs = rng.normal(size=(28, 3))
    dirs /= np.linalg.norm(dirs, axis=1, keepdims=True)
    radii = rng.uniform(0.14, 0.44, size=28)
    depths = rng.uniform(0.05, 0.14, size=28)

    def disp(nx, ny, nz, u, v):
        # Asymmetric potato silhouette + rocky ridges
        shape = 1.0 + 0.16 * nx - 0.08 * ny * nz + 0.09 * math.cos(3.0 * nx + 2.1 * ny) * math.sin(2.5 * nz)
        shape += 0.055 * math.sin(7.0 * nx - 5.2 * ny + 4.1 * nz)
        shape += 0.030 * math.cos(13.0 * ny + 11.0 * nz)
        shape += 0.018 * math.sin(19.0 * nx + 17.0 * ny)
        vec = np.array([nx, ny, nz])
        dots = np.clip(dirs @ vec, -1.0, 1.0)
        ang = np.arccos(dots)
        ratio = ang / radii
        # Smooth bowl + continuous cosine-feathered raised rim (zero sharp jump facets)
        crater = 0.0
        inside = ratio < 1.0
        if np.any(inside):
            crater -= float(np.sum(depths[inside] * 0.65 * ((1.0 - ratio[inside] ** 2) ** 2)))
        rim = (ratio >= 0.72) & (ratio < 1.38)
        if np.any(rim):
            rr = (ratio[rim] - 1.02) / 0.36
            crater += float(np.sum(depths[rim] * 0.16 * (np.cos(np.clip(rr, -1.0, 1.0) * math.pi * 0.5) ** 2)))
        return max(0.62, shape + crater)

    verts, uvs, faces = make_uv_sphere(0.66, lat_n=56, lon_n=88, disp_fn=disp)
    write_obj(OUT / "asteroid_1km.obj", verts, uvs, faces)

    # Carbonaceous asteroid albedo & bump maps (512x256 equirectangular)
    n1 = fbm2(256, 512, octaves=6, base_freq=6, seed=11)
    n2 = fbm2(256, 512, octaves=4, base_freq=18, seed=12)
    # Dark warm charcoal-brown chondrite rock with subtle iron-dust streaks
    r = np.clip(58 + 78 * n1 + 36 * (n2 - 0.5), 24, 175)
    g = np.clip(52 + 68 * n1 + 30 * (n2 - 0.5), 22, 160)
    b = np.clip(47 + 58 * n1 + 26 * (n2 - 0.5), 20, 145)
    Image.fromarray(np.stack([r, g, b], axis=-1).astype(np.uint8)).save(OUT / "asteroid_albedo.jpg", quality=90)
    bump = np.clip((0.65 * n1 + 0.35 * n2) * 255, 0, 255).astype(np.uint8)
    Image.fromarray(np.stack([bump, bump, bump], axis=-1)).save(OUT / "asteroid_bump.jpg", quality=88)


def build_reentry_assets() -> None:
    # Wavy sunlit cloud deck mesh
    nx, ny = 56, 56
    verts, uvs, faces = [], [], []
    n = fbm2(ny, nx, octaves=5, base_freq=4, seed=21, tile=False)
    for j in range(ny):
        v = j / (ny - 1)
        y = (v - 0.5) * 26.0
        for i in range(nx):
            u = i / (nx - 1)
            x = (u - 0.5) * 26.0
            z = -1.6 + 1.35 * float(n[j, i]) + 0.18 * math.sin(x * 0.45) * math.cos(y * 0.35)
            verts.append((x, y, z))
            uvs.append((u, 1.0 - v))
    for j in range(ny - 1):
        for i in range(nx - 1):
            a = j * nx + i
            faces.append((a, a + 1, a + nx))
            faces.append((a + 1, a + nx + 1, a + nx))
    write_obj(OUT / "cloud_deck.obj", np.asarray(verts), np.asarray(uvs), faces)

    # Cloud deck texture: bright blue-white tops, moody slate-blue troughs, warm amber center bounce
    cn = fbm2(512, 512, octaves=6, base_freq=5, seed=22)
    c2 = fbm2(512, 512, octaves=4, base_freq=14, seed=23)
    yy, xx = np.mgrid[0:512, 0:512]
    d2 = ((xx - 256) / 180.0) ** 2 + ((yy - 256) / 180.0) ** 2
    glow = np.exp(-d2 * 1.45)
    base = 0.35 + 0.65 * (0.72 * cn + 0.28 * c2)
    r = np.clip(72 + 148 * base + 85 * glow, 0, 255)
    g = np.clip(98 + 132 * base + 34 * glow, 0, 255)
    b = np.clip(132 + 108 * base - 16 * glow, 0, 255)
    Image.fromarray(np.stack([r, g, b], axis=-1).astype(np.uint8)).save(OUT / "reentry_cloud_deck.jpg", quality=90)

    # Tapered smoky plasma wake cone mesh
    lat_n, lon_n = 28, 36
    wverts, wuvs, wfaces = [], [], []
    for i in range(lat_n + 1):
        v = i / lat_n  # 0 at tip (front near asteroid), 1 at wide smoky tail
        y = -v * 6.8
        rad = 0.24 + 1.35 * (v ** 0.78)
        for j in range(lon_n + 1):
            u = j / lon_n
            phi = u * 2.0 * math.pi
            wob = 1.0 + 0.10 * math.sin(phi * 3 + v * 9.0) + 0.06 * math.cos(phi * 5 - v * 6.0)
            wverts.append((rad * wob * math.cos(phi), y, rad * wob * math.sin(phi) + v * 1.35))
            wuvs.append((u, 1.0 - v))
    stride = lon_n + 1
    for i in range(lat_n):
        for j in range(lon_n):
            a = i * stride + j
            wfaces.append((a, a + stride, a + 1))
            wfaces.append((a + 1, a + stride, a + stride + 1))
    write_obj(OUT / "plasma_wake.obj", np.asarray(wverts), np.asarray(wuvs), wfaces)

    # RGBA plasma wake texture: blazing incandescent white-yellow-orange tip fading into billowing dark smoke!
    wn = fbm2(512, 512, octaves=5, base_freq=7, seed=24)
    yy, _ = np.mgrid[0:512, 0:512]
    vy = yy / 511.0  # 0 = top (front tip), 1 = bottom (tail)
    r = np.clip(255 - 125 * np.clip(vy - 0.18, 0, 1) * 1.3 + 40 * (wn - 0.5), 55, 255)
    g = np.clip(245 - 210 * np.clip(vy - 0.05, 0, 1) * 1.35 + 32 * (wn - 0.5), 35, 255)
    b = np.clip(220 - 215 * np.clip(vy * 2.2, 0, 1) + 20 * (wn - 0.5), 25, 230)
    # Alpha: thick incandescent front, ragged wispy fading smoke tail
    alpha_f = np.clip(1.05 - 0.85 * vy, 0.08, 1.0) * np.clip(0.32 + 1.05 * wn - 0.52 * vy, 0.0, 1.0)
    a = np.clip(alpha_f * 255, 0, 255)
    Image.fromarray(np.stack([r, g, b, a], axis=-1).astype(np.uint8), mode="RGBA").save(OUT / "plasma_wake_rgba.png")


def build_impact_crater() -> None:
    # Boiling 8km ocean impact cavity + tall curling rim crest (radial profile)
    rn, an = 44, 72
    verts, uvs, faces = [], [], []
    for i in range(rn + 1):
        u = i / rn
        rad = 0.25 + u * 11.2
        # Cavity floor drops to -1.35, climbs steeply into dramatic curling crown at r=3.3..4.4, settles to 0
        if rad < 3.6:
            t = rad / 3.6
            z = -1.25 * (1.0 - t ** 2.4) + 2.35 * (t ** 4.2)
        elif rad < 5.2:
            t = (rad - 3.6) / 1.6
            z = 2.35 * math.exp(-t * t * 3.1) + 0.35 * math.sin(t * math.pi)
        else:
            t = (rad - 5.2) / 6.3
            z = 0.28 * math.cos(t * math.pi * 6.5) * math.exp(-t * 2.2)
        for j in range(an + 1):
            v = j / an
            phi = v * 2.0 * math.pi
            splash = 0.0
            if 2.6 < rad < 5.2:
                splash = 0.34 * math.sin(phi * 11.0 + rad * 1.4) + 0.22 * math.cos(phi * 17.0 - rad * 2.1)
                splash *= math.exp(-((rad - 3.7) / 0.85) ** 2)
            verts.append((rad * math.cos(phi), rad * math.sin(phi), z + splash))
            uvs.append((v * 2.0, u))
    stride = an + 1
    for i in range(rn):
        for j in range(an):
            a = i * stride + j
            faces.append((a, a + stride, a + 1))
            faces.append((a + 1, a + stride, a + stride + 1))
    write_obj(OUT / "impact_cavity.obj", np.asarray(verts), np.asarray(uvs), faces)

    # Impact water texture: white-orange boiling core -> turquoise churning wall -> deep Atlantic blue
    wn = fbm2(512, 512, octaves=5, base_freq=8, seed=31)
    yy, _ = np.mgrid[0:512, 0:512]
    rr = 1.0 - yy / 511.0  # 0 at center, 1 at outer ocean
    r = np.clip(250 * np.exp(-((rr - 0.12) / 0.20) ** 2) + 190 * np.exp(-((rr - 0.32) / 0.09) ** 2) * wn + 10, 8, 255)
    g = np.clip(175 * np.exp(-((rr - 0.14) / 0.22) ** 2) + 215 * np.exp(-((rr - 0.33) / 0.11) ** 2) * (0.6 + 0.4 * wn) + 46, 36, 255)
    b = np.clip(90 * np.exp(-((rr - 0.28) / 0.25) ** 2) + 165 * np.exp(-((rr - 0.35) / 0.18) ** 2) * (0.5 + 0.5 * wn) + 74, 58, 240)
    Image.fromarray(np.stack([r, g, b], axis=-1).astype(np.uint8)).save(OUT / "impact_water_tex.jpg", quality=90)

    # Expanding translucent shock vapor dome mesh (hemisphere above cavity)
    dv, duv, df = make_uv_sphere(4.8, lat_n=28, lon_n=56, disp_fn=lambda nx, ny, nz, u, v: 1.0 + 0.05 * math.sin(9 * nx + 7 * ny))
    dv[:, 2] = np.maximum(0.0, dv[:, 2] * 0.72)
    write_obj(OUT / "impact_vapor_dome.obj", dv, duv, df)

    sn = fbm2(512, 512, octaves=5, base_freq=7, seed=32)
    yy, _ = np.mgrid[0:512, 0:512]
    vy = yy / 511.0
    # Dense bright ring near equator/bottom, wispy transparent dome top
    band = np.exp(-((vy - 0.46) / 0.24) ** 2)
    a = np.clip((0.18 + 0.78 * band) * np.clip(sn * 1.45 - 0.35, 0.0, 1.0) * 235, 0, 235)
    r = np.clip(225 + 30 * sn, 0, 255)
    g = np.clip(232 + 22 * sn, 0, 255)
    b = np.clip(242 + 12 * sn, 0, 255)
    Image.fromarray(np.stack([r, g, b, a], axis=-1).astype(np.uint8), mode="RGBA").save(OUT / "impact_vapor_rgba.png")


def build_seabed_and_tsunami_rings() -> None:
    # Dark fractured basalt seabed texture
    bn = fbm2(512, 512, octaves=6, base_freq=8, seed=41)
    cr = np.abs(fbm2(512, 512, octaves=3, base_freq=6, seed=42) - 0.5) * 2.0
    crack = np.clip(1.0 - cr * 7.0, 0.0, 1.0)
    r = np.clip(32 + 52 * bn + 195 * (crack ** 2.2), 18, 255)
    g = np.clip(36 + 50 * bn + 88 * (crack ** 2.5), 20, 180)
    b = np.clip(42 + 52 * bn + 18 * (crack ** 3.0), 22, 140)
    Image.fromarray(np.stack([r, g, b], axis=-1).astype(np.uint8)).save(OUT / "seabed_basalt_tex.jpg", quality=90)

    # Concentric deep-ocean megatsunami rings mesh
    rn, an = 60, 84
    verts, uvs, faces = [], [], []
    for i in range(rn + 1):
        u = i / rn
        rad = 0.4 + u * 16.5
        # Three sharp concentric wave trains radiating outward
        w1 = 1.05 * math.exp(-((rad - 4.0) / 0.85) ** 2)
        w2 = 0.78 * math.exp(-((rad - 7.8) / 1.05) ** 2)
        w3 = 0.55 * math.exp(-((rad - 11.8) / 1.25) ** 2)
        w_ripple = 0.14 * math.sin(rad * 2.9) * math.exp(-rad * 0.06)
        z = w1 + w2 + w3 + w_ripple
        for j in range(an + 1):
            v = j / an
            phi = v * 2.0 * math.pi
            mod = 1.0 + 0.09 * math.sin(phi * 7.0 + rad * 0.4)
            verts.append((rad * math.cos(phi), rad * math.sin(phi), z * mod))
            uvs.append((v * 3.0, u))
    stride = an + 1
    for i in range(rn):
        for j in range(an):
            a = i * stride + j
            faces.append((a, a + stride, a + 1))
            faces.append((a + 1, a + stride, a + stride + 1))
    write_obj(OUT / "megatsunami_rings.obj", np.asarray(verts), np.asarray(uvs), faces)

    on = fbm2(512, 512, octaves=5, base_freq=8, seed=51)
    yy, _ = np.mgrid[0:512, 0:512]
    rr = 1.0 - yy / 511.0
    foam = (
        np.exp(-((rr - 0.22) / 0.032) ** 2)
        + 0.85 * np.exp(-((rr - 0.45) / 0.038) ** 2)
        + 0.65 * np.exp(-((rr - 0.69) / 0.045) ** 2)
    ) * (0.45 + 0.75 * on)
    foam = np.clip(foam, 0.0, 1.0)
    r = np.clip(8 + 215 * foam + 16 * on, 0, 255)
    g = np.clip(44 + 195 * foam + 42 * on, 0, 255)
    b = np.clip(78 + 165 * foam + 48 * on, 0, 255)
    Image.fromarray(np.stack([r, g, b], axis=-1).astype(np.uint8)).save(OUT / "open_ocean_tex.jpg", quality=90)


def build_ejecta_ash_dart() -> None:
    # Storm cloud veil RGBA for ejecta fire sky
    sn = fbm2(512, 512, octaves=5, base_freq=6, seed=71)
    r = np.clip(46 + 150 * (sn ** 1.8), 28, 235)
    g = np.clip(28 + 72 * (sn ** 2.1), 18, 130)
    b = np.clip(36 + 44 * sn, 20, 96)
    a = np.clip((sn * 1.45 - 0.36) * 240, 0, 230)
    Image.fromarray(np.stack([r, g, b, a], axis=-1).astype(np.uint8), mode="RGBA").save(OUT / "storm_cloud_rgba.png")

    # Slightly larger UV sphere shell for stratospheric ash shroud enveloping NASA Earth
    av, auv, af = make_uv_sphere(1.285, lat_n=40, lon_n=68)
    write_obj(OUT / "ash_shell.obj", av, auv, af)

    # Swirling dark ash cloud bands covering ~62% of the globe with golden-amber break lines
    an = fbm2(512, 1024, octaves=6, base_freq=6, seed=81)
    an2 = fbm2(512, 1024, octaves=4, base_freq=14, seed=82)
    yy, xx = np.mgrid[0:512, 0:1024]
    swirl = 0.5 + 0.5 * np.sin((yy / 512.0) * math.pi * 5.0 + 3.8 * an2 + xx * 0.008)
    density = np.clip(0.58 * an + 0.42 * swirl, 0.0, 1.0)
    r = np.clip(36 + 52 * an + 34 * (1 - swirl), 20, 145)
    g = np.clip(34 + 44 * an + 16 * (1 - swirl), 20, 125)
    b = np.clip(38 + 46 * an, 22, 120)
    a = np.clip((density - 0.30) * 355, 0, 232)
    Image.fromarray(np.stack([r, g, b, a], axis=-1).astype(np.uint8), mode="RGBA").save(OUT / "earth_ash_shroud_rgba.png")

    # NASA DART gold Kapton crinkled foil texture
    fn = fbm2(512, 512, octaves=5, base_freq=14, seed=91)
    f2 = np.abs(fbm2(512, 512, octaves=4, base_freq=22, seed=92) - 0.5) * 2.0
    crinkle = np.clip(0.55 * fn + 0.45 * f2, 0.0, 1.0)
    r = np.clip(175 + 78 * crinkle, 0, 255)
    g = np.clip(122 + 86 * crinkle, 0, 255)
    b = np.clip(22 + 52 * crinkle, 0, 110)
    Image.fromarray(np.stack([r, g, b], axis=-1).astype(np.uint8)).save(OUT / "dart_foil_tex.jpg", quality=92)

    # Photovoltaic blue ROSA solar-array grid texture
    arr = np.zeros((512, 512, 3), dtype=np.uint8)
    arr[:, :] = (16, 48, 118)
    yy, xx = np.mgrid[0:512, 0:512]
    # Subtle cell sheen gradient
    grad = ((xx % 64) / 64.0 * 18 + (yy % 32) / 32.0 * 14).astype(np.int32)
    arr[:, :, 0] = np.clip(arr[:, :, 0] + grad, 0, 255)
    arr[:, :, 1] = np.clip(arr[:, :, 1] + grad + 12, 0, 255)
    arr[:, :, 2] = np.clip(arr[:, :, 2] + grad + 28, 0, 255)
    # Crisp silver busbars & dark seams
    arr[(yy % 32) < 2, :] = (8, 18, 42)
    arr[(xx % 64) < 3, :] = (195, 215, 238)
    arr[(xx % 16) == 0, :] = (90, 145, 210)
    Image.fromarray(arr).save(OUT / "dart_solar_tex.jpg", quality=94)


def main() -> None:
    build_asteroid()
    build_reentry_assets()
    build_impact_crater()
    build_seabed_and_tsunami_rings()
    build_ejecta_ash_dart()
    files = sorted(OUT.iterdir())
    print(f"WI-L01 assets ready ({len(files)} files in {OUT}):")
    for p in files:
        if p.suffix in (".obj", ".jpg", ".png"):
            print(f"  {p.name:30s} {p.stat().st_size/1024:8.1f} KB")


if __name__ == "__main__":
    main()
