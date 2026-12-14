#!/usr/bin/env python3
"""Strict 100-Point Self-QA Gate (PASS >= 95/100) for 8 Expansion Channels.

Usage:
  python pipeline/qa_score_95.py --stage pre  <path/to/episode.json>
  python pipeline/qa_score_95.py --stage post <path/to/episode.json>
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw, ImageStat

ROOT = Path(__file__).resolve().parents[1]
PIPELINE_DIR = ROOT / "pipeline"
STUDIO_PUB = ROOT / "studio" / "public"
if str(PIPELINE_DIR) not in sys.path:
    sys.path.insert(0, str(PIPELINE_DIR))

from qa_gate_v5 import validate_episode

BANNED_OPENERS = (
    "hôm nay chúng ta",
    "chào mừng các bạn",
    "in this video",
    "welcome back",
    "today we are going to",
    "have you ever wondered",
)


def _check_pre(ep_path: Path) -> tuple[int, int, list[str], dict[str, Any]]:
    data = json.loads(ep_path.read_text(encoding="utf-8"))
    ch = str(data.get("channel") or "").strip().lower()
    slug = ep_path.parent.name
    beats = data.get("beats") or []
    is_vi = ch.startswith("vn-")
    issues: list[str] = []
    breakdown: dict[str, int] = {}

    # 1. qa_gate_v5 (10 pts)
    v5_errs = validate_episode(ep_path)
    if v5_errs:
        breakdown["schema_isolation"] = 0
        issues.extend([f"[v5] {e}" for e in v5_errs])
    else:
        breakdown["schema_isolation"] = 10

    # 2. Hook Quality (15 pts)
    hook_pts = 15
    if not beats:
        hook_pts = 0
        issues.append("[hook] No beats found.")
    else:
        b1 = beats[0]
        b1_nar = str(b1.get("narration") or "").strip()
        vp1 = b1.get("visualProps") or {}
        if ch in {"vn-history", "vn-lit"}:
            has_q = bool(vp1.get("quote") or vp1.get("quoteText") or vp1.get("quoteLines"))
            q_auth = str(vp1.get("quoteAuthor") or "")
            if not has_q:
                hook_pts -= 7
                issues.append(f"[hook] {ch} Beat 1 must set visualProps.quote / quoteLines for Quote-Quiz.")
            if "???" not in q_auth:
                hook_pts -= 3
                issues.append(f"[hook] {ch} Beat 1 quoteAuthor must hide author with '???' for 3s quiz.")
            if "?" not in b1_nar and "ba giây" not in b1_nar.lower() and "3 giây" not in b1_nar.lower():
                hook_pts -= 3
                issues.append(f"[hook] {ch} Beat 1 narration must ask the 3-second quiz question.")
            if b1.get("cow_mood"):
                hook_pts -= 2
                issues.append(f"[hook] {ch} Beat 1 must omit cow_mood so mascot doesn't block Quote-Quiz.")
        else:
            w_cnt = len(b1_nar.split())
            if w_cnt < 10 or w_cnt > 65:
                hook_pts -= 5
                issues.append(f"[hook] Beat 1 narration length {w_cnt} words outside crisp 10–65 range.")
            low_nar = b1_nar.lower()
            if any(bad in low_nar for bad in BANNED_OPENERS):
                hook_pts -= 8
                issues.append("[hook] Beat 1 uses generic AI-slop opener.")
    breakdown["hook_quality"] = max(0, hook_pts)

    # 3. Mandatory Like + Subscribe/Follow + Comment CTA on Final Beat (10 pts)
    cta_pts = 10
    if beats:
        last_nar = str(beats[-1].get("narration") or "").lower()
        if is_vi:
            has_like = any(k in last_nar for k in ("like", "thả tim", "nhấn thích", "bấm thích", "tim "))
            has_sub = any(k in last_nar for k in ("đăng ký", "sub", "follow", "theo dõi"))
            has_cmt = any(k in last_nar for k in ("bình luận", "comment", "ý kiến", "góc nhìn", "nhắn ngay", "chia sẻ"))
            if not (has_like and has_sub and has_cmt):
                cta_pts = 0
                missing = [k for k, ok in (("LIKE/TIM", has_like), ("ĐĂNG KÝ/SUB/FOLLOW", has_sub), ("BÌNH LUẬN", has_cmt)) if not ok]
                issues.append(f"[cta] Final beat narration missing mandatory CTA element(s): {', '.join(missing)}.")
        else:
            has_like = "like" in last_nar
            has_sub = any(k in last_nar for k in ("subscribe", "sub ", "follow"))
            has_cmt = any(k in last_nar for k in ("comment", "below", "let us know", "think"))
            if not (has_like and has_sub and has_cmt):
                cta_pts = 0
                missing = [k for k, ok in (("LIKE", has_like), ("SUBSCRIBE/FOLLOW", has_sub), ("COMMENT", has_cmt)) if not ok]
                issues.append(f"[cta] Final beat narration missing mandatory CTA element(s): {', '.join(missing)}.")
    else:
        cta_pts = 0
    breakdown["cta_like_sub"] = cta_pts

    # 4. TTS Cleanliness & Word Count (10 pts)
    tts_pts = 10
    all_nar = " ".join(str(b.get("narration") or "").strip() for b in beats).strip()
    total_words = len(all_nar.split())
    if is_vi:
        digits = re.findall(r"\d", all_nar)
        if digits:
            tts_pts -= 5
            issues.append(f"[tts] VI narration contains raw digits {digits[:6]} — write all numbers as Vietnamese words.")
        if total_words < 330 or total_words > 540:
            tts_pts -= 3
            issues.append(f"[tts] VI word count {total_words} outside 330–540 deep-storytelling range.")
        for b in beats:
            for s in re.split(r"[.!?]+", str(b.get("narration") or "")):
                s = s.strip()
                if len(s) > 142:
                    tts_pts -= 2
                    issues.append(f"[tts] [{b.get('id')}] Sentence length {len(s)} > 142 chars: '{s[:55]}...'")
                    break
        # Verify tts_vieneu.py --audit-only
        audit = subprocess.run(
            [sys.executable, str(PIPELINE_DIR / "tts_vieneu.py"), slug, "--audit-only"],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
        )
        if audit.returncode != 0:
            tts_pts -= 4
            issues.append(f"[tts] tts_vieneu --audit-only failed: {(audit.stderr or audit.stdout)[:200]}")
    else:
        if total_words < 240 or total_words > 410:
            tts_pts -= 3
            issues.append(f"[tts] EN word count {total_words} outside 240–410 deep-storytelling range.")
    breakdown["tts_cleanliness"] = max(0, tts_pts)

    # 5. Visual Diversity & Verified Assets (10 pts)
    vis_pts = 10
    mods = [str(b.get("visual_module") or "") for b in beats]
    distinct_mods = len(set(mods))
    if len(beats) < 9:
        vis_pts -= 4
        issues.append(f"[visual] Only {len(beats)} beats (< 9).")
    if distinct_mods < 3:
        vis_pts -= 3
        issues.append(f"[visual] Only {distinct_mods} distinct visual_module types (< 3).")
    if len(beats) >= 5:
        climax_beats = beats[-4:-1]
        climax_avg = sum(len(str(b.get("narration") or "").split()) for b in climax_beats) / len(climax_beats)
        min_climax = 26.0 if is_vi else 19.0
        if climax_avg < min_climax:
            vis_pts -= 4
            issues.append(
                f"[story] Climax beats before CTA too rushed (avg {climax_avg:.1f}w < {min_climax:.0f}w) — expand emotional/analytical payoff."
            )

    # Check consecutive duplicates (>2 in a row unless map zoom)
    run_len = 1
    for i in range(1, len(mods)):
        if mods[i] == mods[i - 1]:
            run_len += 1
            if run_len > 2 and mods[i] not in {"GeoMapV5", "TacticalBattleV5"}:
                vis_pts -= 2
                issues.append(f"[visual] Module '{mods[i]}' repeated {run_len}x consecutively.")
                break
        else:
            run_len = 1

    # Check assets exist and no same-stem ghosting
    for b in beats:
        bid = b.get("id")
        vp = b.get("visualProps") or {}
        a_rel = b.get("asset_path") or (vp.get("src") if isinstance(vp.get("src"), str) else None)
        c_rel = b.get("cutout_path") or (vp.get("cutoutSrc") if isinstance(vp.get("cutoutSrc"), str) else None)
        for kind, rel in (("asset_path", a_rel), ("cutout_path", c_rel)):
            if rel and not rel.startswith("http"):
                p = STUDIO_PUB / rel.lstrip("/")
                if not p.is_file() or p.stat().st_size < 10_000:
                    vis_pts -= 2
                    issues.append(f"[asset] [{bid}] Missing or too small {kind}: {rel}")
                elif p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}:
                    try:
                        import numpy as _np
                        from PIL import Image as _PILImage
                        with _PILImage.open(p) as _im:
                            _arr = _np.asarray(_im.convert("RGB"), dtype=_np.float32)
                            if float(_arr.std()) < 8.0:
                                vis_pts -= 4
                                issues.append(f"[asset] [{bid}] Blank/solid {kind} (std={float(_arr.std()):.1f}): {rel}")
                    except Exception:
                        pass
        if a_rel and c_rel:
            a_stem = Path(a_rel).stem
            c_stem = Path(c_rel).stem.replace("_cutout", "")
            if a_stem == c_stem:
                vis_pts -= 2
                issues.append(f"[asset] [{bid}] Ghosting risk: cutout matches background stem ({a_stem}).")

        if is_vi and mods[beats.index(b)] in {"GeoMapV5", "VietnamMap", "TacticalBattleV5", "TacticalMap"}:
            if not vp.get("showVietnamIslands", False) and (vp.get("projection") == "vietnam" or "704" in (vp.get("highlightIsoCodes") or [])):
                vis_pts -= 3
                issues.append(f"[map] [{bid}] VN map missing showVietnamIslands: true.")

    # Verify asset presence for photo/portrait channels
    has_any_asset = any(b.get("asset_path") or (b.get("visualProps") or {}).get("src") for b in beats)
    if not has_any_asset and ch not in {"global-geo", "vn-geo"}:
        vis_pts -= 4
        issues.append("[asset] Episode has zero real photographs/illustrations across all beats.")

    breakdown["visual_assets"] = max(0, vis_pts)
    pre_score = sum(breakdown.values())
    return pre_score, 55, issues, {"breakdown": breakdown, "word_count": total_words, "beat_count": len(beats)}


def _check_post(ep_path: Path) -> tuple[int, int, list[str], dict[str, Any]]:
    slug = ep_path.parent.name
    out_dir = ep_path.parent / "outputs"
    mp4 = out_dir / f"{slug}-9x16.mp4"
    cover = out_dir / f"{slug}-cover-9x16.png"
    aligned = ep_path.parent / "generated" / "aligned_bundle_v6.json"

    issues: list[str] = []
    breakdown: dict[str, int] = {}
    metrics: dict[str, Any] = {}

    # 6. Video Specs & Cover (15 pts)
    vid_pts = 15
    if not mp4.is_file() or mp4.stat().st_size < 3_000_000:
        vid_pts = 0
        issues.append(f"[video] Missing or undersized MP4: {mp4}")
    else:
        pr = subprocess.run(
            ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate,duration", "-of", "json", str(mp4)],
            capture_output=True,
            text=True,
        )
        if pr.returncode == 0:
            st = (json.loads(pr.stdout).get("streams") or [{}])[0]
            w, h = int(st.get("width") or 0), int(st.get("height") or 0)
            dur = float(st.get("duration") or 0.0)
            metrics.update({"width": w, "height": h, "duration_sec": round(dur, 2), "size_mb": round(mp4.stat().st_size / 1e6, 2)})
            if w != 1080 or h != 1920:
                vid_pts -= 5
                issues.append(f"[video] Resolution {w}x{h} != 1080x1920.")
            if dur < 72.0 or dur > 138.0:
                vid_pts -= 5
                issues.append(f"[video] Duration {dur:.1f}s outside 72–138s.")
        else:
            vid_pts -= 6
            issues.append("[video] ffprobe failed.")

    if not cover.is_file() or cover.stat().st_size < 30_000:
        vid_pts -= 5
        issues.append(f"[cover] Missing or tiny cover PNG: {cover}")
    breakdown["video_cover"] = max(0, vid_pts)

    # 7. Audio LUFS & True Peak (15 pts)
    aud_pts = 15
    if mp4.is_file():
        eb = subprocess.run(
            ["ffmpeg", "-nostats", "-i", str(mp4), "-af", "ebur128=peak=true", "-f", "null", "-"],
            capture_output=True,
            text=True,
        )
        txt = eb.stderr or ""
        m_i = re.findall(r"^\s*I:\s*([-\d.]+)\s*LUFS", txt, re.M)
        m_pk = re.findall(r"^\s*Peak:\s*([-\d.]+)\s*dBFS", txt, re.M)
        m_lra = re.findall(r"^\s*LRA:\s*([-\d.]+)\s*LU", txt, re.M)
        if m_i:
            lufs = float(m_i[-1])
            peak = float(m_pk[-1]) if m_pk else -2.0
            lra = float(m_lra[-1]) if m_lra else 3.0
            metrics.update({"lufs": lufs, "true_peak_db": peak, "lra": lra})
            if not (-14.7 <= lufs <= -13.3):
                aud_pts -= 6
                issues.append(f"[audio] LUFS {lufs:.1f} outside target -14.0 ± 0.7.")
            if peak > -0.8:
                aud_pts -= 4
                issues.append(f"[audio] True peak {peak:.1f} dBFS too hot (> -0.8).")
        else:
            aud_pts -= 8
            issues.append("[audio] Could not measure ebur128 LUFS.")
    else:
        aud_pts = 0
    breakdown["audio_lufs"] = max(0, aud_pts)

    # 8. Contact Sheet Visual Integrity (15 pts)
    sheet_pts = 15
    sheet_path = out_dir / "qa_contact_sheet.jpg"
    if mp4.is_file() and aligned.is_file():
        bundle = json.loads(aligned.read_text(encoding="utf-8"))
        fps = float(bundle.get("fps") or 30.0)
        beats = bundle.get("beats") or []
        tmp_dir = ep_path.parent / "generated" / "qa_frames"
        tmp_dir.mkdir(parents=True, exist_ok=True)
        thumbs = []
        for idx, b in enumerate(beats[:12]):
            mid = (float(b.get("startFrame") or 0) + float(b.get("durationFrames") or 60) * 0.55) / fps
            fp = tmp_dir / f"f{idx+1:02d}.png"
            subprocess.run(
                ["ffmpeg", "-y", "-v", "error", "-ss", f"{mid:.2f}", "-i", str(mp4), "-frames:v", "1", str(fp)],
                check=True,
            )
            im = Image.open(fp).convert("RGB")
            stat = ImageStat.Stat(im.convert("L"))
            mean_y, std_y = stat.mean[0], stat.stddev[0]
            if mean_y < 10 or mean_y > 248 or std_y < 10:
                sheet_pts -= 4
                issues.append(f"[frame] Panel {b.get('id')} looks blank/flat (luma={mean_y:.1f}, std={std_y:.1f}).")
            th = im.resize((360, 640), Image.Resampling.LANCZOS)
            dr = ImageDraw.Draw(th)
            dr.rectangle([0, 0, 360, 26], fill=(10, 12, 16))
            dr.text((8, 6), f"{b.get('id')} {b.get('visual_module')} @{mid:.1f}s", fill=(163, 230, 53))
            thumbs.append(th)

        if thumbs:
            cols = min(4, len(thumbs))
            rows = (len(thumbs) + cols - 1) // cols
            sheet = Image.new("RGB", (360 * cols, 640 * rows), (8, 10, 14))
            for i, im in enumerate(thumbs):
                sheet.paste(im, ((i % cols) * 360, (i // cols) * 640))
            sheet.save(sheet_path, "JPEG", quality=88)
            metrics["contact_sheet"] = str(sheet_path.relative_to(ROOT).as_posix())
    else:
        sheet_pts = 0
        issues.append("[frame] Missing MP4 or aligned_bundle_v6.json for contact sheet.")
    breakdown["visual_frames"] = max(0, sheet_pts)

    post_score = sum(breakdown.values())
    return post_score, 45, issues, {"breakdown": breakdown, "metrics": metrics}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--stage", choices=["pre", "post"], required=True)
    ap.add_argument("episode_json", type=Path)
    args = ap.parse_args()

    ep_path = args.episode_json if args.episode_json.is_absolute() else (ROOT / args.episode_json)
    if not ep_path.is_file():
        print(f"Missing episode.json: {ep_path}")
        return 2

    pre_score, pre_max, pre_issues, pre_meta = _check_pre(ep_path)
    out = {
        "episode_id": json.loads(ep_path.read_text(encoding="utf-8")).get("episodeId"),
        "slug": ep_path.parent.name,
        "pre_score": pre_score,
        "pre_max": pre_max,
        "pre_issues": pre_issues,
        "pre_meta": pre_meta,
    }

    if args.stage == "pre":
        passed = pre_score >= 52
        out["passed_pre"] = passed
        print(f"QA95 PRE [{ep_path.parent.name}]: {pre_score}/{pre_max} -> {'PASS' if passed else 'FAIL'}")
        for iss in pre_issues:
            print("  -", iss)
        return 0 if passed else 1

    post_score, post_max, post_issues, post_meta = _check_post(ep_path)
    total = pre_score + post_score
    passed = pre_score >= 52 and total >= 95
    out.update({
        "post_score": post_score,
        "post_max": post_max,
        "total_score": total,
        "passed": passed,
        "post_issues": post_issues,
        "metrics": post_meta["metrics"],
        "breakdown": {**pre_meta["breakdown"], **post_meta["breakdown"]},
    })
    out_file = ep_path.parent / "outputs" / "qa_score_95.json"
    out_file.parent.mkdir(parents=True, exist_ok=True)
    out_file.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"QA95 TOTAL [{ep_path.parent.name}]: {total}/100 (pre={pre_score}/55, post={post_score}/45) -> {'PASS' if passed else 'FAIL'}")
    for iss in pre_issues + post_issues:
        print("  -", iss)
    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
