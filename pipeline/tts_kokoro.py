#!/usr/bin/env python3
"""Generate 48 kHz studio English narration for MindBull episodes using 100% local Kokoro-82M v1.0 ONNX.

Supports both `kokoro_onnx` and `sherpa_onnx` (with automatic zero-OOV morphological + compound + G2P lexicon
expansion so ZERO words are ever skipped). Emits `audio/voice_<slug>.wav` + `generated/tts_segments.json`.
"""
from __future__ import annotations

import argparse
from ep_paths import resolve_episode_dir
import json
import os
import re
import time
import wave
from pathlib import Path

import numpy as np
from scipy.signal import resample_poly

ROOT = Path(__file__).resolve().parents[1]
KOKORO_CACHE = Path(os.environ.get("KOKORO_CACHE") or (Path.home() / ".cache" / "kokoro-onnx"))
SHERPA_KOKORO_CACHE = Path(
    os.environ.get("SHERPA_KOKORO_DIR")
    or (Path.home() / ".cache" / "loc-podcast-shorts" / "tts" / "kokoro-multi-lang-v1_0")
)
SR_OUT = 48000

SHERPA_KOKORO_VOICES = {
    "af_alloy": 0, "af_aoede": 1, "af_bella": 2, "af_heart": 3, "af_jessica": 4,
    "af_kore": 5, "af_nicole": 6, "af_nova": 7, "af_river": 8, "af_sarah": 9, "af_sky": 10,
    "am_adam": 11, "am_echo": 12, "am_eric": 13, "am_fenrir": 14, "am_liam": 15,
    "am_michael": 16, "am_onyx": 17, "am_puck": 18,
    "bf_alice": 20, "bf_emma": 21, "bf_isabella": 22, "bf_lily": 23,
    "bm_daniel": 24, "bm_fable": 25, "bm_george": 26, "bm_lewis": 27,
}

_ONES = [
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
    "seventeen", "eighteen", "nineteen",
]
_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]

_BUILTIN_PHONEMES: dict[str, str] = {
    "asch": "ˈ æ ʃ",
    "milgram": "m ˈ ɪ l ɡ ɹ ə m",
    "latane": "l ə t ˈ A n",
    "darley": "d ˈ ɑ ɹ l i",
    "mindbull": "m ˈ I n d b ʊ l",
    "kahneman": "k ˈ ɑ n ə m ə n",
    "tversky": "t ə v ˈ ɜ ɹ s k i",
    "zeigarnik": "z I ɡ ˈ ɑ ɹ n ɪ k",
    "dunning": "d ˈ ʌ n ɪ ŋ",
    "kruger": "k ɹ ˈ u ɡ ə ɹ",
    "dopamine": "d ˈ O p ə m i n",
    "oxytocin": "ˌ ɑ k s i t ˈ O s ɪ n",
    "amygdala": "ə m ˈ ɪ ɡ d ə l ə",
    "doomscrolling": "d ˈ u m s k ɹ O l ɪ ŋ",
    "julianne": "ʤ ˈ u l i æ n",
    "lunstad": "l ˈ ʌ n s t æ d",
    "dunbar": "d ˈ ʌ n b ɑ ɹ",
    "turkle": "t ˈ ɜ ɹ k ə l",
    "waldinger": "w ˈ ɔ l d ɪ ŋ ə ɹ",
    "pychyl": "p ˈ ɪ ʧ ə l",
    "sirois": "s ɪ ɹ w ˈ ɑ",
    "hershfield": "h ˈ ɜ ɹ ʃ f i l d",
    "cialdini": "ʧ ɑ l d ˈ i n i",
    "regan": "ɹ ˈ i ɡ ə n",
    "freedman": "f ɹ ˈ i d m ə n",
    "fraser": "f ɹ ˈ A z ə ɹ",
    "worchel": "w ˈ ɔ ɹ ʧ ə l",
    "plos": "p l ˈ ɑ s",
    "mit": "ˌ ɛ m ˈ I t ˈ i",
    "fmri": "ˌ ɛ f ˌ ɛ m ɑ ɹ ˈ I",
    "youtube": "j ˈ u t u b",
    "tiktok": "t ˈ ɪ k t ɑ k",
    "netflix": "n ˈ ɛ t f l ɪ k s",
}

_SIBILANT_END = {"s", "z", "ʃ", "ʒ", "ʧ", "ʤ"}
_VOICELESS_END = {"p", "t", "k", "f", "θ"}
_ALVEOLAR_STOP = {"t", "d", "ɾ"}


def _int_to_words(n: int) -> str:
    if n < 0:
        return "minus " + _int_to_words(-n)
    if n < 20:
        return _ONES[n]
    if n < 100:
        t, r = divmod(n, 10)
        return _TENS[t] + (f" {_ONES[r]}" if r else "")
    if n < 1000:
        h, r = divmod(n, 100)
        return f"{_ONES[h]} hundred" + (f" {_int_to_words(r)}" if r else "")
    if n < 1_000_000:
        th, r = divmod(n, 1000)
        return f"{_int_to_words(th)} thousand" + (f" {_int_to_words(r)}" if r else "")
    return str(n)


def _year_or_int(n: int) -> str:
    if 1900 <= n <= 1999:
        hi, lo = divmod(n, 100)
        if lo == 0:
            return f"{_int_to_words(hi)} hundred"
        if lo < 10:
            return f"{_int_to_words(hi)} oh {_ONES[lo]}"
        return f"{_int_to_words(hi)} {_int_to_words(lo)}"
    if 2000 <= n <= 2009:
        lo = n - 2000
        return "two thousand" + (f" {_ONES[lo]}" if lo else "")
    if 2010 <= n <= 2099:
        return f"twenty {_int_to_words(n - 2000)}"
    return _int_to_words(n)


def clean_en_text(text: str) -> str:
    text = re.sub(r"</?en\b[^>]*>", "", text or "", flags=re.IGNORECASE)
    text = text.replace("—", ", ").replace("–", ", ")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def normalize_en_for_sherpa(text: str) -> str:
    t = clean_en_text(text)
    t = t.replace("“", " ").replace("”", " ").replace('"', " ").replace("’", "'").replace("‘", "'")
    t = re.sub(r"(^|[\s,(])'+", r"\1", t)
    t = re.sub(r"'+($|[\s,.)!?;:])", r"\1", t)
    t = t.replace("…", ", ").replace("&", " and ")
    t = t.replace("é", "e").replace("è", "e").replace("á", "a").replace("ö", "o").replace("ü", "u")
    t = re.sub(r"\$(\d+(?:,\d{3})*)", lambda m: f"{_int_to_words(int(m.group(1).replace(',', '')))} dollars", t)

    def _pct(m: re.Match) -> str:
        val = m.group(1)
        if "." in val:
            a, b = val.split(".", 1)
            return f"{_int_to_words(int(a))} point {' '.join(_ONES[int(c)] for c in b if c.isdigit())} percent"
        return f"{_int_to_words(int(val))} percent"

    t = re.sub(r"(\d+(?:\.\d+)?)%", _pct, t)
    t = re.sub(r"\b(\d{1,3}(?:,\d{3})+)\b", lambda m: _int_to_words(int(m.group(1).replace(",", ""))), t)
    t = re.sub(r"\b(\d{1,6})\b", lambda m: _year_or_int(int(m.group(1))), t)
    t = re.sub(r"([A-Za-z])-([A-Za-z])", r"\1 \2", t)
    t = re.sub(r"\s*,\s*,+", ", ", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def _add_s_phonemes(base_ph: str) -> str:
    toks = base_ph.split()
    last = toks[-1] if toks else ""
    if last in _SIBILANT_END:
        return base_ph + " ɪ z"
    if last in _VOICELESS_END:
        return base_ph + " s"
    return base_ph + " z"


def _add_ed_phonemes(base_ph: str) -> str:
    toks = base_ph.split()
    last = toks[-1] if toks else ""
    if last in _ALVEOLAR_STOP:
        return base_ph + " ɪ d"
    if last in _VOICELESS_END or last in {"s", "ʃ", "ʧ"}:
        return base_ph + " t"
    return base_ph + " d"


def _simple_g2p_fallback(word: str) -> str:
    w = re.sub(r"[^a-z]", "", word.lower())
    digraphs = [
        ("tion", "ʃ ə n"), ("sion", "ʒ ə n"), ("ch", "ʧ"), ("sh", "ʃ"), ("th", "θ"),
        ("ph", "f"), ("ng", "ŋ"), ("qu", "k w"), ("ee", "i"), ("oo", "u"), ("ai", "A"),
        ("ay", "A"), ("ea", "i"), ("oa", "O"), ("ow", "O"), ("ou", "W"), ("oi", "Y"),
        ("oy", "Y"), ("ck", "k"),
    ]
    singles = {
        "a": "æ", "b": "b", "c": "k", "d": "d", "e": "ɛ", "f": "f", "g": "ɡ",
        "h": "h", "i": "ɪ", "j": "ʤ", "k": "k", "l": "l", "m": "m", "n": "n",
        "o": "ɑ", "p": "p", "q": "k", "r": "ɹ", "s": "s", "t": "t", "u": "ʌ",
        "v": "v", "w": "w", "x": "k s", "y": "i", "z": "z",
    }
    out: list[str] = []
    i = 0
    while i < len(w):
        matched = False
        for dg, ph in digraphs:
            if w.startswith(dg, i):
                out.extend(ph.split())
                i += len(dg)
                matched = True
                break
        if not matched:
            ch = w[i]
            if i + 1 < len(w) and w[i + 1] == ch and ch in "bcdfgklmnprstz":
                i += 1
            out.extend(singles.get(ch, "").split())
            i += 1
    return " ".join(out) if out else "ə"


def _resolve_word_phonemes(word: str, lex: dict[str, str], depth: int = 0) -> str | None:
    w = word.lower()
    if w in lex:
        return lex[w]
    if w in _BUILTIN_PHONEMES:
        return _BUILTIN_PHONEMES[w]

    if w.endswith("'s") and len(w) > 2:
        base = _resolve_word_phonemes(w[:-2], lex, depth + 1)
        if base:
            return _add_s_phonemes(base)
    if w.endswith("ies") and len(w) > 4:
        base = lex.get(w[:-3] + "y")
        if base:
            return _add_s_phonemes(base)
    if w.endswith("es") and len(w) > 3:
        for cand in (w[:-2], w[:-1]):
            if cand in lex:
                return _add_s_phonemes(lex[cand])
    if w.endswith("s") and not w.endswith("ss") and len(w) > 2:
        base = _resolve_word_phonemes(w[:-1], lex, depth + 1) if depth < 2 else lex.get(w[:-1])
        if base:
            return _add_s_phonemes(base)
    if w.endswith("ied") and len(w) > 4 and (w[:-3] + "y") in lex:
        return _add_ed_phonemes(lex[w[:-3] + "y"])
    if w.endswith("ed") and len(w) > 3:
        cands = [w[:-2], w[:-1]]
        if len(w) > 4 and w[-3] == w[-4]:
            cands.append(w[:-3])
        for cand in cands:
            base = _resolve_word_phonemes(cand, lex, depth + 1) if depth < 1 else lex.get(cand)
            if base:
                return _add_ed_phonemes(base)
    if w.endswith("ing") and len(w) > 4:
        cands = [w[:-3], w[:-3] + "e"]
        if len(w) > 5 and w[-4] == w[-5]:
            cands.append(w[:-4])
        for cand in cands:
            base = _resolve_word_phonemes(cand, lex, depth + 1) if depth < 1 else lex.get(cand)
            if base:
                return base + " ɪ ŋ"
    if w.endswith("ly") and len(w) > 4:
        for cand in (w[:-2], w[:-2] + "e", w[:-3] + "y" if w.endswith("ily") else ""):
            if cand and cand in lex:
                return lex[cand] + " l i"
    if w.endswith("er") and len(w) > 4:
        for cand in (w[:-2], w[:-1]):
            if cand in lex:
                return lex[cand] + " ə ɹ"

    if depth < 2:
        for pref, p_ph in (
            ("over", "O v ə ɹ"), ("out", "W t"), ("anti", "æ n t i"),
            ("pre", "p ɹ i"), ("non", "n ɑ n"), ("mis", "m ɪ s"),
            ("un", "ʌ n"), ("re", "ɹ i"),
        ):
            if w.startswith(pref) and len(w) > len(pref) + 2:
                rest = _resolve_word_phonemes(w[len(pref):], lex, depth + 1)
                if rest:
                    return f"{p_ph} {rest}"
        for split_i in range(3, len(w) - 2):
            left, right = w[:split_i], w[split_i:]
            if left in lex:
                r_ph = _resolve_word_phonemes(right, lex, depth + 1)
                if r_ph:
                    return f"{lex[left]} {r_ph}"
    return None


def ensure_oov_lexicon(texts: list[str], kokoro_dir: Path, accent: str = "gb") -> str:
    base_path = kokoro_dir / (f"lexicon-{accent}-en.txt")
    base_lex: dict[str, str] = {}
    with base_path.open(encoding="utf-8") as f:
        for line in f:
            parts = line.strip().split(maxsplit=1)
            if len(parts) == 2:
                base_lex[parts[0].lower()] = parts[1]

    custom_path = kokoro_dir / f"lexicon-{accent}-en-custom.txt"
    custom_lex: dict[str, str] = {}
    if custom_path.is_file():
        with custom_path.open(encoding="utf-8") as f:
            for line in f:
                parts = line.strip().split(maxsplit=1)
                if len(parts) == 2:
                    custom_lex[parts[0].lower()] = parts[1]

    added = 0
    for text in texts:
        for raw_w in re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?", text):
            w = raw_w.lower()
            if w in base_lex or w in custom_lex:
                continue
            ph = _resolve_word_phonemes(w, base_lex) or _simple_g2p_fallback(w)
            custom_lex[w] = ph
            added += 1

    if added > 0 or not custom_path.is_file():
        with custom_path.open("w", encoding="utf-8") as f:
            for k in sorted(custom_lex.keys()):
                f.write(f"{k} {custom_lex[k]}\n")
        if added > 0:
            print(f"[tts_kokoro] auto-resolved {added} OOV English word(s) -> {custom_path.name}", flush=True)
    return f"{base_path},{custom_path}"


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
            tokens = re.split(r"\s*(\|{2,3})\s*", raw)
            chunks_with_delim = []
            for idx_t in range(0, len(tokens), 2):
                txt_part = tokens[idx_t].strip()
                delim = tokens[idx_t + 1] if idx_t + 1 < len(tokens) else None
                if txt_part:
                    chunks_with_delim.append((txt_part, delim))
            for si, (sub, delim) in enumerate(chunks_with_delim):
                if si == len(chunks_with_delim) - 1:
                    p = beat_pause
                else:
                    p = 0.55 if delim == "|||" else 0.32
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

    ep_dir = resolve_episode_dir(args.slug)
    episode = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    segments = build_segments(episode)

    model_p = KOKORO_CACHE / "kokoro-v1.0.onnx"
    voices_p = KOKORO_CACHE / "voices-v1.0.bin"
    t0 = time.time()
    use_sherpa = False
    kokoro = None
    sherpa_tts = None
    sid = 26
    voice = args.voice
    lang = "en-gb" if voice.startswith("b") else "en-us"

    try:
        if not model_p.is_file() or not voices_p.is_file():
            raise FileNotFoundError(f"Kokoro ONNX files missing in {KOKORO_CACHE}")
        from kokoro_onnx import Kokoro
        kokoro = Kokoro(str(model_p), str(voices_p))
        voices = kokoro.get_voices()
        voice = args.voice if args.voice in voices else ("am_michael" if "am_michael" in voices else voices[0])
        lang = "en-gb" if voice.startswith("b") else "en-us"
        print(f"[tts_kokoro] Loaded kokoro-onnx v1.0 in {time.time() - t0:.2f}s | voice={voice} ({lang}) speed={args.speed}", flush=True)
    except (ImportError, FileNotFoundError):
        s_model = SHERPA_KOKORO_CACHE / "model.onnx"
        s_voices = SHERPA_KOKORO_CACHE / "voices.bin"
        s_tokens = SHERPA_KOKORO_CACHE / "tokens.txt"
        if not (s_model.is_file() and s_voices.is_file() and s_tokens.is_file()):
            raise SystemExit(
                f"Neither kokoro-onnx ({KOKORO_CACHE}) nor sherpa-onnx Kokoro ({SHERPA_KOKORO_CACHE}) found."
            )
        import sherpa_onnx
        voice = args.voice if args.voice in SHERPA_KOKORO_VOICES else "bm_george"
        sid = SHERPA_KOKORO_VOICES[voice]
        accent = "gb" if voice.startswith("b") else "us"
        lang = f"en-{accent}"
        norm_texts = [normalize_en_for_sherpa(txt) for _, txt, _ in segments if txt]
        lex_spec = ensure_oov_lexicon(norm_texts, SHERPA_KOKORO_CACHE, accent=accent)
        data_dir = SHERPA_KOKORO_CACHE / "espeak-ng-data"
        cfg = sherpa_onnx.OfflineTtsConfig(
            model=sherpa_onnx.OfflineTtsModelConfig(
                kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
                    model=str(s_model),
                    voices=str(s_voices),
                    tokens=str(s_tokens),
                    data_dir=str(data_dir) if data_dir.is_dir() else "",
                    lexicon=lex_spec,
                ),
                num_threads=min(6, os.cpu_count() or 2),
            ),
            max_num_sentences=1,
        )
        sherpa_tts = sherpa_onnx.OfflineTts(cfg)
        use_sherpa = True
        print(f"[tts_kokoro] Loaded sherpa-onnx Kokoro v1.0 (zero-OOV) in {time.time() - t0:.2f}s | voice={voice} (sid={sid}, {lang}) speed={args.speed}", flush=True)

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
        if use_sherpa:
            spoken = normalize_en_for_sherpa(text)
            res = sherpa_tts.generate(spoken, sid=sid, speed=args.speed)
            samples, sr_in = res.samples, res.sample_rate
        else:
            samples, sr_in = kokoro.create(text, voice=voice, speed=args.speed, lang=lang)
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
