#!/usr/bin/env python3
"""Parse Ke_hoach_noi_dung_3_thang_DA_DOI_CHIEU.xlsx (zero external deps!) into:
  1. content/backlog.json          (252 episodes + shared research packs + inventory)
  2. content/content-ledger.jsonl  (cross-channel anti-duplicate ledger)
  3. supabase/seed_episodes.sql    (idempotent SQL seed for Supabase)
  4. Optional --push-supabase      (upserts directly via Supabase REST API)
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_XLSX = Path(r"C:\Users\Admin\Downloads\Ke_hoach_noi_dung_3_thang_DA_DOI_CHIEU.xlsx")
NS = {"main": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}


def col_to_idx(ref: str) -> int:
    letters = "".join(ch for ch in ref if ch.isalpha())
    idx = 0
    for ch in letters:
        idx = idx * 26 + (ord(ch.upper()) - ord("A") + 1)
    return idx - 1


def read_xlsx_sheets(path: Path) -> dict[str, list[list[str]]]:
    sheets: dict[str, list[list[str]]] = {}
    with zipfile.ZipFile(path, "r") as zf:
        shared: list[str] = []
        if "xl/sharedStrings.xml" in zf.namelist():
            root = ET.fromstring(zf.read("xl/sharedStrings.xml"))
            for si in root.findall("main:si", NS):
                shared.append("".join(t.text or "" for t in si.iter(f"{{{NS['main']}}}t")))

        wb = ET.fromstring(zf.read("xl/workbook.xml"))
        rels = ET.fromstring(zf.read("xl/_rels/workbook.xml.rels"))
        rel_map = {r.attrib["Id"]: r.attrib["Target"] for r in rels}

        for sh in wb.findall(".//main:sheet", NS):
            name = sh.attrib["name"]
            rid = sh.attrib["{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"]
            target = rel_map[rid]
            if not target.startswith("xl/"):
                target = "xl/" + target.lstrip("/")
            sroot = ET.fromstring(zf.read(target))
            rows: list[list[str]] = []
            for row in sroot.findall(".//main:sheetData/main:row", NS):
                vals: list[str] = []
                for cell in row.findall("main:c", NS):
                    ci = col_to_idx(cell.attrib.get("r", "A1"))
                    while len(vals) <= ci:
                        vals.append("")
                    ctype = cell.attrib.get("t")
                    v = cell.find("main:v", NS)
                    if ctype == "s" and v is not None and v.text is not None:
                        vals[ci] = shared[int(v.text)]
                    elif ctype == "inlineStr":
                        vals[ci] = "".join(t.text or "" for t in cell.iter(f"{{{NS['main']}}}t"))
                    elif v is not None and v.text is not None:
                        vals[ci] = v.text
                rows.append(vals)
            sheets[name] = rows
    return sheets


def normalize_status(raw_status: str, prod_status: str, pub_status: str) -> str:
    s = (raw_status or "").strip().lower()
    pr = (prod_status or "").strip().lower()
    pu = (pub_status or "").strip().lower()
    if "không sản xuất lại" in s or "trùng" in s:
        return "duplicate_blocked"
    if "đã đăng" in pu and "liên quan" not in pu:
        return "published"
    if s in ("đã hoàn thành", "completed") or "đã dựng" in pr or "đã sản xuất" in pr:
        return "approved"
    return "idea"


def detect_parent_id(text: str, prefix: str) -> str | None:
    m = re.search(rf"\b({prefix}-L\d+)\b", text or "", re.IGNORECASE)
    return m.group(1).upper() if m else None


SHARED_PACK_MAP = {
    "rp-obedience": ("Quyền lực & Sự phục tùng (Milgram / Hofling / Zimbardo)", "classic_soc_psych", ["BHTL-L04", "MB-L07"]),
    "rp-loneliness": ("Cô đơn thời đại siêu kết nối (Turkle / Dunbar)", "modern_soc_psych", ["BHTL-L05", "MB-L09"]),
    "rp-procrastination": ("Khoa học Trì hoãn & Điều hòa cảm xúc (Pychyl / Steel / Zeigarnik)", "behavioral", ["BHTL-L06", "MB-L12"]),
    "rp-persuasion": ("6 Vũ khí Thuyết phục của Cialdini", "classic_soc_psych", ["BHTL-L07", "MB-L13"]),
    "rp-attention": ("Nền kinh tế Chú ý & Brain Drain (Ward / Gloria Mark / Alter)", "modern_soc_psych", ["BHTL-L08", "MB-L10"]),
    "rp-negativity": ("Thiên kiến Tiêu cực & Tỷ lệ Gottman 5:1", "behavioral", ["BHTL-L09", "MB-L17"]),
    "rp-attachment": ("Lý thuyết Gắn bó & Harlow (Bowlby / Ainsworth / Harlow)", "classic_soc_psych", ["BHTL-L10", "MB-L19"]),
    "rp-motivation": ("Động lực Nội tại, Phần thưởng & Trạng thái Flow", "behavioral", ["BHTL-L11", "MB-L23"]),
    "rp-false-memory": ("Ký ức giả & Sự thật ảo (Loftus / Pennycook)", "modern_soc_psych", ["BHTL-L12", "MB-L21"]),
    "rp-conformity": ("Áp lực Đồng thuận & Hiệu ứng Đứng xem (Asch / Darley-Latané)", "classic_soc_psych", ["BHTL-S02", "BHTL-S03", "MB-L02"]),
    "rp-algorithms": ("Thuật toán, Buồng vang & Phẫn nộ trực tuyến (Brady / Cinelli / Parasocial)", "modern_soc_psych", ["BHTL-S04", "BHTL-S05", "BHTL-S10", "MB-L03"]),
    "rp-us-vs-them": ("Xung đột Nhóm: Robbers Cave & Minimal Group (Sherif / Tajfel)", "classic_soc_psych", ["BHTL-S08", "BHTL-S13", "MB-L05"]),
    "rp-comparison": ("So sánh Xã hội, Phubbing & Khán giả Vô hình", "modern_soc_psych", ["BHTL-S11", "BHTL-S15", "BHTL-S16", "MB-L06"]),
}


def build_backlog(xlsx_path: Path) -> dict:
    sheets = read_xlsx_sheets(xlsx_path)
    ep_to_pack = {}
    research_packs = []
    for pack_id, (title, lane, ep_ids) in SHARED_PACK_MAP.items():
        research_packs.append({
            "id": pack_id,
            "topic_slug": pack_id,
            "title": title,
            "lane": lane,
            "linked_episodes": ep_ids,
            "rights_verified": False,
            "git_path": f"content/research-packs/{pack_id}/pack.json",
        })
        for eid in ep_ids:
            ep_to_pack[eid] = pack_id

    episodes: list[dict] = []

    def g(row: list[str], idx: int) -> str:
        return row[idx].strip() if idx < len(row) and row[idx] else ""

    # 1. Loc Cao (100% Shorts) — headers on row index 6 (row 7 in 1-based), columns B..M => idx 1..12
    for row in sheets.get("Loc Cao (100% Shorts)", [])[7:]:
        eid = g(row, 1)
        if not eid.startswith("LC-"):
            continue
        title = g(row, 5)
        hook = g(row, 6)
        ev = g(row, 7)
        cta = g(row, 8)
        status = normalize_status(g(row, 9), g(row, 11), g(row, 12))
        fp = hashlib.sha1(f"loccao|{title}|{ev}".encode("utf-8")).hexdigest()[:12]
        episodes.append({
            "id": eid,
            "channel_id": "loccao",
            "format": "short",
            "source_type": "independent",
            "parent_episode_id": None,
            "research_pack_id": None,
            "month_bucket": g(row, 2),
            "week_label": g(row, 3),
            "pillar": g(row, 4),
            "title": title,
            "hook_angle": hook,
            "evidence_summary": ev,
            "thesis": hook,
            "cta_asset": cta,
            "narrative_fingerprint": fp,
            "language": "vi",
            "status": status,
            "overlap_note": g(row, 10) or None,
            "production_note": g(row, 11) or None,
            "publish_status": g(row, 12) or None,
            "script_git_path": f"content/episodes/loccao/{eid.lower()}.md",
        })

    # 2. Bò Học Tâm Lý (80-20)
    for row in sheets.get("Bò Học Tâm Lý (80-20)", [])[7:]:
        eid = g(row, 1)
        if not eid.startswith("BHTL-"):
            continue
        fmt = "longform" if "long" in g(row, 3).lower() else "short"
        src = g(row, 4).lower()
        if src not in ("original", "longform_derived", "independent"):
            src = "original" if fmt == "longform" else "independent"
        thesis = g(row, 8)
        parent = detect_parent_id(thesis, "BHTL") if src == "longform_derived" else None
        title = g(row, 6)
        ev = g(row, 7)
        status = normalize_status(g(row, 9), g(row, 11), g(row, 12))
        fp = hashlib.sha1(f"bhtl|{title}|{ev}".encode("utf-8")).hexdigest()[:12]
        episodes.append({
            "id": eid,
            "channel_id": "bhtl",
            "format": fmt,
            "source_type": src,
            "parent_episode_id": parent,
            "research_pack_id": ep_to_pack.get(eid),
            "month_bucket": g(row, 2),
            "week_label": None,
            "pillar": g(row, 5),
            "title": title,
            "hook_angle": None,
            "evidence_summary": ev,
            "thesis": thesis,
            "cta_asset": None,
            "narrative_fingerprint": fp,
            "language": "vi",
            "status": status,
            "overlap_note": g(row, 10) or None,
            "production_note": g(row, 11) or None,
            "publish_status": g(row, 12) or None,
            "script_git_path": f"content/episodes/bhtl/{eid.lower()}.md",
        })

    # 3. MindBull EN (50-50)
    for row in sheets.get("MindBull EN (50-50)", [])[7:]:
        eid = g(row, 1)
        if not eid.startswith("MB-"):
            continue
        fmt = "longform" if "long" in g(row, 3).lower() else "short"
        src = g(row, 4).lower()
        if src not in ("original", "longform_derived", "independent"):
            src = "original" if fmt == "longform" else "longform_derived"
        thesis = g(row, 8)
        parent = detect_parent_id(thesis, "MB") if src == "longform_derived" else None
        title = g(row, 6)
        ev = g(row, 7)
        status = normalize_status(g(row, 9), g(row, 11), g(row, 12))
        fp = hashlib.sha1(f"mindbull|{title}|{ev}".encode("utf-8")).hexdigest()[:12]
        episodes.append({
            "id": eid,
            "channel_id": "mindbull",
            "format": fmt,
            "source_type": src,
            "parent_episode_id": parent,
            "research_pack_id": ep_to_pack.get(eid),
            "month_bucket": g(row, 2),
            "week_label": None,
            "pillar": g(row, 5),
            "title": title,
            "hook_angle": None,
            "evidence_summary": ev,
            "thesis": thesis,
            "cta_asset": None,
            "narrative_fingerprint": fp,
            "language": "en",
            "status": status,
            "overlap_note": g(row, 10) or None,
            "production_note": g(row, 11) or None,
            "publish_status": g(row, 12) or None,
            "script_git_path": f"content/episodes/mindbull/{eid.lower()}.md",
        })

    # Ensure parents appear before children for SQL foreign keys
    episodes.sort(key=lambda e: (0 if e["parent_episode_id"] is None else 1, e["channel_id"], e["id"]))

    return {
        "generated_from": str(xlsx_path.name),
        "summary": {
            "total": len(episodes),
            "by_channel": {
                cid: sum(1 for e in episodes if e["channel_id"] == cid)
                for cid in ("loccao", "bhtl", "mindbull")
            },
            "longforms": sum(1 for e in episodes if e["format"] == "longform"),
            "shorts": sum(1 for e in episodes if e["format"] == "short"),
            "duplicate_blocked": sum(1 for e in episodes if e["status"] == "duplicate_blocked"),
            "shared_research_packs": len(research_packs),
        },
        "research_packs": research_packs,
        "episodes": episodes,
    }


def sql_str(v: str | None) -> str:
    if v is None:
        return "null"
    return "'" + v.replace("'", "''") + "'"


def write_sql_seed(data: dict, out_path: Path) -> None:
    lines = [
        "-- Auto-generated idempotent seed for 252 episodes & shared research packs",
        "-- Run AFTER supabase/migrations/001_media_factory.sql",
        "begin;",
        "",
    ]
    for rp in data["research_packs"]:
        lines.append(
            f"insert into public.research_packs (id, topic_slug, title, lane, git_path) values ("
            f"{sql_str(rp['id'])}, {sql_str(rp['topic_slug'])}, {sql_str(rp['title'])}, {sql_str(rp['lane'])}, {sql_str(rp['git_path'])}) "
            f"on conflict (id) do update set title = excluded.title, lane = excluded.lane;"
        )
    lines.append("")
    for ep in data["episodes"]:
        lines.append(
            "insert into public.episodes ("
            "id, channel_id, format, source_type, parent_episode_id, research_pack_id, "
            "month_bucket, week_label, pillar, title, hook_angle, evidence_summary, thesis, "
            "cta_asset, narrative_fingerprint, language, status, overlap_note, production_note, "
            "publish_status, script_git_path"
            ") values ("
            f"{sql_str(ep['id'])}, {sql_str(ep['channel_id'])}, {sql_str(ep['format'])}, {sql_str(ep['source_type'])}, "
            f"{sql_str(ep['parent_episode_id'])}, {sql_str(ep['research_pack_id'])}, {sql_str(ep['month_bucket'])}, "
            f"{sql_str(ep['week_label'])}, {sql_str(ep['pillar'])}, {sql_str(ep['title'])}, {sql_str(ep['hook_angle'])}, "
            f"{sql_str(ep['evidence_summary'])}, {sql_str(ep['thesis'])}, {sql_str(ep['cta_asset'])}, "
            f"{sql_str(ep['narrative_fingerprint'])}, {sql_str(ep['language'])}, {sql_str(ep['status'])}, "
            f"{sql_str(ep['overlap_note'])}, {sql_str(ep['production_note'])}, {sql_str(ep['publish_status'])}, "
            f"{sql_str(ep['script_git_path'])}"
            ") on conflict (id) do update set "
            "title = excluded.title, status = excluded.status, overlap_note = excluded.overlap_note, "
            "research_pack_id = excluded.research_pack_id, updated_at = now();"
        )
    lines.append("\ncommit;\n")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text("\n".join(lines), encoding="utf-8")


def push_to_supabase(data: dict) -> None:
    import requests

    url = os.environ.get("SUPABASE_URL") or os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")
    if not url or not key:
        raise SystemExit("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.")
    headers = {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates",
    }
    rp_rows = [
        {k: rp[k] for k in ("id", "topic_slug", "title", "lane", "git_path")}
        for rp in data["research_packs"]
    ]
    r1 = requests.post(f"{url.rstrip('/')}/rest/v1/research_packs", headers=headers, json=rp_rows, timeout=30)
    r1.raise_for_status()

    # Upsert parents first, then children
    parents = [e for e in data["episodes"] if not e["parent_episode_id"]]
    children = [e for e in data["episodes"] if e["parent_episode_id"]]
    for batch_name, batch in (("parents", parents), ("children", children)):
        r = requests.post(f"{url.rstrip('/')}/rest/v1/episodes", headers=headers, json=batch, timeout=60)
        r.raise_for_status()
        print(f"Upserted {len(batch)} {batch_name} episodes to Supabase.")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--xlsx", type=Path, default=DEFAULT_XLSX)
    ap.add_argument("--push-supabase", action="store_true")
    args = ap.parse_args()

    if not args.xlsx.is_file():
        raise SystemExit(f"Workbook not found: {args.xlsx}")

    data = build_backlog(args.xlsx)
    content_dir = ROOT / "content"
    content_dir.mkdir(parents=True, exist_ok=True)
    (content_dir / "backlog.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

    # Also write JSONL ledger for cross-skill deduplication
    with (content_dir / "content-ledger.jsonl").open("w", encoding="utf-8") as f:
        for ep in data["episodes"]:
            f.write(json.dumps({
                "content_id": ep["id"],
                "channel": ep["channel_id"],
                "format": ep["format"],
                "source_type": ep["source_type"],
                "parent_episode_id": ep["parent_episode_id"],
                "research_pack_id": ep["research_pack_id"],
                "topic": ep["title"],
                "thesis": ep["thesis"],
                "key_evidence": ep["evidence_summary"],
                "narrative_fingerprint": ep["narrative_fingerprint"],
                "language": ep["language"],
                "status": ep["status"],
                "overlap_note": ep["overlap_note"],
            }, ensure_ascii=False) + "\n")

    write_sql_seed(data, ROOT / "supabase" / "seed_episodes.sql")
    print(json.dumps(data["summary"], ensure_ascii=False, indent=2))
    if args.push_supabase:
        push_to_supabase(data)


if __name__ == "__main__":
    main()
