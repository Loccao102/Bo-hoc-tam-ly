#!/usr/bin/env python3
"""Generate 48 kHz studio English narration for MindBull episodes using 100% local Kokoro-82M v1.0 ONNX.

Emits the exact same `audio/voice_<slug>.wav` + `generated/tts_segments.json` contract as `tts_vieneu.py`
so `audio_v3.py` and `run_episode.py` handle VI & EN episodes identically (including Zero-re-TTS derived Shorts).
"""
from __future__ import annotations

import argparse
import json
import os
import re
import time
import wave
from pathlib import Path

import numpy as np
from scipy.signal import resample_poly

ROOT = Path(__file__).resolve().parents[1]
KOKORO_CACHE = Path(r"C:\Users\Admin\.cache\kokoro-onnx")
SR_OUT = 48000


def clean_en_text(text: str) -> str:
    text = re.sub(r"</?en\b[^>]*>", "", text or "", flags=re.IGNORECASE)
    text = text.replace("—", ", ").replace("–", ", ")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def build_segments(episode: dict) -> list[tuple[int, str, float]]:
    beats = episode["beats"]
    segments: list[tuple[int, str, float]] = []
    i = 0
    while i < len(beats):
        b = beats[i]
        if b.get("twistSilence") or not (b.get("sayTts") or b.get("say") or "").strip():
            if b.get("twistSilence"):
                p = max(1.38, float(b.get("minDur", 1.38)))
                if segments:
                    bi, txt, _ = segments[-1]
                    segments[-1] = (bi, txt, p)
                else:
                    segments.append((i, "", p))
            i += 1
            continue

        raw = clean_en_text(b.get("sayTts") or b.get("say") or "")
        beat_idx = i
        last_b = b
        while i + 1 < len(beats):
            nxt = beats[i + 1]
            nxt_say = clean_en_text(nxt.get("sayTts") or nxt.get("say") or "")
            if last_b.get("joinNext") or nxt_say.startswith("…") or nxt_say.startswith("..."):
                raw = raw + " " + nxt_say.lstrip("…. ")
                i += 1
                last_b = nxt
            else:
                break

        next_is_twist = (i + 1 < len(beats)) and bool(beats[i + 1].get("twistSilence"))
        if next_is_twist:
            beat_pause = 0.0
        elif "pauseAfter" in last_b:
            beat_pause = float(last_b["pauseAfter"])
        else:
            beat_pause = 0.45

        if "||" in raw:
            sub_chunks = [c.strip() for c in raw.split("||") if c.strip()]
            for si, sub in enumerate(sub_chunks):
                p = beat_pause if si == len(sub_chunks) - 1 else 0.24
                segments.append((beat_idx, sub, p))
        else:
            segments.append((beat_idx, raw, beat_pause))
        i += 1
    return segments


def trim_edges(x: np.ndarray, sr: int, thresh: float = 0.006, keep_ms: int = 45) -> np.ndarray:
    x = np.asarray(x, dtype=np.float64).reshape(-1)
    if len(x) == 0:
        return x
    win = max(1, int(0.012 * sr))
    env = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, mode="same"))
    nz = np.where(env > thresh)[0]
    if len(nz) == 0:
        return x
    pad = int(keep_ms * 0.001 * sr)
    return x[max(0, int(nz[0]) - pad):min(len(x), int(nz[-1]) + pad)]


def write_wav_mono(path: Path, samples: np.ndarray, sr: int = SR_OUT) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("slug", help="Episode slug under episodes/<slug>/")
    ap.add_argument("--voice", default="bm_george", help="Kokoro voice (bm_george = calm warm British professor, am_michael = warm US)")
    ap.add_argument("--speed", type=float, default=0.92, help="Calm essay speech speed (default 0.92)")
    args = ap.parse_args()

    ep_dir = ROOT / "episodes" / args.slug
    episode = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    segments = build_segments(episode)

    model_p = KOKORO_CACHE / "kokoro-v1.0.onnx"
    voices_p = KOKORO_CACHE / "voices-v1.0.bin"
    if not model_p.is_file() or not voices_p.is_file():
        raise SystemExit(f"Kokoro ONNX files missing in {KOKORO_CACHE}")

    from kokoro_onnx import Kokoro
    t0 = time.time()
    kokoro = Kokoro(str(model_p), str(voices_p))
    voices = kokoro.get_voices()
    voice = args.voice if args.voice in voices else ("am_michael" if "am_michael" in voices else voices[0])
    lang = "en-gb" if voice.startswith("b") else "en-us"
    print(f"[tts_kokoro] Loaded Kokoro-82M v1.0 in {time.time() - t0:.2f}s | voice={voice} ({lang}) speed={args.speed}", flush=True)

    rng = np.random.default_rng(1963)
    fade_n = int(0.012 * SR_OUT)
    cf_in = 0.5 * (1.0 - np.cos(np.linspace(0, np.pi, fade_n)))
    cf_out = 1.0 - cf_in

    audio_parts = [rng.normal(0.0, 0.00010, int(0.10 * SR_OUT))]
    cursor_sec = 0.10
    meta_segs = []

    for idx, (beat_idx, text, pause_after) in enumerate(segments, start=1):
        if not text:
            audio_parts.append(rng.normal(0.0, 0.00008, int(pause_after * SR_OUT)))
            cursor_sec += pause_after
            continue

        ts = time.time()
        samples, sr_in = kokoro.create(text, voice=voice, speed=args.speed, lang=lang)
        # Resample 24kHz -> 48kHz cleanly
        if sr_in != SR_OUT:
            g = int(np.gcd(SR_OUT, sr_in))
            arr = resample_poly(np.asarray(samples, dtype=np.float64), SR_OUT // g, sr_in // g)
        else:
            arr = np.asarray(samples, dtype=np.float64)
        arr = trim_edges(arr, SR_OUT)
        if len(arr) > 2 * fade_n:
            arr[:fade_n] *= cf_in
            arr[-fade_n:] *= cf_out

        dur = len(arr) / SR_OUT
        start_s = cursor_sec
        end_s = cursor_sec + dur
        audio_parts.append(arr)
        cursor_sec = end_s

        if pause_after > 0:
            audio_parts.append(rng.normal(0.0, 0.00008, int(pause_after * SR_OUT)))
            cursor_sec += pause_after

        meta_segs.append({
            "beat_idx": beat_idx,
            "text": text,
            "start": round(start_s, 4),
            "end": round(end_s, 4),
            "pause_after": round(pause_after, 4),
        })
        print(f"  [{idx:02d}/{len(segments):02d}] {dur:5.2f}s (gen {time.time()-ts:4.2f}s, pause {pause_after:.2f}s) | {text[:72]}", flush=True)

    full = np.concatenate(audio_parts)
    pk = float(np.max(np.abs(full)))
    if pk > 1e-6:
        full = full * (0.85 / pk)

    out_wav = ep_dir / "audio" / f"voice_{args.slug}.wav"
    write_wav_mono(out_wav, full, SR_OUT)
    gen_dir = ep_dir / "generated"
    gen_dir.mkdir(parents=True, exist_ok=True)
    (gen_dir / "tts_segments.json").write_text(json.dumps(meta_segs, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[tts_kokoro] Saved {out_wav} | total={len(full)/SR_OUT:.2f}s | gen={time.time()-t0:.2f}s", flush=True)


if __name__ == "__main__":
    main()
