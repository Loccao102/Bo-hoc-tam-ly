#!/usr/bin/env python3
"""Lightweight Offline 2.5D Foreground Subject Cutout Engine (ONNX Runtime U2NetP).

Uses pure `onnxruntime` + `Pillow` + `numpy` (zero rembg bloat) with cached 4.7 MB
U2Net-P (`u2netp.onnx`) to create transparent PNG cutouts `*_cutout.png` for true
2.5D magazine typography layering in `ParallaxArchive25D` & `SaBanMultiFrames`.
"""
from __future__ import annotations

import os
import sys
import urllib.request
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter

MODEL_DIR = Path.home() / ".cache" / "media-factory" / "models"
U2NETP_PATH = MODEL_DIR / "u2netp.onnx"
U2NETP_URLS = [
    "https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx",
    "https://huggingface.co/BritishWerewolf/U-2-Net/resolve/main/u2netp.onnx",
]


def ensure_u2netp() -> Path:
    if U2NETP_PATH.is_file() and U2NETP_PATH.stat().st_size > 3_000_000:
        return U2NETP_PATH
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    for url in U2NETP_URLS:
        try:
            print(f"[cutout_25d] Downloading u2netp.onnx (4.7 MB) from {url}...")
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=45) as resp:
                data = resp.read()
            if len(data) > 3_000_000:
                U2NETP_PATH.write_bytes(data)
                return U2NETP_PATH
        except Exception as exc:
            print(f"[cutout_25d] Download mirror failed ({exc})")
    raise RuntimeError("Could not download u2netp.onnx")


def cut_subject(src_path: Path, dst_path: Path | None = None) -> Path:
    model_p = ensure_u2netp()
    sess = ort.InferenceSession(str(model_p), providers=["CPUExecutionProvider"])
    in_name = sess.get_inputs()[0].name

    im = Image.open(src_path).convert("RGB")
    orig_w, orig_h = im.size
    resized = im.resize((320, 320), Image.Resampling.BILINEAR)
    arr = np.asarray(resized, dtype=np.float32) / 255.0
    mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
    std = np.array([0.229, 0.224, 0.225], dtype=np.float32)
    arr = (arr - mean) / std
    inp = arr.transpose(2, 0, 1)[None, ...].astype(np.float32)

    out = sess.run(None, {in_name: inp})[0][0, 0]
    mn, mx = float(out.min()), float(out.max())
    if mx > mn:
        out = (out - mn) / (mx - mn)
    else:
        out = np.zeros_like(out)

    # Crisp studio edge tightening + 1px feather
    mask_img = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).resize(
        (orig_w, orig_h), Image.Resampling.BICUBIC
    )
    mask_arr = np.asarray(mask_img, dtype=np.float32) / 255.0
    # Contrast curve around 0.42 threshold to suppress background halo
    mask_arr = np.clip((mask_arr - 0.34) / 0.32, 0.0, 1.0)
    clean_mask = Image.fromarray((mask_arr * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))

    rgba = im.convert("RGBA")
    rgba.putalpha(clean_mask)
    if dst_path is None:
        dst_path = src_path.with_name(f"{src_path.stem}_cutout.png")
    rgba.thumbnail((1400, 1400), Image.Resampling.LANCZOS)
    rgba.save(dst_path, "PNG")
    return dst_path


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python pipeline/cutout_25d_v7.py <image1> [<image2> ...]")
        return 2
    for arg in sys.argv[1:]:
        p = Path(arg)
        if not p.is_file():
            print(f"[SKIP] Missing: {p}")
            continue
        out = cut_subject(p)
        print(f"[CUTOUT OK] {out} ({out.stat().st_size // 1024} KB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
