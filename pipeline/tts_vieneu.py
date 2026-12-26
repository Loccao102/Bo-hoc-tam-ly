#!/usr/bin/env python3
"""Studio Vietnamese Narration Engine v7 (Local VieNeu-TTS v3 Turbo).

Systemic v7 Upgrades:
  1. Automatic Natural Sentence/Clause Splitting (<=135 chars/chunk) so VieNeu NEVER hits
     its blind max_chars=256 internal cut — guaranteeing clean, natural human pauses!
  2. Native English <en>...</en> IPA Phonemizer Tagging for ALL episode `english_terms`
     plus a comprehensive glossary of football, finance, tech, and geography terms —
     eliminating Vietnamized English pronunciation!
  3. Pitch-preserving `--speed` (FFmpeg atempo) + channel-calibrated pauses so Shorts
     are crisp and engaging (never sleepy), while History retains solemn gravitas.
  4. Accurate post-speed segment timestamps written to `generated/tts_segments.json`.
"""
from __future__ import annotations

import argparse
from concurrent.futures import ProcessPoolExecutor
import glob
import json
import os
import re
import subprocess
import time
import wave

import numpy as np
from ep_paths import resolve_episode_dir

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_REF = os.path.join(ROOT, "assets", "voice_ref", "bo_hoc_tam_ly_ref.wav")
LOCCAO_REF = os.path.join(ROOT, "assets", "voice_ref", "loc_cao_ref.wav")
SHERPA_MODEL = os.environ.get("SHERPA_VI_MODEL") or os.path.join(
    os.path.expanduser("~"), ".cache", "loc-podcast-shorts", "tts", "sherpa-onnx-zipformer-vi-int8-2025-04-20"
)

# Special spoken expansions for acronyms & symbols inside Vietnamese prose
_ACRONYM_SPECIAL: dict[str, str] = {
    "fMRI": "<en>f m r i</en>",
    "FMRI": "<en>f m r i</en>",
    "xGA": "<en>x g a</en>",
    "xG": "<en>x g</en>",
    "F&B": "<en>f and b</en>",
    "COGS": "<en>cogs</en>",
    "UEFA": "<en>u e f a</en>",
    "Opta": "<en>opta</en>",
    "FBref": "<en>f b ref</en>",
    "EIA": "<en>e i a</en>",
    "DWT": "<en>d w t</en>",
    "USD": "đô la Mỹ",
    "AI": "<en>a i</en>",
    "API": "<en>a p i</en>",
    "KPI": "<en>k p i</en>",
    "OKR": "<en>o k r</en>",
    "GDP": "<en>g d p</en>",
    "IQ": "<en>i q</en>",
    "POS": "<en>p o s</en>",
    "CTA": "<en>c t a</en>",
}

# Built-in international terms that VieNeu should pronounce with native English G2P (<en>...</en>)
_BUILTIN_EN_TERMS: list[str] = [
    "Inverted Fullback",
    "Overlapping Fullback",
    "Box Midfield",
    "Rest-Defense",
    "Rest Defense",
    "Premier League",
    "Champions League",
    "Manchester City",
    "Bayern Munich",
    "Pep Guardiola",
    "Philipp Lahm",
    "Kevin De Bruyne",
    "De Bruyne",
    "John Stones",
    "João Cancelo",
    "Joao Cancelo",
    "Cancelo",
    "Gundogan",
    "Haaland",
    "Bernardo",
    "Grealish",
    "Rodri",
    "Man City",
    "Arsenal",
    "Liverpool",
    "Brighton",
    "Newcastle",
    "Etihad",
    "FA Cup",
    "half-space",
    "half space",
    "counter-press",
    "counter press",
    "pressing",
    "winger",
    "fullback",
    "striker",
    "build-up",
    "overload",
    "Cafu",
    "Marcelo",
    "Robertson",
    "Arteta",
    "Klopp",
    "Oolong",
    "topping",
    "syrup",
    "margin",
    "voucher",
    "Pep",
    "Stones",
    "shipper",
    "Barista",
    "marketing",
    "logistics",
    "container",
    "app",
    "drama",
    "radar",
    "review",
    "podcast",
    "shorts",
    "Malacca",
    "Singapore",
    "Malaysia",
    "Indonesia",
    "Phillips",
    "Sumatra",
    "Sunda",
    "Lombok",
    "Myanmar",
    "Hong Kong",
    "Hybrid",
    "Treble",
    "subscribe",
    "like",
    "YouTube",
    "TikTok",
]

_RE_EXISTING_EN = re.compile(r"(<en>.*?</en>)", re.IGNORECASE | re.DOTALL)


def prepare_english_tags(text: str, extra_terms: list[str] | None = None) -> str:
    if not text:
        return text

    # Build deduplicated sorted pattern list (longest first so multi-word phrases win)
    terms: list[str] = []
    seen: set[str] = set()
    for t in (extra_terms or []) + _BUILTIN_EN_TERMS:
        clean_t = str(t or "").strip()
        if len(clean_t) >= 2 and clean_t.lower() not in seen:
            seen.add(clean_t.lower())
            terms.append(clean_t)
    terms.sort(key=len, reverse=True)

    # First replace special acronyms/symbols outside existing <en> tags
    acr_keys = sorted(_ACRONYM_SPECIAL.keys(), key=len, reverse=True)
    acr_pat = re.compile(r"(?<![\w])(" + "|".join(re.escape(k) for k in acr_keys) + r")(?![\w])")
    term_pat = (
        re.compile(r"(?<![\wÀ-ỹ])(" + "|".join(re.escape(t) for t in terms) + r")(?![\wÀ-ỹ])", re.IGNORECASE)
        if terms
        else None
    )

    def _process_plain(seg: str) -> str:
        # 1. Special acronyms
        def _repl_acr(m: re.Match[str]) -> str:
            tok = m.group(1)
            return _ACRONYM_SPECIAL.get(tok, tok)

        seg = acr_pat.sub(_repl_acr, seg)
        if not term_pat:
            return seg

        # 2. Wrap English terms (skipping already created <en>...</en> spans)
        subparts = _RE_EXISTING_EN.split(seg)
        rebuilt = []
        for idx_s, sp in enumerate(subparts):
            if idx_s % 2 == 1:
                rebuilt.append(sp)
            else:
                def _repl_term(m: re.Match[str]) -> str:
                    w = m.group(1).replace("-", " ")
                    return f"<en>{w.lower()}</en>"

                rebuilt.append(term_pat.sub(_repl_term, sp))
        return "".join(rebuilt)

    parts = _RE_EXISTING_EN.split(text)
    out = []
    for i, part in enumerate(parts):
        out.append(part if i % 2 == 1 else _process_plain(part))
    return "".join(out)


def clean_tts_text(text: str) -> str:
    text = text.replace("—", ", ").replace("–", ", ").replace("...", ", ").replace("…", ", ")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def split_natural_sentences(text: str, max_chars: int = 135) -> list[tuple[str, str]]:
    """Split prose into clean natural sentences/clauses so VieNeu never cuts mid-phrase.

    Returns [(chunk_text, boundary_kind)] where boundary_kind in {'clause', 'sentence', 'end'}.
    """
    text = clean_tts_text(text)
    if not text:
        return []

    # Split on sentence-ending punctuation followed by whitespace (avoid decimals like 2.8)
    raw_sents = [s.strip() for s in re.split(r"(?<=[.!?])\s+(?=[A-ZÀ-Ỹ0-9\"“‘<])", text) if s.strip()]
    if not raw_sents:
        raw_sents = [text]

    out: list[tuple[str, str]] = []
    for si, sent in enumerate(raw_sents):
        is_last_sent = si == len(raw_sents) - 1
        if len(sent) <= max_chars:
            out.append((sent, "end" if is_last_sent else "sentence"))
            continue

        # Split overly long sentence cleanly at a comma/colon/semicolon nearest the midpoint
        pieces: list[str] = []
        rem = sent
        while len(rem) > max_chars:
            mid = len(rem) // 2
            best_pos = -1
            best_dist = 9999
            for m in re.finditer(r"[,;:]\s+", rem):
                pos = m.end()
                if 28 <= pos <= len(rem) - 22:
                    dist = abs(pos - mid)
                    if dist < best_dist:
                        best_dist = dist
                        best_pos = pos
            if best_pos > 0:
                pieces.append(rem[:best_pos].strip())
                rem = rem[best_pos:].strip()
            else:
                # Fallback: split at nearest space to max_chars
                sp = rem.rfind(" ", 30, max_chars)
                if sp < 0:
                    break
                pieces.append(rem[:sp].strip())
                rem = rem[sp:].strip()
        if rem:
            pieces.append(rem)

        for pi, pc in enumerate(pieces):
            is_last_piece = pi == len(pieces) - 1
            if is_last_piece:
                out.append((pc, "end" if is_last_sent else "sentence"))
            else:
                out.append((pc, "clause"))
    return out


def build_segments(
    episode: dict,
    is_solemn: bool = False,
    sleep_pauses: bool = False,
    max_chars: int = 135,
) -> list[tuple[int, str, float]]:
    """Build [(beat_idx, text_chunk, pause_after_sec)] with natural sentence-level cadence."""
    beats = episode["beats"]
    segments: list[tuple[int, str, float]] = []

    if sleep_pauses:
        clause_pause = 0.20
        sent_pause = 0.45
        default_beat_pause = 1.20
    else:
        clause_pause = 0.12 if is_solemn else 0.08
        sent_pause = 0.28 if is_solemn else 0.20
        default_beat_pause = 0.40 if is_solemn else 0.28

    i = 0
    while i < len(beats):
        b = beats[i]
        raw = (b.get("sayTts") or b.get("say") or b.get("narration") or "").strip()
        if b.get("twistSilence") or not raw:
            if b.get("twistSilence"):
                p = max(1.6, float(b.get("minDur", 1.6)))
                if segments:
                    bi, txt, _ = segments[-1]
                    segments[-1] = (bi, txt, p)
                else:
                    segments.append((i, "", p))
            i += 1
            continue

        beat_idx = i
        last_b = b
        while i + 1 < len(beats):
            nxt = beats[i + 1]
            nxt_say = (nxt.get("sayTts") or nxt.get("say") or nxt.get("narration") or "").strip()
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
        elif beat_idx == 0:
            beat_pause = 0.30 if is_solemn else 0.22
        elif i == len(beats) - 1:
            beat_pause = 0.42
        else:
            beat_pause = default_beat_pause

        # Support inline explicit '||' / '|||' pauses first, then natural sentence splitting
        tokens = re.split(r"\s*(\|{2,3})\s*", raw)
        for idx_t in range(0, len(tokens), 2):
            txt_part = tokens[idx_t].strip()
            delim = tokens[idx_t + 1] if idx_t + 1 < len(tokens) else None
            if not txt_part:
                continue
            sub_chunks = split_natural_sentences(txt_part, max_chars=max_chars)
            for sc_idx, (sc_txt, kind) in enumerate(sub_chunks):
                is_final_of_part = sc_idx == len(sub_chunks) - 1
                if is_final_of_part:
                    if delim == "|||":
                        p_after = 0.55
                    elif delim == "||":
                        p_after = 0.30
                    else:
                        p_after = beat_pause
                elif kind == "sentence":
                    p_after = sent_pause
                else:
                    p_after = clause_pause
                segments.append((beat_idx, sc_txt, p_after))

        i += 1
    return segments


def trim_edges(x: np.ndarray, sr: int, thresh: float = 0.008, keep_ms: int = 28) -> np.ndarray:
    x = np.asarray(x, dtype=np.float64).reshape(-1)
    if len(x) == 0:
        return x
    win = max(1, int(0.010 * sr))
    env = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, mode="same"))
    nz = np.where(env > thresh)[0]
    if len(nz) == 0:
        return x
    pad = int(keep_ms * 0.001 * sr)
    return x[max(0, int(nz[0]) - pad) : min(len(x), int(nz[-1]) + pad)]


def join_with_crossfade(chunks_and_pauses: list[tuple[np.ndarray, float]], sr: int) -> np.ndarray:
    rng = np.random.default_rng(2026)
    fade_n = int(0.008 * sr)
    cf_in = 0.5 * (1.0 - np.cos(np.linspace(0, np.pi, fade_n)))
    cf_out = 1.0 - cf_in

    out_parts = [rng.normal(0.0, 0.00014, int(0.06 * sr))]
    for arr, pause_s in chunks_and_pauses:
        if len(arr) > 0:
            seg = arr.copy()
            if len(seg) > 2 * fade_n:
                seg[:fade_n] *= cf_in
                seg[-fade_n:] *= cf_out
            out_parts.append(seg)
        if pause_s > 0:
            out_parts.append(rng.normal(0.0, 0.00012, int(round(pause_s * sr))))
    full = np.concatenate(out_parts)
    peak = float(np.max(np.abs(full)))
    if peak > 1e-6:
        full = full * (0.85 / peak)
    return full


def write_wav_mono(path: str, x: np.ndarray, sr: int) -> None:
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    pcm = np.clip(np.round(x * 32767.0), -32768, 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def asr_roundtrip_check(wav_path: str) -> str | None:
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
        encoder=enc[0],
        decoder=dec[0],
        joiner=joi[0],
        tokens=os.path.join(SHERPA_MODEL, "tokens.txt"),
        num_threads=4,
        sample_rate=16000,
        feature_dim=80,
        decoding_method="greedy_search",
    )
    texts = []
    step = 24 * sr
    for pos in range(0, len(data), step):
        chunk = data[pos : pos + step]
        if len(chunk) < int(0.5 * sr):
            continue
        try:
            st = rec.create_stream()
            st.accept_waveform(sr, chunk)
            rec.decode_stream(st)
            if st.result.text.strip():
                texts.append(st.result.text.strip())
        except Exception as exc:
            print(f"[asr_qa] Skipped chunk at {pos / sr:.1f}s: {exc}")
    return " ".join(texts)


def _worker_synth_chunk_group(payload: dict) -> list[tuple[int, np.ndarray, float]]:
    """Synthesize a slice of segments inside a dedicated VieNeu worker process."""
    from vieneu import Vieneu

    precision = payload["precision"]
    voice_arg = payload["voice_arg"]
    ref_path = payload["ref_path"]
    channel = payload["channel"]
    use_temp = payload["use_temp"]
    items = payload["items"]  # list[(orig_idx, tts_txt)]
    sr = 48000

    tts = Vieneu(precision=precision)
    if voice_arg:
        voice_name = tts.get_preset_voice(voice_arg) if hasattr(tts, "get_preset_voice") else voice_arg
    elif channel == "loccao" and ref_path is None:
        voice_name = tts.get_preset_voice("Hải Đăng")
    else:
        resolved_ref = ref_path or DEFAULT_REF
        if resolved_ref and os.path.isfile(resolved_ref):
            voice_name = "LocCao" if channel == "loccao" else "BoHocTamLy"
            tts.add_voice(voice_name, resolved_ref, denoise=False)
        else:
            voice_name = tts.get_preset_voice("Hải Đăng")

    results: list[tuple[int, np.ndarray, float]] = []
    for orig_idx, tts_txt in items:
        if not tts_txt:
            results.append((orig_idx, np.zeros(0, dtype=np.float64), 0.0))
            continue
        t0 = time.time()
        audio = tts.infer(text=tts_txt, voice=voice_name, temperature=use_temp, silence_p=0.08)
        dt = time.time() - t0
        arr = trim_edges(audio, sr)
        results.append((orig_idx, arr, dt))
    return results


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug", help="Episode folder slug")
    ap.add_argument("--out", help="Output filename inside audio/ (default: voice_<slug>.wav)")
    ap.add_argument("--ref", default=None, help="Reference voice WAV for cloning")
    ap.add_argument("--voice", help="Optional built-in VieNeu preset voice")
    ap.add_argument("--temperature", type=float, default=None)
    ap.add_argument("--speed", type=float, default=None, help="Pitch-preserving speaking speed multiplier (default: 1.10 for loccao, 1.0 otherwise)")
    ap.add_argument("--pitch", type=float, default=None, help="Subtle pitch multiplier (e.g. 1.035 = +3.5%% brighter; default: 1.035 for loccao, 0.975 for --cinema-eq, 1.0 otherwise)")
    ap.add_argument("--precision", default="fp32", choices=("fp32", "int8"))
    ap.add_argument("--cinema-eq", action="store_true", help="Apply documentary baritone EQ + -14 LUFS mastering")
    ap.add_argument("--sleep-pauses", action="store_true", help="Use calmer bedtime sentence/chapter pauses")
    ap.add_argument("--max-chars", type=int, default=135, help="Max characters per natural TTS chunk (default 135; 175-190 faster for sleep)")
    ap.add_argument("--workers", type=int, default=1, help="Parallel VieNeu worker processes (e.g. 2 on multi-core CPU for ~1.8x faster longform TTS)")
    ap.add_argument("--skip-asr", action="store_true", help="Skip Sherpa-ONNX roundtrip QA to save time on long episodes")
    ap.add_argument("--audit-only", action="store_true")
    args = ap.parse_args()

    ep_dir = str(resolve_episode_dir(args.slug))
    ep_json = os.path.join(ep_dir, "episode.json")
    with open(ep_json, encoding="utf-8") as f:
        episode = json.load(f)

    channel = str(episode.get("channel") or "bhtl").strip().lower()
    is_solemn = channel in {"vn-history"}
    extra_en = [str(x) for x in (episode.get("english_terms") or [])]

    default_speed = 1.10 if channel == "loccao" else 1.0
    speed = max(0.82, min(1.35, float(args.speed if args.speed is not None else default_speed)))
    if args.pitch is not None:
        pitch = max(0.90, min(1.12, float(args.pitch)))
    elif args.cinema_eq:
        pitch = 0.975
    elif channel == "loccao":
        pitch = 1.035
    else:
        pitch = 1.0

    segments = build_segments(
        episode,
        is_solemn=is_solemn,
        sleep_pauses=args.sleep_pauses,
        max_chars=max(90, min(220, int(args.max_chars))),
    )
    print(f"[{args.slug}] Prepared {len(segments)} natural sentence/clause segments (speed={speed:.2f}x, pitch={pitch:.3f}, precision={args.precision}, workers={args.workers}):")
    if args.audit_only:
        for idx, (bi, txt, pa) in enumerate(segments, 1):
            print(f"  {idx:02d} (beat {bi+1:02d}, pause={pa:.2f}s): {prepare_english_tags(txt, extra_en)}")
        return

    sr = 48000
    use_temp = args.temperature if args.temperature is not None else (0.52 if channel in {"vn-sport", "vn-teardown", "loccao"} else 0.48)
    rendered: list[tuple[np.ndarray, float]] = []
    seg_meta: list[dict] = []
    cursor = 0.06
    t_gen = 0.0
    speech_dur = 0.0
    n_workers = max(1, min(4, int(args.workers)))

    if n_workers > 1 and len(segments) >= 8:
        # Round-robin shard across worker processes for balanced load
        t_par0 = time.time()
        shards: list[list[tuple[int, str]]] = [[] for _ in range(n_workers)]
        for i, (_, txt, _) in enumerate(segments):
            tts_txt = prepare_english_tags(txt, extra_en) if txt else ""
            shards[i % n_workers].append((i, tts_txt))
        payloads = [
            {
                "precision": args.precision,
                "voice_arg": args.voice,
                "ref_path": args.ref,
                "channel": channel,
                "use_temp": use_temp,
                "items": sh,
            }
            for sh in shards
            if sh
        ]
        print(f"Launching {len(payloads)} parallel VieNeu-TTS ({args.precision}) workers for {len(segments)} segments...", flush=True)
        arr_by_idx: dict[int, tuple[np.ndarray, float]] = {}
        with ProcessPoolExecutor(max_workers=len(payloads)) as ex:
            for worker_res in ex.map(_worker_synth_chunk_group, payloads):
                for orig_idx, arr, dt in worker_res:
                    arr_by_idx[orig_idx] = (arr, dt)
        t_gen = time.time() - t_par0
        for idx, (bi, txt, pause_s) in enumerate(segments):
            arr, dt = arr_by_idx[idx]
            if not txt:
                rendered.append((np.zeros(0, dtype=np.float64), pause_s))
                cursor += pause_s
                continue
            dur = len(arr) / sr
            speech_dur += dur
            seg_meta.append({
                "beat_idx": bi,
                "start": round(cursor, 4),
                "end": round(cursor + dur, 4),
                "pause_after": pause_s,
                "text": txt,
            })
            rendered.append((arr, pause_s))
            cursor += dur + pause_s
        print(f"Parallel TTS complete: {speech_dur:.1f}s speech synthesized in {t_gen:.1f}s wall-clock (RTF={t_gen/max(1.0,speech_dur):.2f}x)", flush=True)
    else:
        from vieneu import Vieneu

        t0 = time.time()
        tts = Vieneu(precision=args.precision)
        print(f"Loaded VieNeu-TTS v3 Turbo ({args.precision}) in {time.time() - t0:.2f}s")

        if args.voice:
            voice_name = tts.get_preset_voice(args.voice) if hasattr(tts, "get_preset_voice") else args.voice
            print(f"Using preset voice: {args.voice} (temp={use_temp})")
        elif channel == "loccao" and args.ref is None:
            voice_name = tts.get_preset_voice("Hải Đăng")
            print(f"Using locked Loc Cao preset voice: Hải Đăng (temp={use_temp})")
        else:
            resolved_ref = args.ref or DEFAULT_REF
            if resolved_ref and os.path.isfile(resolved_ref):
                voice_name = "LocCao" if channel == "loccao" else "BoHocTamLy"
                tts.add_voice(voice_name, resolved_ref, denoise=False)
                print(f"Cloned voice '{voice_name}' from {resolved_ref} (temp={use_temp})")
            else:
                voice_name = tts.get_preset_voice("Hải Đăng")
                print(f"Fallback preset voice: Hải Đăng (temp={use_temp})")

        for idx, (bi, txt, pause_s) in enumerate(segments, 1):
            if not txt:
                rendered.append((np.zeros(0, dtype=np.float64), pause_s))
                cursor += pause_s
                continue
            tts_txt = prepare_english_tags(txt, extra_en)
            tg0 = time.time()
            audio = tts.infer(text=tts_txt, voice=voice_name, temperature=use_temp, silence_p=0.08)
            dt = time.time() - tg0
            t_gen += dt
            arr = trim_edges(audio, sr)
            dur = len(arr) / sr
            speech_dur += dur
            print(f"  [{idx:02d}/{len(segments):02d}] {dur:5.2f}s (gen {dt:4.2f}s, pause {pause_s:.2f}s) | {tts_txt[:74]}", flush=True)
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

    filters: list[str] = ["highpass=f=80" if channel == "loccao" else "highpass=f=65"]
    if args.cinema_eq:
        filters.extend([
            "equalizer=f=118:t=q:w=1.2:g=2.8",
            "equalizer=f=390:t=q:w=1.4:g=-1.8",
            "equalizer=f=2900:t=q:w=1.3:g=2.0",
            "acompressor=threshold=-18dB:ratio=2.4:attack=12:release=140:makeup=1.6",
        ])
    elif channel == "loccao":
        filters.extend([
            "equalizer=f=180:t=q:w=1.3:g=0.8",
            "equalizer=f=3200:t=q:w=1.3:g=2.2",
            "equalizer=f=7500:t=q:w=1.2:g=1.2",
            "acompressor=threshold=-18dB:ratio=2.2:attack=9:release=110:makeup=1.5",
        ])
    else:
        filters.extend([
            "equalizer=f=150:t=q:w=1.2:g=1.4",
            "equalizer=f=3200:t=q:w=1.3:g=1.8",
            "acompressor=threshold=-18dB:ratio=2.2:attack=10:release=120:makeup=1.4",
        ])
    # Combine pitch shift & speaking speed into a SINGLE WSOLA atempo pass (cleanest acoustics, frame-exact duration = T / speed)
    if abs(pitch - 1.0) > 0.004:
        tempo = max(0.50, min(2.00, speed / pitch))
        filters.append(f"asetrate=48000*{pitch:.4f},aresample=48000,atempo={tempo:.4f}")
    elif abs(speed - 1.0) > 0.005:
        filters.append(f"atempo={speed:.4f}")
    filters.append("loudnorm=I=-14.0:TP=-1.0:LRA=7")

    tmp_eq = out_path + ".master_tmp.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", out_path, "-af", ",".join(filters), "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", tmp_eq],
        check=True,
    )
    os.replace(tmp_eq, out_path)

    # Scale segment timestamps cleanly by 1 / speed so Remotion beat alignment is frame-exact
    if abs(speed - 1.0) > 0.005:
        inv = 1.0 / speed
        for s in seg_meta:
            s["start"] = round(s["start"] * inv, 4)
            s["end"] = round(s["end"] * inv, 4)
            s["pause_after"] = round(s["pause_after"] * inv, 4)

    meta_path = os.path.join(ep_dir, "generated", "tts_segments.json")
    os.makedirs(os.path.dirname(meta_path), exist_ok=True)
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(seg_meta, f, ensure_ascii=False, indent=2)

    with wave.open(out_path, "rb") as wf:
        final_dur = wf.getnframes() / float(wf.getframerate() or 48000)
    print(f"Saved {out_path} | total={final_dur:.2f}s (speed={speed:.2f}x, pitch={pitch:.3f}) | gen={t_gen:.2f}s")

    if not args.skip_asr:
        tr = asr_roundtrip_check(out_path)
        if tr:
            print(f"\nASR Roundtrip QA ({args.slug}):\n  {tr}\n")


if __name__ == "__main__":
    main()
