# ==============================================================================
# Media Factory v6.0 Master — Broadcast Geo-History Engine & 10-Channel Installer
# Run from the root of your Bo-hoc-tam-ly repo (e.g. e:\Video\Bo-hoc-tam-ly)
# ==============================================================================
$ErrorActionPreference = "Stop"

Write-Host "=== [1/6] Checking repository root ===" -ForegroundColor Cyan
if (-not (Test-Path "studio/package.json")) {
    throw "Please run this script from the root of Bo-hoc-tam-ly (where studio/package.json exists)."
}

Write-Host "=== [2/6] Backing up original files to .backup_v4/ ===" -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path ".backup_v4" | Out-Null
Copy-Item "studio/package.json" ".backup_v4/package.json" -Force
Copy-Item "studio/src/Root.tsx" ".backup_v4/Root.tsx" -Force
Copy-Item "studio/src/v4/UniversalShowrunnerVideo.tsx" ".backup_v4/UniversalShowrunnerVideo.tsx" -Force
Copy-Item "pipeline/render_v4_short.py" ".backup_v4/render_v4_short.py" -Force
Copy-Item "content/channels_registry.json" ".backup_v4/channels_registry.json" -Force

Write-Host "=== [3/6] Patching UniversalShowrunnerVideo.tsx, Root.tsx & render_v4_short.py ===" -ForegroundColor Cyan
python - @"
from pathlib import Path

# 1. Patch UniversalShowrunnerVideo.tsx for strict per-channel v5/v6 routing
usv = Path("studio/src/v4/UniversalShowrunnerVideo.tsx")
text = usv.read_text(encoding="utf-8")

v5_imports = '''import { AtlasAndAshV5 } from "../v5/channels/AtlasAndAshV5";
import { BoHocDiaLyV5 } from "../v5/channels/BoHocDiaLyV5";
import { BoHocLichSuV5 } from "../v5/channels/BoHocLichSuV5";
import { ChronosAndCrownV5 } from "../v5/channels/ChronosAndCrownV5";
'''
if "AtlasAndAshV5" not in text:
    text = text.replace(
        'import { AtlasAndAshVideo } from "./channels/AtlasAndAshVideo";',
        v5_imports + 'import { AtlasAndAshVideo } from "./channels/AtlasAndAshVideo";'
    )

text = text.replace(
    'if (bundle.channel === "global-geo") {\n    return <AtlasAndAshVideo bundle={bundle} mode={mode} noMusic={noMusic} />;',
    'if (bundle.channel === "global-geo") {\n    return <AtlasAndAshV5 bundle={bundle} mode={mode} noMusic={noMusic} />;\n  }\n  if (bundle.channel === "vn-geo") {\n    return <BoHocDiaLyV5 bundle={bundle} mode={mode} noMusic={noMusic} />;'
)
text = text.replace(
    'if (bundle.channel === "vn-history") {\n    return <BoHocLichSuVideo bundle={bundle} mode={mode} noMusic={noMusic} />;',
    'if (bundle.channel === "vn-history") {\n    return <BoHocLichSuV5 bundle={bundle} mode={mode} noMusic={noMusic} />;\n  }\n  if (bundle.channel === "global-history") {\n    return <ChronosAndCrownV5 bundle={bundle} mode={mode} noMusic={noMusic} />;'
)
usv.write_text(text, encoding="utf-8")
print("Patched UniversalShowrunnerVideo.tsx")

# 2. Patch Root.tsx to register GeoHistoryCover-16x9 and GeoHistoryCover-9x16
root_tsx = Path("studio/src/Root.tsx")
r_src = root_tsx.read_text(encoding="utf-8")
if "GeoHistoryCoverV5" not in r_src:
    r_src = r_src.replace(
        'import { ActiveEpisodeBundle } from "./types";',
        'import { ActiveEpisodeBundle } from "./types";\nimport { GeoHistoryCoverV5 } from "./v5/GeoHistoryCoverV5";'
    )
    cover_comps = '''      <Composition
        id="GeoHistoryCover-16x9"
        component={GeoHistoryCoverV5}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ bundle: DEFAULT_LONG_BUNDLE }}
      />
      <Composition
        id="GeoHistoryCover-9x16"
        component={GeoHistoryCoverV5}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ bundle: DEFAULT_SHORT_BUNDLE }}
      />
    </>'''
    r_src = r_src.replace("    </>", cover_comps, 1)
    root_tsx.write_text(r_src, encoding="utf-8")
    print("Patched Root.tsx with GeoHistoryCover-16x9 & GeoHistoryCover-9x16")

# 3. Patch legacy render_v4_short.py channel language sets for backward compatibility
r4 = Path("pipeline/render_v4_short.py")
rtext = r4.read_text(encoding="utf-8")
rtext = rtext.replace(
    'EN_CHANNELS = {"global-biz", "global-geo"}',
    'EN_CHANNELS = {"global-biz", "global-geo", "global-history"}'
).replace(
    'VI_CHANNELS = {"vn-teardown", "vn-history", "vn-sport"}',
    'VI_CHANNELS = {"vn-teardown", "vn-history", "vn-sport", "vn-geo"}'
)
r4.write_text(rtext, encoding="utf-8")
print("Patched render_v4_short.py")
"@

Write-Host "=== [4/6] Installing Remotion v6 Cartography, 3D, Transitions & Font packages ===" -ForegroundColor Cyan
Push-Location studio
npm install
npm run typecheck
Pop-Location

Write-Host "=== [5/6] Installing Python 2.5D Parallax cutout tools (rembg + onnxruntime) ===" -ForegroundColor Cyan
pip install --upgrade rembg onnxruntime pillow

Write-Host "=== [6/6] Running QA Gate v5 on all 3 included test episodes ===" -ForegroundColor Cyan
python pipeline/qa_gate_v5.py episodes/vg-s01-eo-bien-malacca-viet-nam/episode.json
python pipeline/qa_gate_v5.py episodes/vh-s05-tran-chi-lang-1427-bay-nui-da/episode.json
python pipeline/qa_gate_v5.py episodes/gh-s01-battle-of-cannae-216bc/episode.json

Write-Host ""
Write-Host "MEDIA FACTORY V6.0 MASTER INSTALL COMPLETE!" -ForegroundColor Green
Write-Host "Render examples:" -ForegroundColor Yellow
Write-Host "  python pipeline/render_v5.py vg-s01-eo-bien-malacca-viet-nam --mode dual --concurrency 6" -ForegroundColor White
Write-Host "  python pipeline/render_v5.py vh-s05-tran-chi-lang-1427-bay-nui-da --mode short9x16 --concurrency 6" -ForegroundColor White
Write-Host "  python pipeline/render_v5.py gh-s01-battle-of-cannae-216bc --mode dual --concurrency 6" -ForegroundColor White
Write-Host "Next: Run supabase/migrations/002_v5_geo_history_channels.sql in Supabase SQL Editor if using Dashboard." -ForegroundColor Yellow
