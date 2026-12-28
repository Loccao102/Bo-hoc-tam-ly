#!/usr/bin/env python3
"""Production Edge Neural TTS v6 with exact WordBoundary timestamps + Cinema EQ mastering.

Channel voice routing (creator-approved):
  - global-geo     (Atlas & Ash)     -> en-US-AndrewMultilingualNeural (EN-01 Storyteller)
  - global-biz     (Ledger & Lore)   -> en-US-BrianMultilingualNeural  (EN-02 Deep Doc)
  - global-history (Chronos & Crown) -> en-GB-RyanNeural               (EN-03 British BBC)

Outputs:
  - episodes/<slug>/audio/voice_<slug>.wav (48kHz mono, Cinema EQ + -14 LUFS)
  - episodes/<slug>/generated/tts_segments.json (exact beat timings + per-word timings!)
"""
from __future__ import annotations

import argparse
import asyncio
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path
from typing import Any

from ep_paths import resolve_episode_dir

ROOT = Path(__file__).resolve().parents[1]

CHANNEL_EDGE_PROFILES: dict[str, dict[str, Any]] = {
    "global-geo": {
        "voice": "en-US-AndrewMultilingualNeural",
        "rate": "+9%",
        "eq": "warm",
        "pitch_ratio": 0.99,
    },
    "global-biz": {
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+8%",
        "eq": "baritone",
        "pitch_ratio": 0.985,
    },
    "global-history": {
        "voice": "en-GB-RyanNeural",
        "rate": "+6%",
        "eq": "epic",
        "pitch_ratio": 0.98,
    },
}


def wav_duration(path: Path) -> float:
    with wave.open(str(path), "rb") as wf:
        return wf.getnframes() / float(wf.getframerate() or 48000)


def master_cinema_wav(in_path: Path, out_wav: Path, eq_mode: str, pitch_ratio: float) -> None:
    filters = ["highpass=f=65"]
    if abs(pitch_ratio - 1.0) > 0.004:
        filters.append(f"asetrate=48000*{pitch_ratio:.4f},aresample=48000,atempo={1.0 / pitch_ratio:.4f}")

    if eq_mode == "epic":
        filters.extend([
            "equalizer=f=108:t=q:w=1.1:g=3.6",
            "equalizer=f=360:t=q:w=1.3:g=-2.2",
            "equalizer=f=2500:t=q:w=1.3:g=1.8",
            "acompressor=threshold=-17dB:ratio=2.8:attack=10:release=150:makeup=2.0",
        ])
    elif eq_mode == "baritone":
        filters.extend([
            "equalizer=f=118:t=q:w=1.2:g=3.0",
            "equalizer=f=390:t=q:w=1.4:g=-2.0",
            "equalizer=f=2900:t=q:w=1.3:g=2.0",
            "acompressor=threshold=-18dB:ratio=2.6:attack=12:release=140:makeup=1.8",
        ])
    else:
        filters.extend([
            "equalizer=f=130:t=q:w=1.2:g=2.2",
            "equalizer=f=420:t=q:w=1.4:g=-1.5",
            "equalizer=f=3100:t=q:w=1.3:g=1.8",
            "acompressor=threshold=-18dB:ratio=2.4:attack=14:release=130:makeup=1.5",
        ])

    filters.append("loudnorm=I=-14.0:TP=-1.0:LRA=7")
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(in_path),
            "-af", ",".join(filters),
            "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le",
            str(out_wav),
        ],
        check=True,
    )


async def synth_beat_edge(text: str, voice: str, rate: str, out_mp3: Path, max_retries: int = 10) -> list[dict[str, Any]]:
    import edge_tts

    last_err: Exception | None = None
    for attempt in range(1, max_retries + 1):
        try:
            comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, boundary="WordBoundary")
            words: list[dict[str, Any]] = []
            with out_mp3.open("wb") as f:
                async for chunk in comm.stream():
                    ctype = chunk.get("type")
                    if ctype == "audio":
                        f.write(chunk["data"])
                    elif ctype == "WordBoundary":
                        offset_s = float(chunk.get("offset", 0)) / 1e7
                        dur_s = float(chunk.get("duration", 0)) / 1e7
                        words.append({
                            "word": str(chunk.get("text", "")),
                            "startSec": round(offset_s, 4),
                            "endSec": round(offset_s + max(0.06, dur_s), 4),
                        })
            if out_mp3.is_file() and out_mp3.stat().st_size > 1024:
                await asyncio.sleep(0.45)
                return words
            raise RuntimeError("Empty audio received from edge_tts")
        except Exception as exc:
            last_err = exc
            if out_mp3.is_file():
                out_mp3.unlink(missing_ok=True)
            if attempt < max_retries:
                wait_s = min(18.0, 2.0 * attempt)
                print(f"    [edge_tts retry {attempt}/{max_retries}] {exc.__class__.__name__} -> waiting {wait_s:.1f}s...", flush=True)
                await asyncio.sleep(wait_s)
    raise RuntimeError(f"edge_tts failed after {max_retries} attempts: {last_err}")


async def synthesize_episode(slug: str, voice_override: str | None = None, rate_override: str | None = None) -> int:
    ep_dir = resolve_episode_dir(slug)
    slug = ep_dir.name
    ep_json = ep_dir / "episode.json"
    data = json.loads(ep_json.read_text(encoding="utf-8"))
    channel = str(data.get("channel") or "global-geo").strip().lower()
    fps = int(data.get("fps") or 30)

    prof = CHANNEL_EDGE_PROFILES.get(channel, CHANNEL_EDGE_PROFILES["global-geo"])
    voice = voice_override or prof["voice"]
    rate = rate_override or prof["rate"]
    eq_mode = prof["eq"]
    pitch_ratio = float(prof["pitch_ratio"])

    audio_dir = ep_dir / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    gen_dir = ep_dir / "generated"
    gen_dir.mkdir(parents=True, exist_ok=True)
    cache_dir = gen_dir / "edge_cache"
    cache_dir.mkdir(parents=True, exist_ok=True)

    beats = data.get("beats") or []
    seg_meta: list[dict[str, Any]] = []
    cursor_sec = 0.0

    with tempfile.TemporaryDirectory() as td:
        td_path = Path(td)
        concat_list = td_path / "concat.txt"
        concat_lines: list[str] = []

        for idx, b in enumerate(beats):
            txt = str(b.get("sayTts") or b.get("say") or b.get("narration") or b.get("headline") or "").strip()
            is_sleep = bool(rate and rate.startswith("-"))
            default_pause = (1.35 if idx < len(beats) - 1 else 0.8) if is_sleep else (0.16 if idx < len(beats) - 1 else 0.28)
            pause_s = float(b.get("pauseAfter", default_pause))
            import hashlib
            h = hashlib.sha256(f"{voice}|{rate}|{txt}".encode("utf-8")).hexdigest()[:12]
            mp3_p = cache_dir / f"b{idx:02d}_{h}.mp3"
            meta_p = cache_dir / f"b{idx:02d}_{h}.json"
            wav_p = td_path / f"b{idx:02d}.wav"

            if mp3_p.is_file() and mp3_p.stat().st_size > 1024 and meta_p.is_file():
                words = json.loads(meta_p.read_text(encoding="utf-8"))
                cached_lbl = " [CACHE]"
            else:
                words = await synth_beat_edge(txt, voice, rate, mp3_p)
                meta_p.write_text(json.dumps(words, ensure_ascii=False), encoding="utf-8")
                cached_lbl = ""
            # Convert mp3 + exact silence tail to 48kHz mono wav
            subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "error",
                    "-i", str(mp3_p),
                    "-af", f"apad=pad_dur={pause_s:.3f}",
                    "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le",
                    str(wav_p),
                ],
                check=True,
            )
            dur = wav_duration(wav_p)
            word_timings = [
                {
                    "word": w["word"],
                    "startFrame": max(0, int(round(w["startSec"] * fps))),
                    "endFrame": max(1, int(round(w["endSec"] * fps))),
                }
                for w in words
            ]
            seg_meta.append({
                "beat_idx": idx,
                "start": round(cursor_sec, 4),
                "end": round(cursor_sec + dur, 4),
                "duration": round(dur, 4),
                "text": txt,
                "wordTimings": word_timings,
            })
            concat_lines.append(f"file '{wav_p.as_posix()}'")
            cursor_sec += dur
            print(f"  [{idx+1:02d}/{len(beats):02d}]{cached_lbl} {dur:5.2f}s ({len(word_timings)} words) | {txt[:66]}")

        concat_list.write_text("\n".join(concat_lines) + "\n", encoding="utf-8")
        raw_joined = td_path / "joined.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(concat_list), "-c", "copy", str(raw_joined)],
            check=True,
        )

        out_wav = audio_dir / f"voice_{slug}.wav"
        master_cinema_wav(raw_joined, out_wav, eq_mode=eq_mode, pitch_ratio=pitch_ratio)

    (gen_dir / "tts_segments.json").write_text(json.dumps(seg_meta, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[tts_edge_v6] Saved {out_wav} | voice={voice} | total={cursor_sec:.2f}s")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Edge Neural TTS v6 with Cinema EQ & Word Timings")
    ap.add_argument("slug")
    ap.add_argument("--voice", default=None)
    ap.add_argument("--rate", default=None)
    args = ap.parse_args()
    return asyncio.run(synthesize_episode(args.slug, args.voice, args.rate))


if __name__ == "__main__":
    raise SystemExit(main())
