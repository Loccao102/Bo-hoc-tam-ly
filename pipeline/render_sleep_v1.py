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
from title_sanitizer import clean_filename, clean_viewer_title
from qa_zero_repeat import validate_zero_repeat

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
        "speed": "0.91",
    },
    "vn-lit": {
        "brand": "BÒ HỌC VĂN · ĐỌC CHẬM ĐÊM KHUYA",
        "lang": "vi",
        "accent": (214, 146, 128),
        "bgm": BGM_PIANO,
        "tts": "bhtl_ref",
        "speed": "0.90",
    },
    "vn-geo": {
        "brand": "BÒ HỌC ĐỊA LÝ · DU HÀNH ĐÊM KHUYA",
        "lang": "vi",
        "accent": (106, 178, 214),
        "bgm": BGM_PIANO,
        "tts": "bhtl_ref",
        "speed": "0.91",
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


def _draw_vector_icon(
    draw: ImageDraw.ImageDraw,
    kind: str,
    cx: float,
    cy: float,
    size: float,
    color: tuple[int, int, int, int],
) -> None:
    """Draw crisp anti-aliased-looking geometric icons without relying on Windows font glyphs."""
    r = size * 0.5
    if kind == "heart":
        pts: list[tuple[float, float]] = []
        for i in range(28):
            t = (i / 28.0) * 2.0 * math.pi
            x = 16.0 * (math.sin(t) ** 3)
            y = 13.0 * math.cos(t) - 5.0 * math.cos(2.0 * t) - 2.0 * math.cos(3.0 * t) - math.cos(4.0 * t)
            pts.append((cx + (x / 17.0) * r, cy - (y / 17.0) * r + r * 0.06))
        draw.polygon(pts, fill=color)
    elif kind == "comment":
        bw, bh = r * 1.15, r * 0.85
        draw.rounded_rectangle(
            [cx - bw, cy - bh, cx + bw, cy + bh * 0.72],
            radius=max(3.0, r * 0.42),
            fill=color,
        )
        draw.polygon(
            [
                (cx - bw * 0.45, cy + bh * 0.58),
                (cx - bw * 0.05, cy + bh * 0.58),
                (cx - bw * 0.52, cy + bh * 1.12),
            ],
            fill=color,
        )
    elif kind == "star":
        pts = []
        for i in range(10):
            ang = -math.pi / 2.0 + i * (math.pi / 5.0)
            rad = r * 1.06 if i % 2 == 0 else r * 0.46
            pts.append((cx + rad * math.cos(ang), cy + rad * math.sin(ang)))
        draw.polygon(pts, fill=color)
    elif kind == "play":
        draw.polygon(
            [
                (cx - r * 0.55, cy - r * 0.82),
                (cx - r * 0.55, cy + r * 0.82),
                (cx + r * 0.85, cy),
            ],
            fill=color,
        )


def _draw_candlelight_outro_card(
    canvas: Image.Image,
    box: tuple[int, int, int, int],
    brand: str,
    prompt_text: str,
    accent: tuple[int, int, int],
    lang: str = "vi",
    link_target: str = "",
) -> None:
    """Draw the unified Candlelight Bò Outro Card onto a Pillow RGBA/RGB canvas (zero glare, tight auto-height)."""
    x0, y0, x1, y1 = box
    cw, max_ch = x1 - x0, y1 - y0
    base_rgba = canvas.convert("RGBA")
    ov = Image.new("RGBA", base_rgba.size, (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)

    f_kicker = load_font(20 if cw >= 780 else 18, bold=True, serif=False)
    f_prompt = load_font(34 if cw >= 780 else 30, bold=True, serif=True)
    f_pill = load_font(21 if cw >= 780 else 20, bold=True, serif=False)
    f_link = load_font(21 if cw >= 780 else 19, bold=True, serif=False)

    cream = (243, 234, 216, 255)
    amber = (232, 196, 120, 255)
    gold_soft = (253, 230, 138, 255)
    heart_red = (239, 108, 108, 255)
    cx = (x0 + x1) // 2

    # Pre-measure content so card wraps tightly around its contents with balanced vertical padding
    kicker_txt = clean_viewer_title(brand).upper()
    kb = od.textbbox((0, 0), kicker_txt, font=f_kicker)
    kicker_h = kb[3] - kb[1]

    lines = wrap_text(od, clean_viewer_title(prompt_text), f_prompt, cw - 80)[:3]
    line_step = int(f_prompt.size * 1.30)
    prompt_h = len(lines) * line_step

    pill_h = 54 if max_ch >= 420 else 50
    clean_target = clean_viewer_title(link_target, strip_style_tags=True)
    # Trim cleanly at em-dash / subtitle separator if too long so we never leave dangling words like "— Đời..."
    link_txt = ""
    if clean_target:
        prefix = "Full story: " if lang == "en" else "Nghe trọn tập: "
        max_link_w = cw - 128
        cand_target = clean_target
        if od.textbbox((0, 0), prefix + cand_target, font=f_link)[2] > max_link_w:
            for sep in (" — ", " - ", ": "):
                if sep in cand_target:
                    head = cand_target.split(sep, 1)[0].strip()
                    if len(head) >= 12 and od.textbbox((0, 0), prefix + head, font=f_link)[2] <= max_link_w:
                        cand_target = head
                        break
        link_txt = prefix + cand_target
        while len(cand_target) > 10 and od.textbbox((0, 0), link_txt, font=f_link)[2] > max_link_w:
            cand_target = cand_target.rsplit(" ", 1)[0].rstrip(" ,;:-—")
            link_txt = prefix + cand_target + "…"

    pad_top = 36
    gap_kicker = 22
    gap_pills = 28
    gap_link = 18
    link_h = 52 if link_txt else 0
    pad_bot = 36

    content_h = pad_top + kicker_h + gap_kicker + prompt_h + gap_pills + pill_h + (gap_link + link_h if link_txt else 0) + pad_bot
    card_h = min(max_ch, content_h)
    cy0 = y0 + (max_ch - card_h) // 2
    cy1 = cy0 + card_h

    # Warm charcoal card + soft amber hairline border
    od.rounded_rectangle(
        [x0, cy0, x1, cy1],
        radius=26,
        fill=(20, 16, 12, 240),
        outline=(*accent, 165),
        width=3,
    )

    # 1. Kicker
    cur_y = cy0 + pad_top
    od.text((cx - (kb[2] - kb[0]) // 2 - kb[0], cur_y - kb[1]), kicker_txt, fill=amber, font=f_kicker)
    cur_y += kicker_h + gap_kicker

    # 2. Prompt / calming message
    for ln in lines:
        lb = od.textbbox((0, 0), ln, font=f_prompt)
        od.text((cx - (lb[2] - lb[0]) // 2 - lb[0], cur_y), ln, fill=cream, font=f_prompt)
        cur_y += line_step
    cur_y += gap_pills

    # 3. Action Pills with crisp vector icons (zero font-glyph tofu!)
    actions = (
        [("heart", "Like", heart_red), ("comment", "Comment", amber), ("star", "Subscribe", gold_soft)]
        if lang == "en"
        else [("heart", "Thả tim", heart_red), ("comment", "Bình luận", amber), ("star", "Đăng ký", gold_soft)]
    )
    pill_gap = 16
    inner_w = cw - 76
    pill_w = (inner_w - pill_gap * 2) // 3
    icon_sz = 19
    icon_gap = 10
    for i, (icon_kind, label, icon_col) in enumerate(actions):
        px0 = x0 + 38 + i * (pill_w + pill_gap)
        px1 = px0 + pill_w
        od.rounded_rectangle(
            [px0, cur_y, px1, cur_y + pill_h],
            radius=999,
            fill=(*accent, 42),
            outline=(232, 196, 120, 180),
            width=2,
        )
        tb = od.textbbox((0, 0), label, font=f_pill)
        tw, th = tb[2] - tb[0], tb[3] - tb[1]
        group_w = icon_sz + icon_gap + tw
        gx0 = px0 + (pill_w - group_w) / 2.0
        _draw_vector_icon(od, icon_kind, gx0 + icon_sz / 2.0, cur_y + pill_h / 2.0, icon_sz, icon_col)
        od.text(
            (gx0 + icon_sz + icon_gap - tb[0], cur_y + (pill_h - th) / 2.0 - tb[1]),
            label,
            fill=cream,
            font=f_pill,
        )
    cur_y += pill_h

    # 4. Optional Link Target Bar (for 9:16 Companion Shorts pointing to Long Sleep episode)
    if link_txt:
        cur_y += gap_link
        lx0, lx1 = x0 + 38, x1 - 38
        od.rounded_rectangle(
            [lx0, cur_y, lx1, cur_y + link_h],
            radius=999,
            fill=(*accent, 58),
            outline=(232, 196, 120, 210),
            width=2,
        )
        ltb = od.textbbox((0, 0), link_txt, font=f_link)
        ltw, lth = ltb[2] - ltb[0], ltb[3] - ltb[1]
        p_icon_sz = 18
        p_gap = 10
        gw = p_icon_sz + p_gap + ltw
        gx0 = cx - gw / 2.0
        _draw_vector_icon(od, "play", gx0 + p_icon_sz / 2.0, cur_y + link_h / 2.0, p_icon_sz, gold_soft)
        od.text(
            (gx0 + p_icon_sz + p_gap - ltb[0], cur_y + (link_h - lth) / 2.0 - ltb[1]),
            link_txt,
            fill=gold_soft,
            font=f_link,
        )

    out = Image.alpha_composite(base_rgba, ov).convert("RGB")
    canvas.paste(out, (0, 0))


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
    is_outro: bool = False,
    lang: str = "vi",
) -> Path:
    """Create a calm, night-graded 1920x1080 museum sleep plate, pre-scaled to overscan_size for zero-scale fast crop."""
    W, H = 1920, 1080
    canvas = Image.new("RGB", (W, H), (14, 12, 10))
    brand_clean = clean_viewer_title(brand)
    chapter_clean = clean_viewer_title(chapter_label)
    headline_clean = clean_viewer_title(headline)
    caption_clean = clean_viewer_title(caption)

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

        # Layer 2: Calm museum-framed artwork (Left split half on Outro so Candlelight Card sits free on Right!)
        if is_outro:
            frame_left, frame_right = 112, 916
            frame_top, frame_bot = 175, 860
            max_fw = frame_right - frame_left
            max_fh = frame_bot - frame_top
            scale_fg = min(max_fw / sw, max_fh / sh)
            fw, fh = int(sw * scale_fg), int(sh * scale_fg)
            fx = frame_left + (max_fw - fw) // 2
            fy = frame_top + (max_fh - fh) // 2
        else:
            frame_top = 158
            frame_bot = 868
            max_fw = 1320
            max_fh = frame_bot - frame_top
            scale_fg = min(max_fw / sw, max_fh / sh)
            fw, fh = int(sw * scale_fg), int(sh * scale_fg)
            fx = (W - fw) // 2
            fy = frame_top + (max_fh - fh) // 2

        fg = src_im.resize((fw, fh), Image.Resampling.LANCZOS)
        fg = apply_night_grade(fg, dim_factor=dim_factor)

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

    # Right Split Candlelight Bò Outro Card on final chapter (zero artwork overlap!)
    if is_outro:
        outro_prompt = (
            "If this calm story helped you unwind tonight, stay connected for more peaceful journeys."
            if lang == "en"
            else "Nếu câu chuyện đêm nay giúp bạn dịu lại, đừng quên đồng hành cùng kênh."
        )
        _draw_candlelight_outro_card(
            canvas,
            box=(964, 225, 1796, 735),
            brand=brand_clean,
            prompt_text=outro_prompt,
            accent=accent,
            lang=lang,
        )

    draw = ImageDraw.Draw(canvas)
    f_brand = load_font(20, bold=True, serif=False)
    f_ch = load_font(22, bold=True, serif=False)
    f_title = load_font(44, bold=True, serif=True)
    f_cap = load_font(26, bold=False, serif=False)

    cream = tuple(int(c * (0.85 + 0.15 * dim_factor)) for c in (232, 222, 204))
    muted = tuple(int(c * (0.85 + 0.15 * dim_factor)) for c in (168, 156, 138))
    acc_dim = tuple(int(c * (0.82 + 0.18 * dim_factor)) for c in accent)

    draw.text((80, 52), brand_clean, fill=muted, font=f_brand)
    prog_txt = f"{step_idx + 1:02d} / {total_steps:02d}"
    pb = draw.textbbox((0, 0), prog_txt, font=f_brand)
    draw.text((W - 80 - (pb[2] - pb[0]), 52), prog_txt, fill=muted, font=f_brand)

    if chapter_clean:
        cb = draw.textbbox((0, 0), chapter_clean.upper(), font=f_ch)
        draw.text(((W - (cb[2] - cb[0])) // 2, 92), chapter_clean.upper(), fill=acc_dim, font=f_ch)

    title_lines = wrap_text(draw, headline_clean, f_title, W - 260)[:2]
    ty = 892
    for ln in title_lines:
        tb = draw.textbbox((0, 0), ln, font=f_title)
        draw.text(((W - (tb[2] - tb[0])) // 2, ty), ln, fill=cream, font=f_title)
        ty += 52

    if caption_clean:
        cap_lines = wrap_text(draw, caption_clean, f_cap, W - 340)[:1]
        for ln in cap_lines:
            cb2 = draw.textbbox((0, 0), ln, font=f_cap)
            draw.text(((W - (cb2[2] - cb2[0])) // 2, ty + 6), ln, fill=muted, font=f_cap)

    bar_w = int((W - 180) * ((step_idx + 1) / max(1, total_steps)))
    draw.rectangle([90, H - 36, W - 90, H - 32], fill=(44, 38, 32))
    draw.rectangle([90, H - 36, 90 + bar_w, H - 32], fill=acc_dim)

    if overscan_size and overscan_size != (W, H):
        canvas = canvas.resize(overscan_size, Image.Resampling.LANCZOS)

    canvas.save(out_png, quality=92)
    return out_png


def render_sleep_short_plate_9x16(
    out_png: Path,
    img_path: Path | None,
    brand: str,
    short_title: str,
    caption: str,
    accent: tuple[int, int, int],
    is_outro: bool = False,
    long_title: str = "",
    lang: str = "vi",
) -> Path:
    """Create a calm 1080x1920 vertical night-graded Sleep Companion Short plate (overscanned 1134x2016)."""
    W, H = 1080, 1920
    canvas = Image.new("RGB", (W, H), (14, 12, 10))
    brand_clean = clean_viewer_title(brand)
    title_clean = clean_viewer_title(short_title, strip_style_tags=True)
    caption_clean = clean_viewer_title(caption)

    if img_path and img_path.is_file():
        src_im = Image.open(img_path).convert("RGB")
        sw, sh = src_im.size
        scale_bg = max(W / sw, H / sh)
        bg = src_im.resize((int(sw * scale_bg), int(sh * scale_bg)), Image.Resampling.LANCZOS)
        bx = (bg.width - W) // 2
        by = (bg.height - H) // 2
        bg = bg.crop((bx, by, bx + W, by + H)).filter(ImageFilter.GaussianBlur(radius=36))
        bg = ImageEnhance.Brightness(bg).enhance(0.18)
        bg = ImageEnhance.Color(bg).enhance(0.65)
        canvas.paste(bg, (0, 0))

        # Keep artwork clear BELOW the Candlelight Outro Card on outro frames!
        if is_outro:
            frame_top, frame_bot = 885, 1510
        else:
            frame_top, frame_bot = 430, 1310
        max_fw = 960
        max_fh = frame_bot - frame_top
        scale_fg = min(max_fw / sw, max_fh / sh)
        fw, fh = int(sw * scale_fg), int(sh * scale_fg)
        fg = apply_night_grade(src_im.resize((fw, fh), Image.Resampling.LANCZOS), dim_factor=0.95)
        fx = (W - fw) // 2
        fy = frame_top + (max_fh - fh) // 2
        draw_bg = ImageDraw.Draw(canvas, "RGBA")
        draw_bg.rounded_rectangle(
            [fx - 10, fy - 10, fx + fw + 10, fy + fh + 10],
            radius=16,
            fill=(10, 8, 6, 215),
            outline=(*accent, 130),
            width=2,
        )
        canvas.paste(fg, (fx, fy))

    # Top editorial dark band (0..384px) + bottom dark band
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    od.rectangle([0, 0, W, 384], fill=(12, 9, 7, 218))
    od.line([(0, 384), (W, 384)], fill=(*accent, 165), width=3)
    od.rectangle([0, 1560, W, H], fill=(12, 9, 7, 224))
    od.line([(0, 1560), (W, 1560)], fill=(*accent, 130), width=2)
    canvas = Image.alpha_composite(canvas.convert("RGBA"), ov).convert("RGB")

    draw = ImageDraw.Draw(canvas)
    f_brand = load_font(22, bold=True, serif=False)
    f_title = load_font(44, bold=True, serif=True)
    f_cap = load_font(26, bold=False, serif=False)

    # Top 20% header (brand + pure Short title)
    bb = draw.textbbox((0, 0), brand_clean.upper(), font=f_brand)
    draw.text(((W - (bb[2] - bb[0])) // 2, 168), brand_clean.upper(), fill=accent, font=f_brand)
    t_lines = wrap_text(draw, title_clean, f_title, W - 120)[:2]
    ty = 222
    for ln in t_lines:
        tb = draw.textbbox((0, 0), ln, font=f_title)
        draw.text(((W - (tb[2] - tb[0])) // 2, ty), ln, fill=(243, 234, 216), font=f_title)
        ty += 54

    if is_outro:
        prompt = (
            "Drift deeper with the complete bedtime story on our channel."
            if lang == "en"
            else "Nghe trọn câu chuyện dịu êm để dễ chìm vào giấc ngủ."
        )
        _draw_candlelight_outro_card(
            canvas,
            box=(64, 424, W - 64, 836),
            brand=brand_clean,
            prompt_text=prompt,
            accent=accent,
            lang=lang,
            link_target=long_title,
        )
    elif caption_clean:
        c_lines = wrap_text(draw, caption_clean, f_cap, W - 140)[:2]
        cy = 1365
        for ln in c_lines:
            cb = draw.textbbox((0, 0), ln, font=f_cap)
            draw.text(((W - (cb[2] - cb[0])) // 2, cy), ln, fill=(214, 200, 178), font=f_cap)
            cy += 38

    draw_foot = ImageDraw.Draw(canvas)
    foot_txt = (
        "Full sleep story on channel" if lang == "en" else "Nghe trọn câu chuyện đêm khuya trên kênh"
    )
    fb = draw_foot.textbbox((0, 0), foot_txt, font=load_font(22, bold=False, serif=False))
    draw_foot.text(((W - (fb[2] - fb[0])) // 2, 1602), foot_txt, fill=(184, 168, 146), font=load_font(22, bold=False, serif=False))

    canvas = canvas.resize((1134, 2016), Image.Resampling.LANCZOS)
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

    # Top-left sleep badge (pixel-accurate vertical centering accounting for font ascender offset)
    pb = draw.textbbox((0, 0), sub_pill, font=f_pill)
    pw, ph = pb[2] - pb[0], pb[3] - pb[1]
    pill_x, pill_y = 64, 72
    pill_h = ph + 26
    pill_w = pw + 40
    draw.rounded_rectangle([pill_x, pill_y, pill_x + pill_w, pill_y + pill_h], radius=999, fill=accent)
    tx = pill_x + (pill_w - pw) // 2 - pb[0]
    ty = pill_y + (pill_h - ph) // 2 - pb[1]
    draw.text((tx, ty), sub_pill, fill=(18, 14, 10), font=f_pill)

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
    clean_stem: str,
) -> Path:
    # 1. Chapters.txt (zero internal IDs)
    chap_lines: list[str] = []
    cur = 0.0
    for idx, (b, dur) in enumerate(zip(beats, beat_durs)):
        label = clean_viewer_title(str(b.get("chapter") or b.get("kicker") or b.get("headline") or f"Phần {idx + 1}"))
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
    srt_path = out_dir / f"{clean_stem}.srt"
    srt_path.write_text("\n".join(srt_lines), encoding="utf-8")
    return srt_path


def render_sleep_companion_shorts(
    ep_dir: Path,
    data: dict[str, Any],
    beats: list[dict[str, Any]],
    beat_durs: list[float],
    voice_wav: Path,
    cfg: dict[str, Any],
    out_dir: Path,
    long_clean_title: str,
    fps: int = 15,
    max_shorts: int = 3,
) -> list[Path]:
    """Auto-slice & render 3-4 calm 9:16 Sleep Companion Shorts (ZERO re-TTS!) directly into outputs/shorts/."""
    import shutil

    shorts_dir = out_dir / "shorts"
    shorts_dir.mkdir(parents=True, exist_ok=True)
    tmp_dir = ep_dir / "generated" / "sleep_shorts_tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    # Compute cumulative beat start times
    starts: list[float] = []
    cur = 0.0
    for d in beat_durs:
        starts.append(cur)
        cur += d

    # Choose 3-4 evocative middle chapters (or honor explicit shortSlices[] if present)
    chosen_indices: list[int] = []
    explicit = data.get("shortSlices")
    if isinstance(explicit, list) and explicit:
        idx_by_id = {str(b.get("id") or ""): i for i, b in enumerate(beats)}
        for sl in explicit[:max_shorts]:
            sb = str(sl.get("startBeat") or "")
            if sb in idx_by_id:
                chosen_indices.append(idx_by_id[sb])
    if not chosen_indices:
        cands = [i for i in range(1, max(2, len(beats) - 1)) if 32.0 <= beat_durs[i] <= 80.0]
        if not cands:
            cands = list(range(1, max(2, len(beats) - 1)))
        if len(cands) <= max_shorts:
            chosen_indices = cands
        else:
            step = (len(cands) - 1) / float(max(1, max_shorts - 1))
            chosen_indices = [cands[int(round(k * step))] for k in range(max_shorts)]

    # Deduplicate while preserving order
    chosen_indices = list(dict.fromkeys(chosen_indices))
    rain_wav = ensure_cached_rain_loop()
    bgm_wav = cfg["bgm"]
    has_bgm = bgm_wav.is_file()
    outro_sec = 4.0
    built_paths: list[Path] = []

    print(f"[{ep_dir.name}] Building {len(chosen_indices)} Zero-re-TTS 9:16 Sleep Companion Shorts -> {shorts_dir}...", flush=True)
    for k, bi in enumerate(chosen_indices, 1):
        b = beats[bi]
        st_s = max(0.0, starts[bi])
        dur_s = min(68.0, max(25.0, beat_durs[bi]))
        en_s = st_s + dur_s
        total_short_s = dur_s + outro_sec

        short_title = clean_viewer_title(str(b.get("headline") or b.get("chapter") or long_clean_title), strip_style_tags=True)
        short_stem = clean_filename(short_title, max_len=82)
        rel_asset = b.get("asset_path") or (b.get("visualProps") or {}).get("src") or ""
        img_p = (STUDIO_PUBLIC / str(rel_asset).lstrip("/")) if rel_asset else None

        # 1. Zero-re-TTS audio slice + 4s gentle rain/piano outro fade
        raw_slice_wav = tmp_dir / f"s{k}_voice.wav"
        mix_short_wav = tmp_dir / f"s{k}_master.wav"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-ss", f"{st_s:.3f}", "-to", f"{en_s:.3f}",
                "-i", str(voice_wav),
                "-af", f"afade=t=in:st=0:d=0.14,afade=t=out:st={max(0.1, dur_s - 0.18):.3f}:d=0.18,apad=pad_dur={outro_sec:.2f}",
                "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
                str(raw_slice_wav),
            ],
            check=True,
        )
        fade_out_st = max(0.5, total_short_s - 3.5)
        if has_bgm:
            fc = (
                f"[0:a]lowpass=f=8500,highpass=f=75[v];"
                f"[1:a]atrim=0:{total_short_s:.2f},volume=-26dB,afade=t=in:st=0:d=1.2,afade=t=out:st={fade_out_st:.2f}:d=3.5[r];"
                f"[2:a]atrim=0:{total_short_s:.2f},aresample=48000,aformat=channel_layouts=stereo,lowpass=f=4500,volume=-30dB,afade=t=in:st=0:d=1.5,afade=t=out:st={fade_out_st:.2f}:d=3.5[b];"
                f"[v][r][b]amix=inputs=3:duration=first:normalize=0,loudnorm=I=-15:TP=-2.0:LRA=9[out]"
            )
            subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "error",
                    "-i", str(raw_slice_wav),
                    "-stream_loop", "-1", "-i", str(rain_wav),
                    "-stream_loop", "-1", "-i", str(bgm_wav),
                    "-filter_complex", fc, "-map", "[out]",
                    "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
                    str(mix_short_wav),
                ],
                check=True,
            )
        else:
            mix_short_wav = raw_slice_wav

        # 2. Render 9:16 Story Plate + 4s Candlelight Unified Bò Outro Plate
        story_png = tmp_dir / f"s{k}_story.png"
        outro_png = tmp_dir / f"s{k}_outro.png"
        caption_note = str(b.get("chapter") or b.get("source_credit") or "")
        render_sleep_short_plate_9x16(
            out_png=story_png,
            img_path=img_p,
            brand=cfg["brand"],
            short_title=short_title,
            caption=caption_note,
            accent=cfg["accent"],
            is_outro=False,
            lang=cfg["lang"],
        )
        render_sleep_short_plate_9x16(
            out_png=outro_png,
            img_path=img_p,
            brand=cfg["brand"],
            short_title=short_title,
            caption="",
            accent=cfg["accent"],
            is_outro=True,
            long_title=long_clean_title,
            lang=cfg["lang"],
        )

        # Save clean cover thumbnail
        thumb_path = shorts_dir / f"{short_stem} - thumb.png"
        Image.open(story_png).resize((1080, 1920), Image.Resampling.LANCZOS).save(thumb_path, quality=92)

        # 3. Render Story clip + Outro clip & concat smoothly
        story_mp4 = tmp_dir / f"s{k}_story.mp4"
        outro_mp4 = tmp_dir / f"s{k}_outro.mp4"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-loop", "1", "-framerate", str(fps), "-i", str(story_png),
                "-t", f"{dur_s:.3f}",
                "-vf", f"crop=1080:1920:x='(iw-ow)*t/{dur_s:.3f}':y='(ih-oh)/2',fade=t=in:st=0:d=0.8,fade=t=out:st={max(0.1, dur_s - 0.8):.2f}:d=0.8,format=yuv420p",
                "-c:v", "libx264", "-preset", "ultrafast", "-tune", "stillimage", "-crf", "22", "-r", str(fps),
                "-an", str(story_mp4),
            ],
            check=True,
        )
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-loop", "1", "-framerate", str(fps), "-i", str(outro_png),
                "-t", f"{outro_sec:.3f}",
                "-vf", f"crop=1080:1920:x='(iw-ow)/2':y='(ih-oh)/2',fade=t=in:st=0:d=0.7,fade=t=out:st={outro_sec - 0.7:.2f}:d=0.7,format=yuv420p",
                "-c:v", "libx264", "-preset", "ultrafast", "-tune", "stillimage", "-crf", "22", "-r", str(fps),
                "-an", str(outro_mp4),
            ],
            check=True,
        )
        list_txt = tmp_dir / f"s{k}_list.txt"
        list_txt.write_text(f"file '{story_mp4.as_posix()}'\nfile '{outro_mp4.as_posix()}'\n", encoding="utf-8")

        final_short_mp4 = shorts_dir / f"{short_stem}.mp4"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-f", "concat", "-safe", "0", "-i", str(list_txt),
                "-i", str(mix_short_wav),
                "-map", "0:v:0", "-map", "1:a:0",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                "-shortest", "-movflags", "+faststart",
                str(final_short_mp4),
            ],
            check=True,
        )

        # Clean ID-free publish metadata JSON
        meta = {
            "title": short_title,
            "channel": data.get("channel"),
            "format": "short",
            "duration_sec": round(total_short_s, 1),
            "full_episode_title": long_clean_title,
            "caption": (
                f"{short_title}\n\n"
                f"{'Listen to the full sleep story: ' if cfg['lang'] == 'en' else 'Nghe trọn tập: '}{long_clean_title}\n\n"
                f"{'#sleepstory #calm #shorts' if cfg['lang'] == 'en' else '#nghedengu #kechuyen #shorts'}"
            ),
            "pinned_comment": (
                f"Full story: \"{long_clean_title}\" — sleep well tonight!"
                if cfg["lang"] == "en"
                else f"Nghe trọn tập \"{long_clean_title}\" ngay trên kênh nhé! Chúc bạn ngủ ngon."
            ),
        }
        (shorts_dir / f"{short_stem}.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
        built_paths.append(final_short_mp4)
        print(f"  [SHORT {k}/{len(chosen_indices)}] {total_short_s:4.1f}s -> {final_short_mp4.name}", flush=True)

    shutil.rmtree(tmp_dir, ignore_errors=True)
    return built_paths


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
        is_outro=bool(job.get("is_outro")),
        lang=str(job.get("lang") or "vi"),
    )

    fade_d = min(1.4, dur * 0.22)
    fade_out_st = max(0.1, dur - fade_d)
    # Unique per-beat 2D golden-angle overscan trajectory (never repeats the same camera drift inside 1 video!)
    dur_safe = max(1.0, dur)
    if bool(job.get("is_outro")):
        # On 16:9 Outro split plates, use gentle vertical drift only so both halves stay cleanly framed.
        uy0, uy1 = (0.08, 0.92) if (idx % 2 == 0) else (0.92, 0.08)
        crop_expr = f"crop=1920:1080:x='(iw-ow)/2':y='(ih-oh)*({uy0:.3f}+({uy1 - uy0:.3f})*t/{dur_safe:.3f})'"
    else:
        angle = idx * 2.399963229728653  # Golden angle (rad): strictly unique drift vector per beat
        dx = 0.5 * math.cos(angle)
        dy = 0.5 * math.sin(angle)
        ux0, ux1 = 0.5 - dx, 0.5 + dx
        uy0, uy1 = 0.5 - dy, 0.5 + dy
        crop_expr = (
            f"crop=1920:1080:"
            f"x='(iw-ow)*({ux0:.4f}+({ux1 - ux0:.4f})*t/{dur_safe:.3f})':"
            f"y='(ih-oh)*({uy0:.4f}+({uy1 - uy0:.4f})*t/{dur_safe:.3f})'"
        )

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
    no_shorts: bool = False,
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

    zr_errors = validate_zero_repeat(data, ep_dir=ep_dir)
    if zr_errors:
        print(f"[ERR] ZERO-REPEAT QA FAILED for {slug} ({len(zr_errors)} issue(s)):", file=sys.stderr)
        for ze in zr_errors[:20]:
            print(f"  [REPEAT] {ze}", file=sys.stderr)
        return 1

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
    tail_sec = float(data.get("tailRainSec") or 18.0)
    print(f"[{slug}] Mixing night rain + soft ambient bed (-16 LUFS, tail={tail_sec:.0f}s)...", flush=True)
    total_audio_dur = mix_sleep_audio(voice_wav, cfg["bgm"], mixed_wav, tail_rain_sec=tail_sec)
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

    clean_title = clean_viewer_title(str(data.get("title") or slug))
    clean_stem = clean_filename(clean_title)
    srt_path = export_srt_and_chapters(ep_dir, beats, beat_durs, out_dir, clean_stem)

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
            "headline": str(b.get("headline") or clean_title),
            "caption": str((b.get("visualProps") or {}).get("caption") or b.get("source_credit") or ""),
            "accent": cfg["accent"],
            "total_steps": len(beats),
            "dim_factor": dim_factor,
            "is_outro": (idx == len(beats) - 1),
            "lang": cfg["lang"],
        })

    t_vid0 = time.time()
    n_vw = max(1, min(6, int(video_workers)))
    print(f"[PROGRESS stage=render_video pct=48] Rendering {len(beats)} night-graded sleep scenes ({total_audio_dur / 60:.1f} min @ {fps}fps)...", flush=True)
    clip_paths_by_idx: dict[int, str] = {}
    with ThreadPoolExecutor(max_workers=n_vw) as ex:
        for idx, clip_posix, dt in ex.map(_render_single_clip_job, jobs):
            clip_paths_by_idx[idx] = clip_posix
            print(f"  [{idx + 1:02d}/{len(beats):02d}] {beat_durs[idx]:5.1f}s clip rendered in {dt:4.1f}s", flush=True)
    t_vid = time.time() - t_vid0

    concat_lines = [f"file '{clip_paths_by_idx[i]}'" for i in range(len(beats))]
    concat_txt = gen_dir / "concat.txt"
    concat_txt.write_text("\n".join(concat_lines) + "\n", encoding="utf-8")

    # 5. Mux final 16:9 Sleep MP4 + Thumbnail + Publish Meta (pure video title — zero internal IDs!)
    out_mp4 = out_dir / f"{clean_stem}.mp4"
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

    thumb_png = out_dir / f"{clean_stem} - thumb.png"
    mins_lbl = f"NGHE ĐỂ NGỦ · {max(1, int(round(total_audio_dur / 60)))} PHÚT" if cfg["lang"] == "vi" else f"CALM SLEEP · {max(1, int(round(total_audio_dur / 60)))} MIN"
    render_sleep_thumbnail(
        out_png=thumb_png,
        img_path=first_img,
        big_hook=clean_viewer_title(str(data.get("thumbHook") or clean_title), strip_style_tags=True),
        sub_pill=mins_lbl,
        accent=cfg["accent"],
    )

    pub_meta = {
        "title": clean_title,
        "channel": ch,
        "format": "long",
        "duration_min": round(total_audio_dur / 60.0, 2),
        "description": (
            f"{clean_title}\n\n"
            f"{clean_viewer_title(str(data.get('subtitle') or ''))}\n\n"
            + (out_dir / "chapters.txt").read_text(encoding="utf-8")
        ),
        "pinned_comment": (
            "If this story helped you drift peacefully to sleep, please like and subscribe!"
            if cfg["lang"] == "en"
            else "Nếu câu chuyện đêm nay giúp bạn thư giãn và dễ ngủ hơn, hãy thả tim, bình luận và đăng ký kênh nhé!"
        ),
    }
    (out_dir / "publish_meta.json").write_text(json.dumps(pub_meta, ensure_ascii=False, indent=2), encoding="utf-8")

    # 6. Unified 1-Command Factory: Auto-generate 3-4 Zero-re-TTS 9:16 Sleep Companion Shorts!
    companion_shorts: list[Path] = []
    if not no_shorts:
        print(f"[PROGRESS stage=shorts pct=80] Rendering Zero-re-TTS 9:16 Sleep Companion Shorts...", flush=True)
        companion_shorts = render_sleep_companion_shorts(
            ep_dir=ep_dir,
            data=data,
            beats=beats,
            beat_durs=beat_durs,
            voice_wav=voice_wav,
            cfg=cfg,
            out_dir=out_dir,
            long_clean_title=clean_title,
            fps=fps,
            max_shorts=3,
        )

    # Automated Sleep QA Gate: verify MP4 streams, duration >= 15m, thumb, srt, chapters
    qa_errors: list[str] = []
    if not out_mp4.is_file() or out_mp4.stat().st_size < 1_000_000:
        qa_errors.append("Output MP4 missing or < 1MB")
    else:
        probe_raw = subprocess.check_output(
            [
                "ffprobe", "-v", "error",
                "-show_entries", "format=duration:stream=codec_type,width,height,channels",
                "-of", "json", str(out_mp4),
            ],
            text=True,
        )
        pinfo = json.loads(probe_raw)
        dur_v = float((pinfo.get("format") or {}).get("duration") or 0.0)
        streams = pinfo.get("streams") or []
        v_s = next((s for s in streams if s.get("codec_type") == "video"), None)
        a_s = next((s for s in streams if s.get("codec_type") == "audio"), None)
        if not v_s or int(v_s.get("width", 0)) != 1920 or int(v_s.get("height", 0)) != 1080:
            qa_errors.append(f"Invalid video stream: {v_s}")
        if not a_s or int(a_s.get("channels", 0)) != 2:
            qa_errors.append(f"Invalid stereo audio stream: {a_s}")
        if dur_v < 15.0 * 60.0:
            qa_errors.append(f"Duration {dur_v / 60:.2f} min is under 15.0 min Sleep standard")
    for req_p in [thumb_png, srt_path, out_dir / "chapters.txt", out_dir / "publish_meta.json"]:
        if not req_p.is_file() or req_p.stat().st_size < 50:
            qa_errors.append(f"Missing or empty deliverable: {req_p.name}")

    # Auto-clean heavy temporary intermediates (~400MB/ep) + legacy slug duplicates so disk stays lean!
    import shutil
    if out_mp4.is_file() and out_mp4.stat().st_size > 5_000_000:
        for legacy_name in (f"{slug}-sleep-16x9.mp4", f"{slug}-sleep-thumb.png", f"{slug}-sleep.srt"):
            leg = out_dir / legacy_name
            if leg.is_file() and leg.resolve() != out_mp4.resolve():
                leg.unlink(missing_ok=True)
    for tmp_item in [clips_dir, mixed_wav]:
        if tmp_item.is_dir():
            shutil.rmtree(tmp_item, ignore_errors=True)
        elif tmp_item.is_file():
            tmp_item.unlink(missing_ok=True)
    for png in gen_dir.glob("plate_*.png"):
        png.unlink(missing_ok=True)

    t_all = time.time() - t_total0
    qa_status = "QA PASS" if not qa_errors else f"QA WARN: {'; '.join(qa_errors)}"
    print(
        f"SLEEP RENDER COMPLETE: {out_mp4} ({total_audio_dur / 60:.2f} min, +{len(companion_shorts)} Companion Shorts) | {qa_status} | "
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
        out_ep = ep_dir / "outputs"
        ep_meta = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
        clean_stem = clean_filename(clean_viewer_title(str(ep_meta.get("title") or sl)))
        cands = [out_ep / f"{clean_stem}.mp4", out_ep / f"{sl}-sleep-16x9.mp4"] + sorted(out_ep.glob("*.mp4"))
        mp4 = next((c for c in cands if c.is_file()), out_ep / f"{clean_stem}.mp4")
        if not mp4.is_file():
            print(f"[ERR] Missing rendered sleep episode under: {out_ep}")
            return 2
        dur_str = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(mp4)],
            text=True,
        ).strip()
        dur = float(dur_str or 0.0)
        chap_lines.append(f"{format_chapter_ts(cur_sec)} Tập {idx}: {clean_viewer_title(str(ep_meta.get('title') or sl))}")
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
    ap.add_argument("--no-shorts", action="store_true", help="Skip auto-generating Zero-re-TTS 9:16 Sleep Companion Shorts into outputs/shorts/")
    ap.add_argument("--compile", nargs="+", help="List of rendered sleep slugs to merge into a 60-120 min compilation")
    ap.add_argument("--out-slug", default="sleep-compilation-01", help="Output slug for --compile mode")
    ap.add_argument("--force", action="store_true", help="Override active multi-machine lock or already-published block")
    ap.add_argument("--no-ledger", action="store_true", help="Emergency offline escape hatch: skip Supabase production ledger check-in")
    args = ap.parse_args()

    if args.compile:
        return compile_sleep_episodes(args.compile, args.out_slug)
    if not args.slug:
        ap.print_help()
        return 2

    from production_ledger import canonical_episode_id, production_guard

    ep_dir = resolve_episode_dir(args.slug)
    ep_json = ep_dir / "episode.json"
    ep_meta = json.loads(ep_json.read_text(encoding="utf-8")) if ep_json.is_file() else {}
    ep_canon = canonical_episode_id(str(ep_meta.get("id") or ep_dir.name), ep_dir=ep_dir)
    rel_ep = ep_json.relative_to(ROOT).as_posix() if ep_json.is_file() and ep_json.is_relative_to(ROOT) else str(ep_json)
    with production_guard(
        ep_canon,
        "render",
        channel=str(ep_meta.get("channel") or ep_dir.parent.parent.name),
        format_type="longform",
        title=str(ep_meta.get("title") or ep_dir.name),
        slug=ep_dir.name,
        script_git_path=rel_ep,
        force=args.force,
        disabled=args.no_ledger,
    ) as _checkin:
        rc = render_single_sleep_episode(
            args.slug,
            skip_tts=args.skip_tts,
            tts_override=args.tts,
            tts_workers=args.tts_workers,
            video_workers=args.video_workers,
            fps=args.fps,
            no_shorts=args.no_shorts,
        )
        if rc == 0:
            _checkin["new_status"] = "qa_review"
            _checkin["note"] = "Sleep Mode v2 rendered"
        return rc


if __name__ == "__main__":
    raise SystemExit(main())
