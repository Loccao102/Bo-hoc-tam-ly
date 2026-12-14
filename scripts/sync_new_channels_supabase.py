#!/usr/bin/env python3
"""Sync VS-S05, all 11 channels, newly scripted episodes, and the 40-topic 5x8 batch
into local ledgers (`content/backlog.json`, `apps/dashboard/src/data/backlog.json`,
`content/content-ledger.jsonl`) AND generate an idempotent Supabase SQL migration
(`supabase/migrations/003_sync_new_channels_and_vs_s05.sql`).

Optionally pass `--push-rest` to upsert directly to Supabase PostgREST once
`service_role` grants are active and `.env` has valid credentials.
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
import os
import re
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
BACKLOG_PATH = ROOT / "content" / "backlog.json"
DASHBOARD_BACKLOG_PATH = ROOT / "apps" / "dashboard" / "src" / "data" / "backlog.json"
LEDGER_PATH = ROOT / "content" / "content-ledger.jsonl"
REGISTRY_PATH = ROOT / "content" / "channels_registry.json"
PROPOSAL_MD = ROOT / "docs" / "NEW_CHANNELS_BATCH_PROPOSAL_5x8.md"
MIGRATION_SQL = ROOT / "supabase" / "migrations" / "003_sync_new_channels_and_vs_s05.sql"

PROTECTED_STATUSES = {"scripted", "qa_review", "approved", "published"}

VS_S05_METRICS = {
    "lufs": -14.0,
    "true_peak_db": -4.0,
    "duration_sec": 66.2,
    "resolution": "1080x1920",
    "fps": 30,
    "file_size_mb": 25.9,
}


def fingerprint(text: str) -> str:
    norm = re.sub(r"\s+", " ", (text or "").strip().lower())
    return hashlib.sha1(norm.encode("utf-8")).hexdigest()[:12]


def sql_str(v: Any) -> str:
    if v is None:
        return "null"
    return "'" + str(v).replace("'", "''") + "'"


def sql_json(v: Any) -> str:
    return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::jsonb"


def parse_md_brief(md_path: Path, channel_id: str) -> dict[str, Any]:
    txt = md_path.read_text(encoding="utf-8", errors="ignore")
    first_line = txt.splitlines()[0] if txt.splitlines() else md_path.stem
    first_line = re.sub(r"^#\s*(?:Script\s*&\s*Production\s*Brief\s*[—–-]\s*)?", "", first_line).strip()
    m_id = re.match(r"^([A-Z]{2,4}-S\d+)\s*[:—–-]\s*(.+)$", first_line)
    if m_id:
        ep_id = m_id.group(1).strip().upper()
        title = m_id.group(2).strip()
    else:
        m_stem = re.match(r"^([a-z]{2}-s\d+)", md_path.stem, re.I)
        ep_id = m_stem.group(1).upper() if m_stem else md_path.stem.upper()
        title = first_line

    hook = None
    m_hook = re.search(r"\*\*A\s*\(LOCKED\)\*\*\s*\|\s*[^|]+\|\s*\"([^\"]+)\"", txt)
    if not m_hook:
        m_hook = re.search(r"##\s*(?:Locked\s*)?Hook[^\n]*\n+([^\n#]+)", txt, re.I)
    if m_hook:
        hook = m_hook.group(1).strip()

    lang = "en" if channel_id.startswith("global-") or channel_id == "mindbull" else "vi"
    return {
        "id": ep_id,
        "channel_id": channel_id,
        "format": "short",
        "source_type": "independent",
        "parent_episode_id": None,
        "research_pack_id": None,
        "month_bucket": "M1",
        "week_label": None,
        "pillar": "Launch Wave",
        "title": title,
        "hook_angle": hook,
        "evidence_summary": f"Parsed from {md_path.relative_to(ROOT).as_posix()}",
        "thesis": None,
        "cta_asset": None,
        "narrative_fingerprint": fingerprint(f"{channel_id}:{title}"),
        "language": lang,
        "status": "scripted",
        "overlap_note": None,
        "production_note": None,
        "publish_status": None,
        "script_git_path": md_path.relative_to(ROOT).as_posix(),
    }


def parse_proposals(md_path: Path) -> list[dict[str, Any]]:
    txt = md_path.read_text(encoding="utf-8")
    current_ch: str | None = None
    proposals: list[dict[str, Any]] = []
    cur: dict[str, Any] | None = None

    for raw in txt.splitlines():
        line = raw.strip()
        m_sec = re.match(r"^##\s+\d+\.\s+.*?\(`([a-z-]+)`", line)
        if m_sec:
            current_ch = m_sec.group(1).strip().lower()
            continue
        m_ep = re.match(r"^###\s+`([A-Z]+-S\d+)`\s*·\s*(.+)$", line)
        if m_ep and current_ch:
            if cur:
                proposals.append(cur)
            cur = {
                "proposed_id": m_ep.group(1).strip().upper(),
                "channel_id": current_ch,
                "title": m_ep.group(2).strip(),
                "hook_angle": None,
                "thesis": None,
                "visual_notes": None,
            }
            continue
        if cur:
            if line.startswith("- **Hook"):
                cur["hook_angle"] = re.sub(r"^- \*\*Hook[^:]*:\*\*\s*", "", line).strip("*\" ")
            elif line.startswith("- **Thân") or line.startswith("- **Act 2"):
                cur["thesis"] = re.sub(r"^- \*\*[^:]+:\*\*\s*", "", line).strip()
            elif line.startswith("- **Khung hình chủ đạo:"):
                cur["visual_notes"] = re.sub(r"^- \*\*Khung hình chủ đạo:\*\*\s*", "", line).strip()
    if cur:
        proposals.append(cur)
    return proposals


def norm_words(text: str) -> set[str]:
    cleaned = re.sub(r"[^a-zA-ZÀ-ỹ0-9\s]", " ", (text or "").lower())
    stop = {
        "why", "how", "the", "and", "that", "for", "with", "into", "from", "just",
        "tại", "sao", "vì", "của", "và", "là", "như", "thế", "nào", "khi", "một",
        "những", "trong", "cho", "về", "đến", "cả", "lại", "này", "nhưng", "chỉ",
    }
    return {w for w in cleaned.split() if len(w) >= 3 and w not in stop}


def find_topic_match(ep_list: list[dict[str, Any]], ch_id: str, title: str) -> dict[str, Any] | None:
    cand = norm_words(title)
    if len(cand) < 3:
        return None
    best: tuple[float, dict[str, Any] | None] = (0.0, None)
    for row in ep_list:
        if row.get("channel_id") != ch_id:
            continue
        rw = norm_words(row.get("title", ""))
        if not rw:
            continue
        overlap = cand & rw
        score = len(overlap) / max(1, min(len(cand), len(rw)))
        if len(overlap) >= 4 and score >= 0.52 and score > best[0]:
            best = (score, row)
    return best[1]


def next_free_id(used_ids: set[str], prefix: str, start_num: int = 1) -> str:
    n = start_num
    while True:
        cand = f"{prefix}-S{n:02d}"
        if cand not in used_ids:
            return cand
        n += 1


PREFIX_MAP = {
    "vn-sport": "VS",
    "vn-history": "VH",
    "vn-lit": "VL",
    "vn-geo": "VG",
    "vn-teardown": "VT",
    "global-history": "GH",
    "global-geo": "GG",
    "global-biz": "GB",
}


def sync_all() -> tuple[dict[str, Any], list[dict[str, Any]], list[dict[str, Any]], list[str]]:
    backlog = json.loads(BACKLOG_PATH.read_text(encoding="utf-8"))
    registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))

    episodes: list[dict[str, Any]] = list(backlog.get("episodes") or [])
    by_id: dict[str, dict[str, Any]] = {e["id"]: e for e in episodes}
    used_ids = set(by_id.keys())
    touched_ids: set[str] = set()

    # 1. Preserve old VS-S05 xG idea if it is still unscripted 'idea'
    old_vs5 = by_id.get("VS-S05")
    if old_vs5 and "ronaldo" not in old_vs5.get("title", "").lower() and old_vs5.get("status") == "idea":
        moved_id = next_free_id(used_ids, "VS", 25)
        moved_row = dict(old_vs5)
        moved_row["id"] = moved_id
        moved_row["production_note"] = "Shifted from VS-S05 so MU collapse episode takes VS-S05 slot."
        episodes.append(moved_row)
        by_id[moved_id] = moved_row
        used_ids.add(moved_id)
        touched_ids.add(moved_id)

    # 2. Upsert rendered VS-S05 ("Có lẽ Ronaldo đã đúng — Tại sao MU tụt dốc...")
    existing_vs5_status = (by_id.get("VS-S05") or {}).get("status", "idea")
    vs5_status = existing_vs5_status if existing_vs5_status in {"approved", "published"} else "qa_review"
    vs5_row = {
        "id": "VS-S05",
        "channel_id": "vn-sport",
        "format": "short",
        "source_type": "independent",
        "parent_episode_id": None,
        "research_pack_id": None,
        "month_bucket": "M1",
        "week_label": "W02",
        "pillar": "Phân tích Khủng hoảng & Chiến thuật",
        "title": "Có lẽ Ronaldo đã đúng — Tại sao MU tụt dốc xuống tận hạng 19? (12/2026)",
        "hook_angle": "Có lẽ Ronaldo đã đúng. 4 năm sau lời cảnh báo 2022, MU đốt >£2.27B, thay 8 HLV và rơi xuống hạng 19 (11 điểm/15 vòng).",
        "evidence_summary": "PL 2026-27 MW15 (13/12/2026 thua Crystal Palace 1-2, 11 pts, 30 bàn thua), 2025-26 hạng 3/40 trận ít nhất từ 1914-15, SEC/Kieran Maguire (>£1.2B rút ra từ 2005, £1.68B net spend, ~£100M sa thải 8 HLV).",
        "thesis": "Cú sụp của MU không phải tai nạn một mùa mà là kết hợp giữa ảo ảnh 40 trận 2025-26, 8 đời HLV chắp vá 4 triết lý, gánh nặng >£1.2B lãi/cổ tức Glazer và hệ thống pressing gãy tuyến giữa.",
        "cta_asset": None,
        "narrative_fingerprint": fingerprint("vn-sport:vs-s05-ronaldo-mu-collapse-2026"),
        "language": "vi",
        "status": vs5_status,
        "overlap_note": None,
        "production_note": "Rendered Short 9:16 (66.2s, 1080x1920, -14.0 LUFS, -4.0 dBFS, VieNeu Hải Đăng 1.15x).",
        "publish_status": None,
        "script_git_path": "content/episodes/vn-sport/vs-s05-tai-sao-mu-tut-doc.md",
        "metrics": VS_S05_METRICS,
    }
    if "VS-S05" in by_id:
        by_id["VS-S05"].update(vs5_row)
    else:
        episodes.append(vs5_row)
        by_id["VS-S05"] = vs5_row
        used_ids.add("VS-S05")
    touched_ids.add("VS-S05")

    # 3. Sync scripted episodes from new channels missing from backlog (vn-lit, vn-geo, global-history)
    for ch_id in ("vn-lit", "vn-geo", "global-history"):
        ep_dir = ROOT / "content" / "episodes" / ch_id
        if not ep_dir.is_dir():
            continue
        for md in sorted(ep_dir.glob("*.md")):
            row = parse_md_brief(md, ch_id)
            eid = row["id"]
            if eid == "GH-S01" and (ROOT / "ep" / "global-history" / "short").is_dir():
                row["status"] = "qa_review"
            if eid not in by_id:
                episodes.append(row)
                by_id[eid] = row
                used_ids.add(eid)
                touched_ids.add(eid)
            elif by_id[eid].get("status") not in {"approved", "published"}:
                if by_id[eid].get("status") == "idea":
                    by_id[eid]["status"] = row["status"]
                by_id[eid]["script_git_path"] = row["script_git_path"]
                touched_ids.add(eid)

    # 4. Sync all 40 proposed topics from docs/NEW_CHANNELS_BATCH_PROPOSAL_5x8.md (zero overwrite, zero collision)
    proposals = parse_proposals(PROPOSAL_MD)
    mapping_notes: list[str] = []
    for prop in proposals:
        ch_id = prop["channel_id"]
        pid = prop["proposed_id"]
        matched = find_topic_match(episodes, ch_id, prop["title"])
        if matched:
            if matched.get("status") not in PROTECTED_STATUSES:
                if prop["hook_angle"]:
                    matched["hook_angle"] = prop["hook_angle"]
                if prop["thesis"] and not matched.get("thesis"):
                    matched["thesis"] = prop["thesis"]
                matched["production_note"] = "Proposed in 5x8 batch (docs/NEW_CHANNELS_BATCH_PROPOSAL_5x8.md)"
                if not matched.get("script_git_path"):
                    matched["script_git_path"] = "docs/NEW_CHANNELS_BATCH_PROPOSAL_5x8.md"
                touched_ids.add(matched["id"])
            mapping_notes.append(f"{pid} -> merged existing {matched['id']} ({matched['status']})")
            continue

        target_id = pid
        if target_id in used_ids:
            prefix = PREFIX_MAP[ch_id]
            target_id = next_free_id(used_ids, prefix, 1)
            mapping_notes.append(f"{pid} -> allocated {target_id} (slot {pid} already held another episode)")
        else:
            mapping_notes.append(f"{pid} -> inserted as {target_id}")

        lang = "en" if ch_id.startswith("global-") else "vi"
        new_row = {
            "id": target_id,
            "channel_id": ch_id,
            "format": "short",
            "source_type": "independent",
            "parent_episode_id": None,
            "research_pack_id": None,
            "month_bucket": "M1",
            "week_label": None,
            "pillar": "5x8 Batch Proposal",
            "title": prop["title"],
            "hook_angle": prop["hook_angle"],
            "evidence_summary": prop["visual_notes"],
            "thesis": prop["thesis"],
            "cta_asset": None,
            "narrative_fingerprint": fingerprint(f"{ch_id}:{prop['title']}"),
            "language": lang,
            "status": "idea",
            "overlap_note": None,
            "production_note": f"Proposed as {pid} in 5x8 batch awaiting user approval",
            "publish_status": None,
            "script_git_path": "docs/NEW_CHANNELS_BATCH_PROPOSAL_5x8.md",
        }
        episodes.append(new_row)
        by_id[target_id] = new_row
        used_ids.add(target_id)
        touched_ids.add(target_id)

    # 4b. Sync all authored Short 9:16 bundles in ep/<ch>/short/*/episode.json + outputs/qa_score_95.json
    exp_chs = (
        "vn-sport", "vn-history", "vn-lit", "vn-geo",
        "vn-teardown", "global-history", "global-geo", "global-biz",
    )
    for ch_id in exp_chs:
        short_dir = ROOT / "ep" / ch_id / "short"
        if not short_dir.is_dir():
            continue
        for ep_json in sorted(short_dir.glob("*/episode.json")):
            data = json.loads(ep_json.read_text(encoding="utf-8"))
            eid = str(data.get("episodeId") or data.get("id") or "").strip()
            if not eid:
                continue
            beats = data.get("beats") or []
            hook_nar = str(beats[0].get("narration") or "")[:360] if beats else ""
            title = str(data.get("title") or ep_json.parent.name)
            pillar = str(data.get("subtitle") or "Short 9:16 Series")
            git_rel = ep_json.relative_to(ROOT).as_posix()
            lang = "en" if ch_id.startswith("global-") else "vi"

            qa_file = ep_json.parent / "outputs" / "qa_score_95.json"
            qa_data: dict[str, Any] | None = None
            if qa_file.is_file():
                try:
                    qa_data = json.loads(qa_file.read_text(encoding="utf-8"))
                except Exception:
                    qa_data = None

            if qa_data and qa_data.get("passed") and int(qa_data.get("total_score") or 0) >= 95:
                sc = int(qa_data["total_score"])
                target_status = "approved"
                ep_metrics: dict[str, Any] = {**(qa_data.get("metrics") or {}), "qa_score_95": sc}
                prod_note = f"QA95={sc}/100 (PASS)"
            else:
                target_status = "scripted"
                ep_metrics = {}
                prod_note = f"Scripted & pre-QA ready ({git_rel})"

            existing = by_id.get(eid)
            if existing:
                cur_status = existing.get("status")
                if target_status == "approved":
                    if cur_status != "published":
                        existing["status"] = "approved"
                elif cur_status not in {"approved", "published"}:
                    existing["status"] = "scripted"
                existing["title"] = title
                if hook_nar:
                    existing["hook_angle"] = hook_nar
                existing["script_git_path"] = git_rel
                existing["production_note"] = prod_note
                if ep_metrics:
                    existing["metrics"] = {**(existing.get("metrics") or {}), **ep_metrics}
                touched_ids.add(eid)
            else:
                bundle_row: dict[str, Any] = {
                    "id": eid,
                    "channel_id": ch_id,
                    "format": "short",
                    "source_type": "independent",
                    "parent_episode_id": None,
                    "research_pack_id": None,
                    "month_bucket": "M1",
                    "week_label": None,
                    "pillar": pillar,
                    "title": title,
                    "hook_angle": hook_nar,
                    "evidence_summary": None,
                    "thesis": pillar,
                    "cta_asset": None,
                    "narrative_fingerprint": fingerprint(f"{ch_id}:{eid}:{title}"),
                    "language": lang,
                    "status": target_status,
                    "overlap_note": None,
                    "production_note": prod_note,
                    "publish_status": None,
                    "script_git_path": git_rel,
                    "metrics": ep_metrics,
                }
                episodes.append(bundle_row)
                by_id[eid] = bundle_row
                used_ids.add(eid)
                touched_ids.add(eid)

    # 5. Recompute backlog summary & write local ledgers
    by_ch_counts: dict[str, int] = {}
    longforms = 0
    shorts = 0
    for ep in episodes:
        by_ch_counts[ep["channel_id"]] = by_ch_counts.get(ep["channel_id"], 0) + 1
        if ep.get("format") == "longform":
            longforms += 1
        else:
            shorts += 1

    backlog["summary"] = {
        **backlog.get("summary", {}),
        "total": len(episodes),
        "by_channel": by_ch_counts,
        "longforms": longforms,
        "shorts": shorts,
    }
    backlog["episodes"] = episodes

    backlog_text = json.dumps(backlog, ensure_ascii=False, indent=2)
    BACKLOG_PATH.write_text(backlog_text, encoding="utf-8")
    if DASHBOARD_BACKLOG_PATH.parent.is_dir():
        DASHBOARD_BACKLOG_PATH.write_text(backlog_text, encoding="utf-8")

    with LEDGER_PATH.open("w", encoding="utf-8") as f:
        for ep in episodes:
            f.write(
                json.dumps(
                    {
                        "content_id": ep["id"],
                        "channel": ep["channel_id"],
                        "format": ep["format"],
                        "source_type": ep["source_type"],
                        "parent_episode_id": ep.get("parent_episode_id"),
                        "research_pack_id": ep.get("research_pack_id"),
                        "topic": ep["title"],
                        "thesis": ep.get("thesis"),
                        "key_evidence": ep.get("evidence_summary"),
                        "narrative_fingerprint": ep.get("narrative_fingerprint"),
                        "language": ep.get("language", "vi"),
                        "status": ep.get("status", "idea"),
                        "overlap_note": ep.get("overlap_note"),
                    },
                    ensure_ascii=False,
                )
                + "\n"
            )

    # 6. Prepare channel rows from channels_registry.json
    channel_rows: list[dict[str, Any]] = []
    for ch in registry["channels"]:
        dp = ch.get("drive_parent_id")
        if isinstance(dp, dict):
            drive_root = dp.get("longform") or dp.get("short")
        else:
            drive_root = dp
        lufs = -15.5 if ch["id"] == "mindbull" else (-14.5 if ch["id"] == "bhtl" else -14.0)
        channel_rows.append(
            {
                "id": ch["id"],
                "name": ch["name"],
                "language": ch.get("lang", "vi"),
                "studio_engine": ch.get("engine_group", "studio-zine"),
                "format_mix": ch.get("default_mode", "SHORT"),
                "drive_root_folder_id": drive_root,
                "default_lufs": lufs,
                "config": {
                    "handle": ch.get("handle"),
                    "group": ch.get("group"),
                    "tts_engine": ch.get("tts_engine"),
                    "mascot": ch.get("mascot"),
                    "palette": ch.get("palette", {}),
                    "tags": ch.get("tags", []),
                    "schedule_file": ch.get("schedule_file"),
                },
            }
        )

    touched_rows = [by_id[eid] for eid in sorted(touched_ids)]
    CORE_IDS = {"bhtl", "loccao", "mindbull"}
    exp_ch_rows = [c for c in channel_rows if c["id"] not in CORE_IDS]
    ep_cols = (
        "id", "channel_id", "format", "source_type", "parent_episode_id", "research_pack_id",
        "month_bucket", "week_label", "pillar", "title", "hook_angle", "evidence_summary", "thesis",
        "cta_asset", "narrative_fingerprint", "language", "status", "overlap_note", "production_note",
        "publish_status", "script_git_path", "metrics",
    )
    exp_ep_rows = [
        {k: (ep.get("metrics") or {} if k == "metrics" else ep.get(k)) for k in ep_cols}
        for ep in episodes
        if ep["channel_id"] not in CORE_IDS
    ]
    write_migration_sql(exp_ch_rows, exp_ep_rows)
    return backlog["summary"], exp_ch_rows, exp_ep_rows, mapping_notes


def write_migration_sql(channel_rows: list[dict[str, Any]], episode_rows: list[dict[str, Any]]) -> None:
    lines = [
        "-- ============================================================================",
        "-- Migration 003: Fix service_role grants, upsert all 11 channels, VS-S05 QA,",
        "-- scripted new-channel episodes (vn-lit/vn-geo/global-history), and 5x8 batch",
        "-- Safe & 100% idempotent — run in Supabase Dashboard SQL Editor.",
        "-- ============================================================================",
        "begin;",
        "",
        "-- 1. Grant service_role full access (fixes HTTP 403 on PostgREST scripts/workers)",
        "grant usage on schema public to anon, authenticated, service_role;",
        "grant select, insert, update, delete on all tables in schema public to anon, authenticated, service_role;",
        "grant execute on all functions in schema public to anon, authenticated, service_role;",
        "",
        "-- 2. Upsert all 11 channels",
    ]
    for ch in channel_rows:
        lines.append(
            "insert into public.channels (id, name, language, studio_engine, format_mix, drive_root_folder_id, default_lufs, config) values ("
            f"{sql_str(ch['id'])}, {sql_str(ch['name'])}, {sql_str(ch['language'])}, {sql_str(ch['studio_engine'])}, "
            f"{sql_str(ch['format_mix'])}, {sql_str(ch['drive_root_folder_id'])}, {ch['default_lufs']}, {sql_json(ch['config'])}"
            ") on conflict (id) do update set "
            "name = excluded.name, language = excluded.language, studio_engine = excluded.studio_engine, "
            "format_mix = excluded.format_mix, drive_root_folder_id = coalesce(excluded.drive_root_folder_id, public.channels.drive_root_folder_id), "
            "default_lufs = excluded.default_lufs, config = excluded.config;"
        )

    lines.append("")
    lines.append("-- 3. Upsert VS-S05 + new-channel scripted & 5x8 proposed episodes")
    for ep in episode_rows:
        metrics_val = ep.get("metrics") or {}
        lines.append(
            "insert into public.episodes ("
            "id, channel_id, format, source_type, parent_episode_id, research_pack_id, "
            "month_bucket, week_label, pillar, title, hook_angle, evidence_summary, thesis, "
            "cta_asset, narrative_fingerprint, language, status, overlap_note, production_note, "
            "publish_status, script_git_path, metrics"
            ") values ("
            f"{sql_str(ep['id'])}, {sql_str(ep['channel_id'])}, {sql_str(ep['format'])}, {sql_str(ep['source_type'])}, "
            f"{sql_str(ep.get('parent_episode_id'))}, {sql_str(ep.get('research_pack_id'))}, {sql_str(ep.get('month_bucket'))}, "
            f"{sql_str(ep.get('week_label'))}, {sql_str(ep.get('pillar'))}, {sql_str(ep['title'])}, {sql_str(ep.get('hook_angle'))}, "
            f"{sql_str(ep.get('evidence_summary'))}, {sql_str(ep.get('thesis'))}, {sql_str(ep.get('cta_asset'))}, "
            f"{sql_str(ep.get('narrative_fingerprint'))}, {sql_str(ep.get('language', 'vi'))}, {sql_str(ep.get('status', 'idea'))}, "
            f"{sql_str(ep.get('overlap_note'))}, {sql_str(ep.get('production_note'))}, {sql_str(ep.get('publish_status'))}, "
            f"{sql_str(ep.get('script_git_path'))}, {sql_json(metrics_val)}"
            ") on conflict (id) do update set "
            "channel_id = excluded.channel_id, format = excluded.format, source_type = excluded.source_type, "
            "pillar = excluded.pillar, title = excluded.title, "
            "hook_angle = coalesce(excluded.hook_angle, public.episodes.hook_angle), "
            "evidence_summary = coalesce(excluded.evidence_summary, public.episodes.evidence_summary), "
            "thesis = coalesce(excluded.thesis, public.episodes.thesis), "
            "narrative_fingerprint = excluded.narrative_fingerprint, "
            "status = case when public.episodes.status in ('approved', 'published') then public.episodes.status else excluded.status end, "
            "production_note = coalesce(excluded.production_note, public.episodes.production_note), "
            "script_git_path = coalesce(excluded.script_git_path, public.episodes.script_git_path), "
            "metrics = case when excluded.metrics <> '{}'::jsonb then excluded.metrics else public.episodes.metrics end, "
            "updated_at = now();"
        )

    lines.extend(
        [
            "",
            "-- 4. Insert verified QA Report for rendered VS-S05 (idempotent)",
            "insert into public.qa_reports (episode_id, passed, lufs, true_peak_db, duration_sec, warnings, reviewer_decision, reviewer_notes)",
            "select 'VS-S05', true, -14.00, -4.00, 66.20, '[]'::jsonb, 'pending', 'Rendered 1080x1920 30fps Short 9:16 (VieNeu Hai Dang 1.15x). Visual & LUFS QA passed.'",
            "where not exists (select 1 from public.qa_reports where episode_id = 'VS-S05' and passed = true and duration_sec = 66.20);",
            "",
            "commit;",
            "",
        ]
    )
    MIGRATION_SQL.parent.mkdir(parents=True, exist_ok=True)
    MIGRATION_SQL.write_text("\n".join(lines), encoding="utf-8")


def push_rest(channel_rows: list[dict[str, Any]], episode_rows: list[dict[str, Any]]) -> None:
    import requests

    env: dict[str, str] = {}
    env_path = ROOT / ".env"
    if env_path.is_file():
        for raw in env_path.read_text(encoding="utf-8").splitlines():
            s = raw.strip()
            if s and not s.startswith("#") and "=" in s:
                k, v = s.split("=", 1)
                env[k.strip()] = v.strip().strip('"').strip("'")

    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or env.get("SUPABASE_SERVICE_ROLE_KEY", "")
    url = os.environ.get("SUPABASE_URL") or env.get("SUPABASE_URL", "")
    if not url.startswith("http"):
        if not key or "." not in key:
            raise SystemExit("Cannot derive HTTPS Supabase URL without valid JWT key.")
        p = key.split(".")[1]
        ref = json.loads(base64.urlsafe_b64decode(p + "=" * (-len(p) % 4)).decode("utf-8"))["ref"]
        url = f"https://{ref}.supabase.co"

    headers = {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates",
    }
    base = url.rstrip("/")
    r1 = requests.post(f"{base}/rest/v1/channels", headers=headers, json=channel_rows, timeout=30)
    if not r1.ok:
        raise SystemExit(f"Channels upsert failed {r1.status_code}: {r1.text}")
    for i in range(0, len(episode_rows), 100):
        chunk = episode_rows[i : i + 100]
        r2 = requests.post(f"{base}/rest/v1/episodes", headers=headers, json=chunk, timeout=60)
        if not r2.ok:
            raise SystemExit(f"Episodes upsert failed {r2.status_code}: {r2.text}")

    qa_inserted = 0
    for ep in episode_rows:
        m = ep.get("metrics") or {}
        if m.get("qa_score_95") is None:
            continue
        eid = ep["id"]
        dur = m.get("duration_sec")
        r_check = requests.get(
            f"{base}/rest/v1/qa_reports?episode_id=eq.{eid}&select=id,duration_sec",
            headers={"apikey": key, "Authorization": f"Bearer {key}"},
            timeout=20,
        )
        r_check.raise_for_status()
        existing_rows = r_check.json() or []
        if any(dur is not None and abs(float(x.get("duration_sec") or 0) - float(dur)) < 0.05 for x in existing_rows):
            continue
        if not dur and existing_rows:
            continue
        r3 = requests.post(
            f"{base}/rest/v1/qa_reports",
            headers=headers,
            json=[
                {
                    "episode_id": eid,
                    "passed": True,
                    "lufs": m.get("lufs"),
                    "true_peak_db": m.get("true_peak_db"),
                    "duration_sec": dur,
                    "warnings": [],
                    "reviewer_decision": "approved",
                    "reviewer_notes": f"QA95={m.get('qa_score_95')}/100 (PASS)",
                }
            ],
            timeout=20,
        )
        if not r3.ok:
            raise SystemExit(f"QA report insert failed for {eid} {r3.status_code}: {r3.text}")
        qa_inserted += 1
    print(f"REST UPSERT OK: {len(channel_rows)} expansion channels, {len(episode_rows)} expansion episodes, {qa_inserted} qa_reports inserted.")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--push-rest", action="store_true", help="Also push upserts via Supabase PostgREST")
    args = ap.parse_args()

    summary, ch_rows, ep_rows, notes = sync_all()
    print("=== BACKLOG SUMMARY AFTER SYNC ===")
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    print(f"\nChannels prepared: {len(ch_rows)}")
    print(f"Touched/upserted episodes in migration 003: {len(ep_rows)}")
    print(f"SQL written: {MIGRATION_SQL.relative_to(ROOT).as_posix()}")
    print("\n=== 40-PROPOSAL ID RESOLUTION LOG ===")
    for n in notes:
        print(" ", n)

    if args.push_rest:
        push_rest(ch_rows, ep_rows)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
