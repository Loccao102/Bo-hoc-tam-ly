#!/usr/bin/env python3
"""Contextual Shorts SFX + Real CC0 Acoustic BGM Stem Loader & Mixer (48 kHz Stereo) v7.

Generates TWO 48 kHz stereo WAV tracks next to `aligned_bundle_v6.json`:
  1. `audio/bgm_v7.wav`:
       - Loads real acoustic CC0 / Public Domain stems from `assets/bgm/` when present:
           - `history_cello.wav` (Bach Solo Cello Suite No.1 CC0, low-passed warm for History)
           - `geo_piano.wav`     (Mozart Solo Piano CC0, low-passed gentle for Geo)
         Seamlessly loops to exact episode duration + 1s fade-in + 1.5s fade-out.
       - Synthesizes clean acoustic-textured modern pulse/marimba beds for Sport / Teardown
         or any channel without a stem file.
  2. `audio/sfx_v5.wav`:
       - Crisp beat-synced Shorts SFX cues (whoosh, camera shutter, pop/ding,
         radar ping, war drum, tactical pass whistle/thump).

Usage:
  python pipeline/sfx_geo_history_v5.py <aligned_bundle.json>
"""
from __future__ import annotations

import json
import math
import sys
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
BGM_DIR = ROOT / "assets" / "bgm"
SR = 48000


def _mtof(midi: float) -> float:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def _write_stereo(path: Path, stereo: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.clip(np.round(stereo * 32767.0), -32768, 32767).astype("<i2")
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def _read_stereo_wav(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as wf:
        ch = wf.getnchannels()
        raw = wf.readframes(wf.getnframes())
    arr = np.frombuffer(raw, dtype="<i2").astype(np.float64) / 32768.0
    if ch == 1:
        return np.column_stack([arr, arr])
    return arr.reshape(-1, ch)[:, :2]


def _loop_stem_to_length(stem: np.ndarray, target_samples: int) -> np.ndarray:
    if len(stem) == 0:
        return np.zeros((target_samples, 2), dtype=np.float64)
    if len(stem) >= target_samples:
        out = stem[:target_samples].copy()
    else:
        xf = min(int(1.2 * SR), len(stem) // 4)
        chunks = [stem]
        cur_len = len(stem)
        while cur_len < target_samples:
            prev = chunks[-1]
            nxt = stem.copy()
            if xf > 64:
                fade_out = np.linspace(1.0, 0.0, xf)[:, None]
                fade_in = np.linspace(0.0, 1.0, xf)[:, None]
                prev[-xf:] = prev[-xf:] * fade_out + nxt[:xf] * fade_in
                chunks.append(nxt[xf:])
                cur_len += len(nxt) - xf
            else:
                chunks.append(nxt)
                cur_len += len(nxt)
        out = np.concatenate(chunks, axis=0)[:target_samples]

    fi = min(target_samples, int(1.0 * SR))
    fo = min(target_samples, int(1.6 * SR))
    out[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    out[target_samples - fo :] *= np.linspace(1.0, 0.0, fo)[:, None]
    return out


def _add_mono_to_stereo(buf: np.ndarray, mono: np.ndarray, start_idx: int, gain: float = 1.0, pan: float = 0.0) -> None:
    n = len(buf)
    if start_idx >= n or start_idx + len(mono) <= 0:
        return
    src0 = max(0, -start_idx)
    dst0 = max(0, start_idx)
    cnt = min(n - dst0, len(mono) - src0)
    if cnt <= 0:
        return
    ang = (max(-1.0, min(1.0, pan)) + 1.0) * 0.25 * math.pi
    seg = mono[src0 : src0 + cnt] * gain
    buf[dst0 : dst0 + cnt, 0] += seg * math.cos(ang)
    buf[dst0 : dst0 + cnt, 1] += seg * math.sin(ang)


def _felt_piano(freq: float, dur: float) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    y = (
        1.00 * np.sin(2.0 * np.pi * freq * t)
        + 0.24 * np.sin(2.0 * np.pi * freq * 2.0 * t) * np.exp(-t * 2.4)
        + 0.06 * np.sin(2.0 * np.pi * freq * 3.0 * t) * np.exp(-t * 4.8)
    )
    env = np.minimum(1.0, t / 0.025) * np.exp(-t / max(0.5, dur * 0.45)) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.08))
    return y * env * 0.20


def _warm_pad_chord(midis: list[int], dur: float) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    y = np.zeros_like(t)
    for m in midis:
        f = _mtof(m)
        y += np.sin(2.0 * np.pi * f * t) * 0.55 + np.sin(2.0 * np.pi * f * 1.003 * t) * 0.35 + np.sin(2.0 * np.pi * f * 2.0 * t) * 0.08
    y /= max(1, len(midis))
    env = np.minimum(1.0, t / 0.65) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.65))
    return y * env * 0.16


def _marimba_pluck(freq: float, dur: float = 0.38) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    y = np.sin(2.0 * np.pi * freq * t) + 0.18 * np.sin(2.0 * np.pi * freq * 4.0 * t) * np.exp(-t * 18.0)
    env = np.minimum(1.0, t / 0.006) * np.exp(-t * 9.5)
    return y * env * 0.20


def _soft_sub_kick(dur: float = 0.22) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    f = 95.0 * np.exp(-t * 14.0) + 46.0
    env = np.minimum(1.0, t / 0.005) * np.exp(-t * 12.0)
    return np.sin(2.0 * np.pi * f * t) * env * 0.22


def synth_bgm_track(total_sec: float, channel: str) -> np.ndarray:
    n = int(math.ceil(total_sec * SR))
    ch = channel.lower()

    # Use gentle CC0 stems ONLY for VN History/Geo; global & teardown channels use modern rhythmic documentary beds
    stem_file: Path | None = None
    if ch == "vn-history" and (BGM_DIR / "history_cello.wav").is_file():
        stem_file = BGM_DIR / "history_cello.wav"
    elif ch in {"vn-geo", "vn-lit"} and (BGM_DIR / "geo_piano.wav").is_file():
        stem_file = BGM_DIR / "geo_piano.wav"

    if stem_file is not None:
        return _loop_stem_to_length(_read_stereo_wav(stem_file), n)

    buf = np.zeros((n, 2), dtype=np.float64)
    if ch == "global-history":
        # Driving minor war-cello ostinato + muted timpani heartbeat (104 BPM)
        beat = 60.0 / 104.0
        roots = [38, 34, 36, 33]
        step = 0
        t = 0.0
        while t < total_sec:
            r = roots[(step // 8) % len(roots)]
            if step % 8 == 0:
                _add_mono_to_stereo(buf, _warm_pad_chord([r, r + 7, r + 15], min(beat * 4.2, total_sec - t + 0.1)), int(t * SR), 0.62, 0.0)
            if step % 2 == 0:
                _add_mono_to_stereo(buf, _soft_sub_kick(0.26), int(t * SR), 0.56, 0.0)
            ost = r + (12 if step % 2 == 0 else 19 if step % 4 == 1 else 15)
            _add_mono_to_stereo(buf, _felt_piano(_mtof(ost), 0.42), int(t * SR), 0.44, -0.2 if step % 2 == 0 else 0.2)
            t += beat * 0.5
            step += 1
    elif "history" in ch:
        chords = [[38, 50, 57, 62], [34, 46, 53, 57], [36, 48, 55, 60], [33, 45, 52, 57]]
        bar = 4.0
        t = 0.0
        ci = 0
        while t < total_sec:
            c = chords[ci % len(chords)]
            _add_mono_to_stereo(buf, _warm_pad_chord(c, min(bar + 0.4, total_sec - t + 0.2)), int(t * SR), 0.72, 0.0)
            _add_mono_to_stereo(buf, _felt_piano(_mtof(c[2] + 12), 2.4), int((t + 0.2) * SR), 0.35, -0.22)
            t += bar
            ci += 1
    elif "sport" in ch:
        beat = 60.0 / 112.0
        chords = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 55]]
        step = 0
        t = 0.0
        while t < total_sec:
            c = chords[(step // 8) % len(chords)]
            if step % 8 == 0:
                _add_mono_to_stereo(buf, _warm_pad_chord(c[:3], min(beat * 8.2, total_sec - t + 0.1)), int(t * SR), 0.45, 0.0)
            if step % 2 == 0:
                _add_mono_to_stereo(buf, _soft_sub_kick(), int(t * SR), 0.48, 0.0)
            note = c[(step % len(c))] + 12
            _add_mono_to_stereo(buf, _marimba_pluck(_mtof(note), 0.28), int(t * SR), 0.30, -0.25 if step % 2 == 0 else 0.25)
            t += beat * 0.5
            step += 1
    elif "teardown" in ch or "biz" in ch:
        # Investigative Succession/Bloomberg minor bass-piano pulse + crisp marimba tick (106 BPM)
        beat = 60.0 / 106.0
        chords = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 56]]
        step = 0
        t = 0.0
        while t < total_sec:
            c = chords[(step // 8) % len(chords)]
            if step % 8 == 0:
                _add_mono_to_stereo(buf, _warm_pad_chord(c[:3], min(beat * 4.2, total_sec - t + 0.1)), int(t * SR), 0.44, 0.0)
            if step % 4 == 0:
                _add_mono_to_stereo(buf, _soft_sub_kick(0.20), int(t * SR), 0.44, 0.0)
            n_midi = c[step % len(c)] + (12 if step % 2 == 0 else 24)
            _add_mono_to_stereo(buf, _marimba_pluck(_mtof(n_midi), 0.28), int(t * SR), 0.34, -0.22 if step % 2 == 0 else 0.22)
            t += beat * 0.5
            step += 1
    else:
        # Crisp Johnny Harris investigative marimba & piano arpeggio (104 BPM)
        beat = 60.0 / 104.0
        chords = [[48, 55, 62, 64], [45, 52, 60, 64], [41, 48, 57, 60], [43, 50, 59, 62]]
        step = 0
        t = 0.0
        while t < total_sec:
            c = chords[(step // 8) % len(chords)]
            if step % 8 == 0:
                _add_mono_to_stereo(buf, _warm_pad_chord(c[:3], min(beat * 4.2, total_sec - t + 0.1)), int(t * SR), 0.45, 0.0)
            if step % 4 == 0:
                _add_mono_to_stereo(buf, _soft_sub_kick(0.18), int(t * SR), 0.38, 0.0)
            n_midi = c[step % len(c)] + 12
            _add_mono_to_stereo(buf, _marimba_pluck(_mtof(n_midi), 0.32), int(t * SR), 0.34, -0.25 if step % 2 == 0 else 0.25)
            t += beat * 0.5
            step += 1

    fi = min(n, int(1.0 * SR))
    fo = min(n, int(1.5 * SR))
    buf[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    buf[n - fo :] *= np.linspace(1.0, 0.0, fo)[:, None]
    peak = float(np.max(np.abs(buf)))
    if peak > 1e-6:
        buf *= 0.65 / peak
    return buf


# ---- Crisp Shorts SFX Primitives ----

def synth_war_drum(dur: float = 0.50) -> np.ndarray:
    t = np.arange(int(SR * dur)) / SR
    rng = np.random.default_rng(7)
    freq = 98.0 * np.exp(-t * 4.8) + 44.0
    env = np.exp(-t * 6.5)
    hit = np.sin(2.0 * np.pi * freq * t) + 0.22 * rng.uniform(-1, 1, len(t)) * np.exp(-t * 28.0)
    return hit * env * 0.38


def synth_radar_ping(dur: float = 0.36) -> np.ndarray:
    t = np.arange(int(SR * dur)) / SR
    env = np.exp(-t * 10.0) * np.minimum(1.0, t / 0.006)
    return np.sin(2.0 * np.pi * 1240.0 * t) * env * 0.15


def synth_whoosh(dur: float = 0.28) -> np.ndarray:
    t = np.arange(int(SR * dur)) / SR
    rng = np.random.default_rng(13)
    noise = rng.uniform(-1, 1, len(t))
    k = 18
    lp = np.convolve(noise, np.ones(k) / k, mode="same")
    env = np.sin(np.pi * (t / dur)) ** 1.7
    return lp * env * 0.26


def synth_pop_ding(freq: float = 880.0, dur: float = 0.18) -> np.ndarray:
    t = np.arange(int(SR * dur)) / SR
    env = np.minimum(1.0, t / 0.004) * np.exp(-t * 18.0)
    return (np.sin(2.0 * np.pi * freq * t) + 0.3 * np.sin(2.0 * np.pi * freq * 1.5 * t)) * env * 0.18


def synth_shutter(dur: float = 0.11) -> np.ndarray:
    t = np.arange(int(SR * dur)) / SR
    rng = np.random.default_rng(29)
    n = rng.uniform(-1, 1, len(t))
    env = np.exp(-t * 52.0) + 0.55 * np.exp(-np.maximum(0.0, t - 0.035) * 65.0) * (t >= 0.035)
    return n * env * 0.22


def synth_cash_tick(dur: float = 0.24) -> np.ndarray:
    t = np.arange(int(SR * dur)) / SR
    c1 = np.sin(2.0 * np.pi * 1568.0 * t) * np.exp(-t * 22.0)
    c2 = np.sin(2.0 * np.pi * 2093.0 * np.maximum(0.0, t - 0.05)) * np.exp(-np.maximum(0.0, t - 0.05) * 16.0) * (t >= 0.05)
    return (c1 + 0.85 * c2) * 0.18


def build_sfx_and_bgm(ep_path: Path) -> tuple[Path, Path]:
    data = json.loads(ep_path.read_text(encoding="utf-8"))
    fps = int(data.get("fps") or 30)
    channel = str(data.get("channel") or "global-geo").lower()
    total_frames = int(data.get("totalFrames") or 900)
    total_sec = (total_frames / fps) + 0.8
    total_samples = int(math.ceil(total_sec * SR))
    sfx_buf = np.zeros((total_samples, 2), dtype=np.float64)

    for b_idx, beat in enumerate(data.get("beats") or []):
        start_sec = float(beat.get("startFrame") or 0) / fps
        idx = int(start_sec * SR)
        mod = str(beat.get("visual_module") or "")
        if mod == "TacticalBattleV5":
            _add_mono_to_stereo(sfx_buf, synth_war_drum(), idx, 0.72, 0.0)
            _add_mono_to_stereo(sfx_buf, synth_whoosh(0.32), idx + int(0.05 * SR), 0.45, 0.0)
        elif mod in {"GeoMapV5", "MapLibre3DFlyover", "TacticalMap", "VietnamMap"}:
            _add_mono_to_stereo(sfx_buf, synth_whoosh(0.28), idx, 0.62, 0.0)
            _add_mono_to_stereo(sfx_buf, synth_radar_ping(), idx + int(0.10 * SR), 0.65, 0.15)
        elif mod in {"ParallaxArchive25D", "KenBurnsPhoto", "DramaQuote"}:
            _add_mono_to_stereo(sfx_buf, synth_shutter(), idx, 0.58, -0.1)
            _add_mono_to_stereo(sfx_buf, synth_whoosh(0.24), idx + int(0.02 * SR), 0.38, 0.1)
        elif mod in {"BreakingNews", "PlayerStatCard", "SocialBuzz"}:
            _add_mono_to_stereo(sfx_buf, synth_whoosh(0.22), idx, 0.55, 0.0)
            _add_mono_to_stereo(sfx_buf, synth_pop_ding(980.0), idx + int(0.06 * SR), 0.62, 0.0)
        elif mod in {"TacticalPitch"}:
            _add_mono_to_stereo(sfx_buf, synth_whoosh(0.24), idx, 0.52, 0.0)
            _add_mono_to_stereo(sfx_buf, synth_pop_ding(640.0, 0.14), idx + int(0.08 * SR), 0.50, 0.0)
        elif mod in {"ExplodedLayer", "CostBreakdown", "BarChart", "LineChart", "SplitCompare"}:
            if "teardown" in channel or "biz" in channel:
                _add_mono_to_stereo(sfx_buf, synth_cash_tick(), idx, 0.65, 0.0)
            else:
                _add_mono_to_stereo(sfx_buf, synth_pop_ding(1120.0 if b_idx % 2 == 0 else 880.0), idx, 0.60, 0.0)
        else:
            _add_mono_to_stereo(sfx_buf, synth_whoosh(0.24), idx, 0.45, 0.0)

    out_dir = ep_path.parent / "audio"
    sfx_wav = out_dir / "sfx_v5.wav"
    bgm_wav = out_dir / "bgm_v7.wav"
    _write_stereo(sfx_wav, np.clip(sfx_buf, -0.95, 0.95))
    bgm_buf = synth_bgm_track(total_sec, channel)
    _write_stereo(bgm_wav, np.clip(bgm_buf, -0.95, 0.95))
    return sfx_wav, bgm_wav


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python pipeline/sfx_geo_history_v5.py <episode.json>")
        return 2
    ep_path = Path(sys.argv[1])
    sfx_out, bgm_out = build_sfx_and_bgm(ep_path)
    print(f"Generated contextual SFX ({sfx_out.name}) + BGM ({bgm_out.name}) -> {sfx_out.parent}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
