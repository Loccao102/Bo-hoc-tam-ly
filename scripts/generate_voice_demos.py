#!/usr/bin/env python3
"""Generate 5 short (~16s) pure fp32 voice audition demos (ZERO atempo distortion!)
so the user can pick the exact channel voice + music balance before full episodes.
"""
from __future__ import annotations

import os
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "pipeline"))
from audio_v3 import loudnorm_wav, synth_music_bed, write_wav_stereo, _lp

OUT = ROOT / "episodes" / "demos" / "voice_audition"
REF = ROOT / "assets" / "voice_ref" / "bo_hoc_tam_ly_ref.wav"
SR = 48000

SEGMENTS = [
    ("Nếu cả phòng họp đồng thanh chọn một đáp án sai rành rành, bạn có dám giơ tay nói ngược lại không?", 0.55),
    ("Năm 1951, nhà tâm lý học <en>Solomon Asch</en> làm một bài kiểm tra thị lực siêu dễ.", 0.45),
    ("Kết quả khiến cả giới khoa học giật mình: bảy mươi lăm phần trăm thí sinh vẫn chọn sai theo đám đông, chỉ vì sợ cảm giác đứng một mình.", 0.45),
]


def trim_edges(x: np.ndarray, sr: int = SR, thresh: float = 0.008, keep_ms: int = 35) -> np.ndarray:
    x = np.asarray(x, dtype=np.float64).reshape(-1)
    if len(x) == 0:
        return x
    win = max(1, int(0.010 * sr))
    env = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, mode="same"))
    nz = np.where(env > thresh)[0]
    if len(nz) == 0:
        return x
    pad = int(keep_ms * 0.001 * sr)
    return x[max(0, int(nz[0]) - pad):min(len(x), int(nz[-1]) + pad)]


def synth_clip(tts, voice: str, temp: float) -> np.ndarray:
    rng = np.random.default_rng(2026)
    fade_n = int(0.010 * SR)
    cf_in = 0.5 * (1.0 - np.cos(np.linspace(0, np.pi, fade_n)))
    cf_out = 1.0 - cf_in
    parts = [rng.normal(0.0, 0.00012, int(0.08 * SR))]
    for txt, pause in SEGMENTS:
        raw = tts.infer(text=txt, voice=voice, temperature=temp)
        arr = trim_edges(raw, SR)
        if len(arr) > 2 * fade_n:
            arr[:fade_n] *= cf_in
            arr[-fade_n:] *= cf_out
        parts.append(arr)
        parts.append(rng.normal(0.0, 0.00010, int(pause * SR)))
    full = np.concatenate(parts)
    pk = float(np.max(np.abs(full)))
    if pk > 1e-6:
        full = full * (0.85 / pk)
    return full


def polish_and_save(mono: np.ndarray, out_wav: Path, with_music: bool = False) -> None:
    tmp_raw = out_wav.with_suffix(".raw.wav")
    tmp_pol = out_wav.with_suffix(".pol.wav")
    write_wav_stereo(tmp_raw, mono, SR)
    # Warm broadcast EQ + gentle compression, ZERO atempo time-stretching!
    af = (
        "highpass=f=70,"
        "equalizer=f=180:width_type=o:width=1.2:g=1.8,"
        "equalizer=f=3200:width_type=o:width=1.4:g=1.2,"
        "acompressor=threshold=-20dB:ratio=2.0:attack=8:release=140:makeup=1.5,"
        "alimiter=limit=0.92"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp_raw), "-ar", str(SR), "-ac", "1", "-af", af, str(tmp_pol)],
        check=True,
    )
    with wave.open(str(tmp_pol), "rb") as w:
        v = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float64) / 32768.0
    if with_music:
        dur = len(v) / SR
        bed = synth_music_bed(dur, "zine_documentary", [], sr=SR)
        n = min(len(bed), len(v))
        env = _lp(np.abs(v[:n]), 4.5, sr=SR, order=2)
        speaking = np.clip((env - 0.008) / 0.035, 0.0, 1.0)
        duck = 0.12 + (1.0 - speaking) * 0.14
        mix = np.column_stack([v[:n], v[:n]]) + bed[:n] * duck[:, None]
        tmp_mix = out_wav.with_suffix(".mix.wav")
        write_wav_stereo(tmp_mix, mix, SR)
        loudnorm_wav(tmp_mix, out_wav, target_lufs=-14.5, tp=-1.5)
        tmp_mix.unlink(missing_ok=True)
    else:
        loudnorm_wav(tmp_pol, out_wav, target_lufs=-14.5, tp=-1.5)
    tmp_raw.unlink(missing_ok=True)
    tmp_pol.unlink(missing_ok=True)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    from vieneu import Vieneu

    print("Loading VieNeu-TTS v3 Turbo (fp32 pure quality)...", flush=True)
    tts = Vieneu(precision="fp32")
    tts.add_voice("BoHocTamLy", str(REF), denoise=False)

    print("[1/5] Cloned BoHocTamLy (fp32, temp=0.60, pure 1.0x)...", flush=True)
    clone_audio = synth_clip(tts, "BoHocTamLy", temp=0.60)
    polish_and_save(clone_audio, OUT / "01_clone_BoHocTamLy_fp32_pure.wav", with_music=False)

    print("[2/5] Cloned BoHocTamLy (fp32 + gentle Felt Piano music)...", flush=True)
    polish_and_save(clone_audio, OUT / "02_clone_BoHocTamLy_fp32_with_music.wav", with_music=True)

    for idx, (preset, fname, temp) in enumerate([
        ("Thiện Minh", "03_preset_ThienMinh_ke_chuyen_fp32.wav", 0.60),
        ("Hải Đăng", "04_preset_HaiDang_tu_nhien_fp32.wav", 0.62),
        ("Thiền Tâm Đức", "05_preset_ThienTamDuc_tram_am_fp32.wav", 0.58),
    ], start=3):
        print(f"[{idx}/5] Preset '{preset}' (fp32, temp={temp}, pure 1.0x)...", flush=True)
        arr = synth_clip(tts, preset, temp=temp)
        polish_and_save(arr, OUT / fname, with_music=False)

    print("Done! Saved 5 fp32 voice audition clips to:", OUT, flush=True)


if __name__ == "__main__":
    main()
