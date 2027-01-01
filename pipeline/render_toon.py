#!/usr/bin/env python3
"""One-command CLI pipeline for the locked Option A Chubby Ink Clean Toon Engine.

Locked defaults (approved 2026-12-22):
  - Channels: vn-history (Bò Học Lịch Sử), vn-lit (Bò Học Văn), vn-geo (Bò Học Địa Lý)
  - Style: Option A (Chubby Ink Clean) + RealCartoonAtlas / ToonAtlas (d3-geo 50m)
  - Voice: VieNeu-TTS preset "Hải Đăng" (speed=1.09, pitch=1.015, temperature=0.54)
  - Audio mastering: FFmpeg -14 LUFS + optional subtle procedural SFX (NumPy)
  - Lip-sync: 30fps RMS amplitude envelope mapped to Rhubarb visemes (X, A-F)

Examples:
  python pipeline/render_toon.py ep/vn-lit/short/vl-s01-chi-pheo-nam-cao-ho-so-nan-nhan/toon.json --qa-only
  python pipeline/render_toon.py ep/vn-lit/short/vl-s01-chi-pheo-nam-cao-ho-so-nan-nhan/toon.json --skip-tts --still-frames 60,420
  python pipeline/render_toon.py ep/vn-lit/short/vl-s01-chi-pheo-nam-cao-ho-so-nan-nhan/toon.json --concurrency 6
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
STUDIO_DIR = ROOT / "studio"
CAST_PRESETS_TS = STUDIO_DIR / "src" / "toon" / "castPresets.ts"
PUBLIC_AUDIO_DIR = STUDIO_DIR / "public" / "audio"

VALID_CHANNELS = {"vn-history", "vn-lit", "vn-geo", "vn-sport"}
VALID_FORMATS = {"short", "long"}
VALID_STAGES = {"binh_than_dock", "vu_dai_village", "atlas_studio", "quote_night", "sunset_memorial"}
VALID_SHOTS = {
    "wide_stage",
    "closeup_bust",
    "ots_left",
    "ots_right",
    "split_vs",
    "map_pip",
    "spotlight_stage",
    "crowd_march",
    "comic_triptych",
    # V3 Edutainment & Storytelling shots
    "chapter_card",
    "chalkboard_sketch",
    "timeline_scroll",
    "relation_graph",
    "animated_chart_host",
    "flashback_sepia",
    "side_scroll_chase",
    "court_tribunal",
    "peephole_pov",
    "archive_desk",
    "thought_bubble",
    "metaphor_scale",
    "retro_tv_news",
    "custom_scene",
    # V6 Geo & Sport Embedded Pro shots
    "geo_real_map",
    "sport_tactical_pitch",
    "sport_hero_stage",
    # V7 First-Person Legend Animated Action Cinema
    "football_action",
}
MAX_SHOT_OVERLAP_RATIO = 0.40
VALID_TRANSITIONS = {"cut", "whip_left", "whip_right", "pop_zoom", "flash", "iris"}
VALID_SFX = {
    "gong",
    "whoosh",
    "pop",
    "boom",
    "whistle_short",
    "stadium_swell",
    "breaking_whoosh",
    "radar_ping",
    "none",
}

FPS = 30
TAIL_SEC = 0.85
MAX_SENTENCE_CHARS = 142

# Add pipeline dir to path so we can cleanly reuse tts_vieneu & title_sanitizer helpers
PIPELINE_DIR = Path(__file__).resolve().parent
if str(PIPELINE_DIR) not in sys.path:
    sys.path.insert(0, str(PIPELINE_DIR))

from title_sanitizer import clean_filename, clean_link_target, clean_viewer_title, has_internal_id
from qa_zero_repeat import validate_zero_repeat


def load_known_cast_presets() -> set[str]:
    """Extract all preset keys directly from studio/src/toon/castPresets.ts."""
    if not CAST_PRESETS_TS.is_file():
        return set()
    src = CAST_PRESETS_TS.read_text(encoding="utf-8")
    m = re.search(r"TOON_CAST_PRESETS[^=]*=\s*\{(.*?)\n\};", src, re.DOTALL)
    if not m:
        return set()
    return set(re.findall(r"^\s{2}([a-zA-Z0-9_]+)\s*:\s*\{", m.group(1), re.MULTILINE))


def split_sentences_for_qa(text: str) -> list[str]:
    cleaned = re.sub(r"\s+", " ", text.replace("—", ", ").replace("–", ", ")).strip()
    if not cleaned:
        return []
    parts = [p.strip() for p in re.split(r"(?<=[.!?])\s+", cleaned) if p.strip()]
    return parts or [cleaned]


def qa_validate_bundle(bundle: dict, toon_path: Path, compare_path: Path | None = None) -> tuple[list[str], list[str]]:
    """Return (errors, warnings) for a toon.json bundle."""
    errors: list[str] = []
    warnings: list[str] = []

    known_presets = load_known_cast_presets()
    ep_id = str(bundle.get("id") or "").strip()
    channel = str(bundle.get("channel") or "").strip()
    fmt = str(bundle.get("format") or "").strip()
    beats = bundle.get("beats") or []

    if not ep_id:
        errors.append("Missing required field: id")
    for top_field in ("title", "shortTopic"):
        fv = bundle.get(top_field)
        if isinstance(fv, str) and has_internal_id(fv):
            errors.append(f"Field '{top_field}' contains forbidden internal code: '{fv}'")
    if channel not in VALID_CHANNELS:
        errors.append(f"Invalid channel '{channel}'. Expected one of: {sorted(VALID_CHANNELS)}")
    if fmt not in VALID_FORMATS:
        errors.append(f"Invalid format '{fmt}'. Expected one of: {sorted(VALID_FORMATS)}")
    if not beats or not isinstance(beats, list):
        errors.append("Missing or empty beats[] array")
        return errors, warnings

    if fmt == "short" and not bundle.get("longHubId"):
        warnings.append("Short bundle missing longHubId (Short->Long funnel link recommended).")

    for i, b in enumerate(beats):
        bid = str(b.get("id") or f"b{i+1:02d}")
        stage = str(b.get("stage") or "")
        if stage not in VALID_STAGES:
            errors.append(f"[{bid}] Invalid stage '{stage}'. Valid: {sorted(VALID_STAGES)}")

        shot = str(b.get("shot") or "wide_stage")
        if shot not in VALID_SHOTS:
            errors.append(f"[{bid}] Invalid shot '{shot}'. Valid: {sorted(VALID_SHOTS)}")

        transition = str(b.get("transition") or "cut")
        if transition not in VALID_TRANSITIONS:
            errors.append(f"[{bid}] Invalid transition '{transition}'. Valid: {sorted(VALID_TRANSITIONS)}")

        if shot == "split_vs" and not isinstance(b.get("splitVs"), dict):
            errors.append(f"[{bid}] shot='split_vs' requires splitVs object.")
        if shot == "custom_scene" and not b.get("customScene"):
            errors.append(f"[{bid}] shot='custom_scene' requires customScene identifier.")
        if shot == "chapter_card" and not isinstance(b.get("chapterCard"), dict):
            errors.append(f"[{bid}] shot='chapter_card' requires chapterCard object.")
        if shot == "chalkboard_sketch" and not isinstance(b.get("chalkboard"), dict):
            errors.append(f"[{bid}] shot='chalkboard_sketch' requires chalkboard object.")
        if shot == "timeline_scroll" and not isinstance(b.get("timeline"), dict):
            errors.append(f"[{bid}] shot='timeline_scroll' requires timeline object.")
        if shot == "relation_graph" and not isinstance(b.get("relationGraph"), dict):
            errors.append(f"[{bid}] shot='relation_graph' requires relationGraph object.")
        if shot == "animated_chart_host" and not isinstance(b.get("chartHost"), dict):
            errors.append(f"[{bid}] shot='animated_chart_host' requires chartHost object.")
        if shot == "archive_desk" and not isinstance(b.get("archiveDesk"), dict):
            errors.append(f"[{bid}] shot='archive_desk' requires archiveDesk object.")
        if shot == "court_tribunal" and not isinstance(b.get("tribunal"), dict):
            errors.append(f"[{bid}] shot='court_tribunal' requires tribunal object.")
        if shot == "side_scroll_chase" and not isinstance(b.get("chase"), dict):
            errors.append(f"[{bid}] shot='side_scroll_chase' requires chase object.")
        if shot == "thought_bubble" and not isinstance(b.get("thought"), dict):
            errors.append(f"[{bid}] shot='thought_bubble' requires thought object.")
        if shot == "metaphor_scale" and not isinstance(b.get("scaleMetaphor"), dict):
            errors.append(f"[{bid}] shot='metaphor_scale' requires scaleMetaphor object.")
        if shot == "retro_tv_news" and not isinstance(b.get("tvNews"), dict):
            errors.append(f"[{bid}] shot='retro_tv_news' requires tvNews object.")
        if shot == "geo_real_map" and not isinstance(b.get("geoRealMap"), dict):
            errors.append(f"[{bid}] shot='geo_real_map' requires geoRealMap object.")
        if shot == "sport_tactical_pitch" and not isinstance(b.get("sportPitch"), dict):
            errors.append(f"[{bid}] shot='sport_tactical_pitch' requires sportPitch object.")
        if shot == "sport_hero_stage" and not isinstance(b.get("sportHero"), dict):
            errors.append(f"[{bid}] shot='sport_hero_stage' requires sportHero object.")
        if shot == "football_action" and not isinstance(b.get("footballAction"), dict):
            errors.append(f"[{bid}] shot='football_action' requires footballAction object.")

        sfx = str(b.get("sfx") or "none")
        if sfx not in VALID_SFX:
            errors.append(f"[{bid}] Invalid sfx '{sfx}'. Valid: {sorted(VALID_SFX)}")

        narr = str(b.get("narration") or "").strip()
        if not narr:
            errors.append(f"[{bid}] Empty narration text")
        else:
            # Rule: 0 raw digits in Vietnamese spoken TTS
            digits = re.findall(r"\d+", narr)
            if digits:
                errors.append(f"[{bid}] Raw digits in narration (write out in Vietnamese words): {digits} -> '{narr}'")

            # Rule: 0 stray angle brackets outside <en>...</en>
            stripped_en = re.sub(r"<en>.*?</en>", "", narr, flags=re.IGNORECASE)
            if "<" in stripped_en or ">" in stripped_en:
                errors.append(f"[{bid}] Forbidden '<' or '>' characters in narration: '{narr}'")

            # Rule: Sentences <= 142 chars for clean VieNeu-TTS breathing
            for sent in split_sentences_for_qa(narr):
                if len(sent) > MAX_SENTENCE_CHARS:
                    errors.append(f"[{bid}] Sentence too long ({len(sent)} > {MAX_SENTENCE_CHARS} chars): '{sent}'")

        # Check map sovereignty rule
        map_spec = b.get("map")
        if isinstance(map_spec, dict):
            region = str(map_spec.get("region") or "vietnam")
            if region in {"vietnam", "malacca"} and map_spec.get("showVietnamIslands") is False:
                errors.append(f"[{bid}] Sovereignty check failed: showVietnamIslands cannot be false for region '{region}'")
            if region not in {"vietnam", "malacca", "red_river", "saigon"}:
                errors.append(f"[{bid}] Unknown map region '{region}'")

        # Check cast presets
        actors = b.get("actors") or []
        has_special_cast = any(isinstance(b.get(k), dict) for k in ("splitVs", "pipHost", "chapterCard", "chalkboard", "timeline", "relationGraph", "chartHost", "archiveDesk", "tribunal", "chase", "thought", "scaleMetaphor", "tvNews", "geoRealMap", "sportPitch", "sportHero", "footballAction")) or isinstance(b.get("panels"), list) or bool(b.get("customScene")) or bool(b.get("crowdPreset")) or bool(b.get("peepholeLabel"))
        if not actors and not map_spec and not has_special_cast:
            warnings.append(f"[{bid}] Beat has neither actors[] nor map.")
        if isinstance(b.get("footballAction"), dict):
            fa = b["footballAction"]
            for pk in ("heroPreset", "keeperPreset", "partnerPreset"):
                pv = str(fa.get(pk) or "")
                if known_presets and pv and pv not in known_presets:
                    errors.append(f"[{bid} footballAction.{pk}] Unknown cast preset '{pv}'")
            for list_k in ("defenderPresets", "supportPresets"):
                for pv in (fa.get(list_k) or []):
                    pvs = str(pv or "")
                    if known_presets and pvs and pvs not in known_presets:
                        errors.append(f"[{bid} footballAction.{list_k}] Unknown cast preset '{pvs}'")
        for ai, act in enumerate(actors):
            preset = str(act.get("preset") or "")
            if known_presets and preset not in known_presets:
                errors.append(f"[{bid} actor {ai}] Unknown cast preset '{preset}' (not in castPresets.ts)")
        if isinstance(b.get("splitVs"), dict):
            for side in ("leftActor", "rightActor"):
                preset = str((b["splitVs"].get(side) or {}).get("preset") or "")
                if known_presets and preset and preset not in known_presets:
                    errors.append(f"[{bid} splitVs.{side}] Unknown cast preset '{preset}'")
        if isinstance(b.get("panels"), list):
            for pi, p in enumerate(b["panels"]):
                for ai, act in enumerate(p.get("actors") or []):
                    preset = str(act.get("preset") or "")
                    if known_presets and preset and preset not in known_presets:
                        errors.append(f"[{bid} panel {pi} actor {ai}] Unknown cast preset '{preset}'")

    # Final beat CTA checks (for auto-sliced Shorts, visual ctaButtons + longLinkText carry the CTA without re-TTS)
    is_sliced_short = fmt == "short" and isinstance(bundle.get("sliceSource"), dict)
    final_beat = beats[-1]
    final_narr_low = str(final_beat.get("narration") or "").lower()
    missing_cta = [kw for kw in ("thả tim", "đăng ký", "bình luận") if kw not in final_narr_low]
    if missing_cta:
        if is_sliced_short:
            warnings.append(f"[{final_beat.get('id', 'final')}] Auto-sliced Short omits spoken CTA phrase(s) {missing_cta}; relies on ctaButtons + longLinkText.")
        else:
            errors.append(f"[{final_beat.get('id', 'final')}] Missing mandatory 3-part CTA phrase(s) in narration: {missing_cta}")
    if fmt == "short" and not final_beat.get("longLinkText"):
        errors.append(f"[{final_beat.get('id', 'final')}] Short bundle final beat must include 'longLinkText' driving viewers to Long Hub.")

    # Anti-repetition Gate: 0 adjacent duplicate shots (key football_action strictly by mode!)
    shot_seq = [
        f"football_action:{(b.get('footballAction') or {}).get('mode')}"
        if (b.get("shot") == "football_action" and isinstance(b.get("footballAction"), dict))
        else str(b.get("shot") or ("map_pip" if b.get("map") else "wide_stage"))
        for b in beats
    ]
    for i in range(1, len(shot_seq)):
        if shot_seq[i] == shot_seq[i - 1]:
            errors.append(f"[{beats[i].get('id', f'b{i+1:02d}')}] Adjacent duplicate shot '{shot_seq[i]}' (must vary camera framing!).")

    # Long-form pacing & bespoke scene check
    if fmt == "long":
        custom_count = sum(1 for b in beats if str(b.get("shot") or "") == "custom_scene")
        if custom_count < 2 and not bool(bundle.get("legendMode")):
            warnings.append(f"Long bundle has only {custom_count} custom_scene beat(s); target >= 2 bespoke scenes per Long episode.")
        avg_sec = (sum(int(b.get("durationFrames") or 270) for b in beats) / max(1, len(beats))) / FPS
        if avg_sec > 15.0:
            warnings.append(f"Long avg beat length is {avg_sec:.1f}s (> 12-15s target).")

    # Cross-episode shot overlap check (<= 40%)
    if compare_path and compare_path.is_file():
        other = json.loads(compare_path.read_text(encoding="utf-8"))
        other_shots = {
            str(b.get("shot") or ("map_pip" if b.get("map") else "wide_stage"))
            for b in (other.get("beats") or [])
            if str(b.get("shot") or "") != "chapter_card"
        }
        cur_shots = {s for s in shot_seq if s != "chapter_card"}
        if cur_shots and other_shots:
            shared = cur_shots & other_shots
            ratio = len(shared) / max(1, len(cur_shots))
            if ratio > MAX_SHOT_OVERLAP_RATIO:
                errors.append(
                    f"Cross-episode shot overlap too high vs {compare_path.name}: "
                    f"{len(shared)}/{len(cur_shots)} ({ratio*100:.0f}% > {int(MAX_SHOT_OVERLAP_RATIO*100)}%) — shared: {sorted(shared)}"
                )
            else:
                print(f"  [OK] Shot overlap vs {compare_path.name}: {len(shared)}/{len(cur_shots)} ({ratio*100:.0f}% <= 40%)")

    # Check total word count guidance
    total_words = sum(len(str(b.get("narration") or "").split()) for b in beats)
    if fmt == "short" and (total_words < 105 or total_words > 240):
        warnings.append(f"Short word count ({total_words} words) is outside typical 50-65s range (120-210 words).")

    # Validate optional shortSlices[] array (Long -> Auto-Slice Shorts funnel)
    short_slices = bundle.get("shortSlices")
    if short_slices is not None:
        if not isinstance(short_slices, list):
            errors.append("shortSlices must be an array if provided.")
        else:
            beat_idx_by_id = {str(b.get("id") or f"b{i+1:02d}"): i for i, b in enumerate(beats)}
            seen_slice_ids: set[str] = set()
            for si, sl in enumerate(short_slices):
                if not isinstance(sl, dict):
                    errors.append(f"[shortSlices[{si}]] Each slice must be an object.")
                    continue
                sid = str(sl.get("id") or "").strip()
                if not sid:
                    errors.append(f"[shortSlices[{si}]] Missing required field 'id'.")
                elif sid in seen_slice_ids:
                    errors.append(f"[shortSlices[{si}]] Duplicate slice id '{sid}'.")
                else:
                    seen_slice_ids.add(sid)

                for req_field in ("title", "hookBanner", "startBeat", "endBeat"):
                    if not str(sl.get(req_field) or "").strip():
                        errors.append(f"[shortSlice:{sid or si}] Missing required field '{req_field}'.")

                sb = str(sl.get("startBeat") or "").strip()
                eb = str(sl.get("endBeat") or "").strip()
                if sb and sb not in beat_idx_by_id:
                    errors.append(f"[shortSlice:{sid or si}] startBeat '{sb}' does not exist in beats[].")
                if eb and eb not in beat_idx_by_id:
                    errors.append(f"[shortSlice:{sid or si}] endBeat '{eb}' does not exist in beats[].")
                if sb in beat_idx_by_id and eb in beat_idx_by_id:
                    if beat_idx_by_id[sb] > beat_idx_by_id[eb]:
                        errors.append(
                            f"[shortSlice:{sid or si}] startBeat '{sb}' (idx {beat_idx_by_id[sb]}) comes after endBeat '{eb}' (idx {beat_idx_by_id[eb]})."
                        )
                if sl.get("targetDay") is not None:
                    try:
                        td = int(sl["targetDay"])
                        if td < 1:
                            errors.append(f"[shortSlice:{sid or si}] targetDay must be >= 1, got {sl['targetDay']}.")
                    except (TypeError, ValueError):
                        errors.append(f"[shortSlice:{sid or si}] targetDay must be an integer, got {sl['targetDay']}.")

    # Hard Zero-Internal-ID rule on every viewer-facing beat field
    for bi, b in enumerate(beats):
        bid = str(b.get("id") or f"b{bi+1:02d}")
        for bf in ("longLinkText", "hookBanner", "chapter"):
            bv = b.get(bf)
            if isinstance(bv, str) and has_internal_id(bv):
                errors.append(f"[{bid}] Field '{bf}' contains forbidden internal code: '{bv}'")
        card = b.get("card")
        if isinstance(card, dict):
            for cf in ("kicker", "title", "body"):
                cv = card.get(cf)
                if isinstance(cv, str) and has_internal_id(cv):
                    errors.append(f"[{bid}] card.{cf} contains forbidden internal code: '{cv}'")

    return errors, warnings


def generate_sfx_wave(kind: str, sr: int = 48000) -> np.ndarray:
    """Generate clean, subtle procedural SFX using NumPy (no copyrighted files)."""
    if kind == "none":
        return np.zeros(0, dtype=np.float32)

    if kind == "gong":
        dur = 1.6
        t = np.linspace(0, dur, int(sr * dur), endpoint=False)
        env = np.exp(-t * 2.2) * np.minimum(1.0, t / 0.008)
        sig = (
            0.55 * np.sin(2 * np.pi * 110 * t)
            + 0.30 * np.sin(2 * np.pi * 165 * t)
            + 0.22 * np.sin(2 * np.pi * 246 * t)
            + 0.14 * np.sin(2 * np.pi * 387 * t)
        ) * env
        return (sig * 0.22).astype(np.float32)

    if kind == "boom":
        dur = 0.55
        t = np.linspace(0, dur, int(sr * dur), endpoint=False)
        freq = 120 * np.exp(-t * 5.2) + 40
        phase = 2 * np.pi * np.cumsum(freq) / sr
        env = np.exp(-t * 6.5) * np.minimum(1.0, t / 0.005)
        sig = np.sin(phase) * env
        return (sig * 0.26).astype(np.float32)

    if kind == "whoosh":
        dur = 0.28
        n = int(sr * dur)
        t = np.linspace(0, dur, n, endpoint=False)
        rng = np.random.default_rng(7)
        noise = rng.normal(0.0, 1.0, n).astype(np.float32)
        # Smooth low-pass moving average for airy swoosh
        k = 28
        smooth = np.convolve(noise, np.ones(k) / k, mode="same")
        env = np.sin(np.pi * (t / dur)) ** 1.8
        return (smooth * env * 0.28).astype(np.float32)

    if kind == "pop":
        dur = 0.12
        t = np.linspace(0, dur, int(sr * dur), endpoint=False)
        freq = 280 + 480 * np.exp(-t * 28)
        phase = 2 * np.pi * np.cumsum(freq) / sr
        env = np.exp(-t * 26)
        return (np.sin(phase) * env * 0.18).astype(np.float32)

    return np.zeros(0, dtype=np.float32)


def mix_beat_sfx(wav_in: Path, wav_out: Path, beat_starts_sec: list[tuple[float, str]]) -> None:
    """Mix subtle beat SFX cues underneath narration before final loudnorm."""
    with wave.open(str(wav_in), "rb") as wf:
        sr = wf.getframerate()
        nch = wf.getnchannels()
        raw = wf.readframes(wf.getnframes())
    pcm = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if nch > 1:
        pcm = pcm.reshape(-1, nch).mean(axis=1)

    mixed = pcm.copy()
    sfx_cache: dict[str, np.ndarray] = {}
    for start_s, kind in beat_starts_sec:
        if not kind or kind == "none":
            continue
        if kind not in sfx_cache:
            sfx_cache[kind] = generate_sfx_wave(kind, sr)
        sfx_arr = sfx_cache[kind]
        if len(sfx_arr) == 0:
            continue
        pos = max(0, int(round(start_s * sr)))
        end = min(len(mixed), pos + len(sfx_arr))
        if end > pos:
            mixed[pos:end] += sfx_arr[: end - pos]

    peak = float(np.max(np.abs(mixed))) if len(mixed) else 0.0
    if peak > 0.96:
        mixed *= 0.94 / peak

    pcm_out = np.clip(np.round(mixed * 32767.0), -32768, 32767).astype(np.int16)
    wav_out.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(wav_out), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm_out.tobytes())


def _load_voice_cast() -> dict:
    """Load pipeline/voice_cast.json (graceful empty fallback if missing)."""
    cast_path = PIPELINE_DIR / "voice_cast.json"
    if not cast_path.is_file():
        return {"eq_profiles": {}, "roles": {}}
    try:
        return json.loads(cast_path.read_text(encoding="utf-8"))
    except Exception as exc:
        print(f"  [voice_cast] Warning: failed to read {cast_path}: {exc}")
        return {"eq_profiles": {}, "roles": {}}


_DEFAULT_NARRATOR_EQ = (
    "highpass=f=70,equalizer=f=170:t=q:w=1.2:g=1.0,"
    "equalizer=f=3200:t=q:w=1.3:g=1.9,equalizer=f=7600:t=q:w=1.2:g=1.0,"
    "acompressor=threshold=-18dB:ratio=2.2:attack=10:release=115:makeup=1.5"
)
_DEFAULT_ASIDE_EQ = (
    "highpass=f=190,equalizer=f=360:t=q:w=1.2:g=-2.5,"
    "equalizer=f=3800:t=q:w=1.2:g=2.8,equalizer=f=7800:t=q:w=1.1:g=2.0,"
    "acompressor=threshold=-22dB:ratio=2.8:attack=6:release=90:makeup=1.2"
)


def _resolve_custom_ref_path(ref_str: str | None) -> Path | None:
    if not ref_str:
        return None
    p = Path(str(ref_str))
    if not p.is_absolute():
        p = ROOT / p
    return p if p.is_file() else None


def resolve_voice_spec(
    voice_key: str,
    cast_data: dict,
    default_voice: str,
    default_speed: float,
    default_pitch: float,
    default_temp: float,
    overrides: dict | None = None,
    use_cli_for_default: bool = False,
) -> dict:
    """Resolve a role ID (or alias or direct VieNeu preset name) to full TTS + DSP spec."""
    roles: dict = cast_data.get("roles") or {}
    eq_profiles: dict = cast_data.get("eq_profiles") or {}
    key = str(voice_key or default_voice).strip()
    ov = overrides or {}

    role_entry: dict | None = roles.get(key)
    resolved_role_id = key if role_entry else None
    if role_entry is None:
        for rid, rv in roles.items():
            if key in (rv.get("aliases") or []):
                role_entry = rv
                resolved_role_id = rid
                break

    if role_entry is not None:
        base_preset = str(role_entry.get("base_preset") or default_voice)
        custom_ref = _resolve_custom_ref_path(role_entry.get("custom_ref"))
        is_locked_default = use_cli_for_default and resolved_role_id == "bo_narrator"
        sp = float(default_speed if is_locked_default else role_entry.get("speed", default_speed))
        pt = float(default_pitch if is_locked_default else role_entry.get("pitch", default_pitch))
        tp = float(default_temp if is_locked_default else role_entry.get("temperature", default_temp))
        eq_name = str(role_entry.get("eq_profile") or "narrator_clean")
        eq_filter = str(eq_profiles.get(eq_name) or _DEFAULT_NARRATOR_EQ)
        gain = float(role_entry.get("gain", 1.0))
    elif key == "bo_aside":
        # Backward-compatible fallback if voice_cast.json is absent
        base_preset = default_voice
        custom_ref = _resolve_custom_ref_path(str(ROOT / "assets" / "voice_ref" / "bo_aside.wav"))
        sp = float(default_speed * 1.02)
        pt = 1.06
        tp = float(default_temp)
        eq_name = "aside_whisper"
        eq_filter = str(eq_profiles.get(eq_name) or _DEFAULT_ASIDE_EQ)
        gain = 0.92
    else:
        # Backward-compatible direct VieNeu preset name (e.g., "Hải Đăng", "Minh Đức", "Xuân Vĩnh")
        base_preset = key
        custom_ref = None
        sp = float(default_speed)
        pt = float(default_pitch)
        tp = float(default_temp)
        eq_name = "narrator_clean"
        eq_filter = str(eq_profiles.get(eq_name) or _DEFAULT_NARRATOR_EQ)
        gain = 1.0

    # Apply optional per-line overrides from toon.json lines[]
    if ov.get("speed") is not None:
        sp = float(ov["speed"])
    if ov.get("pitch") is not None:
        pt = float(ov["pitch"])
    if ov.get("temperature") is not None:
        tp = float(ov["temperature"])
    if ov.get("gain") is not None:
        gain = float(ov["gain"])
    if ov.get("eq_profile"):
        ov_eq = str(ov["eq_profile"])
        if ov_eq in eq_profiles:
            eq_name = ov_eq
            eq_filter = str(eq_profiles[ov_eq])

    return {
        "voice_key": key,
        "role_id": resolved_role_id,
        "base_preset": base_preset,
        "custom_ref": custom_ref,
        "speed": sp,
        "pitch": pt,
        "temperature": tp,
        "eq_profile": eq_name,
        "eq_filter": eq_filter,
        "gain": gain,
    }


def apply_voice_dsp(
    arr: np.ndarray,
    sr: int,
    speed: float,
    pitch: float,
    eq_filter: str,
    gain: float = 1.0,
) -> np.ndarray:
    """Apply per-role EQ, pitch-shift, speaking speed, and gain via single-pass FFmpeg."""
    if len(arr) < 400:
        return arr * gain
    filters: list[str] = []
    if eq_filter:
        filters.append(eq_filter)
    if abs(pitch - 1.0) > 0.004:
        tempo = max(0.50, min(2.00, speed / pitch))
        filters.append(f"asetrate={sr}*{pitch:.4f},aresample={sr},atempo={tempo:.4f}")
    elif abs(speed - 1.0) > 0.005:
        filters.append(f"atempo={max(0.50, min(2.00, speed)):.4f}")
    if abs(gain - 1.0) > 0.01:
        filters.append(f"volume={gain:.3f}")
    if not filters:
        return arr

    import tempfile
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f_in, tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f_out:
        p_in, p_out = Path(f_in.name), Path(f_out.name)
    try:
        pcm = np.clip(np.round(arr * 32767.0), -32768, 32767).astype(np.int16)
        with wave.open(str(p_in), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes(pcm.tobytes())
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(p_in), "-af", ",".join(filters),
             "-ar", str(sr), "-ac", "1", "-c:a", "pcm_s16le", str(p_out)],
            check=True,
        )
        with wave.open(str(p_out), "rb") as wf:
            out = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
        return out
    finally:
        for pp in (p_in, p_out):
            if pp.exists():
                pp.unlink()


def _pitch_shift_array(arr: np.ndarray, factor: float, sr: int = 48000) -> np.ndarray:
    """Fast subtle pitch-shift for cheeky 'bo_aside' whispers via FFmpeg."""
    if abs(factor - 1.0) <= 0.005 or len(arr) < 400:
        return arr
    return apply_voice_dsp(arr, sr=sr, speed=1.0, pitch=factor, eq_filter=_DEFAULT_ASIDE_EQ, gain=1.0)


def _format_yt_timestamp(sec: float) -> str:
    s = max(0, int(round(sec)))
    hrs, rem = divmod(s, 3600)
    mins, secs = divmod(rem, 60)
    if hrs > 0:
        return f"{hrs}:{mins:02d}:{secs:02d}"
    return f"{mins:02d}:{secs:02d}"


def build_youtube_chapters(beats: list[dict], fps: int = FPS) -> list[dict]:
    """Build YouTube Chapters list from every `chapter_card` beat or `chapter` field."""
    chapters: list[dict] = []
    seen_labels: set[str] = set()
    for b in beats:
        shot = str(b.get("shot") or "")
        label = ""
        if shot == "chapter_card" and isinstance(b.get("chapterCard"), dict):
            label = str(b["chapterCard"].get("title") or "").strip()
        if not label and b.get("chapter"):
            label = str(b["chapter"]).strip()
        if not label:
            continue
        if chapters and chapters[-1]["label"] == label:
            continue
        if label in seen_labels:
            continue
        seen_labels.add(label)
        start_s = float(b.get("startFrame") or 0) / float(fps)
        if not chapters and start_s > 0.0 and start_s <= 3.0:
            start_s = 0.0
        chapters.append({
            "time": _format_yt_timestamp(start_s),
            "seconds": round(start_s, 2),
            "label": label,
        })
    if chapters and chapters[0]["seconds"] > 0.0:
        chapters.insert(0, {"time": "00:00", "seconds": 0.0, "label": "Mở đầu"})
    return chapters


def write_publish_meta(
    bundle: dict,
    ep_dir: Path,
    dur_sec: float,
    aligned_beats: list[dict] | None = None,
) -> Path:
    """Generate default high-CTR title hook ('Toàn bộ chuyện A trong N phút') + hot variants + YouTube Chapters."""
    topic = clean_viewer_title(str(bundle.get("shortTopic") or bundle.get("title") or ""), strip_style_tags=True)
    mins = max(1, int(round(dur_sec / 60.0)))
    channel = str(bundle.get("channel") or "vn-lit")
    default_title = clean_viewer_title(str(bundle.get("title") or topic), strip_style_tags=True) or f"Toàn bộ chuyện {topic} trong {mins} phút"

    if channel == "vn-history":
        hot_titles = [
            default_title,
            f"Giải oan lịch sử: Sự thật ít ai kể về {topic} ({mins} phút)",
            f"Vì sao sách giáo khoa chỉ kể một nửa về {topic}?",
            f"Bò xuyên không về chứng kiến toàn bộ {topic} trong {mins} phút!",
        ]
        pinned = f"Nếu là bạn sống ở thời {topic}, bạn sẽ chọn phương án nào? Bình luận bên dưới cho Bò biết nhé!"
    elif channel == "vn-geo":
        hot_titles = [
            default_title,
            f"Tử huyệt địa lý: Toàn bộ bí mật {topic} trong {mins} phút",
            f"Vì sao cả thế giới phải nín thở nhìn {topic}?",
            f"Hiểu trọn bản đồ {topic} chỉ trong {mins} phút (hoạt hình)",
        ]
        pinned = f"Bạn nghĩ trong 10 năm tới {topic} có bị thay thế không? Để lại góc nhìn ở bình luận nhé!"
    elif channel == "vn-sport":
        hot_titles = [
            default_title,
            f"Tự sự {topic}: Góc khuất phía sau ánh hào quang sân cỏ",
            f"Đêm định mệnh của {topic} — câu chuyện bằng hoạt hình ({mins} phút)",
            f"Khoảnh khắc khiến cả thế giới bóng đá nín thở vì {topic}",
        ]
        pinned = f"Khoảnh khắc nào trong sự nghiệp của {topic} khiến bạn nhớ mãi không quên? Bình luận chia sẻ cùng Sa Bàn 90' nhé!"
    else:
        hot_titles = [
            default_title,
            f"Đọc lại {topic} ở tuổi 22+: Hóa ra hồi đi học mình hiểu sai hết!",
            f"Nạn nhân hay kẻ ác? Giải mã trọn bộ {topic} trong {mins} phút",
            f"Bò mặc áo bà ba về tận nơi xem lại {topic} theo đúng nguyên tác!",
        ]
        pinned = f"Chi tiết nào trong {topic} khiến bạn ám ảnh hoặc bất ngờ nhất khi đọc lại? Bình luận ngay nhé!"

    chapters = build_youtube_chapters(aligned_beats or (bundle.get("beats") or []), fps=FPS)
    meta = {
        "episode_id": bundle.get("id"),
        "channel": channel,
        "format": bundle.get("format"),
        "duration_sec": round(dur_sec, 2),
        "duration_minutes_rounded": mins,
        "default_title": default_title,
        "hot_title_variants": hot_titles,
        "pinned_comment": pinned,
        "source_credit": bundle.get("sourceCredit"),
        "chapters": chapters,
    }
    out = ep_dir / "outputs" / "publish_meta.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote publish hooks: {out} | Default title: \"{default_title}\" | Chapters: {len(chapters)}")
    return out


def _compute_beat_cache_key(
    beat_id: str,
    beat_segments: list[tuple[str, float, dict]],
    precision: str,
    extra_en: list[str],
    voice_mode: str,
) -> str:
    """Compute stable SHA256 short hash for a single beat's exact TTS inputs."""
    norm_segs = []
    for txt, pause_s, spec in beat_segments:
        ref = spec.get("custom_ref")
        ref_sig = f"{ref}:{ref.stat().st_mtime_ns}" if (ref is not None and ref.is_file()) else ""
        norm_segs.append({
            "text": txt,
            "pause_after": round(float(pause_s), 4),
            "voice_key": spec["voice_key"],
            "base_preset": spec["base_preset"],
            "custom_ref": ref_sig,
            "speed": round(float(spec["speed"]), 4),
            "pitch": round(float(spec["pitch"]), 4),
            "temperature": round(float(spec["temperature"]), 4),
            "eq_profile": spec["eq_profile"],
            "eq_filter": spec["eq_filter"],
            "gain": round(float(spec["gain"]), 4),
        })
    payload = {
        "schema": "toon_tts_cache_v1",
        "beat_id": beat_id,
        "voice_mode": voice_mode,
        "precision": precision,
        "english_terms": sorted(set(extra_en)),
        "segments": norm_segs,
    }
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


def _read_wav_float64(path: Path, expected_sr: int = 48000) -> np.ndarray | None:
    if not path.is_file():
        return None
    try:
        with wave.open(str(path), "rb") as wf:
            if wf.getframerate() != expected_sr or wf.getnchannels() != 1 or wf.getsampwidth() != 2:
                return None
            raw = wf.readframes(wf.getnframes())
        return np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
    except Exception:
        return None


def synthesize_with_vieneu(
    bundle: dict,
    ep_dir: Path,
    voice_name: str,
    speed: float,
    pitch: float,
    temperature: float,
    precision: str,
    voice_mode: str = "storyteller",
    no_cache: bool = False,
) -> tuple[Path, Path]:
    """Synthesize VieNeu-TTS directly from toon.json with per-beat SHA256 caching."""
    import tts_vieneu as tv

    cast_data = _load_voice_cast()
    extra_en = [str(x) for x in (bundle.get("english_terms") or [])]
    sr = 48000
    cache_dir = ep_dir / "audio" / "cache"
    cache_dir.mkdir(parents=True, exist_ok=True)

    # Build per-beat resolved synthesis plans
    beat_plans: list[dict] = []
    total_chunks = 0
    unique_voices: set[str] = set()
    for bi, b in enumerate(bundle["beats"]):
        bid = re.sub(r"[^a-zA-Z0-9_-]", "_", str(b.get("id") or f"b{bi+1:02d}"))
        raw_lines = b.get("lines")
        segs: list[tuple[str, float, dict]] = []
        if isinstance(raw_lines, list) and raw_lines:
            for li, item in enumerate(raw_lines):
                txt = str(item.get("text") or "").strip()
                if not txt:
                    continue
                vkey = voice_name if voice_mode == "storyteller" else str(item.get("voice") or voice_name)
                ov = {
                    k: item[k]
                    for k in ("speed", "pitch", "temperature", "eq_profile", "gain")
                    if item.get(k) is not None
                }
                pa = float(item.get("pauseAfter", 0.25 if li < len(raw_lines) - 1 else b.get("pauseAfter", 0.30)))
                spec = resolve_voice_spec(
                    voice_key=vkey,
                    cast_data=cast_data,
                    default_voice=voice_name,
                    default_speed=speed,
                    default_pitch=pitch,
                    default_temp=temperature,
                    overrides=ov,
                    use_cli_for_default=False,
                )
                chunks = tv.split_natural_sentences(txt, max_chars=135)
                for sc_i, (sc_txt, _kind) in enumerate(chunks):
                    is_last = sc_i == len(chunks) - 1
                    segs.append((sc_txt, pa if is_last else 0.16, spec))
                    unique_voices.add(vkey)
        else:
            tmp_ep = {"beats": [b]}
            spec = resolve_voice_spec(
                voice_key=voice_name,
                cast_data=cast_data,
                default_voice=voice_name,
                default_speed=speed,
                default_pitch=pitch,
                default_temp=temperature,
                overrides={},
                use_cli_for_default=True,
            )
            for _, sc_txt, pa in tv.build_segments(tmp_ep, is_solemn=False):
                segs.append((sc_txt, pa, spec))
                unique_voices.add(voice_name)

        total_chunks += len(segs)
        chash = _compute_beat_cache_key(bid, segs, precision, extra_en, voice_mode)
        c_wav = cache_dir / f"{bid}_{chash}.wav"
        c_json = cache_dir / f"{bid}_{chash}.json"
        cached_ok = (not no_cache) and c_wav.is_file() and c_json.is_file()
        beat_plans.append({
            "beat_idx": bi,
            "beat_id": bid,
            "hash": chash,
            "cache_wav": c_wav,
            "cache_json": c_json,
            "cached": cached_ok,
            "segments": segs,
        })

    cache_hits = sum(1 for p in beat_plans if p["cached"])
    cache_misses = len(beat_plans) - cache_hits
    print(
        f"[{bundle['id']}] TTS ({voice_mode}): {len(beat_plans)} beats / {total_chunks} segments / "
        f"{len(unique_voices)} voice(s) | cache={cache_hits} hit(s), {cache_misses} miss(es)"
        f"{' [--no-cache]' if no_cache else ''}"
    )

    tts = None
    voice_cache: dict[str, object] = {}

    def _ensure_tts():
        nonlocal tts
        if tts is None:
            from vieneu import Vieneu
            t0 = time.time()
            tts = Vieneu(precision=precision)
            print(f"Loaded VieNeu-TTS ({precision}) in {time.time() - t0:.2f}s")
        return tts

    def _get_voice(spec: dict):
        engine = _ensure_tts()
        custom_ref: Path | None = spec.get("custom_ref")
        if custom_ref is not None and custom_ref.is_file():
            cache_key = f"clone:{spec.get('role_id') or custom_ref.stem}"
            if cache_key not in voice_cache:
                try:
                    engine.add_voice(cache_key, str(custom_ref), denoise=False)
                    voice_cache[cache_key] = cache_key
                    print(f"  [voice] Loaded custom WAV clone '{cache_key}' <- {custom_ref}")
                    return voice_cache[cache_key]
                except Exception as exc:
                    print(f"  [voice] Custom WAV '{custom_ref}' failed ({exc}) -> falling back to preset '{spec['base_preset']}'")

        base_name = str(spec["base_preset"])
        if base_name not in voice_cache:
            try:
                voice_cache[base_name] = engine.get_preset_voice(base_name) if hasattr(engine, "get_preset_voice") else base_name
                print(f"  [voice] Loaded preset: {base_name}")
            except Exception:
                print(f"  [voice] Preset '{base_name}' unavailable -> falling back to '{voice_name}'")
                fallback = "Hải Đăng" if voice_name not in cast_data.get("roles", {}) else cast_data["roles"][voice_name].get("base_preset", "Hải Đăng")
                voice_cache[base_name] = engine.get_preset_voice(fallback) if hasattr(engine, "get_preset_voice") else fallback
        return voice_cache[base_name]

    rendered_beats: list[tuple[np.ndarray, float]] = []
    seg_meta: list[dict] = []
    cursor = 0.06
    t_gen = 0.0

    for plan in beat_plans:
        bi = plan["beat_idx"]
        bid = plan["beat_id"]
        c_wav: Path = plan["cache_wav"]
        c_json: Path = plan["cache_json"]

        loaded_arr: np.ndarray | None = None
        loaded_meta: dict | None = None
        if plan["cached"]:
            loaded_arr = _read_wav_float64(c_wav, sr)
            if loaded_arr is not None:
                try:
                    loaded_meta = json.loads(c_json.read_text(encoding="utf-8"))
                except Exception:
                    loaded_meta = None

        if loaded_arr is not None and loaded_meta is not None:
            beat_tail_pause = float(loaded_meta.get("tail_pause", 0.0))
            for sm in loaded_meta.get("segments") or []:
                seg_meta.append({
                    "beat_idx": bi,
                    "beat_id": bid,
                    "voice": sm["voice"],
                    "base_preset": sm["base_preset"],
                    "eq_profile": sm["eq_profile"],
                    "speed": sm["speed"],
                    "pitch": sm["pitch"],
                    "start": round(cursor + float(sm["rel_start"]), 4),
                    "end": round(cursor + float(sm["rel_end"]), 4),
                    "pause_after": float(sm["pause_after"]),
                    "text": sm["text"],
                })
            beat_dur = len(loaded_arr) / float(sr)
            print(f"  [CACHE] {bid}_{plan['hash']} ({beat_dur:4.2f}s)")
            rendered_beats.append((loaded_arr, beat_tail_pause))
            cursor += beat_dur + beat_tail_pause
            continue

        # Cache miss -> synthesize this beat's segments and persist to audio/cache/
        beat_rendered: list[tuple[np.ndarray, float]] = []
        beat_seg_rel: list[dict] = []
        rel_cursor = 0.0
        for si, (txt, pause_s, spec) in enumerate(plan["segments"], 1):
            if not txt:
                continue
            tts_txt = tv.prepare_english_tags(txt, extra_en)
            v_obj = _get_voice(spec)
            tg0 = time.time()
            audio = _ensure_tts().infer(text=tts_txt, voice=v_obj, temperature=spec["temperature"], silence_p=0.08)
            dt = time.time() - tg0
            t_gen += dt
            arr = tv.trim_edges(audio, sr)
            arr = apply_voice_dsp(
                arr,
                sr=sr,
                speed=spec["speed"],
                pitch=spec["pitch"],
                eq_filter=spec["eq_filter"],
                gain=spec["gain"],
            )
            dur = len(arr) / float(sr)
            tag = f"{spec['voice_key']}->{spec['base_preset']}" if spec["voice_key"] != spec["base_preset"] else spec["voice_key"]
            print(f"  [SYNTH] {bid}.{si:02d} ({tag:18s}) {dur:4.2f}s (gen {dt:4.2f}s) | {tts_txt[:54]}")
            # Last segment's pause acts as beat_tail_pause outside the cached wav
            is_last_seg = si == len(plan["segments"])
            seg_pause = 0.0 if is_last_seg else pause_s
            beat_seg_rel.append({
                "voice": spec["voice_key"],
                "base_preset": spec["base_preset"],
                "eq_profile": spec["eq_profile"],
                "speed": spec["speed"],
                "pitch": spec["pitch"],
                "rel_start": round(rel_cursor, 4),
                "rel_end": round(rel_cursor + dur, 4),
                "pause_after": pause_s,
                "text": txt,
            })
            beat_rendered.append((arr, seg_pause))
            rel_cursor += dur + seg_pause

        beat_tail_pause = float(plan["segments"][-1][1]) if plan["segments"] else 0.0
        beat_arr = tv.join_with_crossfade(beat_rendered, sr) if beat_rendered else np.zeros(0, dtype=np.float64)
        tv.write_wav_mono(str(c_wav), beat_arr, sr)
        c_json.write_text(
            json.dumps(
                {
                    "beat_id": bid,
                    "hash": plan["hash"],
                    "duration_sec": round(len(beat_arr) / float(sr), 4),
                    "tail_pause": round(beat_tail_pause, 4),
                    "segments": beat_seg_rel,
                },
                ensure_ascii=False,
                indent=2,
            ),
            encoding="utf-8",
        )
        for sm in beat_seg_rel:
            seg_meta.append({
                "beat_idx": bi,
                "beat_id": bid,
                "voice": sm["voice"],
                "base_preset": sm["base_preset"],
                "eq_profile": sm["eq_profile"],
                "speed": sm["speed"],
                "pitch": sm["pitch"],
                "start": round(cursor + float(sm["rel_start"]), 4),
                "end": round(cursor + float(sm["rel_end"]), 4),
                "pause_after": float(sm["pause_after"]),
                "text": sm["text"],
            })
        rendered_beats.append((beat_arr, beat_tail_pause))
        cursor += (len(beat_arr) / float(sr)) + beat_tail_pause

    full = tv.join_with_crossfade(rendered_beats, sr)
    audio_dir = ep_dir / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    out_wav = audio_dir / "narration_toon.wav"
    tv.write_wav_mono(str(out_wav), full, sr)

    segs_path = ep_dir / "generated" / "tts_segments_toon.json"
    segs_path.parent.mkdir(parents=True, exist_ok=True)
    segs_path.write_text(json.dumps(seg_meta, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Synthesized {out_wav} (synth time {t_gen:.1f}s, {cache_hits} cached beats) | segments -> {segs_path}")
    return out_wav, segs_path


def compute_mouth_open_envelope(wav_path: Path, fps: int = FPS) -> tuple[list[float], float, int]:
    """Compute 30fps RMS lip-sync amplitude envelope (0.0 -> 1.0)."""
    with wave.open(str(wav_path), "rb") as wf:
        sr = wf.getframerate()
        n_frames_audio = wf.getnframes()
        pcm = np.frombuffer(wf.readframes(n_frames_audio), dtype=np.int16).astype(np.float32) / 32768.0

    dur_sec = n_frames_audio / max(1, sr)
    total_frames = max(60, math.ceil(dur_sec * fps))
    hop = max(1, int(sr / fps))
    rms_vals: list[float] = []
    for f in range(total_frames):
        s = f * hop
        e = min(len(pcm), s + hop)
        seg = pcm[s:e]
        rms_vals.append(float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0)

    p95 = max(0.05, float(np.percentile(rms_vals, 95))) if rms_vals else 0.05
    mouth_open = [round(min(1.0, max(0.0, (r / p95) * 1.12)), 3) for r in rms_vals]
    return mouth_open, dur_sec, total_frames


def align_beats(raw_beats: list[dict], segs_path: Path | None, total_frames: int, fps: int = FPS) -> list[dict]:
    """Align beat startFrame/durationFrames from exact TTS segments (or word-count fallback)."""
    aligned: list[dict] = []

    if segs_path and segs_path.is_file():
        segs = json.loads(segs_path.read_text(encoding="utf-8"))
        if isinstance(segs, dict):
            segs = segs.get("segments") or []
        by_beat: dict[int, list[float]] = {}
        for sg in segs:
            bi = int(sg.get("beat_idx", 0))
            st, en = float(sg["start"]), float(sg["end"])
            if bi not in by_beat:
                by_beat[bi] = [st, en]
            else:
                by_beat[bi][0] = min(by_beat[bi][0], st)
                by_beat[bi][1] = max(by_beat[bi][1], en)

        min_bi = min(by_beat.keys()) if by_beat else 0
        for i, b in enumerate(raw_beats):
            key = i + min_bi
            if key in by_beat:
                st_f = 0 if i == 0 else int(round(by_beat[key][0] * fps))
                if i + 1 < len(raw_beats) and (key + 1) in by_beat:
                    en_f = int(round(by_beat[key + 1][0] * fps))
                else:
                    en_f = total_frames
            else:
                st_f = aligned[-1]["startFrame"] + aligned[-1]["durationFrames"] if aligned else 0
                en_f = total_frames
            nb = dict(b)
            nb["startFrame"] = max(0, st_f)
            nb["durationFrames"] = max(30, en_f - st_f)
            aligned.append(nb)
    else:
        # Proportional word-count fallback (useful for --skip-tts previews)
        weights = [max(1, len(str(b.get("narration") or "").split())) for b in raw_beats]
        tot_w = sum(weights)
        speech_frames = max(60, total_frames - int(TAIL_SEC * fps))
        cur = 0
        for i, (b, w) in enumerate(zip(raw_beats, weights)):
            dur_f = total_frames - cur if i == len(raw_beats) - 1 else max(45, int(round(speech_frames * w / tot_w)))
            nb = dict(b)
            nb["startFrame"] = cur
            nb["durationFrames"] = dur_f
            aligned.append(nb)
            cur += dur_f

    if aligned:
        # Ensure contiguous frames with no gap at tail
        for i in range(1, len(aligned)):
            aligned[i]["startFrame"] = aligned[i - 1]["startFrame"] + aligned[i - 1]["durationFrames"]
        aligned[-1]["durationFrames"] = max(30, total_frames - aligned[-1]["startFrame"])

    return aligned


def build_render_bundle(
    bundle: dict,
    ep_dir: Path,
    skip_tts: bool,
    no_sfx: bool,
    voice_name: str,
    speed: float,
    pitch: float,
    temperature: float,
    precision: str,
    voice_mode: str = "storyteller",
    no_cache: bool = False,
) -> tuple[dict, Path]:
    """Produce final render props JSON (`{"bundle": ...}`) with audio + lip-sync."""
    if isinstance(bundle.get("sliceSource"), dict):
        slug = re.sub(r"[^a-zA-Z0-9_-]", "_", str(bundle.get("id") or ep_dir.name).lower())
    else:
        slug = ep_dir.name
    audio_file: Path | None = None
    segs_path: Path | None = None

    existing_toon_wav = ep_dir / "audio" / "narration_toon.wav"
    existing_toon_segs = ep_dir / "generated" / "tts_segments_toon.json"

    if skip_tts:
        if existing_toon_wav.is_file():
            audio_file = existing_toon_wav
            segs_path = existing_toon_segs if existing_toon_segs.is_file() else None
            print(f"[skip-tts] Reusing existing {audio_file}")
        else:
            print("[skip-tts] No narration_toon.wav yet — building silent preview props.")
    else:
        audio_file, segs_path = synthesize_with_vieneu(
            bundle=bundle,
            ep_dir=ep_dir,
            voice_name=voice_name,
            speed=speed,
            pitch=pitch,
            temperature=temperature,
            precision=precision,
            voice_mode=voice_mode,
            no_cache=no_cache,
        )

    render_bundle = json.loads(json.dumps(bundle))
    render_bundle["fps"] = FPS

    if audio_file and audio_file.is_file():
        # Preliminary duration for beat alignment
        with wave.open(str(audio_file), "rb") as wf:
            raw_dur_sec = wf.getnframes() / float(wf.getframerate() or 48000)
        total_frames_est = max(60, math.ceil((raw_dur_sec + TAIL_SEC) * FPS))
        aligned_beats = align_beats(render_bundle["beats"], segs_path, total_frames_est, FPS)

        # 4-Layer Cartoon Sound Mix (BGM auto-duck + musicCut + ambience + foley) -> -14 LUFS
        sfx_wav = ep_dir / "audio" / "narration_toon_4layer.wav"
        if not no_sfx:
            import toon_audio_engine as tae
            beat_cues = [
                {
                    "start_s": b["startFrame"] / FPS,
                    "end_s": (b["startFrame"] + b["durationFrames"]) / FPS,
                    "bgmMood": b.get("bgmMood") or "none",
                    "ambience": b.get("ambience") or "none",
                    "musicCut": bool(b.get("musicCut")),
                    "foley": b.get("foley") or [],
                    "sfx": b.get("sfx") or "none",
                }
                for b in aligned_beats
            ]
            tae.mix_four_layer_audio(audio_file, sfx_wav, beat_cues)
            master_src = sfx_wav
        else:
            master_src = audio_file

        norm_wav = ep_dir / "audio" / "narration_toon_norm.wav"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error", "-i", str(master_src),
                "-af", f"apad=pad_dur={TAIL_SEC:.2f},loudnorm=I=-14.0:TP=-1.0:LRA=7",
                "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(norm_wav),
            ],
            check=True,
        )
        if sfx_wav.exists():
            sfx_wav.unlink()

        PUBLIC_AUDIO_DIR.mkdir(parents=True, exist_ok=True)
        pub_wav = PUBLIC_AUDIO_DIR / f"{slug}_toon.wav"
        shutil.copy2(norm_wav, pub_wav)

        mouth_open, final_dur_sec, total_frames = compute_mouth_open_envelope(norm_wav, FPS)
        aligned_beats = align_beats(render_bundle["beats"], segs_path, total_frames, FPS)

        render_bundle["audioSrc"] = f"audio/{slug}_toon.wav"
        render_bundle["mouthOpen"] = mouth_open
        render_bundle["totalFrames"] = total_frames
        render_bundle["beats"] = aligned_beats
        write_publish_meta(bundle, ep_dir, final_dur_sec, aligned_beats=aligned_beats)
        print(f"Mastered 4-layer audio: {pub_wav} | {final_dur_sec:.2f}s | {total_frames} frames @ {FPS}fps")
    else:
        total_frames = int(render_bundle.get("totalFrames") or 0)
        if total_frames < 60:
            total_words = sum(len(str(b.get("narration") or "").split()) for b in render_bundle["beats"])
            total_frames = max(240, int(round((total_words / 3.1 + TAIL_SEC) * FPS)))
        render_bundle.pop("audioSrc", None)
        render_bundle["totalFrames"] = total_frames
        render_bundle["beats"] = align_beats(render_bundle["beats"], None, total_frames, FPS)
        print(f"Silent preview props: {total_frames} frames ({total_frames / FPS:.1f}s) | {len(render_bundle['beats'])} beats")

    props_path = ep_dir / "outputs" / "toon_render_props.json"
    props_path.parent.mkdir(parents=True, exist_ok=True)
    props_path.write_text(json.dumps({"bundle": render_bundle}, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote render props: {props_path}")
    return render_bundle, props_path


def run_remotion(cmd_args: list[str]) -> None:
    npx_bin = shutil.which("npx") or "npx"
    is_render = bool(cmd_args and cmd_args[0] == "render")
    if is_render and not any(a.startswith("--timeout=") for a in cmd_args):
        cmd_args = list(cmd_args) + ["--timeout=90000"]
    conc_arg_idx = next((i for i, a in enumerate(cmd_args) if a.startswith("--concurrency=")), -1)
    if is_render and conc_arg_idx >= 0:
        orig_c = int(cmd_args[conc_arg_idx].split("=", 1)[1])
        is_long = "ToonLong-16x9" in cmd_args
        if is_long:
            orig_c = min(orig_c, 3)
            attempts = [max(1, orig_c)]
            if 2 < min(attempts):
                attempts.append(2)
        else:
            orig_c = min(orig_c, 4)
            attempts = [max(1, orig_c)]
            for fallback in (3, 2):
                if fallback < min(attempts):
                    attempts.append(fallback)
        last_err: subprocess.CalledProcessError | None = None
        for idx, c in enumerate(attempts):
            cur_args = list(cmd_args)
            cur_args[conc_arg_idx] = f"--concurrency={c}"
            full_cmd = [npx_bin, "remotion"] + cur_args
            if idx > 0:
                print(f"[retry] Remotion exited {last_err.returncode if last_err else '?'}, retrying with --concurrency={c}...", flush=True)
            print("Running:", " ".join(full_cmd))
            try:
                subprocess.run(full_cmd, cwd=str(STUDIO_DIR), check=True)
                return
            except subprocess.CalledProcessError as exc:
                last_err = exc
                if exc.returncode not in (3221225477, -1073741819, 1) or idx == len(attempts) - 1:
                    raise
        if last_err:
            raise last_err
        return
    full_cmd = [npx_bin, "remotion"] + cmd_args
    print("Running:", " ".join(full_cmd))
    subprocess.run(full_cmd, cwd=str(STUDIO_DIR), check=True)


def main() -> None:
    ap = argparse.ArgumentParser(description="QA + TTS (Hải Đăng) + Remotion renderer for Option A Toon Engine")
    ap.add_argument("toon_json", help="Path to episode toon.json bundle")
    ap.add_argument("--voice", default="Hải Đăng", help="Single storyteller voice/role (default: Hải Đăng; supports nu_bac, nu_trung, nu_nam, nam_nam, nam_trung, nam_bac_ke or any VieNeu preset)")
    ap.add_argument("--voice-mode", default="storyteller", choices=("storyteller", "multi"), help="storyteller (default): 1 cohesive narrator voice for entire episode; multi: allow per-line voice switching")
    ap.add_argument("--speed", type=float, default=None, help="Pitch-preserving speed multiplier (default: 1.16 for vn-sport, 1.09 for other channels)")
    ap.add_argument("--pitch", type=float, default=None, help="Pitch multiplier (default: 1.02 for vn-sport, 1.015 for other channels)")
    ap.add_argument("--temperature", type=float, default=0.54, help="VieNeu-TTS temperature (default: 0.54)")
    ap.add_argument("--precision", default="fp32", choices=("fp32", "int8"))
    ap.add_argument("--concurrency", type=int, default=6, help="Remotion render concurrency")
    ap.add_argument("--qa-only", action="store_true", help="Only run QA validation checks and exit")
    ap.add_argument("--compare", help="Previous episode toon.json path to enforce <=40%% shot overlap gate")
    ap.add_argument("--skip-tts", action="store_true", help="Reuse existing narration_toon.wav or render silent preview")
    ap.add_argument("--no-cache", action="store_true", help="Ignore per-beat SHA256 TTS cache and re-synthesize all beats")
    ap.add_argument("--no-sfx", action="store_true", help="Skip procedural beat SFX mixing")
    ap.add_argument("--with-shorts", action="store_true", help="Opt-in: auto-slice & render companion 9:16 Shorts after Long render (disabled by default so Long passes QA first)")
    ap.add_argument("--no-shorts", action="store_true", help="For Long episodes, skip auto-slicing & rendering companion 9:16 Shorts into outputs/shorts/ (kept for CLI compatibility)")
    ap.add_argument("--still-frames", help="Comma-separated frame indices to render preview PNG stills instead of MP4")
    ap.add_argument("--out", help="Custom output MP4 path")
    ap.add_argument("--force", action="store_true", help="Override active multi-machine lock or already-published block")
    ap.add_argument("--no-ledger", action="store_true", help="Emergency offline escape hatch: skip Supabase production ledger check-in")
    args = ap.parse_args()

    toon_path = Path(args.toon_json).resolve()
    if not toon_path.is_file():
        print(f"ERROR: File not found: {toon_path}", file=sys.stderr)
        sys.exit(2)

    ep_dir = toon_path.parent
    bundle = json.loads(toon_path.read_text(encoding="utf-8"))

    # 1. QA Validation Gate
    compare_path = Path(args.compare).resolve() if args.compare else None
    errors, warnings = qa_validate_bundle(bundle, toon_path, compare_path=compare_path)
    total_words = sum(len(str(b.get("narration") or "").split()) for b in (bundle.get("beats") or []))
    print(f"\n=== TOON QA: {bundle.get('id')} ({bundle.get('channel')} · {bundle.get('format')}) ===")
    print(f"Beats: {len(bundle.get('beats') or [])} | Spoken words: {total_words} | File: {toon_path}")
    for w in warnings:
        print(f"  [WARN] {w}")
    for e in errors:
        print(f"  [FAIL] {e}")

    if errors:
        print(f"\nQA FAILED with {len(errors)} error(s).", file=sys.stderr)
        sys.exit(1)
    if str(bundle.get("format") or "") == "long":
        zr_errors = validate_zero_repeat(bundle, ep_dir=ep_dir)
        if zr_errors:
            print(f"\nZERO-REPEAT QA WARNING/FAIL ({len(zr_errors)} issue(s)):", file=sys.stderr)
            for ze in zr_errors[:25]:
                print(f"  [REPEAT] {ze}", file=sys.stderr)
            sys.exit(1)
    print("QA PASSED (0 errors, 0 repeats).")

    if args.qa_only:
        return

    import contextlib
    from production_ledger import canonical_episode_id, production_guard

    _ep_canon = canonical_episode_id(str(bundle.get("id") or ep_dir.name), ep_dir=ep_dir)
    _rel_toon = toon_path.relative_to(ROOT).as_posix() if toon_path.is_relative_to(ROOT) else str(toon_path)
    with contextlib.ExitStack() as _stack:
        _checkin = _stack.enter_context(
            production_guard(
                _ep_canon,
                "render",
                channel=str(bundle.get("channel") or "vn-history"),
                format_type=str(bundle.get("format") or "long"),
                title=str(bundle.get("title") or ep_dir.name),
                slug=ep_dir.name,
                script_git_path=_rel_toon,
                force=args.force,
                disabled=args.no_ledger or bool(args.still_frames),
            )
        )
        _execute_toon_render(args, bundle, ep_dir, toon_path, _checkin)


def _execute_toon_render(args: argparse.Namespace, bundle: dict, ep_dir: Path, toon_path: Path, _checkin: dict) -> None:
    # 2. Build Audio + Lip-Sync + Props (channel-aware energetic voice cadence for vn-sport!)
    ch = str(bundle.get("channel") or "")
    eff_voice_mode = str(bundle.get("voiceMode") or args.voice_mode)
    eff_voice = str(bundle.get("defaultVoice") or args.voice)
    if args.speed is not None:
        eff_speed = args.speed
    elif eff_voice_mode == "multi":
        eff_speed = 1.0
    else:
        eff_speed = 1.16 if ch == "vn-sport" else 1.09
    if args.pitch is not None:
        eff_pitch = args.pitch
    elif eff_voice_mode == "multi":
        eff_pitch = 1.0
    else:
        eff_pitch = 1.02 if ch == "vn-sport" else 1.015
    render_bundle, props_path = build_render_bundle(
        bundle=bundle,
        ep_dir=ep_dir,
        skip_tts=args.skip_tts,
        no_sfx=args.no_sfx,
        voice_name=eff_voice,
        speed=eff_speed,
        pitch=eff_pitch,
        temperature=args.temperature,
        precision=args.precision,
        voice_mode=eff_voice_mode,
        no_cache=args.no_cache,
    )

    comp_id = "ToonLong-16x9" if render_bundle.get("format") == "long" else "ToonShort-9x16"
    out_dir = ep_dir / "outputs"
    out_dir.mkdir(parents=True, exist_ok=True)

    # 3. Render preview stills or full MP4
    if args.still_frames:
        frames = [int(x.strip()) for x in args.still_frames.split(",") if x.strip().isdigit()]
        for fr in frames:
            still_path = out_dir / f"{ep_dir.name}-still-f{fr:04d}.png"
            run_remotion([
                "still", "src/index.ts", comp_id, str(still_path),
                f"--frame={fr}",
                f"--props={props_path}",
            ])
            print(f"Rendered still: {still_path}")
        return

    clean_stem = clean_filename(str(render_bundle.get("title") or render_bundle.get("shortTopic") or ep_dir.name))
    out_mp4 = Path(args.out).resolve() if args.out else out_dir / f"{clean_stem}.mp4"
    print(f"[PROGRESS stage=render_video pct=50] Rendering {out_mp4.name}...", flush=True)
    run_remotion([
        "render", "src/index.ts", comp_id, str(out_mp4),
        f"--props={props_path}",
        f"--concurrency={args.concurrency}",
    ])
    size_mb = out_mp4.stat().st_size / (1024 * 1024) if out_mp4.exists() else 0.0

    # Clean up staging WAV from studio/public/audio/ so Remotion bundle stays fast & light
    audio_rel = str(render_bundle.get("audioSrc") or "")
    if audio_rel.startswith("audio/"):
        stage_wav = STUDIO_DIR / "public" / audio_rel
        if stage_wav.is_file():
            try:
                stage_wav.unlink()
            except Exception:
                pass

    # Auto-clean legacy slug-named duplicate MP4s once clean-titled MP4 is verified (>1 MB)
    if out_mp4.is_file() and out_mp4.stat().st_size > 1_000_000:
        for legacy_name in (
            f"{ep_dir.name}-16x9.mp4",
            f"{ep_dir.name}-9x16.mp4",
            f"{ep_dir.name}-toon-hai-dang.mp4",
        ):
            leg = out_dir / legacy_name
            if leg.is_file() and leg.resolve() != out_mp4.resolve():
                try:
                    leg.unlink()
                    print(f"Removed legacy duplicate: {leg.name}")
                except Exception:
                    pass

    # Export clean-titled thumbnail from a crisp early frame (zero internal IDs)
    thumb_png = out_mp4.with_name(f"{out_mp4.stem} - thumb.png")
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-ss", "00:00:02", "-i", str(out_mp4), "-frames:v", "1", str(thumb_png)],
            check=True,
        )
    except Exception:
        pass

    print(f"\nDONE! Rendered {out_mp4} ({size_mb:.1f} MB)")
    if out_mp4.is_file() and out_mp4.stat().st_size > 1_000_000:
        _checkin["new_status"] = "qa_review"
        _checkin["note"] = f"ToonEngine rendered {out_mp4.name} ({size_mb:.1f} MB)"

    # Unified 1-Command Factory: Long Toon -> Auto Companion 9:16 Shorts (opt-in only so Long passes QA first!)
    if render_bundle.get("format") == "long" and args.with_shorts and not args.no_shorts:
        print(f"[PROGRESS stage=shorts pct=78] Slicing & rendering companion 9:16 Shorts -> {out_dir / 'shorts'}...", flush=True)
        slice_script = PIPELINE_DIR / "slice_long_to_shorts.py"
        slice_cmd = [
            sys.executable, str(slice_script), str(toon_path),
            "--render", f"--concurrency={args.concurrency}",
        ]
        if args.no_sfx:
            slice_cmd.append("--no-sfx")
        try:
            subprocess.run(slice_cmd, cwd=str(ROOT), check=True)
        except Exception as exc:
            print(f"[WARN] Companion Shorts batch finished with error: {exc}", file=sys.stderr)


if __name__ == "__main__":
    main()
