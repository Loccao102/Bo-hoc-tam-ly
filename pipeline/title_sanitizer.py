#!/usr/bin/env python3
"""Viewer-facing title & filename sanitizer — strips internal episode IDs & jargon."""
from __future__ import annotations

import re

# Matches internal codes such as VH-L01, VL-L02, VH-S12, VH-L03-S01, MB-SLEEP-01, BHTL-L01, VS-S05, etc.
INTERNAL_ID_RE = re.compile(
    r"\b(?:VH|VL|VG|VS|VT|BHTL|MB|GH|GG|GB|LC|TD)-(?:SLEEP-)?[SL]?\d+(?:-S\d+)?\b",
    re.IGNORECASE,
)

# Parenthesized / bracketed internal codes or production tags
_PAREN_ID_RE = re.compile(
    r"\s*[\(\[]\s*(?:(?:VH|VL|VG|VS|VT|BHTL|MB|GH|GG|GB|LC|TD)-(?:SLEEP-)?[SL]?\d+(?:-S\d+)?)\s*[\)\]]",
    re.IGNORECASE,
)

_STYLE_TAG_RE = re.compile(
    r"\s*[\(\[]\s*(?:Hoạt hình Chubby Ink|Chubby Ink Clean|Chubby Ink|Sleep Mode v\d+|Kể Chậm Để Ngủ|Nghe Để Ngủ|For Deep Sleep|Boring History For Deep Sleep|Full HD|4K)\s*[\)\]]",
    re.IGNORECASE,
)

_FORBIDDEN_PHRASES: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\bXEM TIẾP HỒ SƠ DÀI\b(?:\s*[·•\-–—]\s*\d+\s*PHÚT)?", re.IGNORECASE), "CÙNG THẢO LUẬN"),
    (re.compile(r"\bHỒ SƠ DÀI\b", re.IGNORECASE), "TRỌN TẬP"),
    (re.compile(r"\b(?:video|bản|tập)\s+dài\b", re.IGNORECASE), "trọn tập"),
    (re.compile(r"\bvideo\s+short\b", re.IGNORECASE), "đoạn ngắn"),
    (re.compile(r"\b(?:bản|tập)\s+full\b", re.IGNORECASE), "trọn tập"),
]


def has_internal_id(text: str | None) -> bool:
    return bool(INTERNAL_ID_RE.search(text or ""))


def clean_viewer_title(text: str | None, strip_style_tags: bool = False) -> str:
    """Return a clean viewer-facing title with zero internal episode IDs or jargon."""
    s = str(text or "").strip()
    if not s:
        return ""

    # 1. Remove parenthesized internal IDs like (VH-L02) or [VL-L01]
    s = _PAREN_ID_RE.sub("", s)

    # 2. Remove leading/trailing bare internal IDs with separators (e.g. "VH-L01 - ...", "... · VS-S05")
    s = re.sub(
        r"^\s*(?:(?:VH|VL|VG|VS|VT|BHTL|MB|GH|GG|GB|LC|TD)-(?:SLEEP-)?[SL]?\d+(?:-S\d+)?)\s*[-–—:·•|]\s*",
        "",
        s,
        flags=re.IGNORECASE,
    )
    s = re.sub(
        r"\s*[-–—:·•|]\s*(?:(?:VH|VL|VG|VS|VT|BHTL|MB|GH|GG|GB|LC|TD)-(?:SLEEP-)?[SL]?\d+(?:-S\d+)?)\s*$",
        "",
        s,
        flags=re.IGNORECASE,
    )

    # 3. Remove any remaining bare internal ID tokens
    s = INTERNAL_ID_RE.sub("", s)

    # 4. Optionally strip parenthesized style/production tags (always good for clean filenames)
    if strip_style_tags:
        s = _STYLE_TAG_RE.sub("", s)

    # 5. Replace forbidden internal jargon phrases
    for pat, repl in _FORBIDDEN_PHRASES:
        s = pat.sub(repl, s)

    # 6. Clean empty parens, duplicate separators, whitespace
    s = re.sub(r"\(\s*\)|\[\s*\]", "", s)
    s = re.sub(r"\s*·\s*·\s*", " · ", s)
    s = re.sub(r"\s*[-–—]\s*[-–—]\s*", " — ", s)
    s = re.sub(r"\s{2,}", " ", s)
    s = s.strip(" -–—·•|:")
    return s


def clean_link_target(raw_link: str | None, fallback_title: str = "") -> str:
    """Extract a clean target video title from a longLinkText string (no prefix, no ID)."""
    s = clean_viewer_title(raw_link or "", strip_style_tags=True)
    # Strip existing CTA prefixes so UI can prepend a single consistent prefix
    s = re.sub(
        r"^[▶►▸\s]*(?:xem\s+(?:chi\s+tiết\s+ở\s+tập|trọn\s+bộ|trọn\s+tập|tập\s+full|tiếp\s+trọn\s+bộ|tập\s+đầy\s+đủ)\s*[:\-–—]?\s*|nghe\s+(?:trọn\s+tập|tiếp\s+trọn\s+bộ)\s*[:\-–—]?\s*)",
        "",
        s,
        flags=re.IGNORECASE,
    )
    s = re.sub(r"\s*ở\s+liên\s+kết(?:\s+bên\s+dưới)?\s*[!.]?\s*$", "", s, flags=re.IGNORECASE)
    s = re.sub(r"\s*tại\s+liên\s+kết(?:\s+bên\s+dưới)?\s*[!.]?\s*$", "", s, flags=re.IGNORECASE)
    s = s.strip(" -–—:·•|!.")
    if not s and fallback_title:
        s = clean_viewer_title(fallback_title, strip_style_tags=True)
    return s


def clean_filename(title: str | None, max_len: int = 88) -> str:
    """Create a clean Windows/Drive-safe filename from the pure video title (zero ID prefix)."""
    t = clean_viewer_title(title or "", strip_style_tags=True)
    if not t:
        t = "video"
    # Replace Windows-illegal path characters
    t = t.replace(":", " -").replace("—", "-").replace("–", "-").replace("/", "-").replace("\\", "-")
    t = re.sub(r'[*?"<>|]', "", t)
    # Collapse repeated dashes/spaces
    t = re.sub(r"\s*-\s*-\s*", " - ", t)
    t = re.sub(r"\s+", " ", t).strip(" .-")
    if len(t) > max_len:
        cut = t[:max_len]
        t = (cut.rsplit(" ", 1)[0] if " " in cut else cut).rstrip(" .-")
        while t.count("(") > t.count(")"):
            t = t[: t.rfind("(")].rstrip(" -—:,;")
    return t or "video"


if __name__ == "__main__":
    samples = [
        'VH-L01 - Nguyễn Trãi & Án Oan Lệ Chi Viên',
        'Thái sư Trần Thủ Độ: "Đầu thần chưa rơi xuống đất" (Hoạt hình Chubby Ink)',
        'Xem trọn bộ 3 lần thắng Nguyên Mông (VH-L02)',
        'XEM TIẾP HỒ SƠ DÀI · 12 PHÚT',
        'Một Đêm Bình Thường Ở Thăng Long 600 Năm Trước — Đời Sống Dân Thường Đại Việt (Kể Chậm Để Ngủ)',
        'Why Your Brain Won\'t Turn Off at 2 AM — Calm Psychology of Letting Go (For Deep Sleep)',
    ]
    for s in samples:
        print("IN :", s)
        print("TTL:", clean_viewer_title(s))
        print("FN :", clean_filename(s))
        print("---")
