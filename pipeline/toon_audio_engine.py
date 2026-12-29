#!/usr/bin/env python3
"""Hybrid 0%-Copyright 4-Layer Cartoon Sound Engine for Toon Engine V4.

Layers:
  1. BGM by chapter mood (`tense`, `warm`, `playful`, `solemn`, `mystery`, `none`)
     with smooth RMS auto-ducking under speech!
  2. Dramatic `musicCut` silence drop right before punchlines / quotes.
  3. Scene Ambience bed (`rain_night`, `crickets_village`, `river_wind`, `study_room`, `none`).
  4. Cartoon Foley cues (`gong`, `boom`, `whoosh`, `pop`, `stamp_slam`, `page_flip`,
     `chalk_write`, `record_scratch`, `heartbeat`, `none`).

User Override Support (Hybrid):
  Drop any royalty-free / YouTube Audio Library WAV into:
    e:/Video/assets/toon_audio/bgm/<mood>.wav
    e:/Video/assets/toon_audio/ambience/<name>.wav
    e:/Video/assets/toon_audio/foley/<name>.wav
  and this engine automatically loads your file instead of the built-in synth!
"""
from __future__ import annotations

import wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
AUDIO_ASSET_ROOT = ROOT / "assets" / "toon_audio"
SR = 48000


def ensure_audio_asset_dirs() -> None:
    for sub in ("bgm", "ambience", "foley"):
        (AUDIO_ASSET_ROOT / sub).mkdir(parents=True, exist_ok=True)
    readme = AUDIO_ASSET_ROOT / "README.md"
    if not readme.exists():
        readme.write_text(
            "# Thư viện âm thanh ghi đè (Hybrid 0% bản quyền)\n\n"
            "Hệ thống tự tổng hợp âm thanh bằng Python/NumPy để chạy ngay.\n"
            "Nếu muốn dùng nhạc/SFX thật (CC0 hoặc YouTube Audio Library), chỉ cần thả file `.wav` (48kHz mono/stereo) đúng tên:\n\n"
            "- `bgm/`: `tense.wav`, `warm.wav`, `playful.wav`, `solemn.wav`, `mystery.wav`\n"
            "- `ambience/`: `rain_night.wav`, `crickets_village.wav`, `river_wind.wav`, `study_room.wav`\n"
            "- `foley/`: `gong.wav`, `boom.wav`, `whoosh.wav`, `pop.wav`, `stamp_slam.wav`, `page_flip.wav`, `chalk_write.wav`, `record_scratch.wav`, `heartbeat.wav`\n",
            encoding="utf-8",
        )


def _load_wav_mono(path: Path, target_sr: int = SR) -> np.ndarray | None:
    if not path.is_file():
        return None
    try:
        with wave.open(str(path), "rb") as wf:
            sr = wf.getframerate()
            nch = wf.getnchannels()
            sw = wf.getsampwidth()
            raw = wf.readframes(wf.getnframes())
        if sw == 2:
            pcm = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
        else:
            return None
        if nch > 1:
            pcm = pcm.reshape(-1, nch).mean(axis=1)
        if sr != target_sr and len(pcm) > 1:
            new_len = int(round(len(pcm) * target_sr / sr))
            pcm = np.interp(np.linspace(0, len(pcm) - 1, new_len), np.arange(len(pcm)), pcm).astype(np.float32)
        return pcm
    except Exception:
        return None


def _loop_to_length(arr: np.ndarray, n: int) -> np.ndarray:
    if len(arr) == 0 or n <= 0:
        return np.zeros(max(0, n), dtype=np.float32)
    reps = int(np.ceil(n / len(arr)))
    return np.tile(arr, reps)[:n].astype(np.float32)


def _lowpass_smooth(x: np.ndarray, window: int = 24) -> np.ndarray:
    if window <= 1 or len(x) < window:
        return x
    k = np.ones(window, dtype=np.float32) / float(window)
    return np.convolve(x, k, mode="same").astype(np.float32)


def _synth_foley(kind: str, sr: int = SR) -> np.ndarray:
    rng = np.random.default_rng(42)
    if kind == "none":
        return np.zeros(0, dtype=np.float32)
    if kind == "gong":
        dur = 1.8
        t = np.linspace(0, dur, int(sr * dur), endpoint=False)
        env = np.exp(-t * 2.0) * np.minimum(1.0, t / 0.008)
        sig = (
            0.55 * np.sin(2 * np.pi * 110 * t)
            + 0.28 * np.sin(2 * np.pi * 164.8 * t)
            + 0.22 * np.sin(2 * np.pi * 246.9 * t)
            + 0.14 * np.sin(2 * np.pi * 392 * t)
        ) * env
        return (sig * 0.25).astype(np.float32)
    if kind == "boom":
        dur = 0.55
        t = np.linspace(0, dur, int(sr * dur), endpoint=False)
        freq = 128 * np.exp(-t * 5.2) + 38
        phase = 2 * np.pi * np.cumsum(freq) / sr
        env = np.exp(-t * 6.2) * np.minimum(1.0, t / 0.005)
        return (np.sin(phase) * env * 0.30).astype(np.float32)
    if kind == "whoosh":
        dur = 0.28
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        noise = rng.normal(0.0, 1.0, n).astype(np.float32)
        env = np.sin(np.pi * (t / dur)) ** 1.7
        return (_lowpass_smooth(noise, 30) * env * 0.32).astype(np.float32)
    if kind == "pop":
        dur = 0.12
        t = np.linspace(0, dur, int(sr * dur), endpoint=False)
        freq = 280 + 500 * np.exp(-t * 28)
        phase = 2 * np.pi * np.cumsum(freq) / sr
        return (np.sin(phase) * np.exp(-t * 26) * 0.22).astype(np.float32)
    if kind == "stamp_slam":
        dur = 0.26
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        thump = np.sin(2 * np.pi * np.cumsum(160 * np.exp(-t * 14) + 46) / sr) * np.exp(-t * 18)
        slap = _lowpass_smooth(rng.normal(0, 1, n).astype(np.float32), 10) * np.exp(-t * 32)
        return ((thump * 0.72 + slap * 0.55) * 0.34).astype(np.float32)
    if kind == "page_flip":
        dur = 0.22
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        noise = rng.normal(0, 1, n).astype(np.float32)
        crisp = noise - _lowpass_smooth(noise, 40)
        env = np.sin(np.pi * (t / dur)) ** 1.3
        return (_lowpass_smooth(crisp, 6) * env * 0.24).astype(np.float32)
    if kind == "chalk_write":
        dur = 0.36
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        noise = rng.normal(0, 1, n).astype(np.float32)
        band = noise - _lowpass_smooth(noise, 18)
        mod = 0.55 + 0.45 * np.sin(2 * np.pi * 19 * t)
        env = np.sin(np.pi * (t / dur)) ** 0.7
        return (_lowpass_smooth(band, 4) * mod * env * 0.14).astype(np.float32)
    if kind == "record_scratch":
        dur = 0.34
        t = np.linspace(0, dur, int(sr * dur), endpoint=False)
        f = 780 - 520 * (t / dur) + 180 * np.sin(2 * np.pi * 24 * t)
        phase = 2 * np.pi * np.cumsum(np.maximum(60, f)) / sr
        env = np.sin(np.pi * (t / dur)) ** 0.65
        sig = np.sign(np.sin(phase)) * 0.4 + np.sin(phase) * 0.6
        return (_lowpass_smooth(sig.astype(np.float32), 6) * env * 0.20).astype(np.float32)
    if kind == "heartbeat":
        dur = 0.85
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        b1 = np.sin(2 * np.pi * 56 * t) * np.exp(-((t - 0.10) ** 2) / 0.0022)
        b2 = np.sin(2 * np.pi * 48 * t) * np.exp(-((t - 0.30) ** 2) / 0.0032) * 0.72
        return ((b1 + b2) * 0.34).astype(np.float32)
    if kind == "whistle_short":
        dur = 0.38
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        env = np.minimum(1.0, t / 0.015) * np.minimum(1.0, (dur - t) / 0.035)
        trill = 0.72 + 0.28 * np.sin(2 * np.pi * 32 * t)
        sig = 0.58 * np.sin(2 * np.pi * 2840 * t) + 0.42 * np.sin(2 * np.pi * 3140 * t)
        return (sig * trill * env * 0.20).astype(np.float32)
    if kind == "stadium_swell":
        dur = 1.25
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        noise = rng.normal(0.0, 1.0, n).astype(np.float32)
        crowd = _lowpass_smooth(noise, 18) - _lowpass_smooth(noise, 140)
        sub = np.sin(2 * np.pi * 92 * t) * 0.22
        env = np.sin(np.pi * (t / dur)) ** 1.15
        return ((crowd * 0.85 + sub) * env * 0.28).astype(np.float32)
    if kind == "breaking_whoosh":
        dur = 0.45
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        noise = rng.normal(0.0, 1.0, n).astype(np.float32)
        sweep = (_lowpass_smooth(noise, 16) - _lowpass_smooth(noise, 90)) * np.sin(np.pi * (t / dur)) ** 1.4
        punch = np.sin(2 * np.pi * np.cumsum(145 * np.exp(-t * 10) + 48) / sr) * np.exp(-t * 9.5)
        chime = (np.sin(2 * np.pi * 880 * t) + 0.5 * np.sin(2 * np.pi * 1320 * t)) * np.exp(-t * 8.5)
        return ((sweep * 0.48 + punch * 0.65 + chime * 0.26) * 0.30).astype(np.float32)
    if kind == "radar_ping":
        dur = 0.65
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        p1 = np.sin(2 * np.pi * 1480 * t) * np.exp(-t * 11.0) * np.minimum(1.0, t / 0.005)
        t2 = np.maximum(0.0, t - 0.22)
        p2 = np.where(t >= 0.22, np.sin(2 * np.pi * 1480 * t2) * np.exp(-t2 * 13.0) * 0.42, 0.0)
        return ((p1 + p2) * 0.22).astype(np.float32)
    return np.zeros(0, dtype=np.float32)


def get_foley(kind: str, sr: int = SR) -> np.ndarray:
    override = _load_wav_mono(AUDIO_ASSET_ROOT / "foley" / f"{kind}.wav", sr)
    if override is not None:
        return override * 0.65
    return _synth_foley(kind, sr)


def _synth_ambience(kind: str, n: int, sr: int = SR) -> np.ndarray:
    rng = np.random.default_rng(123)
    if kind == "none" or n <= 0:
        return np.zeros(max(0, n), dtype=np.float32)
    t = np.arange(n, dtype=np.float32) / sr
    if kind == "rain_night":
        noise = rng.normal(0, 1, n).astype(np.float32)
        rain = _lowpass_smooth(noise, 14) - _lowpass_smooth(noise, 160)
        return (rain * 0.065).astype(np.float32)
    if kind == "crickets_village":
        base = _lowpass_smooth(rng.normal(0, 1, n).astype(np.float32), 180) * 0.025
        chirp_env = np.maximum(0.0, np.sin(2 * np.pi * 0.75 * t)) ** 6
        chirp_mod = np.maximum(0.0, np.sin(2 * np.pi * 24 * t))
        chirp = np.sin(2 * np.pi * 4250 * t) * chirp_env * chirp_mod * 0.015
        return (base + chirp).astype(np.float32)
    if kind == "river_wind":
        noise = rng.normal(0, 1, n).astype(np.float32)
        wind = _lowpass_smooth(noise, 90)
        swell = 0.6 + 0.4 * np.sin(2 * np.pi * 0.16 * t)
        return (wind * swell * 0.085).astype(np.float32)
    if kind == "study_room":
        noise = rng.normal(0, 1, n).astype(np.float32)
        return (_lowpass_smooth(noise, 260) * 0.032).astype(np.float32)
    if kind == "stadium_crowd":
        noise = rng.normal(0, 1, n).astype(np.float32)
        murmur = _lowpass_smooth(noise, 28) - _lowpass_smooth(noise, 220)
        swell = 0.72 + 0.28 * np.sin(2 * np.pi * 0.22 * t)
        return (murmur * swell * 0.055).astype(np.float32)
    return np.zeros(n, dtype=np.float32)


def get_ambience(kind: str, n: int, sr: int = SR) -> np.ndarray:
    override = _load_wav_mono(AUDIO_ASSET_ROOT / "ambience" / f"{kind}.wav", sr)
    if override is not None:
        return _loop_to_length(override, n) * 0.14
    return _synth_ambience(kind, n, sr)


BGM_LOOP_DURATIONS: dict[str, float] = {
    "warm": 40.0,
    "solemn": 44.0,
    "tense": 36.0,
    "mystery": 42.0,
    "playful": 38.0,
}

# Gentle loudness targets so 12-16 min Long videos stay soothing under speech
# (~ -24 dBFS unducked bed, ~ -31.5 dBFS ducked under active voice -> ~15-17 dB below -14 LUFS narration)
BGM_SYNTH_TARGET_RMS = 0.063       # ~ -24.0 dBFS unducked
BGM_OVERRIDE_TARGET_RMS = 0.056    # ~ -25.0 dBFS unducked
BGM_DUCK_GAIN = 0.42               # ~ -7.5 dB dip under speech (smooth RMS envelope)


def _normalize_rms(arr: np.ndarray, target_rms: float, max_peak: float = 0.35) -> np.ndarray:
    if len(arr) == 0:
        return arr
    rms = float(np.sqrt(np.mean(arr * arr)))
    if rms < 1e-6:
        return arr
    scaled = arr * (target_rms / rms)
    peak = float(np.max(np.abs(scaled)))
    if peak > max_peak:
        scaled *= max_peak / peak
    return scaled.astype(np.float32)


def _loop_crossfade(arr: np.ndarray, fade_sec: float = 0.9, sr: int = SR) -> np.ndarray:
    """Fold loop tail seamlessly into head so 15-minute loops never click."""
    fade_n = min(int(fade_sec * sr), len(arr) // 6)
    if fade_n < 16:
        return arr
    out = arr[:-fade_n].copy()
    t = np.linspace(0.0, 1.0, fade_n, dtype=np.float32)
    w_in = np.sin(0.5 * np.pi * t)
    w_out = np.cos(0.5 * np.pi * t)
    out[:fade_n] = out[:fade_n] * w_in + arr[-fade_n:] * w_out
    return out


def _synth_bgm_loop(mood: str, sr: int = SR) -> np.ndarray:
    """Long evolving pentatonic-friendly procedural BGM beds (36-44s loops) for 12-16 min videos.

    Each mood uses an 8-chord evolving progression (2 distinct 4-bar phrases),
    slow breathing LFO modulation, and sparse Vietnamese ngũ cung melodic accents.
    """
    if mood == "none":
        return np.zeros(0, dtype=np.float32)
    dur = BGM_LOOP_DURATIONS.get(mood, 40.0)
    fade_sec = 0.9
    raw_dur = dur + fade_sec
    n = int(round(sr * raw_dur))
    t = np.arange(n, dtype=np.float32) / sr

    # 8-chord evolving progressions (A phrase + B phrase)
    chords: dict[str, list[list[float]]] = {
        "warm": [
            [196.00, 246.94, 293.66],  # G
            [164.81, 196.00, 246.94],  # Em
            [130.81, 196.00, 261.63],  # Csus/C
            [146.83, 220.00, 293.66],  # D5
            [196.00, 293.66, 329.63],  # G6
            [146.83, 196.00, 246.94],  # G/D
            [164.81, 220.00, 293.66],  # Em7add4
            [146.83, 196.00, 261.63],  # C/D
        ],
        "solemn": [
            [146.83, 174.61, 220.00],  # Dm
            [130.81, 196.00, 261.63],  # C
            [116.54, 174.61, 220.00],  # Bbmaj7
            [110.00, 164.81, 220.00],  # Am
            [146.83, 220.00, 261.63],  # Dm7
            [130.81, 164.81, 196.00],  # C
            [116.54, 146.83, 174.61],  # Bb
            [110.00, 146.83, 220.00],  # Asus4
        ],
        "tense": [
            [110.00, 155.56, 164.81],  # Am(b5)/E
            [110.00, 146.83, 164.81],  # Asus4
            [103.83, 146.83, 155.56],  # dim color
            [110.00, 130.81, 164.81],  # Am
            [98.00, 146.83, 164.81],   # G6sus
            [103.83, 130.81, 164.81],  # Ab+
            [110.00, 146.83, 174.61],  # Dm/A
            [110.00, 130.81, 164.81],  # Am
        ],
        "mystery": [
            [130.81, 155.56, 196.00],  # Cm
            [123.47, 146.83, 196.00],  # G/B
            [116.54, 146.83, 174.61],  # Bb
            [130.81, 174.61, 196.00],  # Csus4
            [130.81, 155.56, 233.08],  # Cm7
            [116.54, 155.56, 196.00],  # Eb/Bb
            [103.83, 155.56, 196.00],  # Abmaj7
            [123.47, 146.83, 196.00],  # G/B
        ],
        "playful": [
            [261.63, 329.63, 392.00],  # C
            [220.00, 261.63, 329.63],  # Am
            [174.61, 220.00, 261.63],  # F
            [196.00, 246.94, 293.66],  # G
            [261.63, 293.66, 392.00],  # C9
            [220.00, 261.63, 392.00],  # Am7
            [174.61, 261.63, 329.63],  # Fmaj7
            [196.00, 293.66, 392.00],  # G5
        ],
    }

    # Vietnamese pentatonic (ngũ cung) sparse delicate plucks/flute tones
    pentatonic: dict[str, list[float]] = {
        "warm": [293.66, 329.63, 392.00, 440.00, 523.25, 587.33],     # D E G A C D
        "solemn": [220.00, 261.63, 293.66, 329.63, 392.00, 440.00],   # A C D E G A
        "tense": [220.00, 261.63, 293.66, 311.13, 329.63, 440.00],    # minor tense ngũ cung
        "mystery": [261.63, 293.66, 311.13, 392.00, 466.16, 523.25],  # C D Eb G Bb C
        "playful": [392.00, 440.00, 523.25, 587.33, 659.25, 783.99],  # G A C D E G
    }

    seq = chords.get(mood, chords["warm"])
    notes = pentatonic.get(mood, pentatonic["warm"])
    out = np.zeros(n, dtype=np.float32)

    # 1. Warm evolving pad bed with slow detuned shimmer
    bar = n // len(seq)
    for bi, freqs in enumerate(seq):
        s = bi * bar
        e = n if bi == len(seq) - 1 else min(n, s + bar + int(0.8 * sr))
        seg_len = e - s
        if seg_len <= 0:
            continue
        bt = np.arange(seg_len, dtype=np.float32) / sr
        fade_in = np.minimum(1.0, bt / 1.1)
        fade_out = np.minimum(1.0, (bt[-1] - bt) / 1.2)
        env = fade_in * fade_out

        pad = np.zeros(seg_len, dtype=np.float32)
        for fi, f in enumerate(freqs):
            detune = 1.0 + (fi - 1) * 0.0018
            pad += (
                0.55 * np.sin(2 * np.pi * f * bt)
                + 0.25 * np.sin(2 * np.pi * f * detune * bt)
                + 0.10 * np.sin(2 * np.pi * (f * 2.0) * bt)
            ) / len(freqs)

        # Gentle breathing motion unique per mood
        if mood == "tense":
            pulse = 0.72 + 0.28 * np.sin(2 * np.pi * 0.85 * bt + bi * 0.7)
            pad *= pulse
        else:
            swell = 0.82 + 0.18 * np.sin(2 * np.pi * (0.14 + 0.03 * (bi % 3)) * bt)
            pad *= swell

        out[s:e] += (pad * env * 0.65).astype(np.float32)

    # 2. Sparse gentle Vietnamese pentatonic accents (đàn tranh / sáo trúc color)
    rng = np.random.default_rng({"warm": 11, "solemn": 22, "tense": 33, "mystery": 44, "playful": 55}.get(mood, 19))
    step_sec = 2.0 if mood == "playful" else (3.4 if mood == "solemn" else 2.8)
    pos_s = 0.8
    while pos_s < dur - 2.0:
        if rng.random() < (0.72 if mood == "playful" else 0.56):
            freq = float(rng.choice(notes))
            if mood == "solemn":
                note_dur = 3.2
            elif mood == "playful":
                note_dur = 1.4
            else:
                note_dur = 2.4
            ns = int(pos_s * sr)
            ne = min(n, ns + int(note_dur * sr))
            nt = np.arange(ne - ns, dtype=np.float32) / sr
            atk = 0.015 if mood == "playful" else 0.09
            dec = 2.6 if mood == "playful" else 1.25
            nenv = np.minimum(1.0, nt / atk) * np.exp(-nt * dec)
            # Soft warm harmonic decay (minimal brightness so it never fights consonants)
            tone = (
                0.78 * np.sin(2 * np.pi * freq * nt)
                + 0.18 * np.sin(2 * np.pi * freq * 2.0 * nt) * np.exp(-nt * 2.2)
                + 0.04 * np.sin(2 * np.pi * freq * 3.0 * nt) * np.exp(-nt * 3.6)
            )
            gain = 0.24 if mood == "playful" else 0.18
            out[ns:ne] += (tone * nenv * gain).astype(np.float32)
        pos_s += step_sec + float(rng.uniform(-0.35, 0.75))

    # 3. Very slow macro breathing across the whole 36-44s loop
    macro_lfo = 0.88 + 0.12 * np.sin(2 * np.pi * t / raw_dur)
    out = _lowpass_smooth(out * macro_lfo, 20)
    out = _loop_crossfade(out, fade_sec=fade_sec, sr=sr)
    return _normalize_rms(out, BGM_SYNTH_TARGET_RMS, max_peak=0.28)


def get_bgm_loop_info(mood: str, sr: int = SR) -> dict:
    """Inspect active BGM source (override WAV vs built-in evolving loop) and length."""
    override_path = AUDIO_ASSET_ROOT / "bgm" / f"{mood}.wav"
    override = _load_wav_mono(override_path, sr)
    if override is not None:
        return {
            "mood": mood,
            "source": "override",
            "path": str(override_path),
            "duration_sec": round(len(override) / float(sr), 2),
        }
    return {
        "mood": mood,
        "source": "synth",
        "path": None,
        "duration_sec": float(BGM_LOOP_DURATIONS.get(mood, 40.0 if mood != "none" else 0.0)),
    }


def get_bgm(mood: str, n: int, sr: int = SR, offset_samples: int = 0) -> np.ndarray:
    override = _load_wav_mono(AUDIO_ASSET_ROOT / "bgm" / f"{mood}.wav", sr)
    if override is not None:
        base = _normalize_rms(override, BGM_OVERRIDE_TARGET_RMS, max_peak=0.26)
    else:
        base = _synth_bgm_loop(mood, sr)
    if len(base) == 0 or n <= 0:
        return np.zeros(max(0, n), dtype=np.float32)
    off = offset_samples % len(base)
    if off:
        base = np.concatenate([base[off:], base[:off]])
    return _loop_to_length(base, n)


def mix_four_layer_audio(
    voice_wav_path: Path,
    out_wav_path: Path,
    beat_cues: list[dict],
    sr: int = SR,
) -> None:
    """Mix Voice + Auto-Ducked BGM + Ambience + Foley (+ musicCut silence drops)."""
    ensure_audio_asset_dirs()
    voice = _load_wav_mono(voice_wav_path, sr)
    if voice is None:
        raise RuntimeError(f"Could not read voice WAV: {voice_wav_path}")

    n = len(voice)
    bgm_track = np.zeros(n, dtype=np.float32)
    amb_track = np.zeros(n, dtype=np.float32)
    foley_track = np.zeros(n, dtype=np.float32)

    mood_offsets: dict[str, int] = {}
    for cue in beat_cues:
        st = max(0, min(n, int(round(cue["start_s"] * sr))))
        en = max(st, min(n, int(round(cue["end_s"] * sr))))
        seg_n = en - st
        if seg_n <= 0:
            continue

        # 1. BGM bed (continuous phase across consecutive beats of same mood; skipped on musicCut!)
        mood = str(cue.get("bgmMood") or "none")
        if mood != "none" and not cue.get("musicCut"):
            off = mood_offsets.get(mood, 0)
            bed = get_bgm(mood, seg_n, sr, offset_samples=off)
            mood_offsets[mood] = off + seg_n
            cf = min(int(0.28 * sr), seg_n // 4)
            if cf > 1:
                fade = np.linspace(0, 1, cf, dtype=np.float32)
                bed[:cf] *= fade
                bed[-cf:] *= fade[::-1]
            bgm_track[st:en] += bed

        # 2. Scene ambience bed
        amb = str(cue.get("ambience") or "none")
        if amb != "none":
            ab = get_ambience(amb, seg_n, sr)
            cf = min(int(0.22 * sr), seg_n // 4)
            if cf > 1:
                fade = np.linspace(0, 1, cf, dtype=np.float32)
                ab[:cf] *= fade
                ab[-cf:] *= fade[::-1]
            amb_track[st:en] += ab

        # 3. Beat foley cue (supports string or list of strings)
        foley_list = cue.get("foley") or []
        if isinstance(foley_list, str):
            foley_list = [foley_list]
        sfx_legacy = cue.get("sfx")
        if sfx_legacy and sfx_legacy != "none" and sfx_legacy not in foley_list:
            foley_list = [sfx_legacy] + list(foley_list)

        for fi, fk in enumerate(foley_list):
            if not fk or fk == "none":
                continue
            fw = get_foley(str(fk), sr)
            if len(fw) == 0:
                continue
            pos = min(n, st + int(fi * 0.16 * sr))
            end_f = min(n, pos + len(fw))
            foley_track[pos:end_f] += fw[: end_f - pos]

    # Smooth RMS auto-ducking: keep BGM gentle (~ -31 dBFS) while voice speaks, warm (~ -24 dBFS) in gaps
    win = int(0.14 * sr)
    voice_env = np.sqrt(_lowpass_smooth(voice * voice, win))
    duck_gain = np.where(voice_env > 0.022, BGM_DUCK_GAIN, 1.0).astype(np.float32)
    duck_gain = _lowpass_smooth(duck_gain, int(0.24 * sr))
    bgm_track *= duck_gain

    mixed = voice + bgm_track + amb_track + foley_track
    peak = float(np.max(np.abs(mixed))) if n else 0.0
    if peak > 0.96:
        mixed *= 0.94 / peak

    pcm = np.clip(np.round(mixed * 32767.0), -32768, 32767).astype(np.int16)
    out_wav_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_wav_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
