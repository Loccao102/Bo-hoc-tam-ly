---
name: showrunner-5-channels
description: Executive Showrunner & Automation Architect workflow for the 5 Media Factory expansion channels — Ledger & Lore (global-biz), Atlas & Ash (global-geo), Sa Bàn 90' (vn-sport), Bò Học Lịch Sử (vn-history), and Bò Bóc Giá (vn-teardown). Covers channel profiles, 5-step production (Research Dossier, 3 Hook Variants, TTS scripts for SHORT & DUAL, Remotion V4 Beats schema with visual_module & cow_mood, and Asset Manifest), automated Wikimedia/URL media fetching with optional rembg cutout, Google Drive sync, and multi-platform publishing.
---

# Showrunner 5-Channels — Executive Showrunner & Automation Architect

This skill governs end-to-end content production for the **5 expansion channels** registered in `content/channels_registry.json` and rendered via Remotion V4 (`studio/src/v4/UniversalShowrunnerVideo.tsx`).

---

## 1. The 5 Expansion Channel Profiles

| Channel ID | Brand & Handle | Lang | Mode | TTS Engine | Palette | Mascot | Signature Visual Modules |
|---|---|---|---|---|---|---|---|
| `global-biz` | **Ledger & Lore** (`@LedgerAndLore`) | EN (US/UK) | `DUAL` (16:9 + 9:16) | `Kokoro-82M` | `#0D1117` dark grid · `#F59E0B` gold · `#EF4444` loss red | None | `LineChart`, `BarChart`, `CostBreakdown`, `NewspaperZoom`, `ParallaxArchive25D`, `KenBurnsPhoto` |
| `global-geo` | **Atlas & Ash** (`@AtlasAndAsh`) | EN (US/UK) | `DUAL` (16:9 + 9:16) | `Kokoro-82M` | `#1C1917` dark slate · `#E7E5E4` parchment/topo · `#DC2626` border red | None | `GeoMapV5`, `TacticalMap`, `ParallaxArchive25D`, `KenBurnsPhoto`, `NewspaperZoom`, `BarChart` |
| `vn-sport` | **Sa Bàn 90'** (`@SaBan90`) | VI | `SHORT` (9:16) | `VieNeu-TTS 1.15x (+3.5% pitch)` | `#064E3B` deep pitch green · `#84CC16` neon lime | None | `TacticalPitch`, `BreakingNews`, `DramaQuote`, `PlayerStatCard`, `SocialBuzz`, `BarChart`, `LineChart`, `ParallaxArchive25D` |
| `vn-history` | **Bò Học Lịch Sử** (`@BoHocLichSu`) | VI | `DUAL` (16:9 + 9:16) | `VieNeu-TTS` | `#18181B` dark dó-paper · `#FEF3C7` cream · `#991B1B` vermilion · `#D97706` bronze gold | `BullHost` | `TacticalBattleV5`, `GeoMapV5`, `ParallaxArchive25D`, `NewspaperZoom`, `BarChart` |
| `vn-teardown` | **Bò Bóc Giá** (`@BoBocGia`) | VI | `SHORT` (9:16) | `VieNeu-TTS 1.13x (+3% pitch)` | `#0B0D11` dark studio · `#F59E0B` amber · `#10B981` emerald | `BullHost` | `ExplodedLayer`, `CostBreakdown`, `LineChart`, `ParallaxArchive25D`, `BarChart` |

### Channel Editorial DNA

1. **`global-biz` — Ledger & Lore (`@LedgerAndLore`)**
   - **Angle:** Forensic business documentaries — corporate empires, accounting scandals, supply-chain monopolies, pricing psychology, and billion-dollar collapses.
   - **Tone:** Calm, razor-sharp Wall Street investigative narrator (Bloomberg / ColdFusion / WSJ documentary cadence). Never hype; let SEC filings, revenue curves, and margin math deliver the shock.
   - **Evidence Standard:** Real 10-K/10-Q filings, quarterly earnings, verified stock/revenue timelines, exact years and dollar amounts.

2. **`global-geo` — Atlas & Ash (`@AtlasAndAsh`)**
   - **Angle:** Geopolitics, chokepoints, contested borders, resource wars, and historical treaties explained through cartography.
   - **Tone:** Authoritative, cinematic geopolitical briefing (RealLifeLore / Johnny Harris precision with zero filler).
   - **Evidence Standard:** Verified treaties, geographic coordinates/distances, trade tonnage, chokepoint stats, archival maps and photography.

3. **`vn-sport` — Sa Bàn 90' (`@SaBan90`)**
   - **Angle:** High-tempo 45–60s tactical football breakdowns — pressing traps, half-space overloads, set-piece routines, xG anomalies, and coaching masterclasses.
   - **Tone:** Energetic, sharp tactical analyst speaking at `1.05x` cadence; punchy Vietnamese football vocabulary mixed cleanly with standard tactical terms (`pressing`, `half-space`, `xG`, `inverted fullback`, `low block`).
   - **Evidence Standard:** Real match minutes, formations, Opta/FBref stats (xG, PPDA, progressive passes, heat/zone actions).

4. **`vn-history` — Bò Học Lịch Sử (`@BoHocLichSu`)**
   - **Angle:** Vietnamese & world military/political/cultural history told like a gripping tactical dossier on dark dó-paper with **BullHost** as the witty, respectful historian guide.
   - **Tone:** Vivid, grounded, historically rigorous — blends dramatic campaign pacing with sharp modern analogies without distorting primary chronicles.
   - **Evidence Standard:** Primary chronicles (*Đại Việt Sử Ký Toàn Thư*, *Khâm Định Việt Sử Thông Giám Cương Mục*, verified academic historians), exact dates, troop movements, geography.

5. **`vn-teardown` — Bò Bóc Giá (`@BoBocGia`)**
   - **Angle:** 45–60s product & business-model teardowns — dissecting Bill of Materials (BoM), factory COGS vs retail markup, luxury vs mass-market margins, and hidden unit economics in VND/USD.
   - **Tone:** Playful, detective-like, consumer-smart with **BullHost** (`detective` / `calculating` / `skeptical` moods). Expose the real math without defaming brands — cite industry teardowns (TechInsights, Counterpoint, public filings, supplier estimates).
   - **Evidence Standard:** Clearly distinguish verified BoM / financial disclosures from transparent industry estimates (always state "ước tính chuỗi cung ứng" when estimating).

---

## 2. Mandatory 5-Step Executive Showrunner Workflow

Every episode MUST pass through all **5 steps** in order. Never jump straight to rendering without Step 1 (Research Dossier) and Step 5 (Asset Manifest).

### Step 1: Research Dossier (`content/research-packs/<pack_id>/pack.json`)
Before drafting a single line of script:
1. Verify all numbers, dates, entities, quotes, and geographic/tactical facts against primary sources.
2. Record structured citations (`source_name`, `url`, `date`, `verified_fact`) so every chart (`BarChart`, `LineChart`, `CostBreakdown`), filing (`NewspaperZoom`), and map (`VietnamMap`, `TacticalMap`, `TacticalPitch`) is 100% factual — **zero invented placeholder percentages**.
3. Define the **Core Thesis** (1 sentence) and **Narrative Twist** (the counterintuitive insight revealed mid-video).

### Step 2: 3 Hook Variants (0–3s Retention Lab)
Produce **3 distinct opening hooks** before choosing the winner:
- **Variant A — Numerical Shock / Contrarian Fact:** Lead with a jaw-dropping verified stat, dollar loss, BoM gap, or xG anomaly.
- **Variant B — Cold-Open Micro-Scene:** Drop the viewer straight into a decisive moment (a 38th-minute tactical switch, a midnight border treaty, an emergency boardroom call, an ambush on the river).
- **Variant C — Myth-Buster / Direct Challenge:** Shatter a widespread assumption in under 12 words.

Score each variant on **Curiosity Gap (1–5)**, **Visual Stop-Scroll Power (1–5)**, and **Target Audience Fit (1–5)**, then lock the highest-scoring hook along with its matching **YouTube/TikTok Title** and **Thumbnail Concept**.

### Step 3: TTS Script Rules (`SHORT` & `DUAL`)

#### Format Budgets
- **`SHORT` (9:16 — 45s to 60s):**
  - `EN` (`Kokoro-82M`): **115–155 words** (~155 WPM).
  - `VI` (`VieNeu-TTS` 1.0x): **130–170 words**.
  - `VI` (`VieNeu-TTS 1.05x`, `vn-sport`): **145–185 words**.
  - Structure: **0–3s Hook** → **3–15s Setup/Stakes** → **15–42s Forensic Breakdown (3–5 visual beats)** → **42–55s Twist/Payoff + Crisp CTA**.
- **`DUAL` (16:9 Long-form + Zero-re-TTS 9:16 Short cut):**
  - **Long 16:9 (6–12 min):** 900–1,800 words divided into 4–6 titled chapters (exported to `chapters.txt` for YouTube timestamps).
  - **Derived Short 9:16:** Flag 1 self-contained high-retention 45–60s segment (`short_extract: true`) OR write a dedicated companion Short script sharing the same Research Dossier & Asset Manifest.

#### TTS Pronunciation & Pacing Rules
- **Kokoro-82M (`global-biz`, `global-geo`):**
  - Keep sentences 8–18 words; use commas and em-dashes intentionally for dramatic breath pauses.
  - Spell out ambiguous symbols (`$4.2 billion`, `38 percent`, `1997`) and avoid raw tickers without context (`NVDA` → `Nvidia`).
  - No markdown asterisks, URLs, or bracketed stage directions inside spoken narration.
- **VieNeu-TTS (`vn-sport`, `vn-history`, `vn-teardown`):**
  - Short, breathable clauses separated by `,` and `.` — never run-on 40-word paragraphs.
  - Normalize numbers and currencies cleanly (`29 triệu đồng`, `4 phẩy 5 tỷ đô`, `phút thứ 72`).
  - Declare intentional English/foreign loanwords cleanly in `english_terms` (`pressing`, `half-space`, `supply chain`, `margin`, `teardown`) — never add short 2-letter tokens (`ai`, `in`, `on`, `me`, `no`) that collide with Vietnamese words.
  - For `vn-sport`, apply `speed: 1.05` for crisp broadcast tempo.

### Step 4: Remotion V4 Beats Schema (`visual_module` & `cow_mood`)

Every episode compiles into a JSON props payload consumed by `studio/src/v4/UniversalShowrunnerVideo.tsx`, registered in `studio/src/Root.tsx` as:
- `ShowrunnerShort9x16` (`1080x1920`, 30fps)
- `ShowrunnerLong16x9` (`1920x1080`, 30fps — split layout: **Left 55% Visual Stage | Right 45% Kinetic Keypoints**)

#### Beat Schema
```json
{
  "channel": "vn-teardown",
  "format": "short",
  "title": "Chiếc tai nghe 14 triệu thực chất tốn bao nhiêu để sản xuất?",
  "audioUrl": "audio/vn-teardown/ep01/voice.wav",
  "beats": [
    {
      "id": "b01",
      "startSec": 0.0,
      "endSec": 4.2,
      "narration": "Bạn trả 14 triệu cho chiếc tai nghe này, nhưng giá linh kiện tại nhà máy chỉ bằng một bữa lẩu.",
      "headline": "14 TRIỆU VS GIÁ XƯỞNG",
      "keypoints": [
        "Giá bán lẻ: 14.000.000đ",
        "Ước tính BoM linh kiện: ~1.850.000đ"
      ],
      "visual_module": "ExplodedLayer",
      "cow_mood": "detective",
      "visual_props": {
        "productName": "ANC Flagship Headphones",
        "layers": [
          { "label": "Vỏ nhôm CNC", "spec": "$11.50", "color": "#06B6D4" },
          { "label": "Chip ANC & Bluetooth", "spec": "$18.00", "color": "#0F172A" },
          { "label": "Driver 40mm + Pin", "spec": "$14.20", "color": "#38BDF8" }
        ]
      }
    }
  ]
}
```

#### Allowed `visual_module` Values (10 Modules)
Never repeat the same `visual_module` on 2 consecutive beats unless performing a deliberate zoom/step progression.
1. `KenBurnsPhoto` — Archival or product photo with smooth pan/zoom + source attribution bar.
2. `VietnamMap` — Animated Vietnam campaign/geography map with `MapZoom`, `RouteArrow`, and pulsing pins (`vn-history`).
3. `TacticalMap` — Global/regional geopolitical SVG map with `MapZoom`, border/route arrows, and chokepoint pins (`global-geo`, `vn-history`).
4. `TacticalPitch` — 2D football pitch (`#064E3B` + `#84CC16` arrows), animated player tokens, passing lanes, and xG/stat bar (`vn-sport`).
5. `BarChart` — Animated horizontal/vertical comparison bars with verified values and source badge.
6. `LineChart` — Animated SVG revenue/stock/xG progression curve with draw-on path and milestone callouts.
7. `ExplodedLayer` — Animated SVG exploded product layers with callout lines, material labels, and component specs (`vn-teardown`).
8. `CostBreakdown` — Animated SVG donut/stacked COGS vs retail markup breakdown in VND/USD (`vn-teardown`, `global-biz`).
9. `NewspaperZoom` — SEC filing, historical chronicle, or newspaper clipping card with animated highlight zoom (`global-biz`, `global-geo`, `vn-history`).
10. **BANNED — `SplitCompare` / 2-Column Empty `HEAD-TO-HEAD` Boxes:** Permanently forbidden across ALL channels (enforced by `pipeline/qa_gate_v5.py`). Never generate sparse two-column VS boxes with empty vertical dead space. Express contrasts via `ParallaxArchive25D` (real photo + bold stat/annotations), `BarChart`, `LineChart`, `CostBreakdown`, `NewspaperZoom`, `TacticalPitch`, `PlayerStatCard`, or `SocialBuzz`.

#### Allowed `cow_mood` Values (8 Moods — Mascot Channels Only)
Set `cow_mood` ONLY on mascot channels (`vn-history`, `vn-teardown`). Omit or set `null` on non-mascot channels (`global-biz`, `global-geo`, `vn-sport`).
- `strategist` — Sharp, focused tactical/historical analysis
- `amazed` — Wide-eyed wonder at scale, engineering, or victory
- `explaining` — Warm, clear professor/narrator delivery
- `solemn` — Serious, respectful tone for tragedies, defeats, or heavy losses
- `shocked` — Jaw-drop reveal for massive markups, collapses, or twists
- `detective` — Investigative scrutiny for teardowns, hidden fees, or mysteries
- `calculating` — Math/margin breakdown and unit-economics crunching
- `skeptical` — Side-eye disbelief toward marketing hype or historical myths

### Step 5: Asset Manifest & Automation Pipeline

Every episode with photographic or cutout assets MUST output `episodes/<slug>/asset_manifest.json`:

```json
{
  "channel": "vn-teardown",
  "episode_id": "BG-01",
  "out_dir": "studio/public/art/vn-teardown/bg-01",
  "items": [
    {
      "filename": "headphone_cutout.png",
      "source": "wikimedia",
      "query": "Over-ear wireless headphones studio",
      "remove_bg": true,
      "max_dim": 1100,
      "attribution": "Wikimedia Commons"
    },
    {
      "filename": "factory_assembly.jpg",
      "source": "wikimedia_file",
      "file_title": "File:Electronics_factory_assembly_line.jpg",
      "remove_bg": false
    },
    {
      "filename": "press_photo.jpg",
      "source": "url",
      "url": "https://upload.wikimedia.org/wikipedia/commons/example.jpg",
      "remove_bg": false,
      "attribution": "Public Domain Archive"
    }
  ]
}
```

#### Automation CLI Commands
1. **Fetch & Process Assets (Wikimedia Commons + Direct URL + Optional `rembg` cutout):**
   ```powershell
   python pipeline/fetch_archival_media.py --manifest episodes/<slug>/asset_manifest.json
   ```
   *(If `rembg` is not installed locally, `remove_bg: true` logs a warning and gracefully saves the original image without aborting the batch.)*

2. **Sync Rendered Exports to Google Drive (auto-creates channel folder under `root` on first run):**
   ```powershell
   python worker/sync_all_to_drive.py --channel <channel_id>
   ```

3. **Dry-Run & Multi-Platform Auto-Publish (YouTube / Facebook Reels / TikTok):**
   ```powershell
   python pipeline/publish_dispatcher.py --episode <EP_ID> --platforms youtube,facebook,tiktok --dry-run
   python pipeline/run_schedule_bhtl.py --channel <channel_id> --platforms youtube,facebook --dry-run
   ```
