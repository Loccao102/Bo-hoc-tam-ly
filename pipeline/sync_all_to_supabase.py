#!/usr/bin/env python3
"""Sync all newly authored scripts & Long-First slices to:
  1. content/backlog.json
  2. apps/dashboard/src/data/backlog.json
  3. Supabase REST API (/rest/v1/episodes?on_conflict=id)

Also normalizes Long Gold Masters (VH-L02..L05, VG-L01) shortSlices[].ctaLine
to "Xem tập full {shortTopic} ở liên kết!" and tags final outro beats as "Kết luận".
"""
from __future__ import annotations

import glob
import json
import os
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BACKLOG_PATHS = [
    ROOT / "content" / "backlog.json",
    ROOT / "apps" / "dashboard" / "src" / "data" / "backlog.json",
]
ENV_LOCAL = ROOT / "apps" / "dashboard" / ".env.local"

LONG_MASTERS = [
    ROOT / "ep" / "vn-lit" / "long" / "vl-l01-chi-pheo-lang-vu-dai" / "toon_full.json",
    ROOT / "ep" / "vn-history" / "long" / "vh-l02-tran-thu-do-va-ba-lan-thang-nguyen-mong" / "toon_full.json",
    ROOT / "ep" / "vn-history" / "long" / "vh-l03-quang-trung-than-toc-1789" / "toon_full.json",
    ROOT / "ep" / "vn-history" / "long" / "vh-l04-lam-son-chi-lang-1427" / "toon_full.json",
    ROOT / "ep" / "vn-history" / "long" / "vh-l05-ngo-quyen-bach-dang-938" / "toon_full.json",
    ROOT / "ep" / "vn-geo" / "long" / "vg-l01-5-nut-co-chai-dia-ly-the-gioi" / "toon_full.json",
]

SUPABASE_COLS = {
    "id", "channel_id", "format", "source_type", "parent_episode_id",
    "research_pack_id", "month_bucket", "week_label", "pillar", "title",
    "hook_angle", "evidence_summary", "thesis", "cta_asset",
    "narrative_fingerprint", "language", "status", "overlap_note",
    "production_note", "publish_status", "script_git_path", "drive_folder_url",
}


def load_env(path: Path) -> dict[str, str]:
    env: dict[str, str] = {}
    if not path.is_file():
        return env
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def rel_git(p: Path) -> str:
    return p.resolve().relative_to(ROOT.resolve()).as_posix()


def normalize_long_master(p: Path) -> dict:
    d = json.loads(p.read_text(encoding="utf-8"))
    topic = str(d.get("shortTopic") or d.get("title") or "").strip()
    target_cta = f"Xem tập full {topic} ở liên kết!"
    changed = False
    for sl in d.get("shortSlices") or []:
        if sl.get("ctaLine") != target_cta:
            sl["ctaLine"] = target_cta
            changed = True
    beats = d.get("beats") or []
    if beats and beats[-1].get("chapter") != "Kết luận":
        # Tag concluding final beat as Kết luận for clean YouTube Chapters
        beats[-1]["chapter"] = "Kết luận"
        changed = True
    if changed:
        p.write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")
    return d


def build_records() -> list[dict]:
    records: list[dict] = []

    # 1. All 6 Long Gold Masters + 42 vertical cut slices
    for lp in LONG_MASTERS:
        if not lp.is_file():
            continue
        d = normalize_long_master(lp)
        lid = str(d["id"]).upper()
        ch = str(d["channel"])
        topic = str(d.get("shortTopic") or d.get("title") or lid)
        words = sum(len(str(b.get("narration") or "").split()) for b in (d.get("beats") or []))
        has_mp4 = any((lp.parent / "outputs").glob("*.mp4")) if (lp.parent / "outputs").is_dir() else False
        long_status = "approved" if has_mp4 else "scripted"
        pub_label = "Sẵn sàng đăng" if has_mp4 else "Chờ render"

        # Intro hook excerpt
        hook = ""
        for b in (d.get("beats") or []):
            if b.get("id") == "intro01":
                hook = str(b.get("narration") or "")[:220]
                break

        records.append({
            "id": lid,
            "channel_id": ch,
            "format": "longform",
            "source_type": "independent",
            "parent_episode_id": None,
            "research_pack_id": None,
            "month_bucket": "M1",
            "week_label": None,
            "pillar": topic,
            "title": str(d.get("title") or topic),
            "hook_angle": hook or None,
            "evidence_summary": str(d.get("sourceCredit") or "") or None,
            "thesis": f"Long-First 6 chương ({len(d.get('beats') or [])} beats, {words} từ) -> {len(d.get('shortSlices') or [])} clip dọc 20/60/20",
            "cta_asset": "Like + thả tim + share + đăng ký + bật chuông + bình luận",
            "narrative_fingerprint": f"toon_v5_360_{d.get('era','')}",
            "language": "vi",
            "status": long_status,
            "overlap_note": None,
            "production_note": f"Hải Đăng storyteller · 360° rig · 4-layer BGM (-24/-31.5 dBFS) · Mở đầu Hook -> Thuần truyện -> Kết luận",
            "publish_status": pub_label,
            "script_git_path": rel_git(lp),
            "drive_folder_url": None,
        })

        for sl in d.get("shortSlices") or []:
            sid = str(sl["id"]).upper()
            sdir = lp.parent / "shorts" / sid
            s_has_mp4 = any((sdir / "outputs").glob("*.mp4")) if (sdir / "outputs").is_dir() else False
            day = int(sl.get("targetDay") or 1)
            records.append({
                "id": sid,
                "channel_id": ch,
                "format": "short",
                "source_type": "longform_derived",
                "parent_episode_id": lid,
                "research_pack_id": None,
                "month_bucket": "M1",
                "week_label": f"D{day}",
                "pillar": topic,
                "title": str(sl.get("title") or sid),
                "hook_angle": str(sl.get("hookBanner") or "") or None,
                "evidence_summary": str(d.get("sourceCredit") or "") or None,
                "thesis": f"Cắt từ {lid} ({sl.get('startBeat')}..{sl.get('endBeat')}) + outro liên kết",
                "cta_asset": str(sl.get("ctaLine") or f"Xem tập full {topic} ở liên kết!"),
                "narrative_fingerprint": "toon_slice_206020",
                "language": "vi",
                "status": "approved" if s_has_mp4 else "scripted",
                "overlap_note": None,
                "production_note": "9:16 editorial 20/60/20 · 0 re-TTS · cached Hải Đăng outro",
                "publish_status": "Sẵn sàng đăng" if s_has_mp4 else "Chờ render",
                "script_git_path": rel_git(sdir / "toon.json") if (sdir / "toon.json").is_file() else rel_git(lp),
                "drive_folder_url": None,
            })

    # 2. New BHTL Shorts (bhtl-s97..s110+)
    for ep_json in sorted(glob.glob(str(ROOT / "ep" / "bhtl" / "short" / "bhtl-s*" / "episode.json"))):
        p = Path(ep_json)
        m = re.match(r"bhtl-s(\d+)-", p.parent.name)
        if not m or int(m.group(1)) < 97:
            continue
        d = json.loads(p.read_text(encoding="utf-8"))
        eid = str(d.get("id") or f"BHTL-S{int(m.group(1)):02d}").upper()
        meta = d.get("meta") or {}
        pkg = d.get("packaging") or {}
        title = str(meta.get("title") or pkg.get("title_yt") or pkg.get("titleYt") or d.get("title") or eid).strip()
        beats = d.get("beats") or []
        hook = str((beats[0].get("say") or "") if beats else "")[:200]
        hook = re.sub(r"<[^>]+>", "", hook)
        evidence = str(meta.get("coverSub") or d.get("source") or d.get("citation") or "").strip() or None
        pillar = str(meta.get("series") or d.get("pillar") or d.get("category") or "Tâm lý học").strip()
        has_mp4 = any((p.parent / "exports").glob("*.mp4")) if (p.parent / "exports").is_dir() else False
        records.append({
            "id": eid,
            "channel_id": "bhtl",
            "format": "short",
            "source_type": "independent",
            "parent_episode_id": None,
            "research_pack_id": None,
            "month_bucket": "M1",
            "week_label": None,
            "pillar": pillar,
            "title": title,
            "hook_angle": hook or None,
            "evidence_summary": evidence,
            "thesis": None,
            "cta_asset": "Thả tim + đăng ký + bình luận",
            "narrative_fingerprint": "paper_zine_v3",
            "language": "vi",
            "status": "approved" if has_mp4 else "scripted",
            "overlap_note": None,
            "production_note": "Paper Zine v3.0 · VieNeu-TTS",
            "publish_status": "Sẵn sàng đăng" if has_mp4 else "Chờ render",
            "script_git_path": rel_git(p),
            "drive_folder_url": None,
        })

    # 3. New Lộc Cao Shorts (lc-42..lc-111+)
    for ep_json in sorted(glob.glob(str(ROOT / "ep" / "loccao" / "short" / "lc-*" / "episode.json"))):
        p = Path(ep_json)
        m = re.match(r"lc-(\d+)-", p.parent.name)
        if not m or int(m.group(1)) < 42:
            continue
        num = int(m.group(1))
        d = json.loads(p.read_text(encoding="utf-8"))
        eid = str(d.get("id") or f"LC-{num:02d}").upper()
        beats = d.get("beats") or []
        hook = re.sub(r"<[^>]+>", "", str((beats[0].get("say") or "") if beats else ""))[:200]
        pkg = d.get("packaging") or {}
        meta = d.get("meta") or {}
        title = str(meta.get("title") or pkg.get("titleYt") or pkg.get("title_yt") or pkg.get("title") or d.get("title") or p.parent.name).strip()
        has_mp4 = any((p.parent / "exports").glob("*.mp4")) if (p.parent / "exports").is_dir() else False
        wk = "W1" if num <= 69 else "W2" if num <= 83 else "W3" if num <= 97 else "W4"
        records.append({
            "id": eid,
            "channel_id": "loccao",
            "format": "short",
            "source_type": "independent",
            "parent_episode_id": None,
            "research_pack_id": None,
            "month_bucket": "M1" if num <= 55 else "M2",
            "week_label": wk if num >= 56 else None,
            "pillar": str(d.get("storyArc") or d.get("pillar") or "AI Thực Chiến"),
            "title": title,
            "hook_angle": hook or None,
            "evidence_summary": None,
            "thesis": None,
            "cta_asset": "Thả tim + đăng ký + bình luận",
            "narrative_fingerprint": str(d.get("storyArc") or "loccao_motion_v3"),
            "language": "vi",
            "status": "approved" if has_mp4 else "scripted",
            "overlap_note": None,
            "production_note": "loccao_motion v3.0 · VieNeu-TTS 1.10x",
            "publish_status": "Sẵn sàng đăng" if has_mp4 else "Chờ render",
            "script_git_path": rel_git(p),
            "drive_folder_url": None,
        })

    return records


def upsert_supabase(records: list[dict]) -> tuple[int, int]:
    env = load_env(ENV_LOCAL)
    sb_url = env.get("NEXT_PUBLIC_SUPABASE_URL") or env.get("SUPABASE_URL")
    sb_key = env.get("SUPABASE_SERVICE_ROLE_KEY") or env.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")
    if not sb_url or not sb_key:
        raise RuntimeError("Missing Supabase credentials in apps/dashboard/.env.local")

    # Deduplicate by id just in case
    by_id = {r["id"]: {k: v for k, v in r.items() if k in SUPABASE_COLS} for r in records}
    # Parent rows MUST precede derived_from_long child rows for FK constraint safety!
    ordered = sorted(by_id.values(), key=lambda x: (0 if x.get("parent_episode_id") is None else 1, x["id"]))
    endpoint = f"{sb_url.rstrip('/')}/rest/v1/episodes?on_conflict=id"
    pushed = 0
    for i in range(0, len(ordered), 40):
        chunk = ordered[i : i + 40]
        body = json.dumps(chunk, ensure_ascii=False).encode("utf-8")
        req = urllib.request.Request(
            endpoint,
            data=body,
            method="POST",
            headers={
                "apikey": sb_key,
                "Authorization": f"Bearer {sb_key}",
                "Content-Type": "application/json",
                "Prefer": "resolution=merge-duplicates,return=minimal",
            },
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            if resp.status not in (200, 201, 204):
                raise RuntimeError(f"Supabase HTTP {resp.status}")
        pushed += len(chunk)

    # Verify total count
    req_c = urllib.request.Request(
        f"{sb_url.rstrip('/')}/rest/v1/episodes?select=id",
        headers={"apikey": sb_key, "Authorization": f"Bearer {sb_key}", "Prefer": "count=exact", "Range": "0-0"},
    )
    total = -1
    with urllib.request.urlopen(req_c, timeout=15) as r:
        cr = r.headers.get("Content-Range", "")
        if "/" in cr:
            total = int(cr.split("/")[-1])
    return pushed, total


def main() -> None:
    records = build_records()
    print(f"Prepared {len(records)} records from disk.")

    # Merge into both backlog.json files (preserving all existing rows & metadata!)
    for bp in BACKLOG_PATHS:
        if not bp.is_file():
            continue
        data = json.loads(bp.read_text(encoding="utf-8"))
        eps = data.get("episodes", [])
        idx = {e["id"]: i for i, e in enumerate(eps)}
        added = updated = 0
        for rec in records:
            if rec["id"] in idx:
                existing = eps[idx[rec["id"]]]
                # Never overwrite already-published status or existing drive/youtube URLs!
                merged = dict(existing)
                for k, v in rec.items():
                    if k in ("status", "publish_status") and existing.get("status") == "published":
                        continue
                    if k == "drive_folder_url" and existing.get("drive_folder_url"):
                        continue
                    merged[k] = v
                eps[idx[rec["id"]]] = merged
                updated += 1
            else:
                eps.append(rec)
                idx[rec["id"]] = len(eps) - 1
                added += 1
        data["episodes"] = eps
        bp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"Updated {bp.relative_to(ROOT)}: added={added}, updated={updated}, total={len(eps)}")

    # Push only the merged versions (preserving published/drive_folder_url) to Supabase
    merged_map = {e["id"]: e for e in json.loads(BACKLOG_PATHS[0].read_text(encoding="utf-8"))["episodes"]}
    to_push = [merged_map[r["id"]] for r in records if r["id"] in merged_map]
    pushed, total = upsert_supabase(to_push)
    print(f"Supabase synced OK: upserted={pushed}, total_rows_in_supabase={total}")


if __name__ == "__main__":
    main()
