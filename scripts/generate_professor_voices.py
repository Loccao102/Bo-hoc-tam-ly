import os, subprocess, wave, inspect
from pathlib import Path
import numpy as np
import sys

ROOT = Path(r"c:\Users\Admin\.gemini\antigravity\scratch\bo-hoc-tam-ly")
sys.path.insert(0, str(ROOT / "pipeline"))
from audio_v3 import loudnorm_wav, synth_music_bed, write_wav_stereo, _lp

OUT = ROOT / "episodes" / "demos" / "voice_professor_v2"
OUT.mkdir(parents=True, exist_ok=True)
SR = 48000

# 1. Extract clean warm 8s reference clips from tap08 (5s..13s) and long01 (4s..12s) with vocal-focus cleanup
tap08_mp4 = r"C:\Users\Admin\Downloads\bo-hoc-tam-ly-tap08-9x16.mp4"
long01_mp4 = r"C:\Users\Admin\Downloads\bo-hoc-tam-ly-long01-short-01-asch-vi-9x16.mp4"
ref_tap08 = OUT / "_ref_tap08_8s.wav"
ref_long01 = OUT / "_ref_long01_8s.wav"
ref_old = ROOT / "assets" / "voice_ref" / "bo_hoc_tam_ly_ref.wav"

for src, dst, ss in ((tap08_mp4, ref_tap08, "6.0"), (long01_mp4, ref_long01, "4.0")):
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error", "-ss", ss, "-t", "8.0", "-i", src,
        "-vn", "-ar", "24000", "-ac", "1", "-af", "highpass=f=75,afftdn=nf=-22", str(dst)
    ], check=True)

# Gentle, warm confidant professor audition text (NO harsh '!' shouting — soft commas & pauses!)
SEGMENTS = [
    ("Bạn có bao giờ ngồi cùng một người bạn thân trong quán cà phê, cùng đọc chung một câu chuyện trên mạng...", 0.55),
    ("nhưng bảng tin của bạn và của họ lại giống như hai thế giới hoàn toàn khác nhau không?", 0.60),
    ("Trong tâm lý học xã hội, chúng ta gọi chiếc lồng êm ái ấy là Buồng Vang. Thuật toán chỉ khẽ mở cánh cửa thôi, còn chính trái tim thích được đồng tình của ta mới tự tay khép chốt lại từ bên trong.", 0.50),
]

def trim_edges(x: np.ndarray, sr: int = SR, thresh: float = 0.007, keep_ms: int = 45) -> np.ndarray:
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

def synth_clip(tts, voice: str, temp: float = 0.48) -> np.ndarray:
    rng = np.random.default_rng(2026)
    fade_n = int(0.014 * SR)
    cf_in = 0.5 * (1.0 - np.cos(np.linspace(0, np.pi, fade_n)))
    cf_out = 1.0 - cf_in
    parts = [rng.normal(0.0, 0.00010, int(0.12 * SR))]
    for txt, pause in SEGMENTS:
        raw = tts.infer(text=txt, voice=voice, temperature=temp)
        arr = trim_edges(raw, SR)
        if len(arr) > 2 * fade_n:
            arr[:fade_n] *= cf_in
            arr[-fade_n:] *= cf_out
        parts.append(arr)
        parts.append(rng.normal(0.0, 0.00008, int(pause * SR)))
    full = np.concatenate(parts)
    pk = float(np.max(np.abs(full)))
    if pk > 1e-6:
        full = full * (0.82 / pk)
    return full

def velvet_master(mono: np.ndarray, out_wav: Path, soft_eq: bool = True) -> None:
    tmp_raw = out_wav.with_suffix(".raw.wav")
    tmp_pol = out_wav.with_suffix(".pol.wav")
    write_wav_stereo(tmp_raw, mono, SR)
    # Velvet Professor EQ calibrated directly to ORIGINAL tap08 acoustics (centroid ~1630Hz, harshness ~2.6%!)
    if soft_eq:
        af = (
            "highpass=f=65,"
            "equalizer=f=165:width_type=o:width=1.4:g=2.4,"
            "equalizer=f=3200:width_type=o:width=1.5:g=-3.4,"
            "equalizer=f=5800:width_type=o:width=1.2:g=-3.0,"
            "lowpass=f=7600,"
            "acompressor=threshold=-22dB:ratio=1.55:attack=22:release=260:makeup=1.0,"
            "alimiter=limit=0.92"
        )
    else:
        af = (
            "highpass=f=70,"
            "equalizer=f=180:width_type=o:width=1.2:g=1.8,"
            "equalizer=f=3200:width_type=o:width=1.4:g=-1.5,"
            "acompressor=threshold=-21dB:ratio=1.7:attack=16:release=200:makeup=1.2,"
            "alimiter=limit=0.92"
        )
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp_raw), "-ar", str(SR), "-ac", "1", "-af", af, str(tmp_pol)],
        check=True,
    )
    with wave.open(str(tmp_pol), "rb") as w:
        v = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float64) / 32768.0
    # Always layer 1 ultra-gentle warm Felt Piano bed underneath!
    dur = len(v) / SR
    bed = synth_music_bed(dur, "zine_documentary", [], sr=SR)
    bed = _lp(bed, 1850.0, sr=SR, order=2)
    n = min(len(bed), len(v))
    env = _lp(np.abs(v[:n]), 4.0, sr=SR, order=2)
    speaking = np.clip((env - 0.008) / 0.032, 0.0, 1.0)
    duck = 0.09 + (1.0 - speaking) * 0.11
    mix = np.column_stack([v[:n], v[:n]]) + bed[:n] * duck[:, None]
    tmp_mix = out_wav.with_suffix(".mix.wav")
    write_wav_stereo(tmp_mix, mix, SR)
    loudnorm_wav(tmp_mix, out_wav, target_lufs=-14.5, tp=-1.5)
    for p in (tmp_raw, tmp_pol, tmp_mix):
        p.unlink(missing_ok=True)

def measure(path: Path) -> str:
    with wave.open(str(path), "rb") as w:
        sr = w.getframerate()
        nch = w.getnchannels()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float64) / 32768.0
        if nch > 1:
            x = x.reshape(-1, nch).mean(axis=1)
    nfft, hop = 4096, 1024
    win = np.hanning(nfft)
    freqs = np.fft.rfftfreq(nfft, 1.0 / sr)
    low, high, cent = [], [], []
    for i in range(0, len(x) - nfft, hop):
        seg = x[i:i+nfft]
        if np.sqrt(np.mean(seg**2)) < 0.015:
            continue
        mag = np.abs(np.fft.rfft(seg * win))
        p = mag**2
        tot = np.sum(p) + 1e-12
        low.append(np.sum(p[(freqs >= 80) & (freqs < 400)]) / tot)
        high.append(np.sum(p[(freqs >= 2200) & (freqs < 7000)]) / tot)
        cent.append(np.sum(freqs * mag) / (np.sum(mag) + 1e-12))
    return f"dur={len(x)/sr:.1f}s | centroid={np.mean(cent):.0f}Hz | warmth={np.mean(low)*100:.1f}% | harsh={np.mean(high)*100:.1f}%"

from vieneu import Vieneu
print("Loading VieNeu-TTS v3 Turbo (fp32)...", flush=True)
tts = Vieneu(precision="fp32")
print("infer sig:", inspect.signature(tts.infer), flush=True)
if hasattr(tts, "list_preset_voices"):
    print("presets:", tts.list_preset_voices(), flush=True)

tts.add_voice("OldRef", str(ref_old), denoise=False)
tts.add_voice("Tap08Ref", str(ref_tap08), denoise=False)
tts.add_voice("Long01Ref", str(ref_long01), denoise=False)

cases = [
    ("01_clone_tap08_goc_mem_mai.wav", "Tap08Ref", 0.46, True),
    ("02_clone_long01_goc_mem_mai.wav", "Long01Ref", 0.46, True),
    ("03_clone_ref_cu_loc_am_mem.wav", "OldRef", 0.46, True),
    ("04_giao_su_ThienTamDuc_tam_su.wav", "Thiền Tâm Đức", 0.48, True),
    ("05_ke_chuyen_ThienMinh_diu_dang.wav", "Thiện Minh", 0.48, True),
]

for fname, vname, temp, seq in cases:
    print(f"Synthesizing {fname} (voice={vname}, temp={temp})...", flush=True)
    arr = synth_clip(tts, vname, temp=temp)
    out_p = OUT / fname
    velvet_master(arr, out_p, soft_eq=seq)
    print(f"  -> {fname}: {measure(out_p)}", flush=True)

print("ALL 5 PROFESSOR VOICE AUDITIONS READY IN:", OUT, flush=True)
