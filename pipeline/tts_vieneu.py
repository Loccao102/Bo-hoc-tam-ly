#!/usr/bin/env python3
"""Generate 48 kHz studio Vietnamese narration for a Bò Học Tâm Lý episode using local VieNeu-TTS v3 Turbo
with Smart Rhetorical Pacing (pauseAfter, inline '||' emphasis breaths, joinNext stitching, exact 1.38s twist silence)
and cloned 'BoHocTamLy' voice reference.
"""
import argparse
import glob
import json
import os
import re
import subprocess
import time
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_REF = os.path.join(ROOT, "assets", "voice_ref", "bo_hoc_tam_ly_ref.wav")
LOCCAO_REF = os.path.join(ROOT, "assets", "voice_ref", "loc_cao_ref.wav")
SHERPA_MODEL = os.environ.get("SHERPA_VI_MODEL") or os.path.join(
    os.path.expanduser("~"), ".cache", "loc-podcast-shorts", "tts", "sherpa-onnx-zipformer-vi-int8-2025-04-20"
)

_EN_ACRONYMS = {
    "AI", "API", "CBT", "CV", "EEG", "FMRI", "GDP", "IQ", "KPI", "KPMG", "OKR", "RAM", "VR", "FR"
}
_ACRONYM_SPECIAL = {
    "fMRI": "<en>f m r i</en>",
    "FMRI": "<en>f m r i</en>",
}
_RE_EXISTING_EN = re.compile(r"(<en>.*?</en>)", re.IGNORECASE | re.DOTALL)
_RE_TOKEN_ACR = re.compile(r"\b(fMRI|[A-Z]{2,5})\b")


def prepare_english_tags(text):
    if not text:
        return text
    parts = _RE_EXISTING_EN.split(text)
    out = []
    for i, part in enumerate(parts):
        if i % 2 == 1:
            out.append(part)
            continue

        def _repl(m):
            tok = m.group(1)
            if tok in _ACRONYM_SPECIAL:
                return _ACRONYM_SPECIAL[tok]
            if tok.upper() in _EN_ACRONYMS:
                return f"<en>{' '.join(tok.lower())}</en>"
            return tok

        out.append(_RE_TOKEN_ACR.sub(_repl, part))
    return "".join(out)


def clean_tts_text(text):
    # Replace em-dashes and hyphens inside prose with commas so VieNeu never swallows words
    text = text.replace("—", ", ").replace("–", ", ")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def build_segments(episode):
    """Build [(beat_idx, text_chunk, pause_after_sec)] honoring pauseAfter, inline ||, joinNext, and twistSilence."""
    beats = episode["beats"]
    segments = []
    i = 0
    while i < len(beats):
        b = beats[i]
        if b.get("twistSilence") or not (b.get("sayTts") or b.get("say") or "").strip():
            if b.get("twistSilence"):
                p = float(b.get("minDur", 1.85))
                p = max(1.85, p)
                if segments:
                    bi, txt, _ = segments[-1]
                    segments[-1] = (bi, txt, p)
                else:
                    segments.append((i, "", p))
            i += 1
            continue

        # Merge if joinNext or next starts with ellipsis
        raw = (b.get("sayTts") or b.get("say") or "").strip()
        beat_idx = i
        last_b = b
        while i + 1 < len(beats):
            nxt = beats[i + 1]
            nxt_say = (nxt.get("sayTts") or nxt.get("say") or "").strip()
            if last_b.get("joinNext") or nxt_say.startswith("…") or nxt_say.startswith("..."):
                raw = raw + " " + nxt_say.lstrip("…. ")
                i += 1
                last_b = nxt
            else:
                break

        # Default rhetorical pause after beat
        next_is_twist = (i + 1 < len(beats)) and bool(beats[i + 1].get("twistSilence"))
        if next_is_twist:
            beat_pause = 0.0
        elif "pauseAfter" in last_b:
            beat_pause = float(last_b["pauseAfter"])
        elif beat_idx == 0:
            beat_pause = 0.38
        elif i == len(beats) - 1:
            beat_pause = 0.45
        else:
            beat_pause = 0.50

        # Split inline rhetorical pauses: '||' = 0.36s emphasis breath, '|||' = 0.60s dramatic pause
        tokens = re.split(r"\s*(\|{2,3})\s*", raw)
        chunks_with_delim = []
        for idx_t in range(0, len(tokens), 2):
            txt_part = tokens[idx_t].strip()
            delim = tokens[idx_t + 1] if idx_t + 1 < len(tokens) else None
            if txt_part:
                chunks_with_delim.append((txt_part, delim))
        for k, (sp, delim) in enumerate(chunks_with_delim):
            if k < len(chunks_with_delim) - 1:
                p_after = 0.60 if delim == "|||" else 0.36
            else:
                p_after = beat_pause
            segments.append((beat_idx, clean_tts_text(sp), p_after))

        i += 1
    return segments


def trim_edges(x, sr, thresh=0.008, keep_ms=35):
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


def join_with_crossfade(chunks_and_pauses, sr):
    rng = np.random.default_rng(2026)
    fade_n = int(0.010 * sr)
    cf_in = 0.5 * (1.0 - np.cos(np.linspace(0, np.pi, fade_n)))
    cf_out = 1.0 - cf_in

    out_parts = [rng.normal(0.0, 0.00018, int(0.08 * sr))]
    for arr, pause_s in chunks_and_pauses:
        if len(arr) > 0:
            seg = arr.copy()
            if len(seg) > 2 * fade_n:
                seg[:fade_n] *= cf_in
                seg[-fade_n:] *= cf_out
            out_parts.append(seg)
        if pause_s > 0:
            out_parts.append(rng.normal(0.0, 0.00015, int(round(pause_s * sr))))
    full = np.concatenate(out_parts)
    peak = float(np.max(np.abs(full)))
    if peak > 1e-6:
        full = full * (0.85 / peak)
    return full


def write_wav_mono(path, x, sr):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    pcm = np.clip(np.round(x * 32767.0), -32768, 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def asr_roundtrip_check(wav_path):
    try:
        import sherpa_onnx
        import soundfile as sf
    except ImportError:
        return None
    if not os.path.isdir(SHERPA_MODEL):
        return None
    enc = glob.glob(os.path.join(SHERPA_MODEL, "encoder*.onnx"))
    dec = glob.glob(os.path.join(SHERPA_MODEL, "decoder*.onnx"))
    joi = glob.glob(os.path.join(SHERPA_MODEL, "joiner*.onnx"))
    if not (enc and dec and joi):
        return None
    tmp16 = wav_path + ".qa16k.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav_path, "-ar", "16000", "-ac", "1", tmp16], check=True)
    data, sr = sf.read(tmp16, dtype="float32")
    os.remove(tmp16)
    rec = sherpa_onnx.OfflineRecognizer.from_transducer(
        encoder=enc[0], decoder=dec[0], joiner=joi[0],
        tokens=os.path.join(SHERPA_MODEL, "tokens.txt"),
        num_threads=4, sample_rate=16000, feature_dim=80, decoding_method="greedy_search",
    )
    texts = []
    step = 24 * sr
    for pos in range(0, len(data), step):
        st = rec.create_stream()
        st.accept_waveform(sr, data[pos:pos + step])
        rec.decode_stream(st)
        if st.result.text.strip():
            texts.append(st.result.text.strip())
    return " ".join(texts)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("slug", help="Episode folder slug under episodes/")
    ap.add_argument("--out", help="Output filename inside episodes/<slug>/audio/ (default: voice_<slug>.wav)")
    ap.add_argument("--ref", default=None, help="Reference voice WAV for cloning (auto-selects channel voice ref if omitted)")
    ap.add_argument("--voice", help="Optional built-in VieNeu preset voice")
    ap.add_argument("--temperature", type=float, default=None, help="Sampling temperature (default: 0.72 for loccao, 0.48 for bhtl)")
    ap.add_argument("--precision", default="fp32", choices=("fp32", "int8"))
    ap.add_argument("--audit-only", action="store_true")
    args = ap.parse_args()

    ep_dir = os.path.join(ROOT, "episodes", args.slug)
    ep_json = os.path.join(ep_dir, "episode.json")
    with open(ep_json, encoding="utf-8") as f:
        episode = json.load(f)

    segments = build_segments(episode)
    print(f"[{args.slug}] Prepared {len(segments)} rhetorical speech segments:")
    for idx, (bi, txt, pa) in enumerate(segments, 1):
        print(f"  {idx:02d} (beat {bi+1:02d}, pause={pa:.2f}s): {prepare_english_tags(txt)}")
    if args.audit_only:
        return

    from vieneu import Vieneu
    t0 = time.time()
    tts = Vieneu(precision=args.precision)
    print(f"Loaded VieNeu-TTS v3 Turbo ({args.precision}) in {time.time() - t0:.2f}s")

    channel = str(episode.get("channel") or "bhtl").strip().lower()
    resolved_ref = args.ref
    if resolved_ref is None:
        if channel == "loccao" and os.path.isfile(LOCCAO_REF):
            resolved_ref = LOCCAO_REF
        else:
            resolved_ref = DEFAULT_REF

    use_temp = args.temperature if args.temperature is not None else (0.72 if channel == "loccao" else 0.48)
    if args.voice:
        voice_name = args.voice
        print(f"Using preset voice: {voice_name} (temp={use_temp})")
    elif resolved_ref and os.path.isfile(resolved_ref):
        is_loccao_voice = (channel == "loccao" and resolved_ref == LOCCAO_REF)
        voice_name = "LocCao" if is_loccao_voice else "BoHocTamLy"
        tts.add_voice(voice_name, resolved_ref, denoise=is_loccao_voice)
        print(f"Cloned voice '{voice_name}' from {resolved_ref} (denoise={is_loccao_voice}, temp={use_temp})")
    else:
        voice_name = "Hải Đăng"
        print(f"Fallback preset voice: {voice_name} (temp={use_temp})")

    sr = 48000
    rendered = []
    seg_meta = []
    cursor = 0.08
    t_gen = 0.0
    speech_dur = 0.0

    for idx, (bi, txt, pause_s) in enumerate(segments, 1):
        if not txt:
            rendered.append((np.zeros(0, dtype=np.float64), pause_s))
            cursor += pause_s
            continue
        tts_txt = prepare_english_tags(txt)
        tg0 = time.time()
        audio = tts.infer(text=tts_txt, voice=voice_name, temperature=use_temp)
        dt = time.time() - tg0
        t_gen += dt
        arr = trim_edges(audio, sr)
        dur = len(arr) / sr
        speech_dur += dur
        print(f"  [{idx:02d}/{len(segments):02d}] {dur:5.2f}s (gen {dt:4.2f}s, pause {pause_s:.2f}s) | {tts_txt[:70]}")
        seg_meta.append({
            "beat_idx": bi,
            "start": round(cursor, 4),
            "end": round(cursor + dur, 4),
            "pause_after": pause_s,
            "text": txt,
        })
        rendered.append((arr, pause_s))
        cursor += dur + pause_s

    full = join_with_crossfade(rendered, sr)
    out_name = args.out or f"voice_{args.slug}.wav"
    out_path = os.path.join(ep_dir, "audio", out_name)
    write_wav_mono(out_path, full, sr)

    meta_path = os.path.join(ep_dir, "generated", "tts_segments.json")
    os.makedirs(os.path.dirname(meta_path), exist_ok=True)
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(seg_meta, f, ensure_ascii=False, indent=2)

    total_dur = len(full) / sr
    print(f"Saved {out_path} | total={total_dur:.2f}s | gen={t_gen:.2f}s | RTF={t_gen/max(0.01,speech_dur):.3f}")

    tr = asr_roundtrip_check(out_path)
    if tr:
        print(f"\nASR Roundtrip QA ({args.slug}):\n  {tr}\n")


if __name__ == "__main__":
    main()
