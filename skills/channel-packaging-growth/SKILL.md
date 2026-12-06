---
name: channel-packaging-growth
description: Packages finished episodes for maximum CTR, retention, and monetization across MindBull (EN), Bò Học Tâm Lý (VI), and Loc Cao (VI): generates 3 Title + Thumbnail A/B options, YouTube Chapters + cited descriptions, pinned comments, MindBull Sleep Compilations, and weekly analytics reviews.
---

# Channel Packaging & Growth Skill

Turns rendered MP4s into high-CTR, algorithm-ready releases across all 3 channels.

## Packaging Checklist (Per Episode)
1. **Title + Thumbnail Harmony (3 Variants A/B/C)**:
   - Thumbnail text (`2–5 words` max, e.g. `"75% ĐỔI Ý!"`) complements — never copies verbatim — the YouTube title.
   - Verify legibility at `320×180` phone feed scale via `Longform-Cover-16x9` & `Episode-Cover-9x16`.
2. **YouTube Description Package**:
   - Hook summary (first 2 lines before "Show more")
   - Exact timestamps copied from `exports/<slug>-youtube-chapters.txt`
   - Full academic citations + item-level archival media credits & licenses
3. **Channel-Specific Growth Loops**:
   - **MindBull EN**: Link every derived Short's *Related Video* straight to its parent Long-form; compile 4 sleep essays every month into a 45–60 min *Sleep Psychology Compilation* for Watch-Hour acceleration.
   - **Bò Học Tâm Lý VI**: Use 60 independent Shorts as a topic-testing radar; graduate top-performing Short themes into next quarter's Long-forms.
   - **Loc Cao VI**: Pin 1 low-friction 1-word keyword comment CTA pointing to the single Resource Hub.
4. **Weekly Feedback Loop**: Record `CTR`, `AVD`, `Swipe-through`, and `Save rate` in Supabase `episodes.metrics` every Sunday to sharpen next week's hooks.
