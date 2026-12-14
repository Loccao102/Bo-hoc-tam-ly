#!/usr/bin/env python3
"""Align the existing VieNeu segment timing to the Remotion episode bundle."""
from __future__ import annotations

import json
from ep_paths import resolve_episode_dir
import math
import re
import shutil
import subprocess
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def captions(text: str, start: float, end: float) -> list[dict]:
    words = re.findall(r"\S+", text)
    if not words:
        return []
    # Group captions by phrase length; distribute word highlighting across the spoken interval.
    groups = [words[i:i + 7] for i in range(0, len(words), 7)]
    weights = [sum(max(1, len(w.strip(".,!?;:()\"'“”"))) for w in g) for g in groups]
    total = sum(weights) or 1
    cursor = start
    out = []
    for group, weight in zip(groups, weights):
        group_end = cursor + (end - start) * weight / total
        word_weights = [max(1, len(w.strip(".,!?;:()\"'“”"))) for w in group]
        word_total = sum(word_weights) or 1
        wc = cursor
        timed = []
        for word, ww in zip(group, word_weights):
            we = wc + (group_end - cursor) * ww / word_total
            timed.append({"word": word, "start": round(wc, 4), "end": round(we, 4)})
            wc = we
        out.append({"words": timed, "start": round(cursor, 4), "end": round(group_end, 4)})
        cursor = group_end
    return out


def main(slug: str = "bhtl-l01", playback_rate: float = 0.67) -> None:
    ep_dir = resolve_episode_dir(slug)
    episode = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    segs = json.loads((ep_dir / "generated" / "tts_segments.json").read_text(encoding="utf-8"))
    source_wav = ep_dir / "audio" / f"voice_{slug}.wav"
    wav_path = ep_dir / "audio" / f"voice_{slug}_playback.wav"
    if not 0.5 <= playback_rate <= 1.0:
        raise ValueError("playback-rate must be between 0.5 and 1.0")
    # TTS emits unusually brisk Vietnamese speech. Preserve pitch while matching the
    # approved long-form pacing; keep the untouched source WAV for future revisions.
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error", "-i", str(source_wav),
        "-filter:a", f"atempo={playback_rate:.4f}", "-ar", "48000", "-ac", "1", str(wav_path),
    ], check=True)
    with wave.open(str(wav_path), "rb") as wav:
        sr, n = wav.getframerate(), wav.getnframes()
        raw = wav.readframes(n)
        sampwidth, channels = wav.getsampwidth(), wav.getnchannels()
    if sampwidth != 2:
        raise ValueError(f"Expected 16-bit PCM voice, got {sampwidth * 8}-bit")
    import numpy as np
    audio = np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768.0
    if channels > 1:
        audio = audio.reshape(-1, channels).mean(axis=1)
    duration = len(audio) / sr
    fps = int(episode.get("fps", 30))
    by_beat: dict[int, list[dict]] = {}
    for seg in segs:
        by_beat.setdefault(int(seg["beat_idx"]), []).append(seg)

    aligned = []
    cursor = 0.08
    for idx, beat in enumerate(episode["beats"]):
        items = by_beat.get(idx, [])
        if items:
            voice_start = min(float(x["start"]) for x in items) / playback_rate
            voice_end = max(float(x["end"]) for x in items) / playback_rate
            end = max(voice_end + float(items[-1].get("pause_after", 0.45)) / playback_rate, cursor + 0.25)
        else:
            voice_start = cursor
            end = cursor + float(beat.get("minDur", beat.get("pauseAfter", 0.5)))
            voice_end = end
        end = min(end, duration)
        start_frame = round(cursor * fps)
        end_frame = max(start_frame + 1, round(end * fps))
        chunks = []
        for seg in items:
            chunks.extend(captions(str(seg["text"]), float(seg["start"]) / playback_rate, float(seg["end"]) / playback_rate))
        aligned.append({
            **beat,
            "startSec": round(cursor, 4), "endSec": round(end, 4),
            "startFrame": start_frame, "durationFrames": end_frame - start_frame,
            "voiceStartSec": round(voice_start, 4), "voiceEndSec": round(voice_end, 4),
            "chunks": chunks,
        })
        cursor = end

    total_frames = max(1, math.ceil(duration * fps))
    # 30 Hz smoothed RMS gives the host a restrained, speech-reactive mouth cue.
    mouth = []
    window = max(1, sr // fps)
    for frame in range(total_frames):
        part = audio[frame * window:(frame + 1) * window]
        rms = float(np.sqrt(np.mean(part * part))) if len(part) else 0.0
        mouth.append(round(min(1.0, max(0.04, (rms - 0.012) * 18)), 3))
    chapters = []
    for ch in episode["chapters"]:
        bs = [b for b in aligned if b["chapterId"] == ch["id"]]
        if bs:
            chapters.append({
                "id": ch["id"], "title": ch["title"], "chapterNumber": ch["chapterNumber"],
                "startFrame": bs[0]["startFrame"],
                "endFrame": bs[-1]["startFrame"] + bs[-1]["durationFrames"],
            })
    bundle = {
        "slug": slug, "fps": fps, "totalFrames": total_frames, "totalSec": round(duration, 4),
        "audioFile": f"audio/voice_{slug}_playback.wav", "audioNoMusicFile": f"audio/voice_{slug}_playback.wav",
        "meta": episode["meta"], "theme": episode.get("theme", "mind-lab"),
        "outfit": episode.get("outfit", "mind"), "mouthOpen": mouth,
        "chapters": chapters, "beats": aligned, "shortClips": episode["shortClips"],
    }
    bundle_path = ROOT / "studio" / "src" / "episodes" / "activeBundle.json"
    bundle_path.parent.mkdir(parents=True, exist_ok=True)
    bundle_path.write_text(json.dumps(bundle, ensure_ascii=False), encoding="utf-8")
    public_audio = ROOT / "studio" / "public" / "audio" / f"voice_{slug}_playback.wav"
    public_audio.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(wav_path, public_audio)
    (ep_dir / "generated" / "timeline.json").write_text(json.dumps(bundle, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Aligned {len(aligned)} beats, {len(chapters)} chapters; runtime {duration / 60:.2f} min at {playback_rate:.2f}x")
    print(f"Bundle: {bundle_path}")


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("slug", nargs="?", default="bhtl-l01")
    parser.add_argument("--playback-rate", type=float, default=0.67)
    args = parser.parse_args()
    main(args.slug, args.playback_rate)
