#!/usr/bin/env python3
"""Convert the Bò Học Tâm Lý long-form Markdown script into episode.json.

Speaker/register labels, chapter headings and SHORT WINDOW markers in the script
are the source of truth. Visuals are attached as data-driven Paper Zine scene
props; factual numbers are never invented by the importer.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUTS = ROOT / "episodes"

CHAPTER_VISUALS = {
    "ch00": {"visualKind": "editorial", "provenance": "minh họa"},
    "ch01": {"visualKind": "calendar", "dates": ["THỨ HAI", "ĐẦU THÁNG", "NĂM MỚI", "SINH NHẬT"], "provenance": "minh họa"},
    "ch02": {"visualKind": "comparison", "columns": [
        {"title": "GÓC NHÌN BÊN TRONG", "items": ["Kịch bản sắp tới", "Kế hoạch mình tin", "Trở ngại mình nhớ"]},
        {"title": "GÓC NHÌN BÊN NGOÀI", "items": ["Việc tương tự đã làm", "Thời gian thực tế", "Gián đoạn từng gặp"]},
    ], "provenance": "minh họa"},
    "ch03": {"visualKind": "ifThen", "cue": "8 giờ tối thứ Ba và thứ Năm, sau khi dọn bàn", "action": "Mở bài học số một và học 15 phút", "provenance": "minh họa"},
    "ch04": {"visualKind": "progress", "steps": ["BẮT ĐẦU", "THỬ", "NHÌN LẠI", "ĐIỀU CHỈNH"], "provenance": "minh họa"},
    "ch05": {"visualKind": "summary", "points": ["MỐC MỚI", "DỮ LIỆU CŨ", "DỰ BÁO THỰC", "TÍN HIỆU RÕ", "THEO DÕI"], "provenance": "minh họa"},
}

SOURCES = {
    "ch01": "Dai, Milkman & Riis (2014) · Management Science",
    "ch02": "Kahneman & Lovallo (1993); Buehler, Griffin & Ross (1994)",
    "ch03": "Gollwitzer (1999); Sheeran, Listrom & Gollwitzer (2025)",
    "ch04": "Harkin et al. (2016) · Psychological Bulletin",
}

CLIP_INFO = {
    "ch01": {"id": "bhtl-l01-s01-fresh-start", "title": "Ngày đầu tháng không phải tiến độ", "coverTitle": "NGÀY MỚI ≠ TIẾN ĐỘ"},
    "ch02": {"id": "bhtl-l01-s02-planning-fallacy", "title": "Lập kế hoạch cho một ngày không có thật", "coverTitle": "ĐỪNG LẬP KẾ HOẠCH CHO NGÀY ẢO"},
    "ch03": {"id": "bhtl-l01-s03-if-then", "title": "Đừng chỉ đặt mục tiêu, hãy đặt tín hiệu", "coverTitle": "ĐẶT TÍN HIỆU, ĐỪNG CHỈ ĐẶT MỤC TIÊU"},
}

ENGLISH_TERMS = (
    "Hengchen Dai", "Katherine Milkman", "Jason Riis", "Daniel Kahneman", "Dan Lovallo",
    "Roger Buehler", "Dale Griffin", "Michael Ross", "Peter Gollwitzer", "Paschal Sheeran",
    "Olivia Listrom", "Benjamin Harkin", "fresh start effect", "implementation intentions",
    "implementation intention", "Management Science", "Psychological Bulletin",
)


def extract_script(path: Path) -> tuple[str, str, str, list[dict]]:
    text = path.read_text(encoding="utf-8")
    metadata = re.search(r"\*\*Tiêu đề:\*\*\s*(.+)", text)
    thumbnail = re.search(r"\*\*Thumbnail:\*\*\s*(.+)", text)
    script_match = re.search(r"## Kịch bản \+ storyboard\s*(.*?)\s*## Ba Shorts quảng bá", text, re.S)
    if not script_match:
        raise ValueError("Không tìm thấy phần 'Kịch bản + storyboard' và 'Ba Shorts quảng bá'.")
    title = metadata.group(1).strip() if metadata else "Tập tâm lý học"
    thumb = thumbnail.group(1).strip() if thumbnail else "BÒ HỌC TÂM LÝ"
    cover_title, _, cover_line = thumb.partition("/")

    chapters: list[dict] = []
    current: dict | None = None
    register = "casual"
    in_short = False
    short_start: str | None = None

    def flush_paragraph(lines: list[str]) -> None:
        nonlocal current, short_start
        if not lines or current is None:
            return
        say = " ".join(line.strip() for line in lines).strip()
        say = re.sub(r"\s+", " ", say)
        if not say:
            return
        index = len(current["beats"]) + 1
        beat_id = f"{current['id'].replace('ch', 'c')}-{index:02d}"
        plan = dict(CHAPTER_VISUALS.get(current["id"], {}))
        if in_short:
            plan["shortWindow"] = True
        plan["register"] = register
        plan["chapterTitle"] = current["title"]
        plan["longformVisual"] = True
        if current["id"] in SOURCES and register == "research":
            plan["source"] = SOURCES[current["id"]]

        if plan.get("visualKind") == "ifThen" and "Thay câu" not in say and register == "research":
            plan["visualKind"] = "editorial"
        if plan.get("visualKind") == "calendar" and register == "research":
            plan["visualLabel"] = "MỐC THỜI GIAN · MINH HỌA"
        if plan.get("visualKind") == "summary" and register != "casual":
            plan["visualKind"] = "editorial"

        headline = re.split(r"(?<=[.!?])\s+", say, maxsplit=1)[0]
        headline = re.sub(r"[“”\"]", "", headline).strip()
        if len(headline) > 62:
            headline = headline[:59].rsplit(" ", 1)[0] + "…"

        terms = "|".join(re.escape(term) for term in sorted(ENGLISH_TERMS, key=len, reverse=True))
        say_tts = re.sub(
            rf"(?<![\w])(?:{terms})(?![\w])",
            lambda m: f"<en>{m.group(0)}</en>", say,
            flags=re.I,
        )

        mood = "thinking" if register == "research" else ("confident" if current["id"] == "ch05" else "curious")
        current["beats"].append({
            "id": beat_id,
            "chapterId": current["id"],
            "say": say,
            "sayTts": say_tts,
            "voiceRegister": register,
            "delivery": {
                "intent": "precise evidence" if register == "research" else "relatable narration",
                "pace": "measured" if register == "research" else "natural",
                "emotion": "calm and exact" if register == "research" else "warm, lightly playful",
            },
            "scene": "DataStory" if register == "research" else "ConceptDiagram",
            "headline": headline,
            "kicker": "HỒ SƠ NGHIÊN CỨU" if register == "research" else "CHUYỆN ĐỜI THƯỜNG",
            "mood": mood,
            "pose": "think_chin" if register == "research" else "talk",
            "prop": "magnifying_glass" if register == "research" else "clipboard",
            "lookAt": "right",
            "camera": "push_in" if register == "research" else "pan_slow",
            "pauseAfter": 0.58 if register == "research" else 0.42,
            "sceneProps": plan,
        })
        if in_short and short_start is None:
            short_start = beat_id

    lines: list[str] = []
    for raw in script_match.group(1).splitlines():
        line = raw.strip()
        chapter_match = re.match(r"### (ch\d+) — (.+?) \(.*\)", line)
        if chapter_match:
            flush_paragraph(lines)
            lines = []
            chapter_id, chapter_title = chapter_match.groups()
            current = {
                "id": chapter_id,
                "title": chapter_title,
                "chapterNumber": int(chapter_id[-2:]),
                "mood": "calm",
                "skipShort": chapter_id in {"ch00", "ch05"},
                "visualBrief": "",
                "beats": [],
            }
            chapters.append(current)
            register = "casual"
            in_short = False
            short_start = None
            continue
        if line.startswith("**[SHORT WINDOW"):
            flush_paragraph(lines)
            lines = []
            in_short = True
            short_start = None
            continue
        if line.startswith("**[/SHORT WINDOW]"):
            flush_paragraph(lines)
            lines = []
            if current and in_short and short_start:
                end_id = current["beats"][-1]["id"]
                current.setdefault("shortWindows", []).append({"startBeatId": short_start, "endBeatId": end_id})
            in_short = False
            short_start = None
            continue
        if line.startswith("**[ĐỜI THƯỜNG"):
            flush_paragraph(lines)
            lines = []
            register = "casual"
            continue
        if line.startswith("**[NGHIÊN CỨU"):
            flush_paragraph(lines)
            lines = []
            register = "research"
            continue
        if current and line.startswith("**Hình:**"):
            flush_paragraph(lines)
            lines = []
            current["visualBrief"] = re.sub(r"^\*\*Hình:\*\*\s*", "", line)
            continue
        if line.startswith("**Ghi chú dữ kiện") or line.startswith("---"):
            flush_paragraph(lines)
            lines = []
            continue
        if not line:
            flush_paragraph(lines)
            lines = []
            continue
        if line.startswith("**") or line.startswith("###"):
            continue
        if current:
            lines.append(line)
    flush_paragraph(lines)

    if not chapters or not any(ch["beats"] for ch in chapters):
        raise ValueError("Không trích được lời đọc có gắn nhãn register trong kịch bản.")
    clips = []
    for chapter in chapters:
        info = CLIP_INFO.get(chapter["id"])
        if not info:
            continue
        windows = chapter.get("shortWindows") or []
        for win in windows:
            clips.append({
                **info,
                "sliceFromChapter": chapter["id"],
                "beatIds": [b["id"] for b in chapter["beats"] if _between(b["id"], win["startBeatId"], win["endBeatId"])],
                "coverPhoto": "",
                "episodeLabel": "BHTL-L01 · SHORT",
                "source_type": "longform_derived",
                "parent_episode_id": "bhtl-l01",
            })

    return title, cover_title.strip(), cover_line.strip(), chapters, clips


def _between(beat_id: str, start_id: str, end_id: str) -> bool:
    # IDs share a chapter prefix and end with a two-digit in-chapter ordinal.
    prefix = beat_id.rsplit("-", 1)[0]
    if prefix != start_id.rsplit("-", 1)[0] or prefix != end_id.rsplit("-", 1)[0]:
        return False
    n = int(beat_id.rsplit("-", 1)[1])
    return int(start_id.rsplit("-", 1)[1]) <= n <= int(end_id.rsplit("-", 1)[1])


def apply_media_manifest(chapters: list[dict], manifest_path: Path | None) -> list[dict]:
    if not manifest_path:
        return []
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    beats = {b["id"]: b for ch in chapters for b in ch["beats"]}
    public_root = (ROOT / "studio" / "public").resolve()
    registered = []
    allowed = {
        "photo", "photoCaption", "photoPos", "video", "videoStartSec", "videoEndSec",
        "videoCaption", "source", "sourceUrl", "credit", "rights", "provenance",
    }
    for beat_id, media in manifest.get("beats", {}).items():
        if beat_id not in beats:
            raise ValueError(f"Media manifest references unknown beat: {beat_id}")
        if media.get("cleared") is not True:
            raise ValueError(f"Media for {beat_id} is not marked cleared: check item-level usage rights first")
        if not media.get("sourceUrl") or not media.get("credit") or not media.get("rights") or not media.get("provenance"):
            raise ValueError(f"Media for {beat_id} needs sourceUrl, credit, rights, and provenance")
        item = {k: v for k, v in media.items() if k in allowed}
        media_key = "video" if item.get("video") else "photo" if item.get("photo") else None
        if not media_key:
            raise ValueError(f"Media for {beat_id} must specify a local photo or video path")
        item_path = (public_root / item[media_key]).resolve()
        if public_root not in item_path.parents or not item_path.is_file():
            raise ValueError(f"Media path must exist inside studio/public: {item[media_key]}")
        beats[beat_id]["sceneProps"].update(item)
        registered.append({"beatId": beat_id, **item, "rightsCleared": True})
    return registered


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("script", type=Path, help="Markdown script containing chapter and voice-register markers")
    parser.add_argument("--slug", default="bhtl-l01")
    parser.add_argument("--episode-label", default="BHTL-L01")
    parser.add_argument("--out", type=Path, default=None)
    parser.add_argument("--media-manifest", type=Path, default=None, help="Optional JSON mapping beat IDs to locally staged, rights-cleared evidence media")
    args = parser.parse_args()

    title, cover_title, cover_line, chapters, clips = extract_script(args.script)
    media_assets = apply_media_manifest(chapters, args.media_manifest)
    beats = [beat for chapter in chapters for beat in chapter["beats"]]
    for chapter in chapters:
        chapter.pop("shortWindows", None)

    episode = {
        "slug": args.slug,
        "content_id": args.slug,
        "lang": "vi",
        "theme": "mind-lab",
        "outfit": "mind",
        "audioStyle": "calm",
        "fps": 30,
        "audio": {"voice": "BoHocTamLy", "temperature": 0.66, "sampleRate": 48000, "targetLufs": -16.0},
        "meta": {
            "title": title,
            "coverTitle": cover_title or "5 BẪY CỦA MỤC TIÊU",
            "coverLine": cover_line or "Tâm lý học hành vi · Thói quen và kế hoạch",
            "coverKicker": "MỤC TIÊU · KẾ HOẠCH · THÓI QUEN",
            "subtitle": "Dai · Milkman · Riis · Kahneman · Buehler · Gollwitzer · Harkin",
            "brand": "Bò Học Tâm Lý",
            "series": "TÂM LÝ HỌC HÀNH VI",
            "episodeLabel": args.episode_label,
            "nextTeaser": "Làm sao biết một kế hoạch có hợp với đời sống thật của mình?",
        },
        "chapters": chapters,
        "beats": beats,
        "shortClips": clips,
        "mediaAssets": media_assets,
    }
    out_dir = args.out or OUTPUTS / args.slug
    out_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy2(args.script, out_dir / "script.md")
    (out_dir / "episode.json").write_text(json.dumps(episode, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {out_dir / 'episode.json'}")
    print(f"Chapters: {len(chapters)} | Beats: {len(beats)} | Derived Shorts: {len(clips)}")
    for clip in clips:
        print(f"  {clip['id']}: {clip['sliceFromChapter']} · {len(clip['beatIds'])} beats")


if __name__ == "__main__":
    main()
