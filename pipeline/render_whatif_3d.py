#!/usr/bin/env python3
"""What If 3D Renderer — Powered by bndrwe/bob v1.4 3D Physics Engine + VieNeu-TTS + FFmpeg.

Renders vertical 9:16 (1080x1920) or horizontal 16:9 (1920x1080) 3D simulation episodes:
  1. Checks into Supabase Production Ledger (`production_guard`) to prevent 2-machine collisions.
  2. Synthesizes crisp Vietnamese narration per beat via VieNeu-TTS v3 Turbo (`Hải Đăng`).
  3. Renders each beat's bespoke `.pipe` 3D scene in `bob` (`--fast` or raytraced) matched to exact beat duration.
  4. Composites broadcast-grade HUD overlay (brand pill, telemetry stat, headline, readable Vietnamese subtitles,
     progress bar) + 3.5s branded Like/Comment/Subscribe Outro card + -14 LUFS audio mix.
  5. Exports clean-titled MP4 (zero internal IDs), thumbnail PNG, and `publish_meta.json`.

Usage:
  python pipeline/render_whatif_3d.py ep/what-if-3d/short/wi-s01-trai-dat-ngung-quay-1-giay/episode.json
  python pipeline/render_whatif_3d.py <episode.json> --skip-tts --fps 20 --render-scale 0.5
"""
from __future__ import annotations

import argparse
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time
import wave
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image, ImageDraw, ImageFont

if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
if hasattr(sys.stderr, "reconfigure"):
    try:
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

ROOT = Path(__file__).resolve().parent.parent
PIPELINE_DIR = ROOT / "pipeline"
sys.path.insert(0, str(PIPELINE_DIR))

from production_ledger import canonical_episode_id, production_guard
from title_sanitizer import clean_filename, clean_viewer_title


def find_bob_exe() -> Path:
    found = shutil.which("bob")
    if found:
        return Path(found)
    cand = Path.home() / ".local" / "bin" / "bob.exe"
    if cand.is_file():
        return cand
    raise FileNotFoundError(
        "Không tìm thấy `bob.exe`. Cài từ https://github.com/bndrwe/bob/releases vào ~/.local/bin/bob.exe"
    )


def load_font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont:
    candidates = (
        [
            "C:/Windows/Fonts/segoeuib.ttf",
            "C:/Windows/Fonts/arialbd.ttf",
            "C:/Windows/Fonts/calibrib.ttf",
        ]
        if bold
        else [
            "C:/Windows/Fonts/segoeui.ttf",
            "C:/Windows/Fonts/arial.ttf",
            "C:/Windows/Fonts/calibri.ttf",
        ]
    )
    for c in candidates:
        if Path(c).is_file():
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_w: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    cur = ""
    for w in words:
        test = f"{cur} {w}".strip()
        bbox = draw.textbbox((0, 0), test, font=font)
        if bbox[2] - bbox[0] <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def read_wav_duration(path: Path) -> float:
    with wave.open(str(path), "rb") as wf:
        return wf.getnframes() / float(wf.getframerate())


def split_clean_vi_chunks(text: str, max_chars: int = 128) -> list[str]:
    """Split Vietnamese narration only at natural sentence/comma boundaries; never mid-phrase or leaving 1-2 word orphans."""
    sents = [s.strip() for s in re.split(r"(?<=[.!?…])\s+", text.strip()) if s.strip()]
    out: list[str] = []
    for s in sents:
        if len(s) <= max_chars:
            out.append(s)
            continue
        # Try splitting at comma/semicolon/colon near the middle
        clauses = [c.strip() for c in re.split(r"(?<=[,;:])\s+", s) if c.strip()]
        if len(clauses) > 1:
            buf = ""
            for c in clauses:
                cand = f"{buf} {c}".strip() if buf else c
                if len(cand) <= max_chars or not buf:
                    buf = cand
                else:
                    out.append(buf)
                    buf = c
            if buf:
                if len(buf.split()) <= 3 and out:
                    out[-1] = f"{out[-1]} {buf}"
                else:
                    out.append(buf)
        else:
            out.append(s)
    return out or [text.strip()]


def synthesize_beats_vieneu(
    beats: list[dict[str, Any]],
    audio_dir: Path,
    *,
    voice_name: str = "Hải Đăng",
    speed: float = 1.10,
    pitch: float = 1.015,
    precision: str = "int8",
    skip_tts: bool = False,
) -> tuple[list[Path], list[float], list[list[dict[str, Any]]]]:
    """Synthesize per-beat narration WAVs (48kHz mono) + exact sentence timings via VieNeu-TTS."""
    import tts_vieneu as tv

    audio_dir.mkdir(parents=True, exist_ok=True)
    beat_wavs: list[Path] = []
    beat_durs: list[float] = []
    beat_subs: list[list[dict[str, Any]]] = []

    if skip_tts and all(
        (audio_dir / f"{b['id']}.wav").is_file() and (audio_dir / f"{b['id']}.meta.json").is_file()
        for b in beats
    ):
        for b in beats:
            wp = audio_dir / f"{b['id']}.wav"
            mp = audio_dir / f"{b['id']}.meta.json"
            meta = json.loads(mp.read_text(encoding="utf-8"))
            if meta.get("narration") == str(b.get("narration") or "").strip():
                beat_wavs.append(wp)
                beat_durs.append(read_wav_duration(wp))
                beat_subs.append(meta.get("subs") or [])
            else:
                beat_wavs.clear()
                beat_durs.clear()
                beat_subs.clear()
                break
        if len(beat_wavs) == len(beats):
            print(f"[what-if-3d] Reusing {len(beat_wavs)} cached beat WAVs ({sum(beat_durs):.1f}s)", flush=True)
            return beat_wavs, beat_durs, beat_subs

    from vieneu import Vieneu

    t0 = time.time()
    tts = Vieneu(precision=precision)
    sr_in = int(getattr(tts, "sample_rate", 48000) or 48000)
    voice_obj = tts.get_preset_voice(voice_name) if hasattr(tts, "get_preset_voice") else voice_name
    print(f"[what-if-3d] Loaded VieNeu-TTS ({precision}, {sr_in}Hz) + voice '{voice_name}' in {time.time() - t0:.1f}s", flush=True)

    sr_out = 48000
    tempo = max(0.55, min(1.85, speed / pitch))
    af = f"highpass=f=75,lowpass=f=11000,asetrate={sr_in}*{pitch:.4f},aresample={sr_out},atempo={tempo:.4f}"

    for idx, b in enumerate(beats, 1):
        bid = str(b["id"])
        text = str(b.get("narration") or "").strip()
        out_wav = audio_dir / f"{bid}.wav"
        meta_json = audio_dir / f"{bid}.meta.json"
        if skip_tts and out_wav.is_file() and meta_json.is_file():
            try:
                old_m = json.loads(meta_json.read_text(encoding="utf-8"))
                if old_m.get("narration") == text or (old_m.get("narration") is None and bid != "b02"):
                    dur = read_wav_duration(out_wav)
                    beat_wavs.append(out_wav)
                    beat_durs.append(dur)
                    beat_subs.append(old_m.get("subs") or [])
                    print(f"  [{idx:02d}/{len(beats):02d}] {bid}: REUSED {dur:.2f}s", flush=True)
                    continue
            except Exception:
                pass

        # Split only at natural sentence/comma boundaries so compound words like "âm thanh" NEVER split
        raw_chunks = split_clean_vi_chunks(text, max_chars=128)

        lead_pad = 0.12
        tail_pad = 0.28
        gap_s = 0.18
        processed_parts: list[np.ndarray] = [np.zeros(int(sr_out * lead_pad), dtype=np.float32)]
        subs: list[dict[str, Any]] = []
        cursor = lead_pad

        for ci, s_txt in enumerate(raw_chunks):
            audio = tts.infer(text=s_txt, voice=voice_obj, temperature=0.52, silence_p=0.08)
            arr = tv.trim_edges(audio, sr_in)
            raw_seg = audio_dir / f"{bid}_seg{ci}_raw.wav"
            dsp_seg = audio_dir / f"{bid}_seg{ci}_dsp.wav"
            pcm = np.clip(np.round(arr * 32767.0), -32768, 32767).astype(np.int16)
            with wave.open(str(raw_seg), "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(sr_in)
                wf.writeframes(pcm.tobytes())
            subprocess.run(
                ["ffmpeg", "-y", "-v", "error", "-i", str(raw_seg), "-af", af, "-ar", str(sr_out), "-ac", "1", "-c:a", "pcm_s16le", str(dsp_seg)],
                check=True,
            )
            with wave.open(str(dsp_seg), "rb") as wf:
                dsp_arr = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
            raw_seg.unlink(missing_ok=True)
            dsp_seg.unlink(missing_ok=True)

            seg_dur = len(dsp_arr) / float(sr_out)
            subs.append({
                "start": round(cursor, 3),
                "end": round(cursor + seg_dur + (gap_s * 0.8 if ci < len(raw_chunks) - 1 else tail_pad), 3),
                "text": s_txt,
            })
            processed_parts.append(dsp_arr)
            cursor += seg_dur
            if ci < len(raw_chunks) - 1:
                processed_parts.append(np.zeros(int(sr_out * gap_s), dtype=np.float32))
                cursor += gap_s

        processed_parts.append(np.zeros(int(sr_out * tail_pad), dtype=np.float32))
        merged = np.concatenate(processed_parts)
        pcm_out = np.clip(np.round(merged * 32767.0), -32768, 32767).astype(np.int16)
        with wave.open(str(out_wav), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr_out)
            wf.writeframes(pcm_out.tobytes())

        dur = read_wav_duration(out_wav)
        if subs:
            subs[0]["start"] = 0.0
            subs[-1]["end"] = round(dur, 3)
        meta_json.write_text(
            json.dumps({"duration": round(dur, 3), "narration": text, "subs": subs}, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

        beat_wavs.append(out_wav)
        beat_durs.append(dur)
        beat_subs.append(subs)
        print(f"  [{idx:02d}/{len(beats):02d}] {bid}: {dur:.2f}s ({len(subs)} subs) | {text[:64]}", flush=True)

    return beat_wavs, beat_durs, beat_subs


def make_sci_fi_bed(
    total_sec: float,
    out_wav: Path,
    beat_starts: list[float],
    beat_sfx_cues: list[str] | None = None,
) -> Path:
    """Synthesize a clean, subtle cinematic ambient pulse + soft beat-transition whooshes + optional per-beat ambience cues."""
    sr = 48000
    n = int(round(total_sec * sr))
    t = np.linspace(0.0, total_sec, n, endpoint=False, dtype=np.float64)

    # Subtle dark ambient pad (D2 + A2 + F3 warm fifths with slow breathing envelope)
    lfo = 0.72 + 0.28 * np.sin(2.0 * np.pi * 0.14 * t)
    pad = (
        0.45 * np.sin(2.0 * np.pi * 73.42 * t)
        + 0.30 * np.sin(2.0 * np.pi * 110.00 * t)
        + 0.18 * np.sin(2.0 * np.pi * 146.83 * t)
        + 0.10 * np.sin(2.0 * np.pi * 220.00 * t)
    ) * lfo * 0.052

    # Soft filtered whoosh / sub-thump at every beat change
    rng = np.random.default_rng(42)
    sfx = np.zeros(n, dtype=np.float64)
    for st in beat_starts[1:]:
        c = int(st * sr)
        wlen = int(0.32 * sr)
        i0 = max(0, c - wlen // 2)
        i1 = min(n, i0 + wlen)
        if i1 <= i0:
            continue
        tt = np.linspace(0.0, 1.0, i1 - i0)
        env = np.sin(np.pi * tt) ** 2
        # Low sub-boom sweep (95Hz -> 42Hz) + tiny air shimmer
        freq = 95.0 - 53.0 * tt
        phase = 2.0 * np.pi * np.cumsum(freq) / sr
        boom = 0.15 * np.sin(phase) * env
        air = 0.022 * rng.standard_normal(i1 - i0) * env
        sfx[i0:i1] += boom + air

    # Optional subtle procedural ambience layer per beat
    if beat_sfx_cues and beat_starts:
        def _smooth_noise(length: int, alpha: float, seed: int) -> np.ndarray:
            local_rng = np.random.default_rng(seed)
            raw = local_rng.standard_normal(length)
            # Fast vectorized moving-average low-pass for smooth rumble / surf / wind texture
            win = max(3, int(round(1.0 / max(1e-4, alpha))))
            kernel = np.ones(win, dtype=np.float64) / float(win)
            smoothed = np.convolve(raw, kernel, mode="same")
            mx = float(np.max(np.abs(smoothed))) or 1.0
            return smoothed / mx

        for idx, cue_raw in enumerate(beat_sfx_cues):
            cue = (cue_raw or "").strip().lower()
            if not cue or idx >= len(beat_starts):
                continue
            i0 = max(0, int(round(beat_starts[idx] * sr)))
            end_t = beat_starts[idx + 1] if idx + 1 < len(beat_starts) else total_sec
            i1 = min(n, int(round(end_t * sr)))
            seg_n = i1 - i0
            if seg_n < sr // 4:
                continue
            lt = np.linspace(0.0, seg_n / float(sr), seg_n, endpoint=False, dtype=np.float64)
            # Smooth fade in/out to avoid transition clicks
            fade = min(seg_n // 3, int(0.65 * sr))
            win_env = np.ones(seg_n, dtype=np.float64)
            if fade > 1:
                win_env[:fade] = np.linspace(0.0, 1.0, fade) ** 1.5
                win_env[-fade:] = np.linspace(1.0, 0.0, fade) ** 1.5

            layer = np.zeros(seg_n, dtype=np.float64)
            if cue == "asteroid_rumble":
                sub = (0.55 * np.sin(2.0 * np.pi * (34.0 + 3.5 * np.sin(2.0 * np.pi * 0.18 * lt)) * lt)
                       + 0.45 * np.sin(2.0 * np.pi * 51.0 * lt))
                rumble_n = _smooth_noise(seg_n, 0.0025, 100 + idx)
                layer = (0.042 * sub + 0.048 * rumble_n) * (0.75 + 0.25 * np.sin(2.0 * np.pi * 0.23 * lt))
            elif cue == "ocean_roar":
                surf_lo = _smooth_noise(seg_n, 0.006, 200 + idx)
                surf_mid = _smooth_noise(seg_n, 0.025, 250 + idx) - _smooth_noise(seg_n, 0.004, 260 + idx)
                swell = 0.55 + 0.45 * np.sin(2.0 * np.pi * 0.28 * lt + idx)
                layer = (0.052 * surf_lo + 0.026 * surf_mid) * swell
            elif cue == "firestorm_wind":
                wind = _smooth_noise(seg_n, 0.018, 300 + idx) - _smooth_noise(seg_n, 0.003, 310 + idx)
                howl_f = 165.0 + 48.0 * np.sin(2.0 * np.pi * 0.22 * lt)
                howl = np.sin(2.0 * np.pi * np.cumsum(howl_f) / sr)
                gust = 0.50 + 0.50 * np.sin(2.0 * np.pi * 0.34 * lt + 0.7)
                # Tiny sparse heat crackles
                crackle_rng = np.random.default_rng(320 + idx)
                crackle = np.zeros(seg_n, dtype=np.float64)
                n_pops = max(4, int((seg_n / sr) * 2.5))
                pop_idx = crackle_rng.integers(0, max(1, seg_n - 80), size=n_pops)
                for p in pop_idx:
                    crackle[p : p + 40] += crackle_rng.uniform(0.015, 0.04) * np.exp(-np.linspace(0, 5, 40))
                layer = (0.038 * wind + 0.014 * howl) * gust + crackle
            elif cue == "ice_crack":
                shimmer = (0.5 * np.sin(2.0 * np.pi * 587.33 * lt) + 0.5 * np.sin(2.0 * np.pi * 880.0 * lt)) * (
                    0.5 + 0.5 * np.sin(2.0 * np.pi * 0.35 * lt)
                )
                cold_air = _smooth_noise(seg_n, 0.012, 400 + idx)
                cracks = np.zeros(seg_n, dtype=np.float64)
                cr_rng = np.random.default_rng(420 + idx)
                n_cr = max(2, int((seg_n / sr) * 0.7))
                for p in cr_rng.integers(int(0.4 * sr), max(int(0.5 * sr), seg_n - int(0.25 * sr)), size=n_cr):
                    clen = min(int(0.18 * sr), seg_n - p)
                    ctt = np.linspace(0.0, clen / float(sr), clen, endpoint=False)
                    burst = cr_rng.standard_normal(clen) * np.exp(-ctt * 28.0)
                    snap = np.sin(2.0 * np.pi * (1400.0 - 900.0 * ctt / 0.18) * ctt) * np.exp(-ctt * 36.0)
                    cracks[p : p + clen] += 0.045 * burst + 0.055 * snap
                layer = 0.014 * shimmer + 0.022 * cold_air + cracks
            elif cue == "space_pulse":
                # Slow deep sonar-like heartbeat pulse every ~2.1s
                period = 2.1
                phase_p = np.mod(lt, period)
                pulse_env = np.exp(-phase_p * 3.8)
                pulse = np.sin(2.0 * np.pi * 65.41 * lt) * pulse_env
                ping_env = np.exp(-np.mod(lt + 0.9, period * 2.0) * 5.2)
                ping = np.sin(2.0 * np.pi * 523.25 * lt) * ping_env
                layer = 0.048 * pulse + 0.012 * ping

            sfx[i0:i1] += layer * win_env

    mix = pad + sfx
    # Gentle fade in/out
    fi = min(n, int(1.0 * sr))
    fo = min(n, int(1.5 * sr))
    mix[:fi] *= np.linspace(0.0, 1.0, fi)
    mix[-fo:] *= np.linspace(1.0, 0.0, fo)
    pcm = np.clip(np.round(mix * 32767.0), -32768, 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    return out_wav


def render_hud_overlay_png(
    out_png: Path,
    *,
    width: int,
    height: int,
    brand: str,
    kicker: str,
    headline: str,
    stat: str,
    narration: str,
    progress: float,
) -> Path:
    """Render crisp transparent RGBA HUD overlay (top glass header + bottom kinetic subtitle card)."""
    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    is_short = height > width

    if not is_short:
        # 16:9 Cinema Documentary framing: ultra-clean top edge & compact bottom-center bar (>80% viewport clear)
        top_h = int(height * 0.16)
        bot_h = int(height * 0.16)
        for y in range(top_h):
            alpha = int(148 * ((1.0 - y / float(top_h)) ** 1.55))
            draw.line([(0, y), (width, y)], fill=(6, 10, 20, alpha))
        for y in range(height - bot_h, height):
            p = (y - (height - bot_h)) / float(bot_h)
            alpha = int(165 * (p ** 1.45))
            draw.line([(0, y), (width, y)], fill=(6, 10, 20, alpha))

        pad_x = 56
        top_y = 26
        bh = 38
        f_badge = load_font(17, bold=True)
        f_stat = load_font(17, bold=True)
        f_kick = load_font(15, bold=True)
        f_head = load_font(30, bold=True)
        f_sub = load_font(25, bold=True)

        # Compact top-left glass brand badge
        b_txt = f"●  {brand.upper()}"
        bb = draw.textbbox((0, 0), b_txt, font=f_badge)
        bw = (bb[2] - bb[0]) + 34
        draw.rounded_rectangle(
            [pad_x, top_y, pad_x + bw, top_y + bh],
            radius=19,
            fill=(10, 18, 34, 178),
            outline=(56, 189, 248, 190),
            width=2,
        )
        draw.text((pad_x + 15, top_y + 8), "●", font=f_badge, fill=(34, 211, 238, 255))
        draw.text((pad_x + 36, top_y + 8), brand.upper(), font=f_badge, fill=(241, 245, 249, 255))

        # Compact top-right orange telemetry pill
        if stat:
            sb = draw.textbbox((0, 0), stat, font=f_stat)
            sw = (sb[2] - sb[0]) + 32
            sx = width - pad_x - sw
            draw.rounded_rectangle(
                [sx, top_y, sx + sw, top_y + bh],
                radius=19,
                fill=(234, 88, 12, 215),
                outline=(255, 237, 213, 185),
                width=2,
            )
            draw.text((sx + 16, top_y + 8), stat, font=f_stat, fill=(255, 255, 255, 255))

        # Clean top-left small kicker + single-line headline tucked tightly near top
        hl_y = top_y + bh + 10
        if kicker:
            draw.text((pad_x + 3, hl_y + 1), kicker.upper(), font=f_kick, fill=(0, 0, 0, 170))
            draw.text((pad_x + 2, hl_y), kicker.upper(), font=f_kick, fill=(56, 189, 248, 245))
            hl_y += 22

        hl_max_w = int(width * 0.78)
        hl_txt = headline.strip()
        while hl_txt and draw.textbbox((0, 0), hl_txt, font=f_head)[2] > hl_max_w:
            if " " not in hl_txt:
                hl_txt = hl_txt[:-2]
                break
            hl_txt = hl_txt.rsplit(" ", 1)[0].rstrip(" ,;:-") + "…"
        draw.text((pad_x + 2, hl_y + 2), hl_txt, font=f_head, fill=(0, 0, 0, 185))
        draw.text((pad_x, hl_y), hl_txt, font=f_head, fill=(255, 255, 255, 255))

        # Clean bottom-center translucent caption bar (1-2 lines max, generous width)
        cap_max_w = min(1500, width - 220)
        sub_lines = wrap_text(draw, narration, f_sub, cap_max_w - 56)[:2]
        line_h = 33
        longest = max((draw.textbbox((0, 0), ln, font=f_sub)[2] for ln in sub_lines), default=420)
        box_w = min(cap_max_w, max(480, longest + 56))
        box_h = len(sub_lines) * line_h + 24
        box_x0 = (width - box_w) // 2
        box_x1 = box_x0 + box_w
        box_bottom = height - 24
        box_top = box_bottom - box_h
        draw.rounded_rectangle(
            [box_x0, box_top, box_x1, box_bottom],
            radius=16,
            fill=(8, 13, 24, 182),
            outline=(56, 189, 248, 120),
            width=2,
        )
        sy = box_top + 11
        for line in sub_lines:
            lb = draw.textbbox((0, 0), line, font=f_sub)
            lw = lb[2] - lb[0]
            draw.text(((width - lw) // 2, sy), line, font=f_sub, fill=(248, 250, 252, 255))
            sy += line_h

        # Sleek thin bottom progress bar
        bar_y = height - 7
        draw.rectangle([0, bar_y, width, height], fill=(15, 23, 42, 160))
        draw.rectangle([0, bar_y, int(width * max(0.015, min(1.0, progress))), height], fill=(6, 182, 212, 245))

        img.save(out_png)
        return out_png

    # 9:16 Vertical Shorts layout (unchanged)
    top_h = int(height * 0.24)
    bot_h = int(height * 0.27)
    for y in range(top_h):
        alpha = int(195 * ((1.0 - y / float(top_h)) ** 1.4))
        draw.line([(0, y), (width, y)], fill=(8, 13, 24, alpha))
    for y in range(height - bot_h, height):
        p = (y - (height - bot_h)) / float(bot_h)
        alpha = int(215 * (p ** 1.25))
        draw.line([(0, y), (width, y)], fill=(8, 13, 24, alpha))

    pad_x = 56
    top_y = 74

    # Top row: Brand pill (left) + Telemetry stat pill (right)
    f_badge = load_font(26, bold=True)
    f_stat = load_font(26, bold=True)
    f_head = load_font(54, bold=True)
    f_sub = load_font(38, bold=True)

    # Brand badge
    b_txt = f"●  {brand.upper()}"
    bb = draw.textbbox((0, 0), b_txt, font=f_badge)
    bw = (bb[2] - bb[0]) + 44
    bh = 52
    draw.rounded_rectangle([pad_x, top_y, pad_x + bw, top_y + bh], radius=26, fill=(10, 20, 38, 220), outline=(6, 182, 212, 235), width=3)
    draw.text((pad_x + 22, top_y + 10), "●", font=f_badge, fill=(6, 182, 212, 255))
    draw.text((pad_x + 50, top_y + 10), brand.upper(), font=f_badge, fill=(248, 250, 252, 255))

    # Stat pill (right)
    if stat:
        sb = draw.textbbox((0, 0), stat, font=f_stat)
        sw = (sb[2] - sb[0]) + 42
        sx = width - pad_x - sw
        draw.rounded_rectangle([sx, top_y, sx + sw, top_y + bh], radius=26, fill=(249, 115, 22, 230), outline=(255, 237, 213, 220), width=2)
        draw.text((sx + 21, top_y + 10), stat, font=f_stat, fill=(255, 255, 255, 255))

    # Headline under pills
    hl_y = top_y + bh + 22
    if kicker:
        f_kick = load_font(24, bold=True)
        draw.text((pad_x + 4, hl_y), kicker.upper(), font=f_kick, fill=(56, 189, 248, 255))
        hl_y += 34

    hl_lines = wrap_text(draw, headline, f_head, width - pad_x * 2)[:2]
    for line in hl_lines:
        # Soft drop shadow + crisp white text
        draw.text((pad_x + 3, hl_y + 3), line, font=f_head, fill=(0, 0, 0, 200))
        draw.text((pad_x, hl_y), line, font=f_head, fill=(255, 255, 255, 255))
        hl_y += 64

    # Bottom subtitle box (clean, readable, generous safe margin above Shorts UI)
    sub_lines = wrap_text(draw, narration, f_sub, width - pad_x * 2 - 48)[:3]
    line_h = 50
    box_h = len(sub_lines) * line_h + 38
    box_bottom = height - 210
    box_top = box_bottom - box_h
    draw.rounded_rectangle(
        [pad_x, box_top, width - pad_x, box_bottom],
        radius=22,
        fill=(10, 15, 28, 215),
        outline=(56, 189, 248, 175),
        width=3,
    )
    sy = box_top + 18
    for line in sub_lines:
        lb = draw.textbbox((0, 0), line, font=f_sub)
        lw = lb[2] - lb[0]
        draw.text(((width - lw) // 2, sy), line, font=f_sub, fill=(248, 250, 252, 255))
        sy += line_h

    # Bottom progress bar
    bar_y = height - 18
    draw.rectangle([0, bar_y, width, height], fill=(15, 23, 42, 180))
    draw.rectangle([0, bar_y, int(width * max(0.02, min(1.0, progress))), height], fill=(6, 182, 212, 255))

    img.save(out_png)
    return out_png


def render_outro_card_png(out_png: Path, *, width: int, height: int, brand: str, next_hook: str) -> Path:
    """Render clean 3D-styled What If 3D Like / Comment / Subscribe Outro card."""
    img = Image.new("RGB", (width, height), (9, 14, 26))
    draw = ImageDraw.Draw(img)
    is_short = height > width

    # Radial glow accent
    cx, cy = width // 2, int(height * 0.44)
    for r in range(min(width, height) // 2, 20, -18):
        alpha = int(32 * (1.0 - r / (min(width, height) / 2.0)))
        col = (min(255, 9 + alpha // 2), min(255, 14 + alpha * 2), min(255, 26 + alpha * 3))
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col)

    pad = 72 if is_short else 160
    card_top = int(height * 0.28)
    card_bot = int(height * 0.72)
    draw.rounded_rectangle(
        [pad, card_top, width - pad, card_bot],
        radius=36,
        fill=(15, 23, 42),
        outline=(6, 182, 212),
        width=5,
    )

    f_tag = load_font(30 if is_short else 26, bold=True)
    f_big = load_font(62 if is_short else 54, bold=True)
    f_sub = load_font(34 if is_short else 28, bold=False)
    f_btn = load_font(30 if is_short else 26, bold=True)

    y = card_top + 68
    tag = f"●  {brand.upper()}  ·  GIẢ LẬP 3D"
    tb = draw.textbbox((0, 0), tag, font=f_tag)
    draw.text(((width - (tb[2] - tb[0])) // 2, y), tag, font=f_tag, fill=(56, 189, 248))
    y += 74

    cta_lines = wrap_text(draw, "Bạn muốn tụi mình giả lập 3D tình huống nào tiếp theo?", f_big, width - pad * 2 - 80)
    for line in cta_lines:
        lb = draw.textbbox((0, 0), line, font=f_big)
        draw.text(((width - (lb[2] - lb[0])) // 2, y), line, font=f_big, fill=(255, 255, 255))
        y += 74

    if next_hook:
        y += 18
        nh_lines = wrap_text(draw, next_hook, f_sub, width - pad * 2 - 100)[:2]
        for line in nh_lines:
            lb = draw.textbbox((0, 0), line, font=f_sub)
            draw.text(((width - (lb[2] - lb[0])) // 2, y), line, font=f_sub, fill=(148, 163, 184))
            y += 46

    # 3 clean CTA pills: Thả tim · Bình luận · Đăng ký
    y += 46
    pills = [
        ("THẢ TIM", (239, 68, 68)),
        ("BÌNH LUẬN", (249, 115, 22)),
        ("ĐĂNG KÝ KÊNH", (6, 182, 212)),
    ]
    btn_h = 68
    gap = 22
    widths = []
    for label, _ in pills:
        bb = draw.textbbox((0, 0), label, font=f_btn)
        widths.append((bb[2] - bb[0]) + 52)
    total_w = sum(widths) + gap * (len(pills) - 1)
    bx = (width - total_w) // 2
    for (label, col), bw in zip(pills, widths):
        draw.rounded_rectangle([bx, y, bx + bw, y + btn_h], radius=34, fill=col)
        bb = draw.textbbox((0, 0), label, font=f_btn)
        draw.text((bx + (bw - (bb[2] - bb[0])) // 2, y + 16), label, font=f_btn, fill=(255, 255, 255))
        bx += bw + gap

    img.save(out_png)
    return out_png


def render_bob_beat_clip(
    bob_exe: Path,
    pipe_path: Path,
    out_mp4: Path,
    *,
    timed_overlays: list[tuple[float, float, Path]],
    duration_sec: float,
    out_w: int,
    out_h: int,
    render_scale: float = 0.5,
    fps: int = 20,
    bob_fps: int | None = None,
    fast: bool = True,
    spp: int | None = None,
) -> Path:
    """Render 1 beat's 3D Bob `.pipe` animation -> crisp upscaled MP4 with synced kinetic HUD overlays."""
    bob_w = max(240, int(round(out_w * render_scale)) // 2 * 2)
    bob_h = max(240, int(round(out_h * render_scale)) // 2 * 2)
    eff_bob_fps = bob_fps or fps
    n_frames = max(12, int(math.ceil(duration_sec * eff_bob_fps)))
    y4m_path = out_mp4.with_suffix(".y4m")

    cmd = [
        str(bob_exe),
        "eval",
        "-q",
        "--render",
        str(y4m_path),
        "--size",
        f"{bob_w}x{bob_h}",
        "--frames",
        str(n_frames),
        "--fps",
        str(eff_bob_fps),
    ]
    if fast:
        cmd.append("--fast")
    elif spp is not None:
        cmd.extend(["--spp", str(spp)])
    cmd.append(str(pipe_path))

    t0 = time.time()
    subprocess.run(cmd, check=True, cwd=str(pipe_path.parent))
    t_bob = time.time() - t0

    # Build FFmpeg filtergraph with synced kinetic subtitle overlays
    ff_inputs: list[str] = ["-i", str(y4m_path)]
    for _, _, ov_png in timed_overlays:
        ff_inputs.extend(["-loop", "1", "-i", str(ov_png)])

    fc_parts = [f"[0:v]scale={out_w}:{out_h}:flags=lanczos,eq=contrast=1.06:saturation=1.10,fps={fps}[v0]"]
    cur_label = "v0"
    for idx, (s0, s1, _) in enumerate(timed_overlays, 1):
        nxt_label = f"v{idx}"
        en = f"between(t,{s0:.3f},{s1:.3f})" if len(timed_overlays) > 1 else "1"
        fc_parts.append(f"[{cur_label}][{idx}:v]overlay=0:0:shortest=1:enable='{en}'[{nxt_label}]")
        cur_label = nxt_label
    fc_parts.append(f"[{cur_label}]format=yuv420p[out]")

    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            *ff_inputs,
            "-filter_complex", ";".join(fc_parts),
            "-map", "[out]",
            "-t", f"{duration_sec:.3f}",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-r", str(fps),
            str(out_mp4),
        ],
        check=True,
    )
    y4m_path.unlink(missing_ok=True)
    mode_tag = "fast" if fast else f"raytrace spp={spp or 'script'}"
    print(f"    [bob-3d] {pipe_path.name} ({mode_tag}) -> {n_frames}f @ {bob_w}x{bob_h} ({eff_bob_fps}fps) rendered in {t_bob:.1f}s", flush=True)
    return out_mp4


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("episode_json", type=Path, help="Path to What If 3D episode.json")
    ap.add_argument("--fps", type=int, default=20, help="Video FPS (default: 20)")
    ap.add_argument("--render-scale", type=float, default=0.5, help="Bob internal render scale (0.5=540x960 fast -> 1080x1920 Lanczos)")
    ap.add_argument("--raytrace", action="store_true", help="Disable --fast and use full CPU path tracing (much slower)")
    ap.add_argument("--skip-tts", action="store_true", help="Reuse cached per-beat WAVs")
    ap.add_argument("--reuse-clips", action="store_true", help="Skip re-rendering beat MP4s that are newer than their .pipe file")
    ap.add_argument("--precision", choices=("int8", "fp32"), default="int8")
    ap.add_argument("--force", action="store_true", help="Override active multi-machine lock")
    ap.add_argument("--no-ledger", action="store_true", help="Skip Supabase ledger check-in")
    args = ap.parse_args()

    ep_json = args.episode_json.resolve()
    if not ep_json.is_file():
        raise FileNotFoundError(f"Episode JSON not found: {ep_json}")

    ep_dir = ep_json.parent
    data = json.loads(ep_json.read_text(encoding="utf-8"))
    ep_id = canonical_episode_id(str(data.get("id") or ep_dir.name), ep_dir=ep_dir)
    channel = str(data.get("channel") or "what-if-3d").strip().lower()
    fmt = str(data.get("format") or "short").strip().lower()
    title = clean_viewer_title(str(data.get("title") or ep_dir.name))
    brand = str(data.get("brand") or "What If 3D")
    beats = data.get("beats") or []
    assert beats, "Empty beats[] in episode.json"

    out_w, out_h = (1920, 1080) if fmt in ("long", "longform") else (1080, 1920)
    bob_exe = find_bob_exe()
    rel_ep = ep_json.relative_to(ROOT).as_posix() if ep_json.is_relative_to(ROOT) else str(ep_json)

    with production_guard(
        ep_id,
        "render",
        channel=channel,
        format_type=fmt,
        title=title,
        slug=ep_dir.name,
        script_git_path=rel_ep,
        force=args.force,
        disabled=args.no_ledger,
    ) as _checkin:
        t_start = time.time()
        gen_dir = ep_dir / "generated"
        audio_dir = ep_dir / "audio"
        out_dir = ep_dir / "outputs"
        for d in (gen_dir, audio_dir, out_dir):
            d.mkdir(parents=True, exist_ok=True)

        # 1. Validate every Bob .pipe script up-front via ultra-fast 2-frame render
        pipe_paths: list[Path] = []
        tmp_chk = gen_dir / "_validate.y4m"
        val_size = "256x144" if out_w > out_h else "160x284"
        for b in beats:
            pp = ep_dir / str(b["bob_script"])
            if not pp.is_file():
                raise FileNotFoundError(f"Missing Bob 3D scene: {pp}")
            chk = subprocess.run(
                [str(bob_exe), "eval", "-q", "--fast", "--render", str(tmp_chk), "--size", val_size, "--frames", "2", "--fps", "20", str(pp)],
                capture_output=True,
                text=True,
                cwd=str(pp.parent),
            )
            if chk.returncode != 0:
                raise RuntimeError(f"Bob syntax check failed for {pp.name}:\n{chk.stderr}\n{chk.stdout}")
            pipe_paths.append(pp)
        tmp_chk.unlink(missing_ok=True)
        print(f"[what-if-3d] Validated {len(pipe_paths)}/{len(pipe_paths)} Bob 3D scenes OK!", flush=True)

        # 2. Synthesize per-beat narration WAVs + synced sentence timings
        voice_name = str(data.get("voice") or "Hải Đăng")
        speed = float(data.get("voice_speed") or 1.10)
        beat_wavs, beat_durs, beat_subs = synthesize_beats_vieneu(
            beats, audio_dir, voice_name=voice_name, speed=speed, precision=args.precision, skip_tts=args.skip_tts
        )

        # 3. Render each 3D beat clip + synced kinetic HUD overlays
        clip_paths: list[Path] = []
        beat_starts: list[float] = []
        cur_t = 0.0
        total_body_dur = sum(beat_durs)
        for i, (b, pp, dur, subs) in enumerate(zip(beats, pipe_paths, beat_durs, beat_subs)):
            beat_starts.append(cur_t)
            chunks = subs or [{"start": 0.0, "end": dur, "text": str(b.get("narration") or "")}]
            timed_ovs: list[tuple[float, float, Path]] = []
            for ci, ch in enumerate(chunks):
                s0 = 0.0 if ci == 0 else float(chunks[ci - 1]["end"])
                s1 = (dur + 1.0) if ci == len(chunks) - 1 else float(ch["end"])
                prog = (cur_t + min(dur, (s0 + min(s1, dur)) * 0.5)) / max(1.0, total_body_dur)
                ov_png = gen_dir / f"hud_{b['id']}_{ci:02d}.png"
                render_hud_overlay_png(
                    ov_png,
                    width=out_w,
                    height=out_h,
                    brand=brand,
                    kicker=str(b.get("kicker") or ""),
                    headline=str(b.get("headline") or title),
                    stat=str(b.get("stat") or ""),
                    narration=str(ch["text"]),
                    progress=prog,
                )
                timed_ovs.append((s0, s1, ov_png))
            cur_t += dur
            clip_mp4 = gen_dir / f"clip_{b['id']}.mp4"
            audio_wav = audio_dir / f"{b['id']}.wav"
            latest_src = max(pp.stat().st_mtime, audio_wav.stat().st_mtime if audio_wav.is_file() else 0.0)
            if args.reuse_clips and clip_mp4.is_file() and clip_mp4.stat().st_mtime >= latest_src:
                print(f"    [bob-3d] Reusing up-to-date {clip_mp4.name}", flush=True)
            else:
                beat_raytrace = bool(args.raytrace or b.get("raytrace"))
                beat_spp = int(b["spp"]) if b.get("spp") is not None else None
                beat_bob_fps = int(b["bob_fps"]) if b.get("bob_fps") is not None else None
                render_bob_beat_clip(
                    bob_exe,
                    pp,
                    clip_mp4,
                    timed_overlays=timed_ovs,
                    duration_sec=dur,
                    out_w=out_w,
                    out_h=out_h,
                    render_scale=args.render_scale,
                    fps=args.fps,
                    bob_fps=beat_bob_fps,
                    fast=not beat_raytrace,
                    spp=beat_spp,
                )
            clip_paths.append(clip_mp4)

        # 4. Render 3.5s branded What If 3D Outro clip
        outro_dur = 3.5
        outro_png = gen_dir / "outro_card.png"
        render_outro_card_png(
            outro_png,
            width=out_w,
            height=out_h,
            brand=brand,
            next_hook=str(data.get("next_hook") or "Bình luận ý tưởng What If của bạn bên dưới nhé!"),
        )
        outro_mp4 = gen_dir / "clip_outro.mp4"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-loop", "1", "-i", str(outro_png),
                "-t", f"{outro_dur:.2f}",
                "-vf", f"fps={args.fps},format=yuv420p",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
                str(outro_mp4),
            ],
            check=True,
        )
        clip_paths.append(outro_mp4)

        # 5. Concat voice WAVs + silence pad for outro, mix with subtle sci-fi ambient bed (-14 LUFS)
        voice_list = gen_dir / "voice_concat.txt"
        voice_list.write_text("\n".join(f"file '{w.as_posix()}'" for w in beat_wavs) + "\n", encoding="utf-8")
        voice_full = audio_dir / "narration_full.wav"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-f", "concat", "-safe", "0", "-i", str(voice_list),
                "-af", f"apad=pad_dur={outro_dur:.2f}",
                "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le",
                str(voice_full),
            ],
            check=True,
        )
        total_dur = total_body_dur + outro_dur
        beat_sfx_cues = [str(b.get("sfx_cue") or "") for b in beats]
        bed_wav = make_sci_fi_bed(total_dur, audio_dir / "bed_sfx.wav", beat_starts, beat_sfx_cues=beat_sfx_cues)
        master_wav = audio_dir / "master_mix.wav"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-i", str(voice_full),
                "-i", str(bed_wav),
                "-filter_complex", "[0:a]volume=1.0[v];[1:a]volume=0.85[b];[v][b]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=8[out]",
                "-map", "[out]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
                str(master_wav),
            ],
            check=True,
        )

        # 6. Concat video clips + mux with mastered audio -> clean-titled final MP4 (zero internal IDs!)
        vid_list = gen_dir / "video_concat.txt"
        vid_list.write_text("\n".join(f"file '{c.as_posix()}'" for c in clip_paths) + "\n", encoding="utf-8")
        clean_stem = clean_filename(title, max_len=88)
        out_mp4 = out_dir / f"{clean_stem}.mp4"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-f", "concat", "-safe", "0", "-i", str(vid_list),
                "-i", str(master_wav),
                "-map", "0:v:0", "-map", "1:a:0",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
                str(out_mp4),
            ],
            check=True,
        )

        # Extract crisp cover thumbnail from mid Beat 01 / Beat 03 impact frame
        thumb_png = out_dir / f"{clean_stem} - thumb.png"
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-ss", "1.6", "-i", str(out_mp4), "-frames:v", "1", str(thumb_png)],
            check=True,
        )

        # Save publish_meta.json
        pub_meta = {
            "title": title,
            "channel": channel,
            "format": fmt,
            "duration_sec": round(total_dur, 2),
            "videoFile": out_mp4.name,
            "thumbFile": thumb_png.name,
            "renderer": "bob-1.4",
            "hashtags": "#WhatIf3D #GiaLap3D #KhoaHocThuVi #DieuGiSeXayRa #Shorts",
        }
        (out_dir / "publish_meta.json").write_text(json.dumps(pub_meta, ensure_ascii=False, indent=2), encoding="utf-8")

        sz_mb = out_mp4.stat().st_size / (1024 * 1024)
        _checkin["new_status"] = "qa_review"
        _checkin["note"] = f"Bob v1.4 3D rendered {out_mp4.name} ({sz_mb:.1f} MB, {total_dur:.1f}s)"
        print(
            f"\nWHAT IF 3D RENDER COMPLETE: {out_mp4} ({total_dur:.1f}s, {sz_mb:.1f} MB) in {time.time() - t_start:.1f}s!",
            flush=True,
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
