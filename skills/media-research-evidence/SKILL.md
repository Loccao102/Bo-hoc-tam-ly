---
name: media-research-evidence
description: Builds reusable, primary-source psychology & technology Research Packs (evidence.json + rights-cleared media_kit) shared across Bò Học Tâm Lý (VI), MindBull (EN), and Loc Cao (VI). Use before writing any Long-form or independent Short to verify claims, sample sizes, replications, and item-level media rights.
---

# Media Research & Evidence Pack Skill

Produces canonical `content/research-packs/<pack_id>/pack.json` files so **1 research effort powers both Bò Học Tâm Lý (VI) and MindBull (EN)** without translating scripts or fabricating citations.

## Workflow
1. Check `content/backlog.json` and `content/research-packs/` to see if a shared pack already exists (`rp-obedience`, `rp-conformity`, `rp-loneliness`, etc.).
2. Verify every claim via `search_web` following the **Evidence Ladder**:
   - Level 1: Primary peer-reviewed study or original archival record (exact authors, year, journal, sample `N`, denominator, core result).
   - Level 2: Independent replication, systematic review, or meta-analysis (include any later nuance/challenge!).
   - Level 3: Credible institutional synthesis for modern digital context.
3. Clear media assets at item level (Wikimedia Commons API, Library of Congress, university archives):
   - Record `photo`/`video` relative path under `studio/public/art/`, `credit`, `rights`, `sourceUrl`, `provenance` (`Tư liệu gốc` | `Tái lập hiện đại` | `Mô phỏng`), and `cleared: true`.
   - Visually inspect every downloaded image with `read_file` before marking `cleared: true`.
4. Save `content/research-packs/<pack_id>/pack.json` and commit to Git so every worker PC gets cleared assets automatically.
