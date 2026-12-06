# Bò Học Tâm Lý Long-form pipeline

This pipeline extends the existing studio and keeps the current portrait Episode composition available.

## One-command production

Run from this project root with the existing Short-form Python environment. The default Remotion concurrency is 10 for this 12-core workstation. Default output scale is 1.0 (1080p); use `--scale 0.5` for a 960x540 review render:

```powershell
$env:PYTHONUTF8 = '1'
& 'C:\Users\Admin\.gemini\antigravity\scratch\loc-podcast-shorts\.venv\Scripts\python.exe' `
  pipeline\longform_pipeline.py 'C:\path\to\approved-script.md' --slug bhtl-l01 --concurrency 10
```

Stages:

1. `import_longform_markdown.py` turns approved script registers, chapter headings, and `[SHORT WINDOW]` markers into `episodes/<slug>/episode.json`.
2. The existing `tts_vieneu.py` generates the 48 kHz cloned narration and segment timing.
3. `align_longform.py` preserves the source TTS WAV, creates a pitch-preserving 0.67x playback WAV for the approved 10-minute long-form pace, then scales word captions and chapter boundaries to it, calculates smoothed mouth cues, and writes `studio/src/episodes/activeBundle.json`. Adjust with `--playback-rate 0.8` on either script. Derivatives do not run ASR.
4. Remotion renders `Longform-16x9` and the 16:9 cover.
5. Each `shortClips[]` window is rendered in the existing 9:16 Episode composition for only its selected frame range. FFmpeg then muxes the exact parent WAV slice. The manifest records parent linkage and exact start/end frames.
6. The pipeline exports timed Vietnamese SRT captions for the long master and each Short, plus a chapter-marker CSV.

## Evidence photos and experiment video

Stage local files beneath `studio/public/art/`, then pass `--media-manifest pipeline\media_manifest.json`. Use `media_manifest.example.json` as the schema. Each referenced beat requires the item page, creator/institution credit, rights statement, provenance label, and `cleared: true`; the importer rejects missing files, unknown beat IDs, and assets not marked cleared. Photos display in the wide composition; video clips render muted beneath the original narration and use the same window in portrait Shorts. Use `Tư liệu gốc` only when the clip is actually from that study or event. Modern replications, documentary extracts, reenactments, and illustrations must be labeled as such. If the evidence is not a filmed experiment, use source paper tables, author archival portraits with clear rights, and animated diagrams instead of manufacturing “experiment footage.”

Use `--no-render` for script, voice, timing, and clip-plan preparation only. Use `--skip-tts` only when both the matching narration WAV and `generated/tts_segments.json` already exist. Do not change script content while reusing old voice files.

If the 16:9 master already rendered and only the cover/Shorts need to resume, use `--resume-after-master` with the same slug. The command checks that the master file exists before continuing.

## Episode script contract

- Include `## Kịch bản + storyboard`, then chapter headings such as `### ch01 — ... (duration)`.
- Mark casual prose with `**[ĐỜI THƯỜNG | ...]**` and study narration with `**[NGHIÊN CỨU | ...]**`. Spoken copy remains plain; delivery is carried in beat metadata.
- Put exact derivation windows around a complete setup/evidence/takeaway passage with `**[SHORT WINDOW · ...]**` and `**[/SHORT WINDOW]**`.
- The importer attaches the currently supported Paper Zine diagrams to beats. Real photos or experiment footage must be added only with item-level source, rights, credit, and provenance metadata. A diagram is labeled as illustration; never imply it is original experiment footage.

## Outputs

Episode JSON and source copy live under `episodes/<slug>/`; aligned timeline and captions under `generated/`; masters, cover, Shorts, and `shorts_manifest.json` under `exports/`. The synchronized Remotion bundle is generated in `studio/src/episodes/activeBundle.json`; narration is copied to `studio/public/audio/`.

The current build uses voice only because no cleared channel music bed is configured in this project. Add a rights-cleared bed and a separate ducked music mix before enabling music. Keep `audioNoMusicFile` pointing at the narration-only file.
