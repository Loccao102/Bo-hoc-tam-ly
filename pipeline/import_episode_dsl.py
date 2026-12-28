#!/usr/bin/env python3
"""Zero-hardcode Episode Script DSL parser (Markdown + YAML frontmatter -> episode.json).

Supports Bò Học Tâm Lý (VI), MindBull (EN), and Loc Cao (VI) across 16:9 Long-form
and 9:16 Shorts with strict subtitle hygiene, rights-cleared media validation,
and Zero-re-TTS SHORT_START / SHORT_END window extraction.
"""
from __future__ import annotations

import argparse
from ep_paths import resolve_episode_dir
from title_sanitizer import clean_viewer_title, has_internal_id
import json
import re
import shutil
from pathlib import Path
from typing import Any

import yaml

ROOT = Path(__file__).resolve().parents[1]

_RE_FRONTMATTER = re.compile(r"^---\s*\n(.*?)\n---\s*\n(.*)$", re.DOTALL)
_RE_CHAPTER = re.compile(r"^##\s+(ch\d+)\s*\|\s*(.+)$")
_RE_BEAT = re.compile(r"^###\s+beat\s+([\w\-]+)(?:\s*\|\s*(.*))?$")
_RE_VISUAL_FENCE = re.compile(r"```visual\s*\n(.*?)\n```", re.DOTALL)
_RE_SHORT_START = re.compile(r"<!--\s*SHORT_START\s+(.*?)\s*-->")
_RE_SHORT_END = re.compile(r"<!--\s*SHORT_END\s*-->")
_RE_XML_TAGS = re.compile(r"</?en\b[^>]*>", re.IGNORECASE)


def parse_kv_pairs(raw: str) -> dict[str, Any]:
    out: dict[str, Any] = {}
    if not raw:
        return out
    for part in raw.split("|"):
        part = part.strip()
        if not part:
            continue
        if ":" in part:
            k, v = part.split(":", 1)
        elif "=" in part:
            k, v = part.split("=", 1)
        else:
            continue
        k = k.strip()
        v = v.strip().strip('"').strip("'")
        if v.lower() == "true":
            out[k] = True
        elif v.lower() == "false":
            out[k] = False
        else:
            try:
                out[k] = float(v) if "." in v else int(v)
            except ValueError:
                out[k] = v
    return out


def parse_html_attrs(raw: str) -> dict[str, str]:
    return {
        m.group(1): m.group(2)
        for m in re.finditer(r'([\w\-]+)="([^"]*)"', raw)
    }


def sanitize_spoken_text(text: str) -> str:
    """Clean spoken text for on-screen subtitles: NEVER allow raw <en> tags, ||/||| pause markers, or merged spaces."""
    text = _RE_XML_TAGS.sub("", text)
    text = re.sub(r"\|{2,3}", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def build_tts_text(raw_text: str, english_terms: list[str], lang: str) -> str:
    """Build TTS-optimized text (preserving inline || pauses and wrapping EN terms in <en> for VI)."""
    txt = re.sub(r"\s+", " ", raw_text).strip()
    if lang != "vi" or not english_terms:
        return txt
    # Preserve existing <en> tags while wrapping listed terms cleanly
    parts = re.split(r"(<en>.*?</en>)", txt, flags=re.IGNORECASE | re.DOTALL)
    terms_sorted = sorted({t.strip() for t in english_terms if t.strip()}, key=len, reverse=True)
    pattern = re.compile(
        r"(?<!\w)(?:" + "|".join(re.escape(t) for t in terms_sorted) + r")(?!\w)",
        re.IGNORECASE,
    )
    out = []
    for i, part in enumerate(parts):
        if i % 2 == 1:
            out.append(part)
        else:
            out.append(pattern.sub(lambda m: f"<en>{m.group(0)}</en>", part))
    return "".join(out)


def validate_media_registry(media_map: dict[str, Any]) -> dict[str, Any]:
    public_root = (ROOT / "studio" / "public").resolve()
    validated: dict[str, Any] = {}
    for mid, item in (media_map or {}).items():
        if not isinstance(item, dict):
            raise ValueError(f"Media entry '{mid}' must be an object.")
        if item.get("cleared") is not True:
            raise ValueError(f"Media '{mid}' is not marked cleared: true.")
        for req in ("credit", "rights", "provenance"):
            if not item.get(req):
                raise ValueError(f"Media '{mid}' missing required field '{req}'.")
        rel = item.get("photo") or item.get("video")
        if not rel:
            raise ValueError(f"Media '{mid}' must declare 'photo' or 'video'.")
        full = (public_root / rel).resolve()
        if public_root not in full.parents or not full.is_file():
            raise ValueError(f"Media '{mid}' file not found under studio/public/: {rel}")
        validated[mid] = item
    return validated


def parse_dsl(script_path: Path) -> dict[str, Any]:
    raw = script_path.read_text(encoding="utf-8")
    m = _RE_FRONTMATTER.match(raw)
    if not m:
        raise ValueError(f"Missing YAML frontmatter (--- ... ---) in {script_path}")

    fm = yaml.safe_load(m.group(1)) or {}
    body = m.group(2)

    slug = str(fm.get("slug") or script_path.stem).strip()
    episode_id = str(fm.get("id") or slug.upper()).strip()
    channel = str(fm.get("channel") or "bhtl").strip()
    lang = str(fm.get("lang") or ("en" if channel == "mindbull" else "vi")).strip()
    fmt = str(fm.get("format") or "longform").strip()
    english_terms = list(fm.get("english_terms") or [])
    media_registry = validate_media_registry(fm.get("media") or {})

    chapters: list[dict[str, Any]] = []
    beats: list[dict[str, Any]] = []
    short_clips: list[dict[str, Any]] = []

    current_chapter: dict[str, Any] | None = None
    active_short: dict[str, Any] | None = None

    # Split body by lines and group beats cleanly
    lines = body.splitlines()
    i = 0
    while i < len(lines):
        line = lines[i].strip()

        # Short start/end markers
        ms = _RE_SHORT_START.match(line)
        if ms:
            attrs = parse_html_attrs(ms.group(1))
            active_short = {
                "id": attrs.get("id") or f"{slug}-short-{len(short_clips) + 1:02d}",
                "title": attrs.get("title") or fm.get("meta", {}).get("title", slug),
                "coverTitle": attrs.get("cover_title") or attrs.get("title") or "",
                "coverHighlight": attrs.get("cover_highlight") or "",
                "subtitle": attrs.get("subtitle") or "",
                "episodeLabel": attrs.get("episode_label") or f"{episode_id} · SHORT {len(short_clips) + 1:02d}",
                "coverPhoto": attrs.get("cover_photo") or "",
                "sliceFromChapter": current_chapter["id"] if current_chapter else "ch01",
                "beatIds": [],
                "source_type": "longform_derived",
                "parent_episode_id": episode_id,
            }
            i += 1
            continue

        if _RE_SHORT_END.match(line):
            if active_short and active_short["beatIds"]:
                short_clips.append(active_short)
            active_short = None
            i += 1
            continue

        mc = _RE_CHAPTER.match(line)
        if mc:
            ch_id = mc.group(1).strip()
            rest = mc.group(2).strip()
            parts = [p.strip() for p in rest.split("|")]
            ch_title = parts[0]
            ch_kv = parse_kv_pairs(" | ".join(parts[1:])) if len(parts) > 1 else {}
            current_chapter = {
                "id": ch_id,
                "title": ch_title,
                "chapterNumber": int(ch_id[2:]),
                "skipShort": bool(ch_kv.get("skip_short", ch_id in ("ch00", "ch99"))),
                "accent": ch_kv.get("accent", "coral"),
            }
            chapters.append(current_chapter)
            i += 1
            continue

        mb = _RE_BEAT.match(line)
        if mb:
            beat_id = mb.group(1).strip()
            b_attrs = parse_kv_pairs(mb.group(2) or "")
            i += 1
            block_lines: list[str] = []
            while i < len(lines):
                nxt = lines[i].strip()
                if (
                    _RE_CHAPTER.match(nxt)
                    or _RE_BEAT.match(nxt)
                    or _RE_SHORT_START.match(nxt)
                    or _RE_SHORT_END.match(nxt)
                ):
                    break
                block_lines.append(lines[i])
                i += 1

            block_text = "\n".join(block_lines).strip()
            visual_cfg: dict[str, Any] = {}
            mv = _RE_VISUAL_FENCE.search(block_text)
            if mv:
                visual_cfg = yaml.safe_load(mv.group(1)) or {}
                block_text = _RE_VISUAL_FENCE.sub("", block_text).strip()

            # Parse header key: value lines at top of beat block until blank line or prose
            beat_meta: dict[str, str] = {}
            prose_lines: list[str] = []
            in_prose = False
            for bl in block_text.splitlines():
                s = bl.strip()
                if not s:
                    if prose_lines:
                        prose_lines.append("")
                    continue
                if not in_prose and re.match(r"^(headline|kicker|stamp|stamp_tone|sfx|pause_after|min_dur|say_tts)\s*:", s):
                    k, v = s.split(":", 1)
                    val = v.strip()
                    if len(val) >= 2 and val[0] == val[-1] and val[0] in ('"', "'"):
                        val = val[1:-1]
                    beat_meta[k.strip()] = val
                else:
                    in_prose = True
                    prose_lines.append(s)

            raw_spoken = " ".join(p for p in prose_lines if p).strip()
            clean_say = sanitize_spoken_text(raw_spoken)
            say_tts = beat_meta.get("say_tts") or build_tts_text(raw_spoken, english_terms, lang)

            # Resolve media references if specified in visual_cfg (supports primary `media:` + optional `media2:` for EvidenceBoard)
            if "media" in visual_cfg:
                mid = str(visual_cfg["media"])
                if mid not in media_registry:
                    raise ValueError(f"Beat '{beat_id}' references unknown media id '{mid}'")
                media_item = media_registry[mid]
                for k, v in media_item.items():
                    if k != "cleared" and k not in visual_cfg:
                        visual_cfg[k] = v
            if "media2" in visual_cfg:
                mid2 = str(visual_cfg["media2"])
                if mid2 not in media_registry:
                    raise ValueError(f"Beat '{beat_id}' references unknown media2 id '{mid2}'")
                m2 = media_registry[mid2]
                if "photo" in m2 and "photo2" not in visual_cfg:
                    visual_cfg["photo2"] = m2["photo"]
                if "photoCaption" in m2 and "photo2Caption" not in visual_cfg:
                    visual_cfg["photo2Caption"] = m2["photoCaption"]
                if "credit" in m2 and "credit2" not in visual_cfg:
                    visual_cfg["credit2"] = m2["credit"]

            layout = str(visual_cfg.pop("layout", b_attrs.get("layout") or "boxed_card"))
            default_scene = "HostStage" if layout != "boxed_card" else "EditorialCardV3"
            scene = str(visual_cfg.pop("scene", b_attrs.get("scene") or default_scene))
            bull_pos = str(visual_cfg.pop("bull", b_attrs.get("bull") or "auto"))
            bg_tone = str(visual_cfg.pop("bg", b_attrs.get("bg") or "default"))
            hud_mode = str(visual_cfg.pop("hud", b_attrs.get("hud") or "default"))
            register = str(b_attrs.get("register") or "casual")
            shot = str(b_attrs.get("shot") or ("evidence_fullscreen" if scene in ("ExperimentStageV3", "MetricChartV3", "PaperHighlightV3", "ArchivalEvidenceV3") else "host_editorial"))
            headline = beat_meta.get("headline") or ""
            if not headline and not b_attrs.get("twist_silence"):
                raise ValueError(f"Beat '{beat_id}' is missing an explicit short 'headline:' (no auto-truncation allowed!).")

            visual_cfg["register"] = register
            visual_cfg["chapterTitle"] = current_chapter["title"] if current_chapter else ""
            visual_cfg["chapterNumber"] = current_chapter["chapterNumber"] if current_chapter else 0
            visual_cfg["v3"] = True

            sfx_list = [x.strip() for x in beat_meta.get("sfx", "").split(",") if x.strip()]
            beat_obj: dict[str, Any] = {
                "id": beat_id,
                "chapterId": current_chapter["id"] if current_chapter else "ch00",
                "scene": scene,
                "layout": layout,
                "bull": bull_pos,
                "bg": bg_tone,
                "hud": hud_mode,
                "shot": shot,
                "register": register,
                "say": clean_say,
                "sayTts": say_tts,
                "headline": headline,
                "kicker": beat_meta.get("kicker") or (
                    "HỒ SƠ NGHIÊN CỨU" if register == "research" else "CHUYỆN ĐỜI THƯỜNG"
                ),
                "stamp": beat_meta.get("stamp") or None,
                "stampTone": beat_meta.get("stamp_tone") or ("teal" if register == "research" else "red"),
                "mood": str(b_attrs.get("mood") or ("thinking" if register == "research" else "curious")),
                "pose": str(b_attrs.get("pose") or ("think_chin" if register == "research" else "talk")),
                "prop": str(b_attrs.get("prop") or ("magnifying_glass" if register == "research" else "none")),
                "lookAt": str(b_attrs.get("look_at") or ("audience" if fmt == "short" else "right")),
                "camera": str(b_attrs.get("camera") or "push_in"),
                "trans": str(b_attrs.get("trans") or "fade"),
                "twistSilence": bool(b_attrs.get("twist_silence", False)),
                "pauseAfter": float(beat_meta["pause_after"]) if "pause_after" in beat_meta else (float(b_attrs["pause_after"]) if "pause_after" in b_attrs else (0.55 if register == "research" else 0.38)),
                "minDur": float(beat_meta.get("min_dur") or b_attrs.get("min_dur") or (1.38 if b_attrs.get("twist_silence") else 0.0)),
                "sfx": sfx_list,
                "sceneProps": visual_cfg,
            }
            beats.append(beat_obj)
            if active_short is not None:
                active_short["beatIds"].append(beat_id)
            continue

        i += 1

    if not beats:
        raise ValueError(f"No beats parsed from {script_path}")

    meta = fm.get("meta") or {}
    raw_pkg = fm.get("packaging") or {}
    packaging = {
        "titleYt": str(raw_pkg.get("title_yt") or ""),
        "titleTiktok": str(raw_pkg.get("title_tiktok") or ""),
        "pinComment": str(raw_pkg.get("pin_comment") or ""),
        "nextEpisodeHook": str(raw_pkg.get("next_episode_hook") or ""),
    } if isinstance(raw_pkg, dict) and raw_pkg else {}
    raw_pk = fm.get("prompt_kit") or {}
    prompt_kit = {
        "keyword": str(raw_pk.get("keyword") or ""),
        "tool": str(raw_pk.get("tool") or ""),
        "title": str(raw_pk.get("title") or ""),
        "prompt": str(raw_pk.get("prompt") or "").strip(),
        "tips": [str(x).strip() for x in (raw_pk.get("tips") or []) if str(x).strip()],
    } if isinstance(raw_pk, dict) and raw_pk else {}
    # Resolve coverPhoto via media registry if needed
    cover_photo = str(meta.get("cover_photo") or "")
    if cover_photo in media_registry:
        cover_photo = str(media_registry[cover_photo].get("photo") or "")
    for sc in short_clips:
        cp = sc.get("coverPhoto") or ""
        if cp in media_registry:
            sc["coverPhoto"] = str(media_registry[cp].get("photo") or "")

    _ep_label_fallback = ("FULL EPISODE" if fmt in {"long", "longform"} else "SHORT") if lang == "en" else ("TRỌN TẬP" if fmt in {"long", "longform"} else "TẬP NGẮN")
    _clean_pkg = {
        k: (clean_viewer_title(v, strip_style_tags=True) if isinstance(v, str) and k in {"titleYt", "titleTiktok", "nextEpisodeHook"} else v)
        for k, v in (packaging or {}).items()
    }
    _clean_shorts = []
    for sc in short_clips:
        if isinstance(sc, dict):
            sc_c = dict(sc)
            for sk in ("title", "coverTitle", "coverKicker", "subtitle", "episodeLabel"):
                if isinstance(sc_c.get(sk), str):
                    sc_c[sk] = clean_viewer_title(sc_c[sk], strip_style_tags=True)
            if "episodeLabel" in sc_c and not str(sc_c.get("episodeLabel") or "").strip():
                sc_c["episodeLabel"] = "SHORT" if lang == "en" else "TẬP NGẮN"
            _clean_shorts.append(sc_c)
        else:
            _clean_shorts.append(sc)
    _raw_ep_label = clean_viewer_title(str(meta.get("episode_label") or ""), strip_style_tags=True)
    if not _raw_ep_label or has_internal_id(_raw_ep_label):
        _raw_ep_label = _ep_label_fallback

    episode = {
        "schemaVersion": "3.0",
        "id": episode_id,
        "slug": slug,
        "channel": channel,
        "lang": lang,
        "format": fmt,
        "theme": str(fm.get("theme") or "mind-lab"),
        "artStyle": str(fm.get("art_style") or "paper_zine"),
        "hudStyle": str(fm.get("hud_style") or "standard"),
        "outfit": str(fm.get("outfit") or "mind"),
        "storyArc": str(fm.get("story_arc") or ""),
        "tone": str(fm.get("tone") or ""),
        "takeawayMode": str(fm.get("takeaway_mode") or ""),
        "ctaMode": str(fm.get("cta_mode") or ""),
        "packaging": _clean_pkg,
        "promptKit": prompt_kit,
        "audioStyle": str(fm.get("audio_style") or ("sleep" if channel == "mindbull" else ("editorial" if channel == "loccao" else "documentary"))),
        "musicPreset": str(fm.get("music_preset") or ("mindbull_sleep" if channel == "mindbull" else ("loccao_editorial" if channel == "loccao" else "zine_documentary"))),
        "targetLufs": float(fm.get("target_lufs") or (-14.0 if (channel == "loccao" or fmt != "longform") else -15.5)),
        "fps": int(fm.get("fps") or 30),
        "meta": {
            "title": clean_viewer_title(str(meta.get("title") or slug), strip_style_tags=True),
            "hudTitle": clean_viewer_title(str(meta.get("hud_title") or ""), strip_style_tags=True),
            "coverTitle": clean_viewer_title(str(meta.get("cover_title") or meta.get("title") or slug), strip_style_tags=True),
            "coverHighlight": clean_viewer_title(str(meta.get("cover_highlight") or ""), strip_style_tags=True),
            "coverKicker": clean_viewer_title(str(meta.get("cover_kicker") or ("LOC CAO · MÙA 3" if channel == "loccao" else "TÂM LÝ HỌC THỰC NGHIỆM")), strip_style_tags=True),
            "coverSub": clean_viewer_title(str(meta.get("cover_sub") or ""), strip_style_tags=True),
            "coverPhoto": cover_photo,
            "coverMood": str(meta.get("cover_mood") or ("confident" if channel == "loccao" else "shocked")),
            "coverStamp": clean_viewer_title(str(meta.get("cover_stamp") or ""), strip_style_tags=True),
            "subtitle": clean_viewer_title(str(meta.get("subtitle") or ""), strip_style_tags=True),
            "brand": str(meta.get("brand") or ("Loc Cao" if channel == "loccao" else ("MindBull" if channel == "mindbull" else "Bò Học Tâm Lý"))),
            "series": str(meta.get("series") or ("MÙA 3 · THỰC CHIẾN AI" if channel == "loccao" else "TÂM LÝ HỌC XÃ HỘI")),
            "episodeLabel": _raw_ep_label,
            "nextTeaser": clean_viewer_title(str(meta.get("next_teaser") or ""), strip_style_tags=True),
        },
        "chapters": chapters,
        "beats": beats,
        "shortClips": _clean_shorts,
        "mediaAssets": media_registry,
    }
    return episode


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("script", type=Path, help="Episode Script DSL (.md)")
    ap.add_argument("--out-dir", type=Path, default=None)
    args = ap.parse_args()

    ep = parse_dsl(args.script.resolve())
    out_dir = args.out_dir or resolve_episode_dir(ep["slug"], channel=ep.get("channel"), fmt=ep.get("format"))
    out_dir.mkdir(parents=True, exist_ok=True)
    if args.script.resolve() != (out_dir / "script.md").resolve():
        shutil.copy2(args.script, out_dir / "script.md")
    (out_dir / "episode.json").write_text(json.dumps(ep, ensure_ascii=False, indent=2), encoding="utf-8")
    pkg = ep.get("packaging") or {}
    if any(pkg.values()):
        lines = [
            f"EPISODE: {ep['id']} ({ep['slug']})",
            f"STORY ARC: {ep.get('storyArc') or '-'} | TONE: {ep.get('tone') or '-'} | TAKEAWAY: {ep.get('takeawayMode') or '-'} | CTA: {ep.get('ctaMode') or '-'}",
            "",
            f"[YouTube Title]\n{pkg.get('titleYt') or ep['meta']['title']}",
            "",
            f"[TikTok / Reels Title]\n{pkg.get('titleTiktok') or ep['meta']['title']}",
            "",
            f"[Pin Comment]\n{pkg.get('pinComment') or ''}",
        ]
        if pkg.get("nextEpisodeHook"):
            lines.extend(["", f"[Next Episode Hook]\n{pkg['nextEpisodeHook']}"])
        (out_dir / "packaging.txt").write_text("\n".join(lines).strip() + "\n", encoding="utf-8")
    pkit = ep.get("promptKit") or {}
    if pkit.get("prompt"):
        pk_lines = [
            f"LOC CAO — PROMPT KIT ({ep['id']})",
            f"TIÊU ĐỀ: {pkit.get('title') or ep['meta']['title']}",
        ]
        if pkit.get("tool"):
            pk_lines.append(f"CÔNG CỤ: {pkit['tool']}")
        if pkit.get("keyword"):
            pk_lines.append(f"TỪ KHÓA COMMENT: {pkit['keyword']}")
        pk_lines.extend(["", "=== PROMPT COPY-PASTE ===", pkit["prompt"]])
        if pkit.get("tips"):
            pk_lines.extend(["", "=== LƯU Ý THỰC CHIẾN ==="])
            pk_lines.extend(f"- {t}" for t in pkit["tips"])
        (out_dir / "prompt_kit.txt").write_text("\n".join(pk_lines).strip() + "\n", encoding="utf-8")

        # Combined ready-to-post Caption & Prompt file (for TikTok / Reels / YouTube Shorts)
        tt_title = pkg.get("titleTiktok") or ep["meta"]["title"]
        yt_title = pkg.get("titleYt") or ep["meta"]["title"]
        pin_cmt = pkg.get("pinComment") or ""
        subtitle = (ep.get("meta") or {}).get("subtitle") or ""
        kw = pkit.get("keyword") or ""
        hashtags = "#LocCao #ThucChienAI #CongViec2027 #AIThucChien #HieuSuat"
        if ep.get("channel") == "bhtl":
            hashtags = "#BoHocTamLy #TamLyHoc #TamLyHocCuocSong #GenZ"
        cap_lines = [
            f"=== CAPTION ĐĂNG TIKTOK / REELS / SHORTS ({ep['id']}) ===",
            tt_title,
        ]
        if subtitle:
            cap_lines.extend(["", subtitle])
        if pin_cmt:
            cap_lines.extend(["", pin_cmt])
        elif kw:
            cap_lines.extend(["", f"Bình luận chữ {kw} để nhận mẫu Prompt dùng ngay nhé 👇"])
        cap_lines.extend(["", hashtags, "", "=== TIÊU ĐỀ YOUTUBE SHORTS ===", yt_title])
        if pin_cmt:
            cap_lines.extend(["", "=== BÌNH LUẬN GHIM (PIN COMMENT) ===", pin_cmt])
        if pkg.get("nextEpisodeHook"):
            cap_lines.extend(["", "=== HOOK TẬP TIẾP THEO ===", pkg["nextEpisodeHook"]])
        cap_lines.extend(["", "=== PROMPT COPY-PASTE ==="])
        if pkit.get("tool"):
            cap_lines.append(f"Công cụ: {pkit['tool']}")
        if pkit.get("title"):
            cap_lines.append(f"Mẫu: {pkit['title']}")
        cap_lines.extend(["", pkit["prompt"]])
        if pkit.get("tips"):
            cap_lines.extend(["", "=== LƯU Ý THỰC CHIẾN ==="])
            cap_lines.extend(f"- {t}" for t in pkit["tips"])
        (out_dir / "caption_and_prompt.txt").write_text("\n".join(cap_lines).strip() + "\n", encoding="utf-8")
    print(f"[dsl] Parsed {ep['slug']} ({ep['channel']}/{ep['lang']}) -> {len(ep['chapters'])} chapters, {len(ep['beats'])} beats, {len(ep['shortClips'])} derived shorts")


if __name__ == "__main__":
    main()
