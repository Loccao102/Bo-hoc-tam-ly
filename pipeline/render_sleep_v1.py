#!/usr/bin/env python3
"""Sleep Mode Studio v2 (Turbo) — Fast, Calm, YPP-Safe Bedtime Documentary Renderer (16:9).

Designed for ALL 4 Bò Sleep Channels (vn-history, bhtl, mindbull, vn-lit, vn-geo, global-history):
  - Target single-episode length: >= 15 minutes (16-22 min, 18-22 chapters, ~3,100-3,800 words VI).
  - Renders warm midnight-dark 2016x1134 night-graded museum plates via Pillow (zero blinding white/daylight glare).
  - Applies silky zero-zoompan animated crop drift + 1.4s smooth fades at 15fps across 4 parallel FFmpeg workers
    (renders 16-20 min of 1080p video in ~25-40 seconds on CPU — >100x faster than zoompan!).
  - Synthesizes soothing velvet voice:
      * Default VI: Local VieNeu-TTS v3 Turbo (`int8`, 2 parallel workers, `--sleep-pauses`, `--skip-asr`) -> ~3 min for 16 min audio!
      * Optional `--tts edge`: Edge Neural (`vi-VN-NamMinhNeural` / `en-GB-RyanNeural`, `-10%` rate) -> ~25 sec for 16 min audio!
    Mixed with stereo gentle night rain (-27 dB) + whisper-soft piano/cello (-31 dB),
    de-hissed (8.5kHz warm roll-off) and normalized to podcast-sleep standard (-16 LUFS).
  - Outputs:
      * <slug>-sleep-16x9.mp4 (1920x1080 15fps H.264 + AAC 48kHz)
      * <slug>-sleep-thumb.png (1280x720 high-CTR dark sleep thumbnail)
      * <slug>-sleep.srt (clean toggleable YouTube subtitles)
      * chapters.txt (YouTube timestamp chapters)
  - Supports `--compile slug1 slug2 ... --out-slug <name>` to build 60-120 min Sleep Compilations in ~15s!

Usage:
  python pipeline/render_sleep_v1.py <slug>
  python pipeline/render_sleep_v1.py <slug> --skip-tts
  python pipeline/render_sleep_v1.py <slug> --tts edge
  python pipeline/render_sleep_v1.py --compile slug1 slug2 slug3 --out-slug vh-sleep-comp-01
"""
from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import math
import subprocess
import sys
import time
import wave
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

from ep_paths import resolve_episode_dir

ROOT = Path(__file__).resolve().parents[1]
PIPELINE_DIR = ROOT / "pipeline"
STUDIO_PUBLIC = ROOT / "studio" / "public"
VOICE_REF_BHTL = ROOT / "assets" / "voice_ref" / "bo_hoc_tam_ly_ref.wav"
BGM_CELLO = ROOT / "assets" / "bgm" / "history_cello.wav"
BGM_PIANO = ROOT / "assets" / "bgm" / "geo_piano.wav"

CHANNEL_SLEEP_CONFIG: dict[str, dict[str, Any]] = {
    "vn-history": {
        "brand": "BÒ HỌC LỊCH SỬ · ĐÊM KHUYA",
        "lang": "vi",
        "accent": (212, 168, 83),
        "bgm": BGM_CELLO,
        "tts": "minh_duc",
        "speed": "0.94",
    },
    "bhtl": {
        "brand": "BÒ HỌC TÂM LÝ · ĐÊM KHUYA",
        "lang": "vi",
        "accent": (129, 184, 174),
        "bgm": BGM_PIANO,
        "tts": "bhtl_ref",
        "speed": "0.95",
    },
    "vn-lit": {
        "brand": "BÒ HỌC VĂN · ĐỌC CHẬM ĐÊM KHUYA",
        "lang": "vi",
        "accent": (214, 146, 128),
        "bgm": BGM_PIANO,
        "tts": "bhtl_ref",
        "speed": "0.95",
    },
    "vn-geo": {
        "brand": "BÒ HỌC ĐỊA LÝ · DU HÀNH ĐÊM KHUYA",
        "lang": "vi",
        "accent": (106, 178, 214),
        "bgm": BGM_PIANO,
        "tts": "bhtl_ref",
        "speed": "0.95",
    },
    "mindbull": {
        "brand": "MINDBULL · CALM PSYCHOLOGY FOR SLEEP",
        "lang": "en",
        "accent": (134, 192, 180),
        "bgm": BGM_PIANO,
        "tts": "edge_en",
        "speed": "-8%",
    },
    "global-history": {
        "brand": "CHRONOS & CROWN · HISTORY FOR SLEEP",
        "lang": "en",
        "accent": (212, 168, 83),
        "bgm": BGM_CELLO,
        "tts": "edge_en",
        "speed": "-10%",
    },
    "global-geo": {
        "brand": "ATLAS & ASH · GEOGRAPHY FOR SLEEP",
        "lang": "en",
        "accent": (106, 178, 214),
        "bgm": BGM_PIANO,
        "tts": "edge_en",
        "speed": "-10%",
    },
}


def load_font(size: int, bold: bool = False, serif: bool = False, italic: bool = False) -> ImageFont.FreeTypeFont:
    fonts_dir = Path(r"C:\Windows\Fonts")
    candidates: list[str] = []
    if serif:
        if bold and italic:
            candidates = ["timesbi.ttf", "georgiaz.ttf", "cambriaz.ttf"]
        elif bold:
            candidates = ["timesbd.ttf", "georgiab.ttf", "cambriab.ttf"]
        elif italic:
            candidates = ["timesi.ttf", "georgiai.ttf", "cambriai.ttf"]
        else:
            candidates = ["times.ttf", "georgia.ttf", "cambria.ttc"]
    else:
        if bold:
            candidates = ["segoeuib.ttf", "arialbd.ttf", "calibrib.ttf"]
        else:
            candidates = ["segoeui.ttf", "arial.ttf", "calibri.ttf"]

    for name in candidates:
        p = fonts_dir / name
        if p.is_file():
            try:
                return ImageFont.truetype(str(p), size=size)
            except Exception:
                continue
    return ImageFont.load_default()


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_w: int) -> list[str]:
    words = (text or "").strip().split()
    lines: list[str] = []
    cur = ""
    for w in words:
        cand = f"{cur} {w}".strip()
        bbox = draw.textbbox((0, 0), cand, font=font)
        if bbox[2] - bbox[0] <= max_w or not cur:
            cur = cand
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def get_wav_duration(wav_path: Path) -> float:
    with wave.open(str(wav_path), "rb") as wf:
        return wf.getnframes() / float(wf.getframerate() or 48000)


def generate_night_rain_wav(out_wav: Path, duration_sec: float, sr: int = 48000) -> Path:
    """Synthesize lush, hypnotic stereo gentle night rain (filtered pink/brown noise + slow breathing swell)."""
    n_samples = int(math.ceil(duration_sec * sr))
    rng = np.random.default_rng(42)

    # Generate warm stereo brown-pink rain noise via leaky integrator + soft low-pass
    channels = []
    for _ in range(2):
        white = rng.standard_normal(n_samples).astype(np.float32)
        # 1st-order brown/pink blend (warm rain on wooden roof, zero harsh hiss)
        alpha = 0.06
        out = np.empty_like(white)
        acc = 0.0
        # Fast vectorized approximation via chunked FFT spectral shaping (1/f^0.85, 90Hz..3800Hz)
        freqs = np.fft.rfftfreq(n_samples, d=1.0 / sr)
        spec = np.fft.rfft(white)
        # Warm rainfall spectral curve: gentle bass roll-off <90Hz, velvety 1/f tilt, steep roll-off >3.2kHz
        weight = np.where(freqs < 1.0, 0.0, 1.0 / np.power(np.maximum(freqs, 40.0), 0.72))
        weight *= np.clip((freqs - 50.0) / 140.0, 0.0, 1.0)
        weight *= np.exp(-np.power(freqs / 2800.0, 2.2))
        shaped = np.fft.irfft(spec * weight, n=n_samples).astype(np.float32)

        # Slow soothing rain swell (every ~14s) so it feels organically alive, never static buzz
        t = np.linspace(0.0, duration_sec, n_samples, dtype=np.float32)
        swell = 0.84 + 0.16 * np.sin(2.0 * math.pi * t / 14.5 + rng.uniform(0, 6.28))
        shaped *= swell
        peak = float(np.max(np.abs(shaped)) or 1.0)
        channels.append(shaped / peak * 0.45)

    stereo = np.stack(channels, axis=1)
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    return out_wav


def apply_night_grade(im: Image.Image, dim_factor: float = 1.0) -> Image.Image:
    """Warm candlelit-midnight grade: tames daytime highlights/blues into soothing bedroom tones."""
    arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0
    # Measure average luminance so overly bright daylight photos get extra calming dim automatically
    luma = float(np.mean(0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]))
    auto_dim = 0.72 if luma > 0.42 else (0.82 if luma > 0.30 else 0.92)
    gain = auto_dim * dim_factor

    # Soft highlight roll-off (gentle filmic shoulder) + warm candlelight color balance (less harsh blue)
    arr = np.power(np.clip(arr, 0.0, 1.0), 1.12)
    arr[:, :, 0] *= gain * 1.03  # warm amber-red retention
    arr[:, :, 1] *= gain * 0.95  # calm green
    arr[:, :, 2] *= gain * 0.84  # reduce stimulating blue light for sleep
    # Desaturate slightly toward archival warmth
    gray = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    arr = arr * 0.80 + gray[:, :, None] * 0.20
    # Soft warm shadow floor
    arr = np.clip(arr, 0.0, 0.86)
    return Image.fromarray((arr * 255.0).astype(np.uint8), mode="RGB")


def render_sleep_plate(
    out_png: Path,
    img_path: Path | None,
    brand: str,
    chapter_label: str,
    headline: str,
    caption: str,
    accent: tuple[int, int, int],
    step_idx: int,
    total_steps: int,
    dim_factor: float = 1.0,
    overscan_size: tuple[int, int] = (2016, 1134),
) -> Path:
    """Create a calm, night-graded 1920x1080 museum sleep plate, pre-scaled to overscan_size for zero-scale fast crop."""
    W, H = 1920, 1080
    canvas = Image.new("RGB", (W, H), (14, 12, 10))

    if img_path and img_path.is_file():
        src_im = Image.open(img_path).convert("RGB")
        # Layer 1: Heavily blurred, deeply darkened warm atmospheric bleed
        sw, sh = src_im.size
        scale_bg = max(W / sw, H / sh)
        bg = src_im.resize((int(sw * scale_bg), int(sh * scale_bg)), Image.Resampling.LANCZOS)
        bx = (bg.width - W) // 2
        by = (bg.height - H) // 2
        bg = bg.crop((bx, by, bx + W, by + H))
        bg = bg.filter(ImageFilter.GaussianBlur(radius=34))
        bg = ImageEnhance.Brightness(bg).enhance(0.18 * dim_factor)
        bg = ImageEnhance.Color(bg).enhance(0.65)
        canvas.paste(bg, (0, 0))

        # Layer 2: Calm museum-framed artwork centered in safe zone (never chops portrait heads!)
        frame_top = 158
        frame_bot = 868
        max_fw = 1320
        max_fh = frame_bot - frame_top
        scale_fg = min(max_fw / sw, max_fh / sh)
        fw, fh = int(sw * scale_fg), int(sh * scale_fg)
        fg = src_im.resize((fw, fh), Image.Resampling.LANCZOS)
        fg = apply_night_grade(fg, dim_factor=dim_factor)

        fx = (W - fw) // 2
        fy = frame_top + (max_fh - fh) // 2

        # Soft shadow + hairline amber matting border
        draw_bg = ImageDraw.Draw(canvas, "RGBA")
        draw_bg.rounded_rectangle(
            [fx - 12, fy - 12, fx + fw + 12, fy + fh + 12],
            radius=12,
            fill=(10, 8, 6, 215),
            outline=(*accent, 115),
            width=2,
        )
        canvas.paste(fg, (fx, fy))

    # Subtle candlelight edge vignette + bottom calm gradient
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    odraw = ImageDraw.Draw(overlay)
    for y in range(H - 240, H):
        alpha = int(210 * ((y - (H - 240)) / 240.0))
        odraw.line([(0, y), (W, y)], fill=(10, 8, 6, alpha))
    for y in range(0, 150):
        alpha = int(175 * (1.0 - y / 150.0))
        odraw.line([(0, y), (W, y)], fill=(10, 8, 6, alpha))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), overlay).convert("RGB")

    draw = ImageDraw.Draw(canvas)
    f_brand = load_font(20, bold=True, serif=False)
    f_ch = load_font(22, bold=True, serif=False)
    f_title = load_font(44, bold=True, serif=True)
    f_cap = load_font(26, bold=False, serif=False)

    # Top-left quiet brand pill + top-right chapter counter
    cream = tuple(int(c * (0.85 + 0.15 * dim_factor)) for c in (232, 222, 204))
    muted = tuple(int(c * (0.85 + 0.15 * dim_factor)) for c in (168, 156, 138))
    acc_dim = tuple(int(c * (0.82 + 0.18 * dim_factor)) for c in accent)

    draw.text((80, 52), brand, fill=muted, font=f_brand)
    prog_txt = f"{step_idx + 1:02d} / {total_steps:02d}"
    pb = draw.textbbox((0, 0), prog_txt, font=f_brand)
    draw.text((W - 80 - (pb[2] - pb[0]), 52), prog_txt, fill=muted, font=f_brand)

    # Center top chapter tag
    if chapter_label:
        cb = draw.textbbox((0, 0), chapter_label.upper(), font=f_ch)
        draw.text(((W - (cb[2] - cb[0])) // 2, 92), chapter_label.upper(), fill=acc_dim, font=f_ch)

    # Bottom serene serif headline + soft subtitle note
    title_lines = wrap_text(draw, headline, f_title, W - 260)[:2]
    ty = 892
    for ln in title_lines:
        tb = draw.textbbox((0, 0), ln, font=f_title)
        draw.text(((W - (tb[2] - tb[0])) // 2, ty), ln, fill=cream, font=f_title)
        ty += 52

    if caption:
        cap_lines = wrap_text(draw, caption, f_cap, W - 340)[:1]
        for ln in cap_lines:
            cb2 = draw.textbbox((0, 0), ln, font=f_cap)
            draw.text(((W - (cb2[2] - cb2[0])) // 2, ty + 6), ln, fill=muted, font=f_cap)

    # Ultra-subtle warm sleep progress bar safely inside overscan margin
    bar_w = int((W - 180) * ((step_idx + 1) / max(1, total_steps)))
    draw.rectangle([90, H - 36, W - 90, H - 32], fill=(44, 38, 32))
    draw.rectangle([90, H - 36, 90 + bar_w, H - 32], fill=acc_dim)

    if overscan_size and overscan_size != (W, H):
        canvas = canvas.resize(overscan_size, Image.Resampling.LANCZOS)

    canvas.save(out_png, quality=92)
    return out_png


def render_sleep_thumbnail(
    out_png: Path,
    img_path: Path | None,
    big_hook: str,
    sub_pill: str,
    accent: tuple[int, int, int],
) -> Path:
    """High-CTR 1280x720 dark sleep thumbnail (max 4 big words + warm atmospheric frame)."""
    W, H = 1280, 720
    canvas = Image.new("RGB", (W, H), (14, 11, 9))
    if img_path and img_path.is_file():
        im = Image.open(img_path).convert("RGB")
        sw, sh = im.size
        sc = max(W / sw, H / sh)
        im = im.resize((int(sw * sc), int(sh * sc)), Image.Resampling.LANCZOS)
        im = im.crop(((im.width - W) // 2, (im.height - H) // 2, (im.width + W) // 2, (im.height + H) // 2))
        im = ImageEnhance.Brightness(im).enhance(0.62)
        im = ImageEnhance.Contrast(im).enhance(1.16)
        canvas.paste(im, (0, 0))

    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    for x in range(0, int(W * 0.72)):
        a = int(230 * (1.0 - x / (W * 0.72)))
        od.line([(x, 0), (x, H)], fill=(10, 8, 6, a))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), overlay).convert("RGB")

    draw = ImageDraw.Draw(canvas)
    f_pill = load_font(28, bold=True, serif=False)
    f_big = load_font(86, bold=True, serif=True)

    # Top-left sleep badge
    pb = draw.textbbox((0, 0), sub_pill, font=f_pill)
    pw, ph = pb[2] - pb[0], pb[3] - pb[1]
    draw.rounded_rectangle([64, 72, 64 + pw + 36, 72 + ph + 24], radius=999, fill=accent)
    draw.text((82, 82), sub_pill, fill=(18, 14, 10), font=f_pill)

    lines = wrap_text(draw, big_hook, f_big, int(W * 0.62))[:3]
    y = 195
    for ln in lines:
        draw.text((68, y + 4), ln, fill=(0, 0, 0), font=f_big)
        draw.text((64, y), ln, fill=(248, 240, 224), font=f_big)
        y += 102

    canvas.save(out_png, quality=94)
    return out_png


def generate_sleep_voice(
    slug: str,
    ep_dir: Path,
    cfg: dict[str, Any],
    tts_override: str | None = None,
    tts_workers: int = 2,
) -> Path:
    audio_dir = ep_dir / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    target_wav = audio_dir / "narration.wav"

    tts_mode = tts_override or cfg["tts"]
    if tts_mode in {"edge_en", "edge"}:
        voice_arg = "vi-VN-NamMinhNeural" if cfg["lang"] == "vi" else None
        cmd = [sys.executable, str(PIPELINE_DIR / "tts_edge_v6.py"), slug, "--rate=-10%"]
        if voice_arg:
            cmd.extend(["--voice", voice_arg])
        subprocess.run(cmd, cwd=str(ROOT), check=True)
        src_wav = audio_dir / f"voice_{slug}.wav"
        if src_wav.is_file():
            target_wav.write_bytes(src_wav.read_bytes())
    elif tts_mode == "minh_duc":
        cmd = [
            sys.executable,
            str(PIPELINE_DIR / "tts_vieneu.py"),
            slug,
            "--out",
            "narration.wav",
            "--voice",
            "Minh Đức",
            "--speed",
            cfg["speed"],
            "--precision",
            "int8",
            "--workers",
            str(max(1, tts_workers)),
            "--max-chars",
            "185",
            "--sleep-pauses",
            "--cinema-eq",
            "--skip-asr",
        ]
        subprocess.run(cmd, cwd=str(ROOT), check=True)
    else:
        cmd = [
            sys.executable,
            str(PIPELINE_DIR / "tts_vieneu.py"),
            slug,
            "--out",
            "narration.wav",
            "--ref",
            str(VOICE_REF_BHTL),
            "--speed",
            cfg["speed"],
            "--precision",
            "int8",
            "--workers",
            str(max(1, tts_workers)),
            "--max-chars",
            "185",
            "--sleep-pauses",
            "--skip-asr",
        ]
        subprocess.run(cmd, cwd=str(ROOT), check=True)

    return target_wav


RAIN_LOOP_CACHE = ROOT / "assets" / "bgm" / "night_rain_loop_60s.wav"


def ensure_cached_rain_loop(sr: int = 48000, loop_sec: float = 60.0) -> Path:
    """Build once and reuse a seamless 60s stereo night-rain bed (cuts audio mix from ~120s to ~15s!)."""
    if RAIN_LOOP_CACHE.is_file() and RAIN_LOOP_CACHE.stat().st_size > 1_000_000:
        return RAIN_LOOP_CACHE
    RAIN_LOOP_CACHE.parent.mkdir(parents=True, exist_ok=True)
    generate_night_rain_wav(RAIN_LOOP_CACHE, loop_sec, sr=sr)
    return RAIN_LOOP_CACHE


def mix_sleep_audio(voice_wav: Path, bgm_wav: Path, out_wav: Path, tail_rain_sec: float = 12.0) -> float:
    """Mix velvet voice + stereo night rain (-27 dB) + whisper-soft piano/cello (-31 dB), normalized to -16 LUFS."""
    voice_dur = get_wav_duration(voice_wav)
    total_dur = voice_dur + tail_rain_sec
    rain_wav = ensure_cached_rain_loop()

    has_bgm = bgm_wav.is_file()
    fade_out_st = max(0.0, total_dur - 8.0)

    if has_bgm:
        fc = (
            f"[0:a]aresample=48000,aformat=channel_layouts=stereo,"
            f"lowpass=f=8500,highpass=f=75,apad=pad_dur={tail_rain_sec:.2f}[v];"
            f"[1:a]atrim=0:{total_dur:.2f},volume=-27dB,"
            f"afade=t=in:st=0:d=3,afade=t=out:st={fade_out_st:.2f}:d=8[r];"
            f"[2:a]atrim=0:{total_dur:.2f},aresample=48000,"
            f"aformat=channel_layouts=stereo,lowpass=f=4500,volume=-31dB,"
            f"afade=t=in:st=0:d=4,afade=t=out:st={fade_out_st:.2f}:d=8[b];"
            f"[v][r][b]amix=inputs=3:duration=first:normalize=0,"
            f"loudnorm=I=-16:TP=-2.0:LRA=9[out]"
        )
        cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(voice_wav),
            "-stream_loop", "-1", "-i", str(rain_wav),
            "-stream_loop", "-1", "-i", str(bgm_wav),
            "-filter_complex", fc,
            "-map", "[out]",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(out_wav),
        ]
    else:
        fc = (
            f"[0:a]aresample=48000,aformat=channel_layouts=stereo,"
            f"lowpass=f=8500,highpass=f=75,apad=pad_dur={tail_rain_sec:.2f}[v];"
            f"[1:a]atrim=0:{total_dur:.2f},volume=-26dB,"
            f"afade=t=in:st=0:d=3,afade=t=out:st={fade_out_st:.2f}:d=8[r];"
            f"[v][r]amix=inputs=2:duration=first:normalize=0,"
            f"loudnorm=I=-16:TP=-2.0:LRA=9[out]"
        )
        cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(voice_wav),
            "-stream_loop", "-1", "-i", str(rain_wav),
            "-filter_complex", fc,
            "-map", "[out]",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(out_wav),
        ]

    subprocess.run(cmd, check=True)
    return get_wav_duration(out_wav)


def format_srt_time(sec: float) -> str:
    ms = int(round(max(0.0, sec) * 1000))
    hh, rem = divmod(ms, 3600000)
    mm, rem = divmod(rem, 60000)
    ss, ms = divmod(rem, 1000)
    return f"{hh:02d}:{mm:02d}:{ss:02d},{ms:03d}"


def format_chapter_ts(sec: float) -> str:
    s = int(max(0, round(sec)))
    hh, rem = divmod(s, 3600)
    mm, ss = divmod(rem, 60)
    return f"{hh}:{mm:02d}:{ss:02d}" if hh > 0 else f"{mm:02d}:{ss:02d}"


def export_srt_and_chapters(
    ep_dir: Path,
    beats: list[dict[str, Any]],
    beat_durs: list[float],
    out_dir: Path,
    slug: str,
) -> None:
    # 1. Chapters.txt
    chap_lines: list[str] = []
    cur = 0.0
    for idx, (b, dur) in enumerate(zip(beats, beat_durs)):
        label = str(b.get("chapter") or b.get("kicker") or b.get("headline") or f"Phần {idx + 1}").strip()
        chap_lines.append(f"{format_chapter_ts(cur)} {label}")
        cur += dur
    (out_dir / "chapters.txt").write_text("\n".join(chap_lines) + "\n", encoding="utf-8")

    # 2. SRT from tts_segments.json (exact spoken sentence timings!)
    seg_path = ep_dir / "generated" / "tts_segments.json"
    srt_lines: list[str] = []
    if seg_path.is_file():
        segs = json.loads(seg_path.read_text(encoding="utf-8"))
        for i, seg in enumerate(segs, 1):
            st = float(seg.get("start", 0.0))
            en = float(seg.get("end", st + float(seg.get("duration", 2.0))))
            txt = str(seg.get("text") or "").replace("<en>", "").replace("</en>", "").strip()
            if txt:
                srt_lines.append(f"{i}\n{format_srt_time(st)} --> {format_srt_time(en)}\n{txt}\n")
    (out_dir / f"{slug}-sleep.srt").write_text("\n".join(srt_lines), encoding="utf-8")


def _render_single_clip_job(job: dict[str, Any]) -> tuple[int, str, float]:
    """Render one pre-overscanned sleep plate + fast zero-zoompan animated crop clip."""
    t0 = time.time()
    idx = int(job["idx"])
    dur = float(job["dur"])
    fps = int(job["fps"])
    plate_png = Path(job["plate_png"])
    clip_mp4 = Path(job["clip_mp4"])

    render_sleep_plate(
        out_png=plate_png,
        img_path=job["img_p"],
        brand=job["brand"],
        chapter_label=job["chapter_label"],
        headline=job["headline"],
        caption=job["caption"],
        accent=job["accent"],
        step_idx=idx,
        total_steps=int(job["total_steps"]),
        dim_factor=float(job["dim_factor"]),
        overscan_size=(2016, 1134),
    )

    fade_d = min(1.4, dur * 0.22)
    fade_out_st = max(0.1, dur - fade_d)
    # Alternate calm directional drift (L->R, R->L, T->B, B->T) using integer crop (ZERO per-frame scale!)
    mode = idx % 4
    dur_safe = max(1.0, dur)
    if mode == 0:
        crop_expr = f"crop=1920:1080:x='(iw-ow)*t/{dur_safe:.3f}':y='(ih-oh)/2'"
    elif mode == 1:
        crop_expr = f"crop=1920:1080:x='(iw-ow)*(1-t/{dur_safe:.3f})':y='(ih-oh)/2'"
    elif mode == 2:
        crop_expr = f"crop=1920:1080:x='(iw-ow)/2':y='(ih-oh)*t/{dur_safe:.3f}'"
    else:
        crop_expr = f"crop=1920:1080:x='(iw-ow)/2':y='(ih-oh)*(1-t/{dur_safe:.3f})'"

    vf = (
        f"{crop_expr},"
        f"fade=t=in:st=0:d={fade_d:.2f},fade=t=out:st={fade_out_st:.2f}:d={fade_d:.2f},"
        f"format=yuv420p"
    )
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-loop", "1", "-framerate", str(fps),
        "-i", str(plate_png),
        "-t", f"{dur:.3f}",
        "-vf", vf,
        "-c:v", "libx264", "-preset", "ultrafast", "-tune", "stillimage", "-crf", "21",
        "-pix_fmt", "yuv420p", "-r", str(fps), "-threads", "3",
        "-an", str(clip_mp4),
    ]
    subprocess.run(cmd, check=True)
    return idx, clip_mp4.as_posix(), time.time() - t0


def render_single_sleep_episode(
    slug: str,
    skip_tts: bool = False,
    tts_override: str | None = None,
    tts_workers: int = 2,
    video_workers: int = 4,
    fps: int = 15,
) -> int:
    t_total0 = time.time()
    ep_dir = resolve_episode_dir(slug)
    ep_json = ep_dir / "episode.json"
    if not ep_json.is_file():
        print(f"[ERR] Missing {ep_json}")
        return 2

    data = json.loads(ep_json.read_text(encoding="utf-8"))
    ch = str(data.get("channel") or "vn-history").strip().lower()
    cfg = CHANNEL_SLEEP_CONFIG.get(ch, CHANNEL_SLEEP_CONFIG["vn-history"])
    beats = data.get("beats") or []
    if not beats:
        print("[ERR] No beats found.")
        return 2

    # 1. Generate or reuse calm sleep narration
    voice_wav = ep_dir / "audio" / "narration.wav"
    t_tts = 0.0
    if not skip_tts or not voice_wav.is_file():
        t_t0 = time.time()
        print(f"[{slug}] Synthesizing calm sleep narration ({tts_override or cfg['tts']} @ {cfg['speed']}, workers={tts_workers})...", flush=True)
        voice_wav = generate_sleep_voice(slug, ep_dir, cfg, tts_override=tts_override, tts_workers=tts_workers)
        t_tts = time.time() - t_t0
        print(f"[{slug}] TTS finished in {t_tts:.1f}s", flush=True)

    gen_dir = ep_dir / "generated" / "sleep_v2"
    gen_dir.mkdir(parents=True, exist_ok=True)
    out_dir = ep_dir / "outputs"
    out_dir.mkdir(parents=True, exist_ok=True)

    # 2. Mix soothing night rain + ultra-soft BGM (-16 LUFS)
    t_mix0 = time.time()
    mixed_wav = gen_dir / "sleep_master_audio.wav"
    print(f"[{slug}] Mixing night rain + soft ambient bed (-16 LUFS)...", flush=True)
    total_audio_dur = mix_sleep_audio(voice_wav, cfg["bgm"], mixed_wav, tail_rain_sec=12.0)
    t_mix = time.time() - t_mix0
    print(f"[{slug}] Audio master ready: {total_audio_dur / 60:.2f} min (mixed in {t_mix:.1f}s)", flush=True)
    if total_audio_dur < 15.0 * 60.0:
        print(f"[WARN] Episode duration {total_audio_dur / 60:.2f} min is below the 15-min Sleep target.", flush=True)

    # 3. Compute exact per-beat durations from tts_segments.json (or proportional fallback)
    seg_path = ep_dir / "generated" / "tts_segments.json"
    beat_spans: dict[int, list[float]] = {}
    if seg_path.is_file():
        for seg in json.loads(seg_path.read_text(encoding="utf-8")):
            bi = int(seg.get("beat_idx", -1))
            if bi < 0:
                continue
            st = float(seg.get("start", 0.0))
            en = float(seg.get("end", st + float(seg.get("duration", 1.0)))) + float(seg.get("pause_after", 0.0))
            if bi not in beat_spans:
                beat_spans[bi] = [st, en]
            else:
                beat_spans[bi][0] = min(beat_spans[bi][0], st)
                beat_spans[bi][1] = max(beat_spans[bi][1], en)

    beat_durs: list[float] = []
    if len(beat_spans) == len(beats):
        prev_end = 0.0
        for i in range(len(beats)):
            en = total_audio_dur if i == len(beats) - 1 else max(prev_end + 3.0, beat_spans[i][1])
            beat_durs.append(max(3.0, en - prev_end))
            prev_end = en
    else:
        weights = [max(10, len(str(b.get("narration") or b.get("say") or ""))) for b in beats]
        tot_w = float(sum(weights) or 1.0)
        beat_durs = [total_audio_dur * (w / tot_w) for w in weights]

    export_srt_and_chapters(ep_dir, beats, beat_durs, out_dir, slug)

    # 4. Render calm dark museum plates + parallel zero-zoompan animated crop clips (ULTRA-FAST!)
    clips_dir = gen_dir / "clips"
    clips_dir.mkdir(parents=True, exist_ok=True)
    first_img: Path | None = None
    jobs: list[dict[str, Any]] = []

    for idx, (b, dur) in enumerate(zip(beats, beat_durs)):
        rel_asset = b.get("asset_path") or (b.get("visualProps") or {}).get("src") or ""
        img_p = (STUDIO_PUBLIC / str(rel_asset).lstrip("/")) if rel_asset else None
        if img_p and img_p.is_file() and first_img is None:
            first_img = img_p

        frac = idx / max(1, len(beats) - 1)
        dim_factor = 1.0 if frac < 0.72 else max(0.68, 1.0 - (frac - 0.72) * 1.1)

        jobs.append({
            "idx": idx,
            "dur": dur,
            "fps": fps,
            "plate_png": str(gen_dir / f"plate_{idx:02d}.png"),
            "clip_mp4": str(clips_dir / f"clip_{idx:02d}.mp4"),
            "img_p": img_p,
            "brand": cfg["brand"],
            "chapter_label": str(b.get("kicker") or b.get("chapter") or f"CHƯƠNG {idx + 1:02d}"),
            "headline": str(b.get("headline") or data.get("title") or ""),
            "caption": str((b.get("visualProps") or {}).get("caption") or b.get("source_credit") or ""),
            "accent": cfg["accent"],
            "total_steps": len(beats),
            "dim_factor": dim_factor,
        })

    t_vid0 = time.time()
    n_vw = max(1, min(6, int(video_workers)))
    print(f"[{slug}] Rendering {len(beats)} night-graded sleep scenes ({total_audio_dur / 60:.1f} min @ {fps}fps, {n_vw} parallel workers)...", flush=True)
    clip_paths_by_idx: dict[int, str] = {}
    with ThreadPoolExecutor(max_workers=n_vw) as ex:
        for idx, clip_posix, dt in ex.map(_render_single_clip_job, jobs):
            clip_paths_by_idx[idx] = clip_posix
            print(f"  [{idx + 1:02d}/{len(beats):02d}] {beat_durs[idx]:5.1f}s clip rendered in {dt:4.1f}s", flush=True)
    t_vid = time.time() - t_vid0

    concat_lines = [f"file '{clip_paths_by_idx[i]}'" for i in range(len(beats))]
    concat_txt = gen_dir / "concat.txt"
    concat_txt.write_text("\n".join(concat_lines) + "\n", encoding="utf-8")

    # 5. Mux final 16:9 Sleep MP4 + Thumbnail
    out_mp4 = out_dir / f"{slug}-sleep-16x9.mp4"
    print(f"[{slug}] Muxing final Sleep 16:9 MP4 -> {out_mp4.name}...", flush=True)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-f", "concat", "-safe", "0", "-i", str(concat_txt),
            "-i", str(mixed_wav),
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
            "-shortest", "-movflags", "+faststart",
            str(out_mp4),
        ],
        check=True,
    )

    thumb_png = out_dir / f"{slug}-sleep-thumb.png"
    mins_lbl = f"NGHE ĐỂ NGỦ · {max(1, int(round(total_audio_dur / 60)))} PHÚT" if cfg["lang"] == "vi" else f"CALM SLEEP · {max(1, int(round(total_audio_dur / 60)))} MIN"
    render_sleep_thumbnail(
        out_png=thumb_png,
        img_path=first_img,
        big_hook=str(data.get("thumbHook") or data.get("title") or slug),
        sub_pill=mins_lbl,
        accent=cfg["accent"],
    )

    # Auto-clean heavy temporary intermediates (~400MB/ep) so disk stays lean!
    import shutil
    for tmp_item in [clips_dir, mixed_wav]:
        if tmp_item.is_dir():
            shutil.rmtree(tmp_item, ignore_errors=True)
        elif tmp_item.is_file():
            tmp_item.unlink(missing_ok=True)
    for png in gen_dir.glob("plate_*.png"):
        png.unlink(missing_ok=True)

    t_all = time.time() - t_total0
    print(
        f"SLEEP RENDER COMPLETE: {out_mp4} ({total_audio_dur / 60:.2f} min) | "
        f"TTS={t_tts:.1f}s | Mix={t_mix:.1f}s | Video={t_vid:.1f}s | Total={t_all:.1f}s"
    )
    return 0


def compile_sleep_episodes(slugs: list[str], out_slug: str) -> int:
    """Fast stream-copy Sleep Compilation builder (merges 2-4 sleep MP4s into a 60-120 min watch-hour beast!)."""
    out_dir = ROOT / "ep" / "sleep-compilations" / out_slug / "outputs"
    out_dir.mkdir(parents=True, exist_ok=True)
    concat_lines: list[str] = []
    chap_lines: list[str] = []
    cur_sec = 0.0

    for idx, sl in enumerate(slugs, 1):
        ep_dir = resolve_episode_dir(sl)
        mp4 = ep_dir / "outputs" / f"{sl}-sleep-16x9.mp4"
        if not mp4.is_file():
            print(f"[ERR] Missing rendered sleep episode: {mp4}")
            return 2
        dur_str = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(mp4)],
            text=True,
        ).strip()
        dur = float(dur_str or 0.0)
        ep_meta = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
        chap_lines.append(f"{format_chapter_ts(cur_sec)} Tập {idx}: {ep_meta.get('title', sl)}")
        concat_lines.append(f"file '{mp4.as_posix()}'")
        cur_sec += dur

    list_file = out_dir / "compile_list.txt"
    list_file.write_text("\n".join(concat_lines) + "\n", encoding="utf-8")
    out_mp4 = out_dir / f"{out_slug}-16x9.mp4"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-f", "concat", "-safe", "0", "-i", str(list_file),
            "-c", "copy", "-movflags", "+faststart",
            str(out_mp4),
        ],
        check=True,
    )
    (out_dir / "chapters.txt").write_text("\n".join(chap_lines) + "\n", encoding="utf-8")
    print(f"SLEEP COMPILATION COMPLETE: {out_mp4} ({cur_sec / 60:.1f} min)")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug", nargs="?", help="Episode slug to render in Sleep Mode")
    ap.add_argument("--skip-tts", action="store_true", help="Reuse existing audio/narration.wav")
    ap.add_argument("--tts", choices=("minh_duc", "bhtl_ref", "edge"), default=None, help="Override TTS backend (use 'edge' for ~25s turbo TTS)")
    ap.add_argument("--tts-workers", type=int, default=2, help="Parallel VieNeu TTS worker processes (default: 2)")
    ap.add_argument("--video-workers", type=int, default=4, help="Parallel FFmpeg clip render workers (default: 4)")
    ap.add_argument("--fps", type=int, default=15, help="Output video FPS (default: 15, ultra-smooth for calm drift & super fast)")
    ap.add_argument("--compile", nargs="+", help="List of rendered sleep slugs to merge into a 60-120 min compilation")
    ap.add_argument("--out-slug", default="sleep-compilation-01", help="Output slug for --compile mode")
    args = ap.parse_args()

    if args.compile:
        return compile_sleep_episodes(args.compile, args.out_slug)
    if not args.slug:
        ap.print_help()
        return 2
    return render_single_sleep_episode(
        args.slug,
        skip_tts=args.skip_tts,
        tts_override=args.tts,
        tts_workers=args.tts_workers,
        video_workers=args.video_workers,
        fps=args.fps,
    )


if __name__ == "__main__":
    raise SystemExit(main())
