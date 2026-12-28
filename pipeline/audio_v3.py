#!/usr/bin/env python3
"""Media Factory Audio Engine v3:
  - Clean TTS alignment (NEVER leaks <en> tags, NEVER drops spaces, NO 0.67x distortion)
  - Real Sherpa-ONNX ASR clarity score + speech-energy word timing
  - 100% copyright-free stereo procedural music (zine_documentary / mindbull_sleep)
  - Tactile Paper Zine SFX (paper_flip, highlighter, stamp_thud, soft_pop)
  - Sidechain ducking + exact twistSilence mute + FFmpeg EBU R128 LUFS normalization
  - Master + Derived Short SRT & YouTube chapters export
"""
from __future__ import annotations

import argparse
from ep_paths import resolve_episode_dir
import glob
import json
import math
import os
import re
import shutil
import subprocess
import wave
from difflib import SequenceMatcher
from pathlib import Path
from typing import Any

import numpy as np
from scipy import signal

ROOT = Path(__file__).resolve().parents[1]
SHERPA_VI_CANDIDATES = [
    Path(os.environ.get("SHERPA_VI_MODEL", "")),
    Path.home() / ".cache" / "loc-podcast-shorts" / "tts" / "sherpa-onnx-zipformer-vi-int8-2025-04-20",
]
SR = 48000


def find_sherpa_vi() -> Path | None:
    for p in SHERPA_VI_CANDIDATES:
        if str(p) and p.is_dir() and list(p.glob("encoder*.onnx")):
            return p
    return None


def read_wav_mono(path: Path) -> tuple[np.ndarray, int]:
    with wave.open(str(path), "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        raw = w.readframes(w.getnframes())
    arr = np.frombuffer(raw, dtype="<i2").astype(np.float64) / 32768.0
    if ch > 1:
        arr = arr.reshape(-1, ch).mean(axis=1)
    return arr, sr


def write_wav_stereo(path: Path, stereo: np.ndarray, sr: int = SR) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if stereo.ndim == 1:
        stereo = np.column_stack([stereo, stereo])
    pcm = np.clip(np.round(stereo * 32767.0), -32768, 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def clean_caption_words(text: str) -> list[str]:
    text = re.sub(r"</?en\b[^>]*>", "", text or "", flags=re.IGNORECASE)
    text = re.sub(r"\|{2,3}", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return [w for w in text.split(" ") if w]


def chunk_phrases(words: list[str], max_words: int = 5) -> list[list[str]]:
    """Split clean words into natural reading phrases, preferring punctuation boundaries."""
    if not words:
        return []
    chunks: list[list[str]] = []
    cur: list[str] = []
    for w in words:
        cur.append(w)
        ends_punct = bool(re.search(r"[.!?,;:—]$", w))
        if len(cur) >= max_words or (ends_punct and len(cur) >= max(2, max_words - 2)):
            chunks.append(cur)
            cur = []
    if cur:
        if len(cur) == 1 and chunks and len(chunks[-1]) < max_words + 1:
            chunks[-1].extend(cur)
        else:
            chunks.append(cur)
    return chunks


def time_caption_chunks(
    text: str,
    start: float,
    end: float,
    max_words: int = 5,
    voice_env: np.ndarray | None = None,
    env_fps: int = 100,
) -> list[dict[str, Any]]:
    words = clean_caption_words(text)
    if not words:
        return []
    span = max(0.2, end - start)
    # Use speech-energy weighting inside [start, end] so silence pauses don't stretch words
    weights = [max(1.2, len(re.sub(r"[^\w]", "", w)) * 0.85 + 1.0) for w in words]
    # Add slight extra dwell on sentence-ending words
    for idx, w in enumerate(words):
        if re.search(r"[.!?]$", w):
            weights[idx] += 1.4
        elif re.search(r"[,;:]$", w):
            weights[idx] += 0.7
    total_w = sum(weights) or 1.0

    # Refine active start/end using speech envelope if provided
    eff_start, eff_end = start, end
    if voice_env is not None and len(voice_env) > 0:
        i0 = max(0, min(len(voice_env) - 1, int(start * env_fps)))
        i1 = max(i0 + 1, min(len(voice_env), int(end * env_fps)))
        seg_env = voice_env[i0:i1]
        active = np.where(seg_env > 0.015)[0]
        if len(active) > 4:
            eff_start = start + active[0] / env_fps
            eff_end = max(eff_start + 0.18, start + (active[-1] + 2) / env_fps)
            eff_end = min(end, eff_end)
    span = max(0.18, eff_end - eff_start)

    timed_words = []
    cur = eff_start
    for w, wt in zip(words, weights):
        nxt = cur + span * (wt / total_w)
        timed_words.append({"word": w, "start": round(cur, 4), "end": round(nxt, 4)})
        cur = nxt

    groups = chunk_phrases(words, max_words=max_words)
    out = []
    pos = 0
    for grp in groups:
        sub = timed_words[pos:pos + len(grp)]
        pos += len(grp)
        if sub:
            out.append({
                "words": sub,
                "start": sub[0]["start"],
                "end": sub[-1]["end"],
            })
    return out


def compute_asr_clarity(wav_path: Path, expected_text: str) -> tuple[float | None, str]:
    model_dir = find_sherpa_vi()
    if not model_dir:
        return None, ""
    try:
        import sherpa_onnx
    except ImportError:
        return None, ""

    tmp16 = wav_path.with_suffix(".asr16k.wav")
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav_path), "-ar", "16000", "-ac", "1", str(tmp16)],
        check=True,
    )
    data, sr = read_wav_mono(tmp16)
    tmp16.unlink(missing_ok=True)
    x = data.astype(np.float32)

    enc = sorted(model_dir.glob("encoder*.onnx"))[0]
    dec = sorted(model_dir.glob("decoder*.onnx"))[0]
    joi = sorted(model_dir.glob("joiner*.onnx"))[0]
    rec = sherpa_onnx.OfflineRecognizer.from_transducer(
        encoder=str(enc),
        decoder=str(dec),
        joiner=str(joi),
        tokens=str(model_dir / "tokens.txt"),
        num_threads=min(6, os.cpu_count() or 2),
        sample_rate=16000,
        feature_dim=80,
        decoding_method="greedy_search",
    )
    texts = []
    step = 24 * sr
    for pos in range(0, len(x), step):
        st = rec.create_stream()
        st.accept_waveform(sr, x[pos:pos + step])
        rec.decode_stream(st)
        if st.result.text.strip():
            texts.append(st.result.text.strip())
    transcript = " ".join(texts)

    def norm(s: str) -> str:
        s = re.sub(r"[^\w\s]", " ", s.lower())
        return re.sub(r"\s+", " ", s).strip()

    ratio = SequenceMatcher(None, norm(expected_text), norm(transcript), autojunk=False).ratio()
    return round(ratio * 100.0, 1), transcript


# ---- 100% Copyright-Free Procedural Music & Tactile Paper Zine SFX ----

def _lp(x: np.ndarray, fc: float, sr: int = SR, order: int = 2) -> np.ndarray:
    sos = signal.butter(order, min(0.95, fc / (sr / 2)), btype="low", output="sos")
    return signal.sosfilt(sos, x, axis=0)


def _hp(x: np.ndarray, fc: float, sr: int = SR, order: int = 2) -> np.ndarray:
    sos = signal.butter(order, max(1e-4, fc / (sr / 2)), btype="high", output="sos")
    return signal.sosfilt(sos, x, axis=0)


def _mtof(midi: float) -> float:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def _felt_note(freq: float, dur: float, sr: int = SR, warm: bool = True) -> np.ndarray:
    n = int(dur * sr)
    t = np.arange(n) / sr
    # Soft felt piano/rhodes timbre: fundamental + gentle 2nd/3rd harmonics
    y = (
        1.00 * np.sin(2 * np.pi * freq * t)
        + (0.28 if warm else 0.36) * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 2.2)
        + (0.08 if warm else 0.14) * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 4.5)
    )
    attack = np.minimum(1.0, t / 0.025)
    decay = np.exp(-t / max(0.6, dur * 0.48))
    fade_out = np.minimum(1.0, (dur - t) / 0.08)
    return y * attack * decay * np.maximum(0.0, fade_out) * 0.22


def _add_stereo(buf: np.ndarray, mono: np.ndarray, t0: float, pan: float = 0.0, gain: float = 1.0, sr: int = SR) -> None:
    i0 = int(t0 * sr)
    if i0 >= len(buf) or i0 + len(mono) <= 0:
        return
    src0 = max(0, -i0)
    dst0 = max(0, i0)
    cnt = min(len(buf) - dst0, len(mono) - src0)
    if cnt <= 0:
        return
    ang = np.clip((pan + 1.0) * 0.25 * np.pi, 0.0, 0.5 * np.pi)
    seg = mono[src0:src0 + cnt] * gain
    buf[dst0:dst0 + cnt, 0] += seg * np.cos(ang)
    buf[dst0:dst0 + cnt, 1] += seg * np.sin(ang)


def synth_music_bed(duration: float, preset: str, twist_windows: list[tuple[float, float]], sr: int = SR) -> np.ndarray:
    n = int(math.ceil(duration * sr))
    bed = np.zeros((n, 2), dtype=np.float64)
    is_sleep = preset == "mindbull_sleep"
    is_loccao = preset == "loccao_editorial"
    bpm = 72.0 if is_sleep else (92.0 if is_loccao else 82.0)
    beat_sec = 60.0 / bpm
    bar_sec = beat_sec * 4.0

    # Contemplative / modern editorial progressions (copyright-free procedural synthesis)
    if is_sleep:
        chords = [
            [53, 60, 64, 69],  # Fmaj7
            [50, 57, 60, 64],  # Dm9
            [46, 53, 57, 62],  # Bbmaj7
            [48, 55, 60, 64],  # C6
        ]
    elif is_loccao:
        # Warm modern Vox-style Rhodes/Felt editorial progression (Em9 -> Cmaj9 -> Gmaj9 -> D6/9)
        chords = [
            [52, 59, 62, 66],  # Em9
            [48, 55, 59, 64],  # Cmaj9
            [55, 62, 66, 69],  # Gmaj9
            [50, 57, 62, 66],  # Dmaj7
        ]
    else:
        chords = [
            [50, 57, 60, 64],  # Dm9
            [46, 53, 57, 62],  # Bbmaj7
            [43, 50, 53, 58],  # Gm7
            [45, 52, 57, 62],  # Asus4
        ]

    n_bars = int(math.ceil(duration / bar_sec)) + 1
    for bar in range(n_bars):
        t_bar = bar * bar_sec
        chord = chords[bar % len(chords)]
        # Warm low pad root
        root_f = _mtof(chord[0] - 12)
        pad_n = int((bar_sec + 0.4) * sr)
        tp = np.arange(pad_n) / sr
        pad = (
            0.55 * np.sin(2 * np.pi * root_f * tp)
            + 0.25 * np.sin(2 * np.pi * _mtof(chord[1]) * tp)
        ) * np.sin(np.pi * np.clip(tp / (bar_sec + 0.4), 0, 1)) * (0.14 if is_sleep else (0.10 if is_loccao else 0.11))
        _add_stereo(bed, pad, t_bar, pan=0.0, gain=1.0, sr=sr)

        # Gentle arpeggiated felt / Rhodes notes
        pattern = [0, 1, 2, 3] if is_sleep else ([0, 2, 3, 1, 2, 3, 0, 2] if is_loccao else [0, 2, 1, 3, 2, 3, 1, 2])
        step = bar_sec / len(pattern)
        for k, ci in enumerate(pattern):
            note = _felt_note(_mtof(chord[ci]), step * (1.85 if is_loccao else 2.1), sr=sr, warm=(is_sleep or is_loccao))
            pan = -0.35 + 0.7 * (ci / 3.0)
            _add_stereo(bed, note, t_bar + k * step, pan=pan, gain=0.85 if is_sleep else (0.90 if is_loccao else 0.95), sr=sr)

        # Subtle warm muted editorial pulse on beats 1 & 3 for Loc Cao (soft felt thump, zero harshness)
        if is_loccao:
            for beat_i in (0, 2):
                p_len = int(0.11 * sr)
                tp_b = np.arange(p_len) / sr
                thump = np.sin(2.0 * np.pi * (72.0 * np.exp(-tp_b * 18.0) + 46.0) * tp_b)
                thump *= np.minimum(1.0, tp_b / 0.008) * np.exp(-tp_b * 26.0) * 0.09
                _add_stereo(bed, thump, t_bar + beat_i * beat_sec, pan=0.0, gain=1.0, sr=sr)

    bed = _lp(bed, 1500.0 if is_sleep else (2250.0 if is_loccao else 2600.0), sr=sr, order=2)

    # Smooth fade-in and fade-out
    fi = min(n, int(1.4 * sr))
    fo = min(n, int((4.0 if is_sleep else 2.0) * sr))
    if fi > 0:
        bed[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    if fo > 0:
        bed[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]

    # Exact 0.000 mute on twistSilence windows
    ramp = int(0.12 * sr)
    for ts, te in twist_windows:
        a = max(0, int(ts * sr))
        b = min(n, int(te * sr))
        if b > a:
            bed[a:b] = 0.0
            if a - ramp >= 0:
                bed[a - ramp:a] *= np.linspace(1.0, 0.0, ramp)[:, None]
            if b + ramp <= n:
                bed[b:b + ramp] *= np.linspace(0.0, 1.0, ramp)[:, None]

    return bed


def synth_twist_buildup(
    duration: float,
    twist_windows: list[tuple[float, float]],
    is_sleep: bool,
    sr: int = SR,
) -> np.ndarray:
    """Warm, cinematic emotional build-up strictly inside each silent lights-off TwistMoment window:
    lights-off sub-drop -> soft double heartbeat + reverse felt-piano harmonic swell -> golden reveal chime
    right as lights snap back on and narration resumes. Zero harshness, silky Velvet Professor aesthetic.
    """
    n = int(math.ceil(duration * sr))
    fx = np.zeros((n, 2), dtype=np.float64)
    if not twist_windows:
        return fx

    rng = np.random.default_rng(1984)
    level = 0.55 if is_sleep else 0.92

    for ts, te in twist_windows:
        dur = max(0.6, te - ts)

        # 1. Lights-off warm sub-drop (gentle pitch dive 88Hz -> 38Hz + soft felt mute click)
        drop_d = min(0.36, dur * 0.30)
        td = np.arange(int(drop_d * sr)) / sr
        f_inst = 38.0 + 50.0 * np.exp(-td * 11.0)
        phase = 2.0 * np.pi * np.cumsum(f_inst) / sr
        sub_drop = np.sin(phase) * np.minimum(1.0, td / 0.014) * np.exp(-td * 7.5) * 0.28
        click_n = min(len(td), int(0.035 * sr))
        click = np.zeros_like(td)
        click[:click_n] = _lp(rng.normal(0.0, 1.0, click_n), 900.0, sr=sr) * np.exp(-td[:click_n] * 95.0) * 0.14
        _add_stereo(fx, sub_drop + click, ts, pan=0.0, gain=level, sr=sr)

        # 2. Soft double heartbeat pulse (lub-dub) for visceral psychological suspense
        for hb_off, hb_gain in ((0.28, 0.20), (0.54, 0.14)):
            if hb_off + 0.22 < dur - 0.15:
                hb_n = int(0.22 * sr)
                thb = np.arange(hb_n) / sr
                hb = np.sin(2.0 * np.pi * (56.0 * np.exp(-thb * 5.0) + 34.0) * thb)
                hb *= np.minimum(1.0, thb / 0.018) * np.exp(-thb * 15.0) * hb_gain
                _add_stereo(fx, hb, ts + hb_off, pan=0.0, gain=level, sr=sr)

        # 3. Warm rising reverse-felt-piano & airy harmonic tension swell (builds smoothly into reveal!)
        sw_start = ts + min(0.16, dur * 0.12)
        sw_dur = max(0.45, (te - 0.02) - sw_start)
        sw_n = int(sw_dur * sr)
        tsw = np.arange(sw_n) / sr
        u = np.clip(tsw / max(1e-4, sw_dur), 0.0, 1.0)
        # Smooth exponential crescendo with soft 25ms end de-click right at the reveal moment
        tail_fade = np.minimum(1.0, (sw_dur - tsw) / 0.028)
        env = (u ** 2.35) * np.maximum(0.0, tail_fade)
        # Warm suspended chord (D3, A3, E4, F4, A4) with gentle stereo spread
        swell_l = np.zeros(sw_n, dtype=np.float64)
        swell_r = np.zeros(sw_n, dtype=np.float64)
        for midi, amp, pan in ((50, 0.34, -0.25), (57, 0.28, 0.20), (64, 0.22, -0.35), (65, 0.16, 0.35), (69, 0.14, 0.0)):
            f0 = _mtof(midi)
            tone = (np.sin(2.0 * np.pi * f0 * tsw) + 0.22 * np.sin(2.0 * np.pi * f0 * 2.0 * tsw)) * amp
            ang = np.clip((pan + 1.0) * 0.25 * np.pi, 0.0, 0.5 * np.pi)
            swell_l += tone * np.cos(ang)
            swell_r += tone * np.sin(ang)
        # Delicate airy breath shimmer filtered cleanly below 1700Hz
        air = _hp(_lp(rng.normal(0.0, 1.0, sw_n), 1550.0, sr=sr), 380.0, sr=sr) * 0.09
        swell_st = np.column_stack([(swell_l + air) * env * 0.24, (swell_r + air) * env * 0.24])
        swell_st = _lp(swell_st, 1750.0, sr=sr, order=2)
        i0 = int(sw_start * sr)
        cnt = min(n - max(0, i0), sw_n)
        if i0 >= 0 and cnt > 0:
            fx[i0:i0 + cnt] += swell_st[:cnt] * level

        # 4. Warm golden reveal bloom / felt chime right as lights snap ON before speaking!
        ch_dur = 0.82
        t_ch = max(ts, te - 0.04)
        for midi, amp, pan, d_off in ((57, 0.20, -0.18, 0.0), (62, 0.22, 0.12, 0.015), (69, 0.18, 0.25, 0.03), (74, 0.11, -0.22, 0.045)):
            note = _felt_note(_mtof(midi), ch_dur, sr=sr, warm=True)
            _add_stereo(fx, note, t_ch + d_off, pan=pan, gain=amp * 2.6 * level, sr=sr)

    return _lp(fx, 2400.0, sr=sr, order=2)


def synth_sfx_track(duration: float, aligned_beats: list[dict[str, Any]], is_sleep: bool, sr: int = SR) -> np.ndarray:
    n = int(math.ceil(duration * sr))
    sfx = np.zeros((n, 2), dtype=np.float64)
    rng = np.random.default_rng(1951)
    level = 0.25 if is_sleep else 0.72

    def paper_flip() -> np.ndarray:
        ln = int(0.24 * sr)
        t = np.arange(ln) / sr
        noise = rng.normal(0.0, 1.0, ln)
        env = np.sin(np.pi * t / 0.24) ** 1.6
        return _hp(_lp(noise * env, 2400, sr), 450, sr) * 0.22

    def stamp_thud() -> np.ndarray:
        ln = int(0.18 * sr)
        t = np.arange(ln) / sr
        body = np.sin(2 * np.pi * (115 * np.exp(-t * 14) + 42) * t) * np.exp(-t * 22)
        snap = _lp(rng.normal(0.0, 1.0, ln), 1800, sr) * np.exp(-t * 45) * 0.35
        return (body * 0.5 + snap) * 0.45

    def soft_pop() -> np.ndarray:
        ln = int(0.14 * sr)
        t = np.arange(ln) / sr
        return np.sin(2 * np.pi * 520 * t) * np.exp(-t * 24) * 0.22

    def highlighter() -> np.ndarray:
        ln = int(0.32 * sr)
        t = np.arange(ln) / sr
        noise = rng.normal(0.0, 1.0, ln)
        env = np.sin(np.pi * t / 0.32)
        return _hp(_lp(noise * env, 1900, sr), 700, sr) * 0.14

    def hook_sub_impact() -> np.ndarray:
        """Warm subtle sub-bass impact + crisp air transient at t=0.02s for instant scroll-stop."""
        ln = int(0.38 * sr)
        t = np.arange(ln) / sr
        sub = np.sin(2 * np.pi * (92 * np.exp(-t * 9.5) + 38) * t) * np.exp(-t * 8.5)
        air = _hp(_lp(rng.normal(0.0, 1.0, ln), 3600, sr), 1200, sr) * np.exp(-t * 32) * 0.16
        return (sub * 0.42 + air)

    def whoosh_fast() -> np.ndarray:
        """Crisp band-passed transition whoosh on whip/wipe/zoom cuts."""
        ln = int(0.22 * sr)
        t = np.arange(ln) / sr
        noise = rng.normal(0.0, 1.0, ln)
        env = np.sin(np.pi * np.clip(t / 0.22, 0, 1)) ** 1.4
        return _hp(_lp(noise * env, 2800, sr), 320, sr) * 0.17

    def ding_reveal() -> np.ndarray:
        """Gentle bright chime on takeaway / micro-action beats."""
        ln = int(0.45 * sr)
        t = np.arange(ln) / sr
        tone = np.sin(2 * np.pi * 880 * t) * 0.14 + np.sin(2 * np.pi * 1318.5 * t) * 0.08
        return tone * np.exp(-t * 7.5)

    # Retention v4: subtle scroll-stop impact right at the start (skip for Sleep Mode!)
    if not is_sleep and aligned_beats:
        _add_stereo(sfx, hook_sub_impact(), 0.02, pan=0.0, gain=level * 0.78, sr=sr)

    for idx, b in enumerate(aligned_beats):
        if b.get("twistSilence"):
            continue
        t0 = float(b["startSec"])
        scene = b.get("scene", "")
        tr = b.get("trans", "")
        if idx > 0 and tr in ("whip", "wipe", "zoom"):
            _add_stereo(sfx, whoosh_fast(), max(0.0, t0 - 0.06), pan=0.08 if idx % 2 else -0.08, gain=level * 0.72, sr=sr)
        if idx > 0 and (scene in ("ChapterCoverV3", "TwistMoment") or b.get("shot") == "chapter_cover"):
            _add_stereo(sfx, paper_flip(), t0, pan=0.0, gain=level, sr=sr)
        elif scene in ("PaperHighlightV3", "QuoteCard"):
            _add_stereo(sfx, highlighter(), t0 + 0.25, pan=0.1, gain=level, sr=sr)
        elif scene in ("ConceptDiagram", "ActionChecklistMotion") and idx > 0:
            _add_stereo(sfx, ding_reveal(), t0 + 0.12, pan=0.0, gain=level * 0.7, sr=sr)
        elif scene in ("MetricChartV3", "ExperimentStageV3", "DataStory", "StoryWorld", "SplitCompare") and idx > 0:
            _add_stereo(sfx, soft_pop(), t0 + 0.08, pan=-0.1, gain=level * 0.85, sr=sr)
        if b.get("stamp"):
            t_stamp = t0 + (float(b["endSec"]) - t0) * 0.42
            _add_stereo(sfx, stamp_thud(), t_stamp, pan=0.15, gain=level, sr=sr)

    return sfx


def loudnorm_wav(in_wav: Path, out_wav: Path, target_lufs: float = -14.0, tp: float = -1.5) -> None:
    """Two-pass EBU R128 loudness normalization via FFmpeg."""
    p1 = subprocess.run(
        [
            "ffmpeg", "-y", "-hide_banner", "-i", str(in_wav),
            "-af", f"loudnorm=I={target_lufs}:TP={tp}:LRA=7:print_format=json",
            "-f", "null", "-",
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    m = re.search(r"\{\s*\"input_i\".*?\}", p1.stderr, re.DOTALL)
    if not m:
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", str(in_wav), "-af", f"loudnorm=I={target_lufs}:TP={tp}:LRA=7", "-ar", str(SR), str(out_wav)],
            check=True,
        )
        return
    st = json.loads(m.group(0))
    af = (
        f"loudnorm=I={target_lufs}:TP={tp}:LRA=7:linear=true:"
        f"measured_I={st['input_i']}:measured_TP={st['input_tp']}:"
        f"measured_LRA={st['input_lra']}:measured_thresh={st['input_thresh']}:"
        f"offset={st['target_offset']}"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(in_wav), "-af", af, "-ar", str(SR), "-ac", "2", str(out_wav)],
        check=True,
    )


def format_srt_ts(sec: float) -> str:
    ms = max(0, int(round(sec * 1000)))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def write_srt(chunks: list[dict[str, Any]], out_path: Path, offset: float = 0.0) -> None:
    lines = []
    idx = 1
    for c in chunks:
        txt = " ".join(w["word"] for w in c.get("words", [])).strip()
        if not txt:
            continue
        s = max(0.0, float(c["start"]) - offset)
        e = max(s + 0.12, float(c["end"]) - offset)
        lines.append(f"{idx}\n{format_srt_ts(s)} --> {format_srt_ts(e)}\n{txt}\n")
        idx += 1
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text("\n".join(lines), encoding="utf-8")


def process_episode_audio(slug: str, pace: float = 1.0, skip_asr: bool = False) -> dict[str, Any]:
    ep_dir = resolve_episode_dir(slug)
    episode = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    segs = json.loads((ep_dir / "generated" / "tts_segments.json").read_text(encoding="utf-8"))
    raw_wav = ep_dir / "audio" / f"voice_{slug}.wav"
    if not raw_wav.is_file():
        raise FileNotFoundError(f"Voice WAV not found: {raw_wav}")

    # Voice EQ: Velvet Professor for BHTL/MindBull; Warm Crisp Editorial for Loc Cao
    is_loccao = str(episode.get("channel") or "").strip().lower() == "loccao"
    pace = float(np.clip(pace, 0.92, 1.18))
    polished_wav = ep_dir / "audio" / f"voice_{slug}_polished.wav"
    if is_loccao:
        # Clean Crisp Bright Broadcast EQ for Loc Cao (Hải Đăng voice — energetic clarity, zero muffling)
        af_chain = (
            "highpass=f=80,"
            "equalizer=f=180:width_type=o:width=1.4:g=0.4,"
            "equalizer=f=3200:width_type=o:width=1.4:g=1.4,"
            "equalizer=f=7500:width_type=o:width=1.2:g=0.9,"
            "lowpass=f=14500,"
            "acompressor=threshold=-20dB:ratio=1.5:attack=16:release=200:makeup=1.0,"
            "alimiter=limit=0.92"
        )
    else:
        af_chain = (
            "highpass=f=65,"
            "equalizer=f=165:width_type=o:width=1.4:g=2.4,"
            "equalizer=f=3200:width_type=o:width=1.5:g=-3.4,"
            "equalizer=f=5800:width_type=o:width=1.2:g=-3.0,"
            "lowpass=f=7600,"
            "acompressor=threshold=-22dB:ratio=1.55:attack=22:release=260:makeup=1.0,"
            "alimiter=limit=0.92"
        )
    if abs(pace - 1.0) > 0.005:
        af_chain = f"atempo={pace:.4f}," + af_chain
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw_wav), "-ar", str(SR), "-ac", "1", "-af", af_chain, str(polished_wav)],
        check=True,
    )

    voice, sr = read_wav_mono(polished_wav)

    # Guarantee every silent twistSilence ("tắt đèn") beat has a true >= 1.90s voice-free gap
    # (0.22s breath after previous beat + ~1.60s pure lights-off emotional swell + 0.08s reveal snap)
    # so the narrator NEVER speaks while lights are off!
    segs = [dict(s) for s in segs]
    rng_room = np.random.default_rng(777)
    twist_indices = [
        i for i, b in enumerate(episode["beats"])
        if b.get("twistSilence") and not any(int(s["beat_idx"]) == i for s in segs)
    ]
    for ti in twist_indices:
        prev_segs = [s for s in segs if int(s["beat_idx"]) < ti]
        next_segs = [s for s in segs if int(s["beat_idx"]) > ti]
        if not prev_segs or not next_segs:
            continue
        prev_end_wav = max(float(s["end"]) for s in prev_segs) / pace
        next_start_wav = min(float(s["start"]) for s in next_segs) / pace
        cur_gap = next_start_wav - prev_end_wav
        min_total_gap = max(1.90, float(episode["beats"][ti].get("minDur") or 1.60) + 0.30)
        if cur_gap < min_total_gap:
            extra_s = min_total_gap - cur_gap
            split_idx = max(0, min(len(voice), int(round((prev_end_wav + min(0.24, max(0.05, cur_gap * 0.4))) * sr))))
            pad_samples = rng_room.normal(0.0, 0.00010, int(round(extra_s * sr)))
            voice = np.concatenate([voice[:split_idx], pad_samples, voice[split_idx:]])
            shift_raw = extra_s * pace
            for s in segs:
                if int(s["beat_idx"]) > ti:
                    s["start"] = float(s["start"]) + shift_raw
                    s["end"] = float(s["end"]) + shift_raw

    duration = len(voice) / sr
    fps = int(episode.get("fps", 30))
    total_frames = max(1, math.ceil(duration * fps))

    # 100 Hz speech envelope for tight word timing
    env_fps = 100
    env_win = max(1, sr // env_fps)
    env_n = len(voice) // env_win
    voice_env = np.sqrt(np.mean(voice[:env_n * env_win].reshape(env_n, env_win) ** 2, axis=1)) if env_n > 0 else np.zeros(1)

    by_beat: dict[int, list[dict[str, Any]]] = {}
    for s in segs:
        by_beat.setdefault(int(s["beat_idx"]), []).append(s)

    is_longform = episode.get("format") == "longform"
    aligned_beats: list[dict[str, Any]] = []
    twist_windows: list[tuple[float, float]] = []
    cursor = 0.08

    for idx, beat in enumerate(episode["beats"]):
        items = by_beat.get(idx, [])
        next_is_silent_twist = (
            idx + 1 < len(episode["beats"])
            and bool(episode["beats"][idx + 1].get("twistSilence"))
            and not by_beat.get(idx + 1)
        )
        if items:
            v_start = min(float(x["start"]) for x in items) / pace
            v_end = max(float(x["end"]) for x in items) / pace
            if next_is_silent_twist:
                # Hand off the silence gap to the upcoming twistSilence beat instead of swallowing it!
                end = max(v_end + 0.22, cursor + 0.35)
            else:
                p_after = float(items[-1].get("pause_after", beat.get("pauseAfter", 0.42))) / pace
                end = max(v_end + p_after, cursor + 0.35)
        elif beat.get("twistSilence"):
            v_start = cursor
            # Span strictly the true voice-free silence right up to 80ms before the next spoken beat opens!
            later_starts = [
                min(float(x["start"]) for x in by_beat[j]) / pace
                for j in range(idx + 1, len(episode["beats"]))
                if by_beat.get(j)
            ]
            if later_starts:
                end = max(cursor + 1.0, later_starts[0] - 0.08)
            else:
                dur_b = float(beat.get("minDur") or 1.60)
                end = cursor + dur_b
            v_end = end
        else:
            v_start = cursor
            dur_b = float(beat.get("minDur") or beat.get("pauseAfter") or 1.35)
            end = cursor + dur_b
            v_end = end
        end = min(end, duration)
        if idx == len(episode["beats"]) - 1:
            end = max(end, duration)

        sf = round(cursor * fps)
        ef = max(sf + 1, round(end * fps))
        if beat.get("twistSilence"):
            twist_windows.append((cursor, end))
            w_a = max(0, int(cursor * sr))
            w_b = min(len(voice), int(end * sr))
            tw_rms = float(np.sqrt(np.mean(voice[w_a:w_b] ** 2))) if w_b > w_a else 0.0
            print(
                f"[audio_v3] TwistSilence '{beat.get('id')}' [{cursor:.2f}s..{end:.2f}s] "
                f"dur={end - cursor:.2f}s | Voice RMS={tw_rms:.5f} (pure silence!)",
                flush=True,
            )

        clean_say = " ".join(clean_caption_words(beat.get("say", "")))
        if len(items) > 1:
            # Lock captions per inline-pause sub-segment (|| / |||) so subtitles NEVER drift across rhetorical breaths!
            chunks_short = []
            chunks_long = []
            for it in items:
                it_txt = " ".join(clean_caption_words(str(it.get("text") or "")))
                if not it_txt:
                    continue
                it_s = float(it["start"]) / pace
                it_e = float(it["end"]) / pace
                chunks_short.extend(time_caption_chunks(it_txt, it_s, it_e, max_words=4, voice_env=voice_env, env_fps=env_fps))
                chunks_long.extend(time_caption_chunks(it_txt, it_s, it_e, max_words=8, voice_env=voice_env, env_fps=env_fps))
        else:
            chunks_short = time_caption_chunks(clean_say, v_start, v_end, max_words=4, voice_env=voice_env, env_fps=env_fps)
            chunks_long = time_caption_chunks(clean_say, v_start, v_end, max_words=8, voice_env=voice_env, env_fps=env_fps)

        aligned_beats.append({
            **beat,
            "say": clean_say,
            "startSec": round(cursor, 4),
            "endSec": round(end, 4),
            "startFrame": sf,
            "durationFrames": ef - sf,
            "voiceStartSec": round(v_start, 4),
            "voiceEndSec": round(v_end, 4),
            "chunks": chunks_short,
            "chunksLong": chunks_long,
        })
        cursor = end

    # Smoothed 30fps mouth opening envelope for BullHost
    mouth = []
    win_f = max(1, sr // fps)
    prev = 0.04
    for f_idx in range(total_frames):
        seg = voice[f_idx * win_f:(f_idx + 1) * win_f]
        rms = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
        target = min(1.0, max(0.04, (rms - 0.010) * 14.5))
        smooth = prev * 0.42 + target * 0.58
        prev = smooth
        mouth.append(round(smooth, 3))

    # Chapters
    chapters = []
    for ch in episode.get("chapters", []):
        bs = [b for b in aligned_beats if b.get("chapterId") == ch["id"]]
        if bs:
            chapters.append({
                "id": ch["id"],
                "title": ch["title"],
                "chapterNumber": ch["chapterNumber"],
                "startFrame": bs[0]["startFrame"],
                "endFrame": bs[-1]["startFrame"] + bs[-1]["durationFrames"],
                "startSec": bs[0]["startSec"],
            })

    # Locked Audio 01 + Gentle Background Music Layer + Warm Emotional Twist Buildup Swell
    is_sleep = episode.get("audioStyle") == "sleep" or episode.get("musicPreset") == "mindbull_sleep"
    music_preset = episode.get("musicPreset") or ("loccao_editorial" if is_loccao else "zine_documentary")
    bed = synth_music_bed(duration, music_preset, twist_windows, sr=sr)
    # Extra warm gentle low-pass so background piano/Rhodes stays silky beneath Audio 01 voice
    bed = _lp(bed, 1600.0 if is_sleep else (2100.0 if is_loccao else 2000.0), sr=sr, order=2)
    twist_fx = synth_twist_buildup(duration, twist_windows, is_sleep=is_sleep, sr=sr)

    # Smooth sidechain ducking envelope from speech RMS (gentle bed underneath Audio 01!)
    n = len(bed)
    voice_pad = np.zeros(n, dtype=np.float64)
    voice_pad[:min(n, len(voice))] = voice[:n]
    speech_env = _lp(np.abs(voice_pad), 4.0, sr=sr, order=2)
    speaking = np.clip((speech_env - 0.008) / 0.032, 0.0, 1.0)
    duck_gain = (0.085 if is_sleep else 0.095) + (1.0 - speaking) * (0.085 if is_sleep else 0.105)

    voice_st = np.column_stack([voice_pad, voice_pad])
    raw_mix = voice_st + bed * duck_gain[:, None] + twist_fx[:n]
    raw_nomusic = voice_st

    tmp_mix = ep_dir / "audio" / f"{slug}_raw_mix.wav"
    tmp_nm = ep_dir / "audio" / f"{slug}_raw_nomusic.wav"
    write_wav_stereo(tmp_mix, raw_mix, sr=sr)
    write_wav_stereo(tmp_nm, raw_nomusic, sr=sr)

    target_lufs = float(episode.get("targetLufs") or (-14.0 if is_loccao else -14.5))
    master_mix = ep_dir / "audio" / f"master_{slug}_mix.wav"
    master_nm = ep_dir / "audio" / f"master_{slug}_nomusic.wav"
    loudnorm_wav(tmp_mix, master_mix, target_lufs=target_lufs, tp=-1.5)
    loudnorm_wav(tmp_nm, master_nm, target_lufs=target_lufs, tp=-1.5)
    for _tmp in (tmp_mix, tmp_nm):
        try:
            _tmp.unlink(missing_ok=True)
        except PermissionError:
            pass

    # Copy active mix WAV to studio/public/audio/ (prune stale episode WAVs so Remotion bundling stays fast!)
    pub_audio = ROOT / "studio" / "public" / "audio"
    pub_audio.mkdir(parents=True, exist_ok=True)
    for old_wav in pub_audio.glob("master_*.wav"):
        if old_wav.name != master_mix.name:
            try:
                old_wav.unlink(missing_ok=True)
            except PermissionError:
                pass
    shutil.copy2(master_mix, pub_audio / master_mix.name)

    # Real ASR clarity check
    asr_pct, asr_text = (None, "")
    if not skip_asr and episode.get("lang", "vi") == "vi":
        full_expected = " ".join(b["say"] for b in aligned_beats if b.get("say"))
        asr_pct, asr_text = compute_asr_clarity(polished_wav, full_expected)
        print(f"[audio_v3] ASR Clarity Match: {asr_pct}%")

    bundle = {
        "schemaVersion": "3.0",
        "id": episode.get("id", slug),
        "slug": slug,
        "channel": episode.get("channel", "bhtl"),
        "lang": episode.get("lang", "vi"),
        "format": episode.get("format", "longform"),
        "fps": fps,
        "totalFrames": total_frames,
        "totalSec": round(duration, 4),
        "audioFile": f"audio/{master_mix.name}",
        "audioNoMusicFile": f"audio/{master_nm.name}",
        "audioStyle": episode.get("audioStyle", "documentary"),
        "meta": episode["meta"],
        "theme": episode.get("theme", "mind-lab"),
        "artStyle": episode.get("artStyle", "paper_zine"),
        "hudStyle": episode.get("hudStyle", "standard"),
        "outfit": episode.get("outfit", "mind"),
        "mouthOpen": mouth,
        "asrMatchPct": asr_pct,
        "asrTranscript": asr_text,
        "chapters": chapters,
        "beats": aligned_beats,
        "shortClips": episode.get("shortClips", []),
    }

    (ep_dir / "generated").mkdir(parents=True, exist_ok=True)
    (ep_dir / "generated" / "timeline.json").write_text(json.dumps(bundle, ensure_ascii=False, indent=2), encoding="utf-8")
    active_bundle = ROOT / "studio" / "src" / "episodes" / "activeBundle.json"
    active_bundle.parent.mkdir(parents=True, exist_ok=True)
    active_bundle.write_text(json.dumps(bundle, ensure_ascii=False), encoding="utf-8")

    # Export SRTs + YouTube Chapters into generated/ (run_episode.py places cleanly named deliverables in exports/)
    all_long_chunks = [c for b in aligned_beats for c in b.get("chunksLong", [])]
    write_srt(all_long_chunks, ep_dir / "generated" / f"{slug}.srt", offset=0.0)
    chap_lines = [
        f"{int(ch['startSec'] // 60):02d}:{int(ch['startSec'] % 60):02d} {ch['title']}"
        for ch in chapters
    ]
    (ep_dir / "generated" / f"{slug}-chapters.txt").write_text("\n".join(chap_lines) + "\n", encoding="utf-8")

    print(f"[audio_v3] Ready: {duration:.2f}s ({total_frames} frames) | Mix LUFS target={target_lufs} | ASR={asr_pct}%")
    return bundle


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("slug")
    ap.add_argument("--pace", type=float, default=1.0, help="Natural pace factor 0.94..1.04 (default 1.0 = pure native voice)")
    ap.add_argument("--skip-asr", action="store_true")
    args = ap.parse_args()
    process_episode_audio(args.slug, pace=args.pace, skip_asr=args.skip_asr)


if __name__ == "__main__":
    main()
