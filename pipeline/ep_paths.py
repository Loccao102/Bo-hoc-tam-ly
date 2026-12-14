#!/usr/bin/env python3
"""Canonical episode path resolver for `ep/<channel>/<short|long>/<slug>`.

Supports passing either:
  - A bare slug: `vh-s05-tran-chi-lang-1427-bay-nui-da` (auto-located under `ep/*/*/<slug>`)
  - A relative/absolute path: `ep/vn-history/short/vh-s05-tran-chi-lang-1427-bay-nui-da`
  - Creating a brand-new episode directory via `canonical_episode_dir(slug, channel, fmt)`
"""
from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EP_ROOT = ROOT / "ep"

PREFIX_CHANNEL = [
    ("bhtl-", "bhtl"),
    ("mb-", "mindbull"),
    ("lc-", "loccao"),
    ("gg-", "global-geo"),
    ("vg-", "vn-geo"),
    ("vh-", "vn-history"),
    ("gh-", "global-history"),
    ("gb-", "global-biz"),
    ("vs-", "vn-sport"),
    ("vt-", "vn-teardown"),
]


def infer_channel_and_format(slug: str, channel: str | None = None, fmt: str | None = None) -> tuple[str, str]:
    ch = (channel or "").strip().lower()
    if not ch:
        for pref, cid in PREFIX_CHANNEL:
            if slug.startswith(pref):
                ch = cid
                break
        ch = ch or "bhtl"

    f = (fmt or "").strip().lower()
    if f in {"long", "longform", "long16x9", "16x9"}:
        f = "long"
    elif f in {"short", "short9x16", "9x16"}:
        f = "short"
    else:
        f = "long" if any(tok in slug for tok in ("-l0", "-l1", "-l2", "-l3", "-l4")) else "short"
    return ch, f


def canonical_episode_dir(slug: str, channel: str | None = None, fmt: str | None = None) -> Path:
    clean_slug = Path(slug).name
    ch, f = infer_channel_and_format(clean_slug, channel, fmt)
    return EP_ROOT / ch / f / clean_slug


def resolve_episode_dir(slug_or_path: str, channel: str | None = None, fmt: str | None = None) -> Path:
    raw = Path(slug_or_path)
    if raw.is_dir() and (raw / "episode.json").is_file():
        return raw.resolve()
    rel = ROOT / raw
    if rel.is_dir() and (rel / "episode.json").is_file():
        return rel.resolve()

    slug = raw.name
    if EP_ROOT.is_dir():
        for match in EP_ROOT.glob(f"*/*/{slug}"):
            if match.is_dir():
                return match.resolve()

    # Fallback canonical path (for creating a new episode)
    return canonical_episode_dir(slug, channel, fmt)


def iter_episode_dirs() -> list[Path]:
    if not EP_ROOT.is_dir():
        return []
    return sorted(p.parent for p in EP_ROOT.glob("*/*/*/episode.json"))
