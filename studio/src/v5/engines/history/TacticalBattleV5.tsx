import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { GeoClashV5, GeoFormationV5, GeoMapV5, GeoPinV5, GeoRouteV5, GeoZoneV5, ReliefMapMeta } from "../geo/GeoMapV5";
import { V5_FONTS } from "../../fontsV5";

export interface BattleUnit {
  name: string;
  faction: "ally" | "enemy";
  strength?: string;
  lon: number;
  lat: number;
}

export interface BattlePhase {
  label: string;
  timeTag: string;
  active?: boolean;
}

export interface BattlefieldKeyframe {
  t: number; // 0..1 of beat progress
  x: number; // 0..1000
  y: number; // 0..1000
  rot?: number;
  curve?: number;
  width?: number;
}

export interface BattlefieldBlock {
  label: string;
  faction: "ally" | "enemy";
  unitType?: "infantry" | "cavalry" | "archers" | "ambush";
  strength?: string;
  width?: number;
  height?: number;
  keyframes: BattlefieldKeyframe[];
}

export interface BattlefieldArrowVolley {
  from: [number, number];
  to: [number, number];
  label?: string;
  color?: string;
  dashed?: boolean;
  delayFrames?: number;
}

export interface BattlefieldSpec {
  terrainVariant?: "cannae" | "chilang" | "generic";
  sectorTitle?: string;
  riverLabel?: string;
  leftCliffLabel?: string;
  rightCliffLabel?: string;
  swampLabel?: string;
  blocks: BattlefieldBlock[];
  arrows?: BattlefieldArrowVolley[];
  clashes?: Array<{ x: number; y: number; label?: string; delayFrames?: number }>;
  encirclement?: { cx: number; cy: number; rx: number; ry: number; label?: string };
  forceTicker?: {
    allyName: string;
    allyStart: number;
    allyEnd: number;
    enemyName: string;
    enemyStart: number;
    enemyEnd: number;
    unit?: string;
  };
}

export interface TacticalBattleV5Props {
  styleMode?: "vietnam_lacquer" | "global_obsidian";
  regionTitle?: string;
  subtitle?: string;
  projection?: "vietnam" | "mercator" | "orthographic";
  fromCenter?: [number, number];
  center?: [number, number];
  fromScale?: number;
  scale?: number;
  highlightIsoCodes?: string[];
  dangerIsoCodes?: string[];
  pins?: GeoPinV5[];
  routes?: GeoRouteV5[];
  zones?: GeoZoneV5[];
  formations?: GeoFormationV5[];
  clashes?: GeoClashV5[];
  units?: BattleUnit[];
  phases?: BattlePhase[];
  battlefield?: BattlefieldSpec;
  reliefMap?: ReliefMapMeta;
  legendLeft?: string;
  legendRight?: string;
  compact?: boolean;
}

function interpBlock(kfs: BattlefieldKeyframe[], tNorm: number) {
  const sorted = [...kfs].sort((a, b) => a.t - b.t);
  if (sorted.length === 0) return { x: 500, y: 500, rot: 0, curve: 0, width: 120 };
  if (tNorm <= sorted[0].t) {
    const k = sorted[0];
    return { x: k.x, y: k.y, rot: k.rot ?? 0, curve: k.curve ?? 0, width: k.width ?? 120 };
  }
  const last = sorted[sorted.length - 1];
  if (tNorm >= last.t) {
    return { x: last.x, y: last.y, rot: last.rot ?? 0, curve: last.curve ?? 0, width: last.width ?? 120 };
  }
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (tNorm >= a.t && tNorm <= b.t) {
      const u = (tNorm - a.t) / Math.max(0.001, b.t - a.t);
      const s = u * u * (3 - 2 * u);
      return {
        x: a.x + (b.x - a.x) * s,
        y: a.y + (b.y - a.y) * s,
        rot: (a.rot ?? 0) + ((b.rot ?? 0) - (a.rot ?? 0)) * s,
        curve: (a.curve ?? 0) + ((b.curve ?? 0) - (a.curve ?? 0)) * s,
        width: (a.width ?? 120) + ((b.width ?? 120) - (a.width ?? 120)) * s,
      };
    }
  }
  return { x: last.x, y: last.y, rot: last.rot ?? 0, curve: last.curve ?? 0, width: last.width ?? 120 };
}

/**
 * Kings & Generals Style Animated Tactical Battlefield Diagram (v8).
 * Full-bleed topographic terrain + shaded karst ridges / river curves + marching
 * NATO/historical unit blocks with live rotation, bowing & casualty ticker.
 */
const TacticalBattlefieldDiagramV8: React.FC<{
  spec: BattlefieldSpec;
  isVn: boolean;
  compact: boolean;
}> = ({ spec, isVn, compact }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const tNorm = Math.min(1, frame / Math.max(45, durationInFrames - 18));
  const terrain = spec.terrainVariant || (isVn ? "chilang" : "cannae");
  const ringAnim = interpolate(tNorm, [0.35, 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const bgBase = isVn ? "#1C150F" : "#12151B";
  const contourStroke = isVn ? "rgba(229, 152, 36, 0.14)" : "rgba(212, 175, 55, 0.13)";

  return (
    <div style={{ width: "100%", height: "100%", position: "relative", backgroundColor: bgBase, overflow: "hidden" }}>
      <svg
        viewBox={compact ? "40 -220 920 1580" : "0 0 1000 1000"}
        preserveAspectRatio="xMidYMid slice"
        style={{ width: "100%", height: "100%" }}
      >
        <defs>
          <radialGradient id="bf-terrain-glow" cx="50%" cy="52%" r="60%">
            <stop offset="0%" stopColor={isVn ? "#36281A" : "#222936"} />
            <stop offset="100%" stopColor={bgBase} />
          </radialGradient>
          <filter id="bf-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000000" floodOpacity="0.68" />
          </filter>
          <marker id="bf-arrow-head-gold" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 11 6 L 0 11 z" fill="#F59E0B" />
          </marker>
          <marker id="bf-arrow-head-red" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 11 6 L 0 11 z" fill="#EF4444" />
          </marker>
        </defs>

        <rect x={-100} y={-260} width={1200} height={1650} fill="url(#bf-terrain-glow)" />

        {/* Subtle Tactical Grid & Elevation Contours */}
        {Array.from({ length: 10 }).map((_, gi) => (
          <g key={`grid-${gi}`}>
            <line x1={gi * 100} y1={0} x2={gi * 100} y2={1000} stroke={contourStroke} strokeWidth={1} strokeDasharray="4 10" />
            <line x1={0} y1={gi * 100} x2={1000} y2={gi * 100} stroke={contourStroke} strokeWidth={1} strokeDasharray="4 10" />
          </g>
        ))}

        {/* Terrain Preset Geometry */}
        {terrain === "cannae" && (
          <g>
            {/* Winding Aufidus River Protecting Carthaginian Left */}
            <path
              d="M 80 180 C 170 300, 110 470, 175 620 C 230 750, 140 860, 195 960"
              fill="none"
              stroke="#2C6B8A"
              strokeWidth={46}
              strokeLinecap="round"
              strokeOpacity={0.75}
            />
            <path
              d="M 80 180 C 170 300, 110 470, 175 620 C 230 750, 140 860, 195 960"
              fill="none"
              stroke="#67B3D6"
              strokeWidth={4}
              strokeOpacity={0.55}
              strokeDasharray="16 14"
            />
            <text
              x={118}
              y={530}
              transform="rotate(-76, 118, 530)"
              fill="#BAE6FD"
              fontSize={18}
              fontWeight={900}
              letterSpacing={3}
              fontFamily={V5_FONTS.mono}
            >
              {spec.riverLabel || "AUFIDUS RIVER (FLANK ANCHOR)"}
            </text>
            {/* Eastern Apulian Rise Contour */}
            <ellipse cx={865} cy={510} rx={155} ry={340} fill="rgba(212,175,55,0.06)" stroke={contourStroke} strokeWidth={2} />
            <ellipse cx={885} cy={510} rx={95} ry={240} fill="rgba(212,175,55,0.08)" stroke={contourStroke} strokeWidth={2} />
          </g>
        )}

        {terrain === "chilang" && (
          <g>
            {/* Towering West & East Karst Cliffs Narrowing the 20km Funnel */}
            <path d="M 0 150 L 285 230 L 345 445 L 315 685 L 250 870 L 0 940 Z" fill="#2A1D12" stroke="#D97706" strokeOpacity={0.55} strokeWidth={3.5} />
            <path d="M 0 215 L 230 295 L 280 450 L 245 675 L 185 820 L 0 870 Z" fill="#3B2918" stroke="rgba(245,195,90,0.28)" strokeWidth={2.2} />
            <path d="M 1000 150 L 715 235 L 655 450 L 685 685 L 750 870 L 1000 940 Z" fill="#2A1D12" stroke="#D97706" strokeOpacity={0.55} strokeWidth={3.5} />
            <path d="M 1000 220 L 770 300 L 720 455 L 755 675 L 815 820 L 1000 870 Z" fill="#3B2918" stroke="rgba(245,195,90,0.28)" strokeWidth={2.2} />
            {/* Narrow Valley Road */}
            <path d="M 500 165 Q 520 480, 495 850" fill="none" stroke="rgba(245, 222, 179, 0.42)" strokeWidth={14} strokeDasharray="16 11" />
            {/* Muddy Mã Yên Marsh in Funnel Choke */}
            <ellipse cx={500} cy={615} rx={138} ry={88} fill="rgba(44, 107, 138, 0.48)" stroke="#7DD3FC" strokeWidth={3} strokeDasharray="8 6" />
            {/* Safe Clamped Cliff Labels with High-Contrast Dark Backdrops (Zero Right/Left Edge Clipping!) */}
            <g transform="translate(200, 340)">
              <rect x={-114} y={-22} width={228} height={38} rx={7} fill="rgba(12, 9, 6, 0.88)" stroke="rgba(245, 195, 90, 0.65)" strokeWidth={1.8} />
              <text x={0} y={5} textAnchor="middle" fill="#FDE68A" fontSize={21} fontWeight={900} fontFamily={V5_FONTS.sans}>
                {spec.leftCliffLabel || "NÚI CAI KINH"}
              </text>
            </g>
            <g transform="translate(800, 340)">
              <rect x={-114} y={-22} width={228} height={38} rx={7} fill="rgba(12, 9, 6, 0.88)" stroke="rgba(245, 195, 90, 0.65)" strokeWidth={1.8} />
              <text x={0} y={5} textAnchor="middle" fill="#FDE68A" fontSize={21} fontWeight={900} fontFamily={V5_FONTS.sans}>
                {spec.rightCliffLabel || "NÚI BẢO ĐÀI"}
              </text>
            </g>
            <g transform="translate(500, 668)">
              <rect x={-118} y={-18} width={236} height={34} rx={7} fill="rgba(8, 22, 34, 0.90)" stroke="#7DD3FC" strokeWidth={1.8} />
              <text x={0} y={5} textAnchor="middle" fill="#E0F2FE" fontSize={19} fontWeight={900} fontFamily={V5_FONTS.mono}>
                {spec.swampLabel || "ĐẦM LẦY MÃ YÊN"}
              </text>
            </g>
          </g>
        )}

        {/* Glowing Encirclement Kill-Zone Ring */}
        {spec.encirclement && (
          <g opacity={ringAnim}>
            <ellipse
              cx={spec.encirclement.cx}
              cy={spec.encirclement.cy}
              rx={spec.encirclement.rx * (0.94 + ringAnim * 0.06)}
              ry={spec.encirclement.ry * (0.94 + ringAnim * 0.06)}
              fill="rgba(220, 38, 38, 0.16)"
              stroke="#EF4444"
              strokeWidth={4.5}
              strokeDasharray="16 10"
            />
            {spec.encirclement.label && (
              <g transform={`translate(${spec.encirclement.cx}, ${spec.encirclement.cy - spec.encirclement.ry - 24})`}>
                <rect
                  x={-Math.max(110, spec.encirclement.label.length * 7.2)}
                  y={-20}
                  width={Math.max(220, spec.encirclement.label.length * 14.4)}
                  height={36}
                  rx={7}
                  fill="rgba(127, 29, 29, 0.92)"
                  stroke="#FCA5A5"
                  strokeWidth={2}
                />
                <text x={0} y={6} textAnchor="middle" fill="#FEF2F2" fontSize={20} fontWeight={900} fontFamily={V5_FONTS.mono}>
                  {spec.encirclement.label}
                </text>
              </g>
            )}
          </g>
        )}

        {/* Animated Tactical Maneuver Arrows */}
        {(spec.arrows || []).map((arr, aIdx) => {
          const dly = arr.delayFrames ?? 8 + aIdx * 8;
          const draw = interpolate(frame, [dly, dly + 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const curX2 = arr.from[0] + (arr.to[0] - arr.from[0]) * draw;
          const curY2 = arr.from[1] + (arr.to[1] - arr.from[1]) * draw;
          const col = arr.color || "#F59E0B";
          const isRed = col.toLowerCase().includes("ef") || col.toLowerCase().includes("dc");
          const lblW = arr.label ? Math.max(150, arr.label.length * 12.6 + 26) : 150;
          return (
            <g key={`bfa-${aIdx}`} opacity={draw > 0.02 ? 1 : 0}>
              <line
                x1={arr.from[0]}
                y1={arr.from[1]}
                x2={curX2}
                y2={curY2}
                stroke={col}
                strokeWidth={7}
                strokeDasharray={arr.dashed ? "14 10" : undefined}
                strokeLinecap="round"
                markerEnd={draw > 0.78 ? (isRed ? "url(#bf-arrow-head-red)" : "url(#bf-arrow-head-gold)") : undefined}
              />
              {arr.label && draw > 0.55 && (
                <g transform={`translate(${(arr.from[0] + arr.to[0]) / 2}, ${(arr.from[1] + arr.to[1]) / 2 - 28})`}>
                  <rect x={-lblW / 2} y={-19} width={lblW} height={34} rx={6} fill="rgba(10, 8, 6, 0.94)" stroke={col} strokeWidth={2.2} />
                  <text x={0} y={6} textAnchor="middle" fill="#FAF6EE" fontSize={18} fontWeight={900} fontFamily={V5_FONTS.mono}>
                    {arr.label}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Animated Multi-Phase Military Unit Blocks (Kings & Generals Style — Mobile-Readable Pills!) */}
        {spec.blocks.map((blk, bIdx) => {
          const st = interpBlock(blk.keyframes, tNorm);
          const isAlly = blk.faction === "ally";
          const fill = isAlly ? "#D97706" : "#B91C1C";
          const stroke = isAlly ? "#FEF3C7" : "#FECACA";
          const bw = st.width ?? blk.width ?? 132;
          const bh = blk.height ?? 42;
          const crv = st.curve ?? 0;
          const pathD =
            Math.abs(crv) > 2
              ? `M ${-bw / 2} ${-bh / 2} Q 0 ${-bh / 2 + crv} ${bw / 2} ${-bh / 2} L ${bw / 2} ${bh / 2} Q 0 ${bh / 2 + crv} ${-bw / 2} ${bh / 2} Z`
              : `M ${-bw / 2} ${-bh / 2} L ${bw / 2} ${-bh / 2} L ${bw / 2} ${bh / 2} L ${-bw / 2} ${bh / 2} Z`;
          const pillW = Math.max(152, Math.max(blk.label.length * 12.2, (blk.strength || "").length * 10.5) + 28);
          const pillH = blk.strength ? 56 : 34;

          return (
            <g key={`blk-${bIdx}`} transform={`translate(${st.x}, ${st.y})`}>
              <g transform={`rotate(${st.rot})`} filter="url(#bf-shadow)">
                <path d={pathD} fill={fill} stroke={stroke} strokeWidth={3.4} strokeLinejoin="round" />
                {blk.unitType === "cavalry" ? (
                  <line x1={-bw / 2 + 10} y1={bh / 2 - 6} x2={bw / 2 - 10} y2={-bh / 2 + 6} stroke={stroke} strokeWidth={3.2} />
                ) : blk.unitType === "ambush" || blk.unitType === "archers" ? (
                  <path d={`M ${-bw * 0.25} 9 L 0 -9 L ${bw * 0.25} 9`} fill="none" stroke={stroke} strokeWidth={3.4} strokeLinecap="round" />
                ) : (
                  <>
                    <line x1={-bw * 0.35} y1={-bh * 0.32} x2={bw * 0.35} y2={bh * 0.32} stroke={stroke} strokeWidth={2.4} strokeOpacity={0.9} />
                    <line x1={-bw * 0.35} y1={bh * 0.32} x2={bw * 0.35} y2={-bh * 0.32} stroke={stroke} strokeWidth={2.4} strokeOpacity={0.9} />
                  </>
                )}
              </g>
              {/* Crisp Dark Pill Backdrop for Instant Mobile Legibility */}
              <g transform={`translate(0, ${bh / 2 + 12})`}>
                <rect x={-pillW / 2} y={0} width={pillW} height={pillH} rx={8} fill="rgba(10, 8, 6, 0.90)" stroke={fill} strokeWidth={2.2} />
                <text
                  x={0}
                  y={24}
                  textAnchor="middle"
                  fill="#FAF6EE"
                  fontSize={20}
                  fontWeight={900}
                  fontFamily={V5_FONTS.sans}
                >
                  {blk.label}
                </text>
                {blk.strength && (
                  <text
                    x={0}
                    y={47}
                    textAnchor="middle"
                    fill={isAlly ? "#FCD34D" : "#FCA5A5"}
                    fontSize={16.5}
                    fontWeight={800}
                    fontFamily={V5_FONTS.mono}
                  >
                    {blk.strength}
                  </text>
                )}
              </g>
            </g>
          );
        })}

        {/* Clash Shockwaves */}
        {(spec.clashes || []).map((cl, idx) => {
          const dly = cl.delayFrames ?? 20 + idx * 10;
          const clIn = spring({ frame: Math.max(0, frame - dly), fps, config: { damping: 10, stiffness: 130 } });
          const pulse = 24 + ((Math.max(0, frame - dly) % 34) / 34) * 32;
          const clW = cl.label ? Math.max(166, cl.label.length * 13 + 28) : 166;
          return (
            <g key={`bfc-${idx}`} transform={`translate(${cl.x}, ${cl.y})`} opacity={clIn}>
              <circle cx={0} cy={0} r={pulse} fill="none" stroke="#F59E0B" strokeWidth={3.2} strokeOpacity={0.7} />
              <circle cx={0} cy={0} r={22} fill="#DC2626" stroke="#FDE68A" strokeWidth={3.2} />
              <path d="M -9 -9 L 9 9 M -9 9 L 9 -9" stroke="#FFFFFF" strokeWidth={3.6} strokeLinecap="round" />
              {cl.label && (
                <g transform="translate(0, -48)">
                  <rect x={-clW / 2} y={-20} width={clW} height={36} rx={8} fill="#991B1B" stroke="#FDE68A" strokeWidth={2.4} />
                  <text x={0} y={6} textAnchor="middle" fill="#FEF3C7" fontSize={20} fontWeight={900} fontFamily={V5_FONTS.mono}>
                    {cl.label}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Top Sector Stamp + Animated Live Casualty / Force Ticker (Big Mobile Legibility!) */}
      {spec.forceTicker && (
        <div
          style={{
            position: "absolute",
            left: compact ? 32 : 56,
            right: compact ? 32 : 56,
            top: compact ? 304 : 124,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: compact ? "14px 22px" : "12px 22px",
            borderRadius: 12,
            backgroundColor: "rgba(10, 12, 16, 0.90)",
            border: `2px solid ${isVn ? "rgba(229,152,36,0.62)" : "rgba(212,175,55,0.62)"}`,
            boxShadow: "0 10px 26px rgba(0,0,0,0.6)",
            zIndex: 14,
          }}
        >
          <div>
            <div style={{ fontFamily: V5_FONTS.mono, fontSize: compact ? 18 : 15, fontWeight: 900, color: "#FCD34D" }}>
              {spec.forceTicker.allyName}
            </div>
            <div style={{ fontFamily: V5_FONTS.mono, fontSize: compact ? 38 : 30, fontWeight: 900, color: "#FEF3C7", lineHeight: 1.05, fontVariantNumeric: "tabular-nums" }}>
              {Math.round(interpolate(tNorm, [0, 1], [spec.forceTicker.allyStart, spec.forceTicker.allyEnd])).toLocaleString("en-US")}
              {spec.forceTicker.unit || ""}
            </div>
          </div>
          {!compact && (
            <div style={{ fontFamily: V5_FONTS.mono, fontSize: 16, fontWeight: 900, color: "#E2E8F0", letterSpacing: 1.4 }}>
              {spec.sectorTitle || "TACTICAL LEDGER"}
            </div>
          )}
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: V5_FONTS.mono, fontSize: compact ? 18 : 15, fontWeight: 900, color: "#FCA5A5" }}>
              {spec.forceTicker.enemyName}
            </div>
            <div style={{ fontFamily: V5_FONTS.mono, fontSize: compact ? 38 : 30, fontWeight: 900, color: "#F87171", lineHeight: 1.05, fontVariantNumeric: "tabular-nums" }}>
              {Math.round(interpolate(tNorm, [0.15, 0.95], [spec.forceTicker.enemyStart, spec.forceTicker.enemyEnd], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })).toLocaleString("en-US")}
              {spec.forceTicker.unit || ""}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Full-Bleed Historical War Room Map & Animated Kings-and-Generals Battlefield Engine (v8).
 */
export const TacticalBattleV5: React.FC<TacticalBattleV5Props> = ({
  styleMode = "vietnam_lacquer",
  projection = "vietnam",
  fromCenter,
  center,
  fromScale,
  scale,
  highlightIsoCodes = ["704"],
  dangerIsoCodes = [],
  pins = [],
  routes = [],
  zones = [],
  formations = [],
  clashes = [],
  units = [],
  phases = [],
  battlefield,
  reliefMap,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isVn = styleMode === "vietnam_lacquer";

  const mergedPins: GeoPinV5[] = [
    ...pins,
    ...units.map((u) => ({
      label: u.name,
      lon: u.lon,
      lat: u.lat,
      tag: u.strength,
      isDanger: u.faction === "enemy",
    })),
  ];

  const barEnter = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 20, stiffness: 80 } });

  return (
    <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", fontFamily: V5_FONTS.sans }}>
      {battlefield ? (
        <TacticalBattlefieldDiagramV8 spec={battlefield} isVn={isVn} compact={compact} />
      ) : (
        <GeoMapV5
          stylePreset={isVn ? "lacquer_history" : "dark_intel"}
          projection={projection}
          fromCenter={fromCenter}
          center={center}
          fromScale={fromScale}
          scale={scale}
          highlightIsoCodes={highlightIsoCodes}
          dangerIsoCodes={dangerIsoCodes}
          pins={mergedPins}
          routes={routes}
          zones={zones}
          formations={formations}
          clashes={clashes}
          reliefMap={reliefMap}
          showVietnamIslands={isVn}
          compact={compact}
        />
      )}

      {/* Crisp High-Contrast Campaign Phase Timeline (Mobile-Readable, Zero Overlap with Subtitles!) */}
      {phases.length > 0 && (
        <div
          style={{
            position: "absolute",
            left: compact ? 34 : 68,
            right: compact ? (isVn ? 236 : 34) : 320,
            bottom: compact ? 318 : 124,
            display: "flex",
            gap: 14,
            padding: "12px 16px",
            borderRadius: 12,
            backgroundColor: "rgba(10, 8, 6, 0.84)",
            border: "1.5px solid rgba(229, 152, 36, 0.36)",
            opacity: barEnter,
            transform: `translateY(${interpolate(barEnter, [0, 1], [12, 0])}px)`,
            zIndex: 12,
          }}
        >
          {phases.map((ph, idx) => (
            <div
              key={idx}
              style={{
                flex: 1,
                borderTop: `4px solid ${ph.active ? "#F59E0B" : "rgba(255,248,232,0.28)"}`,
                paddingTop: 8,
                opacity: ph.active ? 1 : 0.65,
              }}
            >
              <div
                style={{
                  fontFamily: V5_FONTS.mono,
                  fontSize: compact ? 17 : 15,
                  fontWeight: 900,
                  letterSpacing: 1.0,
                  color: ph.active ? "#FCD34D" : "#E5DCCB",
                }}
              >
                {ph.timeTag}
              </div>
              <div
                style={{
                  fontFamily: V5_FONTS.sans,
                  fontSize: compact ? 20 : 18,
                  fontWeight: 800,
                  color: "#FAF6EE",
                  marginTop: 3,
                  lineHeight: 1.2,
                }}
              >
                {ph.label}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
