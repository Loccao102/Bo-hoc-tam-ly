import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FontStyles } from "../../components/PaperElements";
import { FONT_FAMILY } from "../../theme";
import { ShowrunnerBeat, ShowrunnerBundle } from "../channelThemes";

export type AtlasAndAshVideoProps = {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
};

const BG_SEPIA = "#161311";
const PARCHMENT = "#E8E1D5";
const PARCHMENT_DARK = "#D6CCB8";
const INK = "#1C1917";
const INK_MUTED = "#57534E";
const BORDER_RED = "#DC2626";
const BRASS = "#B45309";
const CREAM = "#F5EFE6";

/* -------------------------------------------------------------------------- */
/* Rotating Compass Rose SVG Watermark                                        */
/* -------------------------------------------------------------------------- */

const CompassRoseWatermark: React.FC = () => {
  const frame = useCurrentFrame();
  const rot = frame * 0.14;

  return (
    <svg
      viewBox="0 0 220 220"
      style={{
        position: "absolute",
        right: -36,
        top: 90,
        width: 240,
        height: 240,
        opacity: 0.12,
        pointerEvents: "none",
        zIndex: 1,
      }}
    >
      <g transform={`translate(110, 110) rotate(${rot})`}>
        <circle cx={0} cy={0} r={96} fill="none" stroke={PARCHMENT} strokeWidth={1.5} strokeDasharray="4 5" />
        <circle cx={0} cy={0} r={74} fill="none" stroke={PARCHMENT} strokeWidth={1} />
        <polygon points="0,-90 12,-14 0,0 -12,-14" fill={BORDER_RED} />
        <polygon points="0,90 12,14 0,0 -12,14" fill={PARCHMENT} />
        <polygon points="90,0 14,12 0,0 14,-12" fill={PARCHMENT} />
        <polygon points="-90,0 -14,12 0,0 -14,-12" fill={PARCHMENT} />
        <text x={0} y={-96} textAnchor="middle" fill={PARCHMENT} fontSize={14} fontWeight={800}>N</text>
        <text x={0} y={108} textAnchor="middle" fill={PARCHMENT} fontSize={12} fontWeight={700}>S</text>
        <text x={102} y={5} textAnchor="middle" fill={PARCHMENT} fontSize={12} fontWeight={700}>E</text>
        <text x={-102} y={5} textAnchor="middle" fill={PARCHMENT} fontSize={12} fontWeight={700}>W</text>
      </g>
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/* Bespoke Johnny Harris x NatGeo Cartographic Visual Modules                 */
/* -------------------------------------------------------------------------- */

const AtlasCartographicMap: React.FC<{ vp: Record<string, any>; compact: boolean }> = ({ vp, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pins: Array<{ label: string; x: number; y: number; year?: string; isDanger?: boolean }> =
    Array.isArray(vp.pins) && vp.pins.length > 0
      ? vp.pins
      : [
          { label: "Bir Tawil", x: 244, y: 334, year: "UNCLAIMED", isDanger: true },
          { label: "Hala'ib Triangle", x: 282, y: 322, year: "DISPUTED", isDanger: true },
        ];
  const routes: Array<{ from: [number, number]; via?: [number, number]; to: [number, number]; label?: string; color?: string; dashed?: boolean }> =
    Array.isArray(vp.routes) ? vp.routes : [];

  const zoomAnim = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 22, stiffness: 42 } });
  const targetScale: number = Number(vp.zoomTarget?.scale ?? 1.5);
  const targetX: number = Number(vp.zoomTarget?.x ?? 260);
  const targetY: number = Number(vp.zoomTarget?.y ?? 325);
  const curScale: number = interpolate(zoomAnim, [0, 1], [1.05, targetScale]);
  const panX = interpolate(zoomAnim, [0, 1], [0, (450 - targetX) * (targetScale - 1) * 0.62]);
  const panY = interpolate(zoomAnim, [0, 1], [0, (320 - targetY) * (targetScale - 1) * 0.62]);
  const routeProg = interpolate(frame, [10, 54], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(frame * 0.16) * 0.28;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: PARCHMENT,
        border: `3px solid ${PARCHMENT_DARK}`,
        borderRadius: 10,
        padding: compact ? 14 : 18,
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Map title cartouche */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `2px solid ${INK}`,
          paddingBottom: 8,
          marginBottom: 10,
        }}
      >
        <div>
          <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 2.2, color: BORDER_RED, textTransform: "uppercase" }}>
            {vp.subtitle || "CARTOGRAPHIC SURVEY"}
          </div>
          <div style={{ fontSize: compact ? 20 : 24, fontWeight: 900, color: INK }}>
            {vp.regionTitle || "BORDER ANOMALY"}
          </div>
        </div>
        <div style={{ padding: "4px 10px", border: `1.5px solid ${INK}`, fontSize: 11, fontWeight: 800, color: INK }}>
          SCALE {curScale.toFixed(2)}×
        </div>
      </div>

      {/* Aged Parchment Topographic Viewport */}
      <div style={{ flex: 1, position: "relative", borderRadius: 6, overflow: "hidden", border: `1.5px solid ${INK}` }}>
        <svg viewBox="0 0 900 640" style={{ width: "100%", height: "100%", display: "block" }}>
          <defs>
            <marker id="atlas-red-arrow" viewBox="0 0 12 12" refX={9} refY={6} markerWidth={8} markerHeight={8} orient="auto-start-reverse">
              <path d="M 0 1 L 11 6 L 0 11 z" fill={BORDER_RED} />
            </marker>
          </defs>

          {/* Sea / Parchment Base */}
          <rect x={0} y={0} width={900} height={640} fill="#DFD5C3" />

          {/* Lat/Long Graticule */}
          {[100, 200, 300, 400, 500, 600, 700, 800].map((gx) => (
            <line key={`gx-${gx}`} x1={gx} y1={0} x2={gx} y2={640} stroke="rgba(28,25,23,0.12)" strokeWidth={1} />
          ))}
          {[80, 160, 240, 320, 400, 480, 560].map((gy) => (
            <line key={`gy-${gy}`} x1={0} y1={gy} x2={900} y2={gy} stroke="rgba(28,25,23,0.12)" strokeWidth={1} />
          ))}

          {/* MapZoom Camera Group */}
          <g transform={`translate(${450 + panX}, ${320 + panY}) scale(${curScale}) translate(-450, -320)`}>
            {/* Topographic Elevation Contours */}
            <path d="M 30 190 Q 240 120 460 195 T 870 175" fill="none" stroke="rgba(180,83,9,0.2)" strokeWidth={1.6} />
            <path d="M 30 430 Q 250 380 470 450 T 870 410" fill="none" stroke="rgba(180,83,9,0.2)" strokeWidth={1.6} />

            {/* Landmass silhouettes in warm parchment-tan with sepia ink coastlines */}
            <path
              d="M 55 110 L 310 100 L 450 140 L 660 115 L 820 180 L 750 275 L 630 250 L 555 335 L 470 280 L 360 295 L 265 245 L 185 268 L 80 225 Z"
              fill="#EFE7D8"
              stroke="#57534E"
              strokeWidth={2}
            />
            <path
              d="M 100 280 L 265 274 L 318 395 L 240 545 L 140 510 L 88 380 Z"
              fill="#EFE7D8"
              stroke="#57534E"
              strokeWidth={2.2}
            />
            <path
              d="M 520 420 L 685 430 L 765 515 L 690 565 L 555 530 Z"
              fill="#EFE7D8"
              stroke="#57534E"
              strokeWidth={2}
            />

            {/* Animated Border Red Routes / Treaties */}
            {routes.map((r, idx) => {
              const [x1, y1] = r.from;
              const [x2, y2] = r.to;
              const [cx, cy] = r.via ?? [(x1 + x2) / 2, (y1 + y2) / 2 - 24];
              const d = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
              const len = Math.hypot(cx - x1, cy - y1) + Math.hypot(x2 - cx, y2 - cy);
              const col = r.color || BORDER_RED;

              return (
                <g key={idx}>
                  <path
                    d={d}
                    fill="none"
                    stroke={col}
                    strokeWidth={4.2}
                    strokeLinecap="round"
                    strokeDasharray={r.dashed ? "9 7" : `${len}`}
                    strokeDashoffset={r.dashed ? (1 - routeProg) * 120 : len * (1 - routeProg)}
                    markerEnd={routeProg > 0.85 ? "url(#atlas-red-arrow)" : undefined}
                  />
                  {r.label && routeProg > 0.5 && (
                    <g transform={`translate(${cx}, ${cy - 14})`} opacity={interpolate(routeProg, [0.5, 1], [0, 1])}>
                      <rect x={-72} y={-14} width={144} height={22} rx={3} fill={INK} />
                      <text x={0} y={2} textAnchor="middle" fill={CREAM} fontSize={11} fontWeight={800}>
                        {r.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Wax-Seal / Border Red Location Pins */}
            {pins.map((pin, idx) => {
              const pop = spring({ frame: Math.max(0, frame - idx * 6), fps, config: { damping: 14, stiffness: 120 } });
              const col = pin.isDanger ? BORDER_RED : BRASS;
              return (
                <g key={idx} transform={`translate(${pin.x}, ${pin.y})`} opacity={pop}>
                  <circle cx={0} cy={0} r={16 * pulse} fill={col} fillOpacity={0.22} stroke={col} strokeWidth={1.5} />
                  <circle cx={0} cy={0} r={6.5} fill={col} stroke={CREAM} strokeWidth={2} />
                  <g transform="translate(12, -16)">
                    <rect x={0} y={0} width={Math.max(106, pin.label.length * 8 + 18)} height={pin.year ? 34 : 22} rx={3} fill={INK} fillOpacity={0.92} />
                    <text x={8} y={14} fill={CREAM} fontSize={12} fontWeight={800}>
                      {pin.label}
                    </text>
                    {pin.year && (
                      <text x={8} y={28} fill={pin.isDanger ? "#FCA5A5" : "#FCD34D"} fontSize={10} fontWeight={700}>
                        {pin.year}
                      </text>
                    )}
                  </g>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
};

const AtlasTreatyCard: React.FC<{ vp: Record<string, any>; compact: boolean }> = ({ vp, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 80 } });
  const sweep = interpolate(frame, [12, 48], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: compact ? 18 : 28,
        position: "relative",
      }}
    >
      <div
        style={{
          width: "96%",
          backgroundColor: "#F2EAD9",
          color: INK,
          borderRadius: 4,
          padding: compact ? "28px 24px" : "36px 40px",
          border: `2px solid ${PARCHMENT_DARK}`,
          boxShadow: "0 26px 64px rgba(0,0,0,0.6)",
          transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])}) rotate(-0.8deg)`,
          position: "relative",
        }}
      >
        {/* Masking tape corners */}
        <div style={{ position: "absolute", top: -12, left: 24, width: 78, height: 22, backgroundColor: "rgba(214, 192, 146, 0.78)", transform: "rotate(-6deg)" }} />
        <div style={{ position: "absolute", top: -12, right: 24, width: 78, height: 22, backgroundColor: "rgba(214, 192, 146, 0.78)", transform: "rotate(5deg)" }} />

        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `2px solid ${INK}`, paddingBottom: 10, marginBottom: 14 }}>
          <span style={{ fontSize: 12, fontWeight: 900, letterSpacing: 2, textTransform: "uppercase" }}>
            {vp.masthead || "DIPLOMATIC ARCHIVE"}
          </span>
          <span style={{ fontSize: 12, fontWeight: 700, color: INK_MUTED }}>{vp.date || "1899"}</span>
        </div>
        <div style={{ display: "inline-block", padding: "4px 10px", backgroundColor: BORDER_RED, color: CREAM, fontSize: 11, fontWeight: 900, letterSpacing: 1.6, marginBottom: 14 }}>
          {vp.docType || "TREATY RECORD"}
        </div>
        <div style={{ fontSize: compact ? 25 : 30, fontWeight: 900, lineHeight: 1.2, marginBottom: 16 }}>
          {vp.headline || "Boundary Demarcation Decree"}
        </div>
        <div style={{ fontSize: compact ? 19 : 21, lineHeight: 1.62, color: "#292524" }}>
          <span>{vp.excerptBefore || ""}</span>
          <span
            style={{
              backgroundImage: `linear-gradient(90deg, rgba(220, 38, 38, 0.28) ${sweep}%, transparent ${sweep}%)`,
              borderBottom: `2px solid ${BORDER_RED}`,
              padding: "2px 4px",
              fontWeight: 800,
              color: INK,
            }}
          >
            {vp.highlightedText || ""}
          </span>
          <span>{vp.excerptAfter || ""}</span>
        </div>
      </div>
    </div>
  );
};

const AtlasDossierBarOrCompare: React.FC<{ beat: ShowrunnerBeat; compact: boolean }> = ({ beat, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const vp = (beat.visualProps || {}) as Record<string, any>;

  if (beat.visual_module === "BarChart" && Array.isArray(vp.bars)) {
    const maxV = Math.max(...vp.bars.map((b: any) => Number(b.value) || 0), 1) * 1.15;
    return (
      <div style={{ width: "100%", height: "100%", backgroundColor: PARCHMENT, color: INK, borderRadius: 10, padding: compact ? "24px 20px" : "30px 34px", display: "flex", flexDirection: "column", justifyContent: "space-between", boxShadow: "0 22px 54px rgba(0,0,0,0.5)" }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 2, color: BORDER_RED }}>{vp.subtitle || "TERRITORIAL SCALE"}</div>
          <div style={{ fontSize: compact ? 24 : 28, fontWeight: 900, color: INK, marginTop: 4 }}>{vp.title || beat.headline}</div>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 24 }}>
          {vp.bars.map((b: any, idx: number) => {
            const grow = spring({ frame: Math.max(0, frame - idx * 8), fps, config: { damping: 16, stiffness: 85 } });
            const pct = Math.max(10, ((Number(b.value) || 0) / maxV) * 100 * grow);
            const col = b.isDanger ? BORDER_RED : b.highlight ? BRASS : "#78716C";
            return (
              <div key={idx}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 20, fontWeight: 900, color: INK }}>{b.label}</span>
                  <span style={{ fontSize: 22, fontWeight: 900, color: col }}>{b.displayValue || b.value}</span>
                </div>
                <div style={{ height: 28, backgroundColor: PARCHMENT_DARK, borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", backgroundColor: col }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (beat.visual_module === "SplitCompare" && vp.left && vp.right) {
    const anim = spring({ frame, fps, config: { damping: 16, stiffness: 85 } });
    return (
      <div style={{ width: "100%", height: "100%", backgroundColor: PARCHMENT, color: INK, borderRadius: 10, padding: compact ? "22px 18px" : "28px 30px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 2, color: BORDER_RED }}>{vp.title || beat.headline}</div>
        <div style={{ flex: 1, display: "flex", flexDirection: compact ? "column" : "row", gap: 16 }}>
          {[vp.left, vp.right].map((side: any, i: number) => (
            <div key={i} style={{ flex: 1, backgroundColor: "#F5EFE6", border: `2px solid ${side.isWinner ? BORDER_RED : PARCHMENT_DARK}`, borderRadius: 8, padding: 22, opacity: anim, display: "flex", flexDirection: "column", justifyContent: "center", gap: 14 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 1.8, color: BORDER_RED }}>{side.badge || "CLAIM"}</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: INK, marginTop: 6 }}>{side.title}</div>
                {side.value && <div style={{ fontSize: 36, fontWeight: 900, color: i === 1 ? BORDER_RED : BRASS, marginTop: 10 }}>{side.value}</div>}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
                {(side.bullets || []).map((bt: string, bi: number) => (
                  <div key={bi} style={{ fontSize: 15, fontWeight: 600, color: INK_MUTED }}>• {bt}</div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* Archival Field Photo Frame with Tape Corners */
  const scale = interpolate(frame, [0, 120], [1.0, 1.09], { extrapolateRight: "clamp" });
  const rawSrc: string = beat.asset_path || (typeof vp.src === "string" ? vp.src : "");
  const src = rawSrc ? (rawSrc.startsWith("http") ? rawSrc : staticFile(rawSrc.replace(/^\/+/, ""))) : null;
  const panX = interpolate(frame, [0, 150], [-16, 16], { extrapolateRight: "clamp" });
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 14 }}>
      <div style={{ width: "100%", height: "100%", backgroundColor: PARCHMENT, padding: 18, borderRadius: 6, boxShadow: "0 24px 60px rgba(0,0,0,0.6)", position: "relative", display: "flex", flexDirection: "column" }}>
        <div style={{ position: "absolute", top: -10, left: 32, width: 72, height: 20, backgroundColor: "rgba(214, 192, 146, 0.8)", transform: "rotate(-5deg)", zIndex: 5 }} />
        <div style={{ position: "absolute", top: -10, right: 32, width: 72, height: 20, backgroundColor: "rgba(214, 192, 146, 0.8)", transform: "rotate(4deg)", zIndex: 5 }} />
        <div style={{ flex: 1, backgroundColor: "#241F1B", overflow: "hidden", position: "relative", display: "flex", alignItems: "center", justifyContent: "center", padding: 30 }}>
          {src ? (
            <Img src={src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale}) translateX(${panX}px)`, filter: "sepia(0.35) saturate(0.85) contrast(1.08) brightness(0.95)" }} />
          ) : (
            <div style={{ textAlign: "center", transform: `scale(${scale})` }}>
              <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 2.6, color: BORDER_RED, marginBottom: 14 }}>
                {vp.credit || "ATLAS & ASH FIELD DOSSIER"}
              </div>
              <div style={{ fontSize: compact ? 32 : 38, fontWeight: 900, color: CREAM, lineHeight: 1.2 }}>
                {beat.statCallout || beat.headline}
              </div>
            </div>
          )}
        </div>
        <div style={{ paddingTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: INK }}>{vp.caption || beat.headline}</span>
          <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: 0.6, color: BORDER_RED, textAlign: "right", flexShrink: 0, maxWidth: "52%" }}>
            {beat.source_credit || "FIELD ARCHIVE"}
          </span>
        </div>
      </div>
    </div>
  );
};

const renderAtlasVisual = (beat: ShowrunnerBeat, compact: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  switch (beat.visual_module) {
    case "TacticalMap":
    case "VietnamMap":
      return <AtlasCartographicMap vp={vp} compact={compact} />;
    case "NewspaperZoom":
      return <AtlasTreatyCard vp={vp} compact={compact} />;
    default:
      return <AtlasDossierBarOrCompare beat={beat} compact={compact} />;
  }
};

/* -------------------------------------------------------------------------- */
/* Main Composition: AtlasAndAshVideo                                         */
/* -------------------------------------------------------------------------- */

export const AtlasAndAshVideo: React.FC<AtlasAndAshVideoProps> = ({
  bundle,
  mode,
  noMusic = false,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isLong = mode ? mode === "long16x9" : width > height;
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;

  const latDrift = (21.86 + Math.sin(frame * 0.02) * 0.02).toFixed(2);
  const lonDrift = (33.73 + Math.cos(frame * 0.02) * 0.02).toFixed(2);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_SEPIA,
        color: CREAM,
        fontFamily: FONT_FAMILY,
        overflow: "hidden",
      }}
    >
      <FontStyles />

      {/* Subtle aged cartographic topo grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "linear-gradient(rgba(232,225,213,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(232,225,213,0.05) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          pointerEvents: "none",
        }}
      />
      <CompassRoseWatermark />

      {/* Top Cartographic Coordinate HUD */}
      <div
        style={{
          position: "absolute",
          top: 34,
          left: isLong ? 52 : 44,
          right: isLong ? 52 : 44,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(232,225,213,0.22)",
          paddingBottom: 12,
          zIndex: 30,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 12, height: 18, border: `3px solid ${BORDER_RED}`, display: "inline-block" }} />
          <span style={{ fontSize: 17, fontWeight: 900, letterSpacing: 2.6, color: CREAM }}>
            ATLAS & ASH
          </span>
        </div>
        <div style={{ fontSize: 13, fontWeight: 800, color: PARCHMENT_DARK, letterSpacing: 1.6, fontVariantNumeric: "tabular-nums" }}>
          {latDrift}°N · {lonDrift}°E
        </div>
      </div>

      {/* Beat Sequences */}
      {bundle.beats.map((beat, idx) => (
        <Sequence key={beat.id} from={beat.startFrame} durationInFrames={beat.durationFrames}>
          <AbsoluteFill
            style={{
              padding: isLong ? "106px 52px 48px 52px" : "104px 44px 104px 44px",
              display: "flex",
              flexDirection: isLong ? "row" : "column",
              gap: isLong ? 34 : 22,
              zIndex: 5,
            }}
          >
            {isLong ? (
              <>
                <div style={{ flex: "0 0 56%", height: "100%" }}>{renderAtlasVisual(beat, false)}</div>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
                  <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 2.2, color: BORDER_RED }}>
                    {beat.kicker || `DOSSIER 0${idx + 1}`}
                  </div>
                  <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.14, color: CREAM }}>
                    {beat.headline}
                  </div>
                  {beat.statCallout && (
                    <div style={{ fontSize: 25, fontWeight: 800, color: PARCHMENT, borderLeft: `4px solid ${BORDER_RED}`, paddingLeft: 14 }}>
                      {beat.statCallout}
                    </div>
                  )}
                  <div
                    style={{
                      marginTop: "auto",
                      padding: "18px 22px",
                      backgroundColor: "rgba(22, 19, 17, 0.9)",
                      border: "1px solid rgba(232,225,213,0.22)",
                      borderRadius: 8,
                      fontSize: 21,
                      fontWeight: 600,
                      lineHeight: 1.45,
                      color: CREAM,
                    }}
                  >
                    {beat.narration || beat.headline}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 2.2, color: BORDER_RED, textTransform: "uppercase", marginBottom: 8 }}>
                    {beat.kicker || `SECTOR 0${idx + 1}`}
                  </div>
                  <div style={{ fontSize: 45, fontWeight: 900, lineHeight: 1.12, color: CREAM }}>
                    {beat.headline}
                  </div>
                  {beat.statCallout && (
                    <div style={{ marginTop: 12, fontSize: 21, fontWeight: 800, color: PARCHMENT_DARK, letterSpacing: 0.6 }}>
                      — {beat.statCallout}
                    </div>
                  )}
                </div>

                <div style={{ flex: 1, minHeight: 750 }}>{renderAtlasVisual(beat, true)}</div>

                {/* Classic Documentary Caption Pill */}
                <div
                  style={{
                    padding: "20px 24px",
                    backgroundColor: "rgba(22, 19, 17, 0.92)",
                    borderTop: `3px solid ${BORDER_RED}`,
                    borderRadius: 8,
                    fontSize: 26,
                    fontWeight: 700,
                    lineHeight: 1.4,
                    color: CREAM,
                    textAlign: "center",
                  }}
                >
                  {beat.narration || beat.headline}
                </div>
              </>
            )}
          </AbsoluteFill>
        </Sequence>
      ))}

      {/* Bottom border-red progress rule */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, backgroundColor: "rgba(232,225,213,0.14)", zIndex: 50 }}>
        <div style={{ width: `${(frame / Math.max(1, durationInFrames)) * 100}%`, height: "100%", backgroundColor: BORDER_RED }} />
      </div>

      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
