#!/usr/bin/env python3
"""Generate audition WAVs for all 16 cast roles + standalone dark HTML casting board.

Reads e:\\Video\\pipeline\\voice_cast.json, synthesizes short 1-sentence auditions using
VieNeu-TTS v3 Turbo with optional custom WAV voice cloning (only if assets/voice_ref/<role>.wav
exists) and the EXACT same FFmpeg DSP sculpting (speed, pitch, EQ profile, gain, -14 LUFS)
used by pipeline/render_toon.py.

Examples:
  python pipeline/build_voice_auditions.py
  python pipeline/build_voice_auditions.py --roles bo_narrator,bo_aside,tran_thu_do,ba_kien,chi_pheo
  python pipeline/build_voice_auditions.py --skip-existing
  python pipeline/build_voice_auditions.py --html-only
"""
from __future__ import annotations

import argparse
import html
import json
import subprocess
import sys
import time
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
PIPELINE_DIR = Path(__file__).resolve().parent
CAST_JSON = PIPELINE_DIR / "voice_cast.json"
AUDITIONS_DIR = ROOT / "assets" / "voice_auditions"
V5_ROLES_DIR = AUDITIONS_DIR / "v5_roles"
AUDITION_HTML = AUDITIONS_DIR / "audition.html"
MANIFEST_JSON = V5_ROLES_DIR / "manifest.json"

if str(PIPELINE_DIR) not in sys.path:
    sys.path.insert(0, str(PIPELINE_DIR))


def apply_role_dsp_to_wav(
    raw_wav: Path,
    out_wav: Path,
    speed: float,
    pitch: float,
    eq_filter: str,
    gain: float = 1.0,
    sr: int = 48000,
    loudnorm: bool = True,
) -> None:
    """Apply exact role EQ + pitch + speed + gain (+ optional -14 LUFS loudnorm)."""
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
    if loudnorm:
        filters.append("loudnorm=I=-14.0:TP=-1.0:LRA=7")
    if not filters:
        filters.append("anull")

    out_wav.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw_wav),
            "-af", ",".join(filters),
            "-ar", str(sr), "-ac", "1", "-c:a", "pcm_s16le", str(out_wav),
        ],
        check=True,
    )


def wav_duration_sec(path: Path) -> float:
    with wave.open(str(path), "rb") as wf:
        return wf.getnframes() / float(wf.getframerate() or 48000)


def resolve_custom_ref(ref_str: str | None) -> Path | None:
    if not ref_str:
        return None
    p = Path(ref_str)
    if not p.is_absolute():
        p = ROOT / p
    return p if p.is_file() else None


def build_audition_html(cast_data: dict, manifest: dict[str, dict]) -> str:
    """Render a standalone, offline-ready dark-themed casting audition board."""
    roles = cast_data.get("roles", {})
    presets = cast_data.get("built_in_presets", [])
    custom_slots = cast_data.get("custom_slots", [])
    eq_profiles = cast_data.get("eq_profiles", {})

    total_roles = len(roles)
    ready_roles = sum(1 for rid in roles if (V5_ROLES_DIR / f"{rid}.wav").is_file())
    cloned_roles = sum(1 for r in roles.values() if resolve_custom_ref(r.get("custom_ref")) is not None)

    role_cards_html: list[str] = []
    for role_id, r in roles.items():
        wav_path = V5_ROLES_DIR / f"{role_id}.wav"
        rel_wav = f"v5_roles/{role_id}.wav"
        exists = wav_path.is_file()
        info = manifest.get(role_id, {})
        dur = info.get("duration_sec")
        if dur is None and exists:
            try:
                dur = round(wav_duration_sec(wav_path), 2)
            except Exception:
                dur = None
        custom_path = resolve_custom_ref(r.get("custom_ref"))
        source_badge = (
            f'<span class="badge badge-clone">CLONE: {html.escape(custom_path.name)}</span>'
            if custom_path
            else f'<span class="badge badge-preset">{html.escape(str(r.get("base_preset", "")))}</span>'
        )
        gender = str(r.get("gender", ""))
        region = str(r.get("region", ""))
        gender_cls = "badge-male" if gender == "Nam" else "badge-female"
        region_cls = (
            "badge-north" if region == "Bắc"
            else ("badge-central" if region == "Trung" else "badge-south")
        )
        locked_badge = '<span class="badge badge-locked">LOCKED</span>' if r.get("locked") else ""
        aliases = r.get("aliases") or []
        alias_html = (
            f'<span class="alias-note">alias: {html.escape(", ".join(aliases))}</span>'
            if aliases
            else ""
        )
        eq_name = str(r.get("eq_profile", "narrator_clean"))
        eq_title = html.escape(eq_profiles.get(eq_name, ""))
        snippet = json.dumps({"voice": role_id, "text": r.get("sample_line", "")}, ensure_ascii=False)
        snippet_attr = html.escape(snippet, quote=True)

        if exists:
            player_html = f"""
            <div class="player-row">
              <button class="play-btn" type="button" data-audio-id="aud-{html.escape(role_id)}" aria-label="Play {html.escape(role_id)}">
                <span class="play-icon">&#9654;</span>
                <span class="play-label">Nghe thử</span>
              </button>
              <div class="progress-wrap" data-audio-id="aud-{html.escape(role_id)}">
                <div class="progress-bar"></div>
              </div>
              <span class="dur-tag">{f"{dur:.2f}s" if dur is not None else "--"}</span>
              <audio id="aud-{html.escape(role_id)}" src="{html.escape(rel_wav)}" preload="none"></audio>
            </div>
            """
        else:
            player_html = """
            <div class="player-row missing">
              <span class="missing-tag">Chưa tạo WAV — chạy build_voice_auditions.py</span>
            </div>
            """

        role_cards_html.append(f"""
        <article class="card" data-gender="{html.escape(gender)}" data-region="{html.escape(region)}" data-search="{html.escape((role_id + ' ' + r.get('display_name','') + ' ' + r.get('base_preset','') + ' ' + r.get('description','')).lower())}">
          <div class="card-head">
            <div>
              <div class="role-title">
                <button class="role-id-btn" type="button" data-copy="{html.escape(role_id)}" title="Copy role ID">{html.escape(role_id)}</button>
                {locked_badge}
                {alias_html}
              </div>
              <h3>{html.escape(str(r.get("display_name", role_id)))}</h3>
            </div>
            <span class="style-pill">{html.escape(str(r.get("style", "")))}</span>
          </div>

          <div class="badges">
            <span class="badge {gender_cls}">{html.escape(gender)}</span>
            <span class="badge {region_cls}">{html.escape(region)}</span>
            {source_badge}
          </div>

          <p class="desc">{html.escape(str(r.get("description", "")))}</p>

          <blockquote class="sample-line">&ldquo;{html.escape(str(r.get("sample_line", "")))}&rdquo;</blockquote>

          {player_html}

          <div class="dsp-grid" title="{eq_title}">
            <div><span>speed</span><strong>{float(r.get("speed", 1.0)):.2f}x</strong></div>
            <div><span>pitch</span><strong>{float(r.get("pitch", 1.0)):.3f}</strong></div>
            <div><span>temp</span><strong>{float(r.get("temperature", 0.54)):.2f}</strong></div>
            <div><span>eq</span><strong>{html.escape(eq_name)}</strong></div>
            <div><span>gain</span><strong>{float(r.get("gain", 1.0)):.2f}</strong></div>
          </div>

          <div class="card-foot">
            <span class="ref-slot">WAV tùy chọn: <code>assets/voice_ref/{html.escape(role_id)}.wav</code></span>
            <button class="copy-json-btn" type="button" data-copy="{snippet_attr}">Copy JSON</button>
          </div>
        </article>
        """)

    preset_rows: list[str] = []
    for p in presets:
        g = str(p.get("gender", ""))
        rg = str(p.get("region", ""))
        feat = f'#{p["featured"]}' if p.get("featured") else "—"
        al = ", ".join(p.get("aliases") or []) or "—"
        used_by = [rid for rid, rv in roles.items() if rv.get("base_preset") == p.get("name")]
        used_html = ", ".join(f"<code>{html.escape(u)}</code>" for u in used_by) if used_by else '<span class="muted">Dự phòng</span>'
        preset_rows.append(f"""
          <tr>
            <td><strong>{html.escape(str(p.get("name", "")))}</strong></td>
            <td><span class="badge {'badge-male' if g == 'Nam' else 'badge-female'}">{html.escape(g)}</span></td>
            <td><span class="badge {'badge-north' if rg == 'Bắc' else ('badge-central' if rg == 'Trung' else 'badge-south')}">{html.escape(rg)}</span></td>
            <td>{html.escape(str(p.get("style_label", p.get("style", ""))))}</td>
            <td class="muted">{html.escape(feat)}</td>
            <td class="muted">{html.escape(al)}</td>
            <td>{used_html}</td>
          </tr>
        """)

    for cs in custom_slots:
        preset_rows.append(f"""
          <tr class="custom-slot-row">
            <td><strong>{html.escape(str(cs.get("name", "")))}</strong></td>
            <td colspan="2"><span class="badge badge-clone">Custom Slot</span></td>
            <td colspan="3" class="muted">{html.escape(str(cs.get("description", "")))}</td>
            <td><code>{html.escape(Path(str(cs.get("default_ref", ""))).name)}</code></td>
          </tr>
        """)

    generated_ts = time.strftime("%Y-%m-%d %H:%M:%S")
    return f"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bảng Nghe Thử Giọng Diễn Viên — VieNeu-TTS v3 Turbo</title>
  <style>
    :root {{
      --bg: #0b0e14;
      --bg-elev: #131823;
      --bg-card: #171d2a;
      --border: #273145;
      --text: #f3f6fc;
      --muted: #9aa7be;
      --accent: #f59e0b;
      --accent-soft: rgba(245, 158, 11, 0.14);
      --green: #22c55e;
      --blue: #38bdf8;
      --pink: #f472b6;
      --purple: #a78bfa;
      --orange: #fb923c;
      --red: #f87171;
    }}
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
      background: radial-gradient(circle at top right, #1b2437 0%, var(--bg) 48%);
      color: var(--text);
      line-height: 1.5;
    }}
    .wrap {{ max-width: 1360px; margin: 0 auto; padding: 28px 20px 64px; }}
    header {{
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 22px;
    }}
    h1 {{ margin: 0 0 6px; font-size: 1.75rem; letter-spacing: -0.02em; }}
    .subtitle {{ margin: 0; color: var(--muted); font-size: 0.95rem; }}
    .stats {{ display: flex; gap: 10px; flex-wrap: wrap; }}
    .stat {{
      background: var(--bg-elev);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 8px 14px;
      min-width: 108px;
    }}
    .stat span {{ display: block; font-size: 0.72rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.05em; }}
    .stat strong {{ font-size: 1.15rem; color: var(--accent); }}
    .toolbar {{
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
      margin-bottom: 20px;
    }}
    .filter-btn {{
      background: var(--bg-elev);
      color: var(--muted);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 7px 14px;
      cursor: pointer;
      font-size: 0.85rem;
      font-weight: 600;
      transition: all 0.15s ease;
    }}
    .filter-btn:hover {{ color: var(--text); border-color: #465878; }}
    .filter-btn.active {{
      background: var(--accent-soft);
      color: var(--accent);
      border-color: var(--accent);
    }}
    .search-box {{
      margin-left: auto;
      background: var(--bg-elev);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 8px 12px;
      min-width: 240px;
      font-size: 0.88rem;
    }}
    .grid {{
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
      gap: 16px;
    }}
    .card {{
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 11px;
      transition: border-color 0.18s ease, transform 0.18s ease;
    }}
    .card:hover {{ border-color: #445677; }}
    .card.playing {{ border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent-soft), 0 10px 28px rgba(0,0,0,0.35); }}
    .card-head {{ display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }}
    .card-head h3 {{ margin: 4px 0 0; font-size: 1.05rem; }}
    .role-title {{ display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }}
    .role-id-btn {{
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 0.78rem;
      background: #0f141e;
      color: var(--blue);
      border: 1px solid #2b3f5e;
      border-radius: 6px;
      padding: 2px 7px;
      cursor: pointer;
    }}
    .alias-note {{ font-size: 0.72rem; color: var(--muted); }}
    .style-pill {{
      font-size: 0.73rem;
      color: var(--muted);
      background: #0f141e;
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 3px 9px;
      white-space: nowrap;
    }}
    .badges {{ display: flex; flex-wrap: wrap; gap: 6px; }}
    .badge {{
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 700;
      border-radius: 999px;
      padding: 2px 9px;
      border: 1px solid transparent;
    }}
    .badge-male {{ background: rgba(56, 189, 248, 0.14); color: #7dd3fc; border-color: rgba(56, 189, 248, 0.35); }}
    .badge-female {{ background: rgba(244, 114, 182, 0.14); color: #f9a8d4; border-color: rgba(244, 114, 182, 0.35); }}
    .badge-north {{ background: rgba(167, 139, 250, 0.14); color: #c4b5fd; border-color: rgba(167, 139, 250, 0.35); }}
    .badge-central {{ background: rgba(251, 146, 60, 0.15); color: #fdba74; border-color: rgba(251, 146, 60, 0.35); }}
    .badge-south {{ background: rgba(34, 197, 94, 0.14); color: #86efac; border-color: rgba(34, 197, 94, 0.35); }}
    .badge-preset {{ background: rgba(255,255,255,0.06); color: #e2e8f0; border-color: #364156; }}
    .badge-clone {{ background: rgba(34, 197, 94, 0.2); color: #bbf7d0; border-color: #22c55e; }}
    .badge-locked {{ background: rgba(245, 158, 11, 0.2); color: #fde68a; border-color: #f59e0b; }}
    .desc {{ margin: 0; font-size: 0.85rem; color: var(--muted); }}
    .sample-line {{
      margin: 0;
      padding: 9px 12px;
      background: #101520;
      border-left: 3px solid var(--accent);
      border-radius: 6px;
      font-size: 0.9rem;
      color: #e8eef9;
    }}
    .player-row {{
      display: flex;
      align-items: center;
      gap: 10px;
      background: #0f141e;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 8px 10px;
    }}
    .player-row.missing {{ justify-content: center; border-style: dashed; }}
    .missing-tag {{ font-size: 0.8rem; color: var(--red); }}
    .play-btn {{
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: var(--accent);
      color: #111827;
      border: none;
      border-radius: 9px;
      padding: 7px 12px;
      font-weight: 700;
      font-size: 0.83rem;
      cursor: pointer;
      white-space: nowrap;
    }}
    .play-btn:hover {{ filter: brightness(1.08); }}
    .card.playing .play-btn {{ background: var(--green); }}
    .progress-wrap {{
      flex: 1;
      height: 8px;
      background: #232d40;
      border-radius: 999px;
      overflow: hidden;
      cursor: pointer;
    }}
    .progress-bar {{ height: 100%; width: 0%; background: var(--accent); transition: width 0.08s linear; }}
    .dur-tag {{ font-family: ui-monospace, Consolas, monospace; font-size: 0.78rem; color: var(--muted); min-width: 42px; text-align: right; }}
    .dsp-grid {{
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 6px;
      background: #101520;
      border: 1px solid #20293b;
      border-radius: 10px;
      padding: 7px 8px;
      text-align: center;
    }}
    .dsp-grid span {{ display: block; font-size: 0.65rem; color: var(--muted); text-transform: uppercase; }}
    .dsp-grid strong {{ display: block; font-size: 0.74rem; color: #dbeafe; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }}
    .card-foot {{ display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: auto; }}
    .ref-slot {{ font-size: 0.71rem; color: var(--muted); }}
    .ref-slot code {{ color: #cbd5e1; }}
    .copy-json-btn {{
      background: #1f293b;
      color: var(--text);
      border: 1px solid #354560;
      border-radius: 7px;
      padding: 4px 10px;
      font-size: 0.74rem;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }}
    .copy-json-btn:hover {{ border-color: var(--accent); color: var(--accent); }}
    section.catalog {{ margin-top: 38px; }}
    section.catalog h2 {{ font-size: 1.25rem; margin-bottom: 10px; }}
    .table-wrap {{
      overflow-x: auto;
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 14px;
    }}
    table {{ width: 100%; border-collapse: collapse; font-size: 0.85rem; }}
    th, td {{ padding: 10px 12px; border-bottom: 1px solid #202a3c; text-align: left; }}
    th {{ background: #111622; color: var(--muted); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.04em; }}
    tr:last-child td {{ border-bottom: none; }}
    .custom-slot-row {{ background: rgba(34, 197, 94, 0.05); }}
    .muted {{ color: var(--muted); }}
    .toast {{
      position: fixed;
      right: 20px;
      bottom: 20px;
      background: #111827;
      border: 1px solid var(--accent);
      color: var(--text);
      padding: 9px 14px;
      border-radius: 10px;
      font-size: 0.84rem;
      opacity: 0;
      pointer-events: none;
      transform: translateY(8px);
      transition: all 0.2s ease;
    }}
    .toast.show {{ opacity: 1; transform: translateY(0); }}
    footer {{ margin-top: 26px; font-size: 0.78rem; color: var(--muted); text-align: center; }}
    @media (max-width: 640px) {{
      .grid {{ grid-template-columns: 1fr; }}
      .search-box {{ margin-left: 0; width: 100%; }}
      .dsp-grid {{ grid-template-columns: repeat(3, minmax(0, 1fr)); }}
    }}
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1>Bảng Nghe Thử Giọng Diễn Viên — Toon Engine</h1>
        <p class="subtitle">VieNeu-TTS v3 Turbo · DSP sculpting trực tiếp từ <code>pipeline/voice_cast.json</code> · 48 kHz mono (-14 LUFS)</p>
      </div>
      <div class="stats">
        <div class="stat"><span>Vai diễn</span><strong>{ready_roles}/{total_roles}</strong></div>
        <div class="stat"><span>Preset sẵn</span><strong>{len(presets)}</strong></div>
        <div class="stat"><span>WAV Clone</span><strong>{cloned_roles}</strong></div>
      </div>
    </header>

    <div class="toolbar">
      <button class="filter-btn active" data-filter="all">Tất cả ({total_roles})</button>
      <button class="filter-btn" data-filter="gender:Nam">Nam</button>
      <button class="filter-btn" data-filter="gender:Nữ">Nữ</button>
      <button class="filter-btn" data-filter="region:Bắc">Bắc</button>
      <button class="filter-btn" data-filter="region:Trung">Trung</button>
      <button class="filter-btn" data-filter="region:Nam">Nam (vùng)</button>
      <input class="search-box" id="searchBox" type="search" placeholder="Tìm vai diễn, preset, mô tả...">
    </div>

    <main class="grid" id="roleGrid">
      {"".join(role_cards_html)}
    </main>

    <section class="catalog">
      <h2>Danh mục đầy đủ {len(presets)} Preset tích hợp VieNeu-TTS v3 Turbo + {len(custom_slots)} Custom Slot</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Preset</th>
              <th>Giới tính</th>
              <th>Vùng miền</th>
              <th>Phong cách</th>
              <th>Featured</th>
              <th>Alias</th>
              <th>Đang gán cho vai</th>
            </tr>
          </thead>
          <tbody>
            {"".join(preset_rows)}
          </tbody>
        </table>
      </div>
    </section>

    <footer>
      Cập nhật lúc {generated_ts} · Sửa preset hoặc DSP tại <code>pipeline/voice_cast.json</code> rồi chạy <code>python pipeline/build_voice_auditions.py</code>
    </footer>
  </div>

  <div class="toast" id="toast"></div>

  <script>
    (function () {{
      let activeAudio = null;
      let activeCard = null;
      let activeFilter = "all";
      const toastEl = document.getElementById("toast");
      let toastTimer = null;

      function toast(msg) {{
        toastEl.textContent = msg;
        toastEl.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1600);
      }}

      function stopCurrent() {{
        if (activeAudio) {{
          activeAudio.pause();
          activeAudio.currentTime = 0;
        }}
        if (activeCard) {{
          activeCard.classList.remove("playing");
          const icon = activeCard.querySelector(".play-icon");
          const lbl = activeCard.querySelector(".play-label");
          if (icon) icon.innerHTML = "&#9654;";
          if (lbl) lbl.textContent = "Nghe thử";
          const bar = activeCard.querySelector(".progress-bar");
          if (bar) bar.style.width = "0%";
        }}
        activeAudio = null;
        activeCard = null;
      }}

      document.querySelectorAll(".play-btn").forEach((btn) => {{
        const audioId = btn.dataset.audioId;
        const audio = document.getElementById(audioId);
        const card = btn.closest(".card");
        const bar = card.querySelector(".progress-bar");
        const icon = btn.querySelector(".play-icon");
        const lbl = btn.querySelector(".play-label");
        if (!audio) return;

        audio.addEventListener("timeupdate", () => {{
          if (audio.duration > 0) {{
            bar.style.width = Math.min(100, (audio.currentTime / audio.duration) * 100) + "%";
          }}
        }});
        audio.addEventListener("ended", () => {{
          if (activeAudio === audio) stopCurrent();
        }});

        btn.addEventListener("click", () => {{
          if (activeAudio === audio && !audio.paused) {{
            stopCurrent();
            return;
          }}
          stopCurrent();
          activeAudio = audio;
          activeCard = card;
          card.classList.add("playing");
          icon.innerHTML = "&#9632;";
          lbl.textContent = "Dừng";
          audio.play().catch((err) => {{
            toast("Không phát được audio: " + err.message);
            stopCurrent();
          }});
        }});
      }});

      document.querySelectorAll(".progress-wrap").forEach((wrap) => {{
        wrap.addEventListener("click", (e) => {{
          const audio = document.getElementById(wrap.dataset.audioId);
          if (!audio || !audio.duration) return;
          const rect = wrap.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          audio.currentTime = ratio * audio.duration;
        }});
      }});

      function applyFilters() {{
        const q = (document.getElementById("searchBox").value || "").trim().toLowerCase();
        document.querySelectorAll("#roleGrid .card").forEach((card) => {{
          let show = true;
          if (activeFilter.startsWith("gender:")) {{
            show = card.dataset.gender === activeFilter.split(":")[1];
          }} else if (activeFilter.startsWith("region:")) {{
            show = card.dataset.region === activeFilter.split(":")[1];
          }}
          if (show && q) {{
            show = (card.dataset.search || "").includes(q);
          }}
          card.style.display = show ? "" : "none";
        }});
      }}

      document.querySelectorAll(".filter-btn").forEach((btn) => {{
        btn.addEventListener("click", () => {{
          document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          activeFilter = btn.dataset.filter;
          applyFilters();
        }});
      }});
      document.getElementById("searchBox").addEventListener("input", applyFilters);

      document.querySelectorAll("[data-copy]").forEach((el) => {{
        el.addEventListener("click", () => {{
          const txt = el.dataset.copy || "";
          if (navigator.clipboard && navigator.clipboard.writeText) {{
            navigator.clipboard.writeText(txt).then(() => toast("Đã copy: " + txt.slice(0, 42)));
          }} else {{
            toast(txt.slice(0, 60));
          }}
        }});
      }});
    }})();
  </script>
</body>
</html>
"""


def main() -> None:
    ap = argparse.ArgumentParser(description="Build audition WAVs and HTML casting board from voice_cast.json")
    ap.add_argument("--roles", help="Comma-separated subset of role IDs (default: all 16)")
    ap.add_argument("--skip-existing", action="store_true", help="Skip roles whose audition WAV already exists")
    ap.add_argument("--html-only", action="store_true", help="Only regenerate audition.html from existing WAVs")
    ap.add_argument("--precision", default="fp32", choices=("fp32", "int8"))
    ap.add_argument("--max-roles", type=int, default=0, help="Optional cap on newly synthesized roles (0 = no cap)")
    args = ap.parse_args()

    if not CAST_JSON.is_file():
        print(f"ERROR: Missing {CAST_JSON}", file=sys.stderr)
        sys.exit(2)

    cast_data = json.loads(CAST_JSON.read_text(encoding="utf-8"))
    roles: dict[str, dict] = cast_data.get("roles") or {}
    eq_profiles: dict[str, str] = cast_data.get("eq_profiles") or {}

    selected_ids = list(roles.keys())
    if args.roles:
        wanted = [x.strip() for x in args.roles.split(",") if x.strip()]
        unknown = [x for x in wanted if x not in roles]
        if unknown:
            print(f"ERROR: Unknown role ID(s): {unknown}. Valid: {list(roles.keys())}", file=sys.stderr)
            sys.exit(2)
        selected_ids = wanted

    V5_ROLES_DIR.mkdir(parents=True, exist_ok=True)
    manifest: dict[str, dict] = {}
    if MANIFEST_JSON.is_file():
        try:
            manifest = json.loads(MANIFEST_JSON.read_text(encoding="utf-8"))
        except Exception:
            manifest = {}

    if not args.html_only:
        to_render: list[str] = []
        for rid in selected_ids:
            out_wav = V5_ROLES_DIR / f"{rid}.wav"
            if args.skip_existing and out_wav.is_file():
                continue
            to_render.append(rid)
        if args.max_roles > 0:
            to_render = to_render[: args.max_roles]

        if to_render:
            import tts_vieneu as tv
            from vieneu import Vieneu

            t0 = time.time()
            tts = Vieneu(precision=args.precision)
            print(f"Loaded VieNeu-TTS ({args.precision}) in {time.time() - t0:.2f}s | Synthesizing {len(to_render)} role(s)...")

            preset_cache: dict[str, object] = {}
            sr = int(cast_data.get("sample_rate") or 48000)

            for idx, rid in enumerate(to_render, 1):
                r = roles[rid]
                base_preset = str(r.get("base_preset") or "Hải Đăng")
                speed = float(r.get("speed", 1.0))
                pitch = float(r.get("pitch", 1.0))
                temp = float(r.get("temperature", 0.54))
                eq_name = str(r.get("eq_profile") or "narrator_clean")
                eq_filter = eq_profiles.get(eq_name, eq_profiles.get("narrator_clean", ""))
                gain = float(r.get("gain", 1.0))
                sample_line = str(r.get("sample_line") or "").strip()

                custom_ref = resolve_custom_ref(r.get("custom_ref"))
                if custom_ref is not None:
                    voice_key = f"ref_{rid}"
                    if voice_key not in preset_cache:
                        tts.add_voice(voice_key, str(custom_ref), denoise=False)
                        preset_cache[voice_key] = voice_key
                    v_obj = preset_cache[voice_key]
                    used_source = f"clone:{custom_ref.name}"
                else:
                    if base_preset not in preset_cache:
                        preset_cache[base_preset] = (
                            tts.get_preset_voice(base_preset)
                            if hasattr(tts, "get_preset_voice")
                            else base_preset
                        )
                    v_obj = preset_cache[base_preset]
                    used_source = base_preset

                tg0 = time.time()
                tts_txt = tv.prepare_english_tags(sample_line, [])
                audio = tts.infer(text=tts_txt, voice=v_obj, temperature=temp, silence_p=0.08)
                dt = time.time() - tg0
                arr = tv.trim_edges(audio, sr)

                raw_wav = V5_ROLES_DIR / f".tmp_{rid}_raw.wav"
                out_wav = V5_ROLES_DIR / f"{rid}.wav"
                tv.write_wav_mono(str(raw_wav), arr, sr)
                try:
                    apply_role_dsp_to_wav(raw_wav, out_wav, speed=speed, pitch=pitch, eq_filter=eq_filter, gain=gain, sr=sr, loudnorm=True)
                finally:
                    if raw_wav.exists():
                        raw_wav.unlink()

                dur = round(wav_duration_sec(out_wav), 2)
                size_kb = round(out_wav.stat().st_size / 1024.0, 1)
                manifest[rid] = {
                    "role_id": rid,
                    "source": used_source,
                    "speed": speed,
                    "pitch": pitch,
                    "temperature": temp,
                    "eq_profile": eq_name,
                    "gain": gain,
                    "duration_sec": dur,
                    "size_kb": size_kb,
                    "file": f"v5_roles/{rid}.wav",
                }
                print(f"  [{idx:02d}/{len(to_render):02d}] {rid:12s} ({used_source:15s}) | {dur:4.2f}s | {size_kb:5.1f} KB | gen {dt:4.2f}s")
        else:
            print("All selected role audition WAVs already exist.")

    MANIFEST_JSON.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    AUDITIONS_DIR.mkdir(parents=True, exist_ok=True)
    AUDITION_HTML.write_text(build_audition_html(cast_data, manifest), encoding="utf-8")
    ready = sum(1 for rid in roles if (V5_ROLES_DIR / f"{rid}.wav").is_file())
    print(f"Wrote casting board: {AUDITION_HTML} ({ready}/{len(roles)} WAVs ready)")


if __name__ == "__main__":
    main()
