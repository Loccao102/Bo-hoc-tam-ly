#!/usr/bin/env python3
"""Contextual Geo & History SFX Track Generator (48 kHz Stereo WAV) for Media Factory v5.

Reads an episode.json and synthesizes beat-synced SFX cues tailored to each visual_module:
  - GeoMapV5 / MapLibre3DFlyover -> subtle radar ping + soft paper/whoosh sweep
  - TacticalBattleV5             -> low cinematic war drum hit + tension swell
  - LineChart / BarChart         -> crisp tactical UI tick
  - ParallaxArchive25D           -> warm shutter/paper transition

Usage:
  python pipeline/sfx_geo_history_v5.py episodes/<slug>/episode.json
"""
from __future__ import annotations

import json
import math
import random
import struct
import sys
import wave
from pathlib import Path

SR = 48000


def _mix_in(buf: list[float], start_idx: int, samples: list[float], gain: float = 1.0) -> None:
    n = len(buf)
    for i, s in enumerate(samples):
        idx = start_idx + i
        if 0 <= idx < n:
            buf[idx] += s * gain


def synth_war_drum(dur: float = 0.55) -> list[float]:
    n = int(SR * dur)
    out = []
    for i in range(n):
        t = i / SR
        freq = 105.0 * math.exp(-t * 4.5) + 46.0
        env = math.exp(-t * 6.2)
        hit = math.sin(2.0 * math.pi * freq * t) + 0.25 * (random.random() * 2 - 1) * math.exp(-t * 28.0)
        out.append(hit * env * 0.42)
    return out


def synth_radar_ping(dur: float = 0.45) -> list[float]:
    n = int(SR * dur)
    out = []
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 8.5) * min(1.0, t / 0.008)
        out.append(math.sin(2.0 * math.pi * 1180.0 * t) * env * 0.16)
    return out


def synth_whoosh(dur: float = 0.35) -> list[float]:
    n = int(SR * dur)
    out = []
    lp = 0.0
    for i in range(n):
        t = i / SR
        env = math.sin(math.pi * (t / dur)) ** 1.6
        noise = random.random() * 2 - 1
        lp = 0.88 * lp + 0.12 * noise
        out.append(lp * env * 0.24)
    return out


def synth_ui_tick(dur: float = 0.09) -> list[float]:
    n = int(SR * dur)
    out = []
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 45.0)
        out.append(math.sin(2.0 * math.pi * 1650.0 * t) * env * 0.18)
    return out


def build_sfx_track(ep_path: Path) -> Path:
    data = json.loads(ep_path.read_text(encoding="utf-8"))
    fps = int(data.get("fps") or 30)
    total_frames = int(data.get("totalFrames") or 900)
    total_samples = int((total_frames / fps) * SR) + SR
    buf = [0.0] * total_samples

    for beat in data.get("beats") or []:
        start_sec = float(beat.get("startFrame") or 0) / fps
        idx = int(start_sec * SR)
        mod = str(beat.get("visual_module") or "")
        if mod == "TacticalBattleV5":
            _mix_in(buf, idx, synth_war_drum(), 0.85)
            _mix_in(buf, idx + int(0.06 * SR), synth_whoosh(0.4), 0.5)
        elif mod in {"GeoMapV5", "MapLibre3DFlyover", "TacticalMap", "VietnamMap"}:
            _mix_in(buf, idx, synth_whoosh(0.32), 0.65)
            _mix_in(buf, idx + int(0.12 * SR), synth_radar_ping(), 0.7)
        elif mod in {"LineChart", "BarChart"}:
            _mix_in(buf, idx, synth_ui_tick(), 0.85)
        else:
            _mix_in(buf, idx, synth_whoosh(0.28), 0.5)

    out_wav = ep_path.parent / "audio" / "sfx_v5.wav"
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for s in buf:
            v = max(-0.95, min(0.95, s))
            iv = int(v * 32767)
            frames += struct.pack("<hh", iv, iv)
        wf.writeframes(bytes(frames))
    return out_wav


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python pipeline/sfx_geo_history_v5.py <episode.json>")
        return 2
    ep_path = Path(sys.argv[1])
    out = build_sfx_track(ep_path)
    print(f"Generated contextual SFX track: {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
