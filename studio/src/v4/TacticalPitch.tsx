import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";
import { ChannelTheme } from "./channelThemes";

export interface PitchPlayer {
  number: number;
  label?: string;
  team: "home" | "away";
  x: number; // 0..100 (pitch percentage)
  y: number; // 0..100
  endX?: number;
  endY?: number;
}

export interface PitchArrow {
  from: [number, number]; // 0..100
  to: [number, number];
  dashed?: boolean;
  label?: string;
}

export interface TacticalPitchProps {
  theme: ChannelTheme;
  matchTitle?: string;
  formation?: string;
  players?: PitchPlayer[];
  arrows?: PitchArrow[];
  homeXg?: number;
  awayXg?: number;
  possessionHome?: number;
  statNote?: string;
  compact?: boolean;
}

const DEFAULT_PLAYERS: PitchPlayer[] = [
  { number: 1, team: "home", x: 10, y: 50 },
  { number: 4, team: "home", x: 30, y: 32, endX: 36, endY: 28 },
  { number: 6, team: "home", x: 44, y: 52, endX: 54, endY: 46 },
  { number: 8, team: "home", x: 56, y: 30, endX: 70, endY: 24 },
  { number: 10, label: "PLAYMAKER", team: "home", x: 58, y: 66, endX: 74, endY: 54 },
  { number: 9, label: "STRIKER", team: "home", x: 72, y: 46, endX: 86, endY: 44 },
  { number: 5, team: "away", x: 74, y: 34, endX: 78, endY: 36 },
  { number: 2, team: "away", x: 76, y: 62, endX: 80, endY: 58 },
  { number: 16, team: "away", x: 60, y: 48, endX: 64, endY: 46 },
];

const DEFAULT_ARROWS: PitchArrow[] = [
  { from: [44, 52], to: [70, 24], dashed: false, label: "HALF-SPACE" },
  { from: [70, 24], to: [86, 44], dashed: true, label: "CUT-BACK" },
  { from: [58, 66], to: [74, 54], dashed: false },
];

export const TacticalPitch: React.FC<TacticalPitchProps> = ({
  theme,
  matchTitle = "PHÁ VỠ KHỐI LOW-BLOCK 4-4-2",
  formation = "3-2-5 BUILD-UP",
  players = DEFAULT_PLAYERS,
  arrows = DEFAULT_ARROWS,
  homeXg = 2.48,
  awayXg = 0.64,
  possessionHome = 64,
  statNote = "xG +1.84 · 14 BOX ENTRIES",
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const moveProgress = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 18, stiffness: 55 },
  });

  const arrowProgress = interpolate(frame, [14, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const pitchW = 900;
  const pitchH = 560;
  const pad = 36;
  const innerW = pitchW - pad * 2;
  const innerH = pitchH - pad * 2;

  const toPx = (xPct: number, yPct: number): [number, number] => [
    pad + (xPct / 100) * innerW,
    pad + (yPct / 100) * innerH,
  ];

  const neon = theme.accent || "#84CC16";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: compact ? "20px 18px" : "24px 28px",
        backgroundColor: "#043A2C",
        borderRadius: 24,
        border: `1.5px solid ${theme.border}`,
        fontFamily: FONT_FAMILY,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Top tactical banner */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: neon, textTransform: "uppercase" }}>
            SA BÀN 90' · {formation}
          </div>
          <div style={{ fontSize: compact ? 22 : 26, fontWeight: 800, color: "#F0FDF4", marginTop: 2 }}>
            {matchTitle}
          </div>
        </div>
        <div
          style={{
            padding: "6px 14px",
            borderRadius: 999,
            backgroundColor: "rgba(132, 204, 22, 0.16)",
            border: `1.5px solid ${neon}`,
            color: neon,
            fontSize: 13,
            fontWeight: 800,
          }}
        >
          LIVE TACTICS
        </div>
      </div>

      {/* 2D Football Pitch SVG */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg viewBox={`0 0 ${pitchW} ${pitchH}`} style={{ width: "100%", height: "100%", borderRadius: 16 }}>
          <defs>
            <marker
              id="pitch-neon-arrow"
              viewBox="0 0 12 12"
              refX={9}
              refY={6}
              markerWidth={8}
              markerHeight={8}
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 11 6 L 0 11 z" fill={neon} />
            </marker>
          </defs>

          {/* Pitch turf base (#064E3B) with mowed grass stripes */}
          <rect x={0} y={0} width={pitchW} height={pitchH} fill="#064E3B" rx={14} />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) =>
            i % 2 === 0 ? (
              <rect
                key={`stripe-${i}`}
                x={pad + (innerW / 10) * i}
                y={pad}
                width={innerW / 10}
                height={innerH}
                fill="rgba(255,255,255,0.035)"
              />
            ) : null
          )}

          {/* Half-space tactical highlight zone */}
          <rect
            x={pad + innerW * 0.62}
            y={pad + innerH * 0.14}
            width={innerW * 0.24}
            height={innerH * 0.34}
            rx={12}
            fill={neon}
            fillOpacity={0.12 * moveProgress}
            stroke={neon}
            strokeOpacity={0.55 * moveProgress}
            strokeDasharray="6 6"
            strokeWidth={2}
          />

          {/* Crisp white pitch markings */}
          <g fill="none" stroke="rgba(255,255,255,0.88)" strokeWidth={2.6}>
            {/* Outer touchline */}
            <rect x={pad} y={pad} width={innerW} height={innerH} />
            {/* Halfway line & center circle */}
            <line x1={pitchW / 2} y1={pad} x2={pitchW / 2} y2={pitchH - pad} />
            <circle cx={pitchW / 2} cy={pitchH / 2} r={66} />
            <circle cx={pitchW / 2} cy={pitchH / 2} r={4} fill="#FFFFFF" />
            {/* Left penalty box */}
            <rect x={pad} y={pitchH / 2 - 125} width={128} height={250} />
            <rect x={pad} y={pitchH / 2 - 58} width={46} height={116} />
            {/* Right penalty box */}
            <rect x={pitchW - pad - 128} y={pitchH / 2 - 125} width={128} height={250} />
            <rect x={pitchW - pad - 46} y={pitchH / 2 - 58} width={46} height={116} />
          </g>

          {/* Neon tactical passing lanes / arrows */}
          {arrows.map((arr, idx) => {
            const [x1, y1] = toPx(arr.from[0], arr.from[1]);
            const [x2, y2] = toPx(arr.to[0], arr.to[1]);
            const len = Math.hypot(x2 - x1, y2 - y1);
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2 - 12;

            return (
              <g key={`arr-${idx}`}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={neon}
                  strokeWidth={4.2}
                  strokeLinecap="round"
                  strokeDasharray={arr.dashed ? "10 8" : `${len}`}
                  strokeDashoffset={arr.dashed ? (1 - arrowProgress) * 90 : len * (1 - arrowProgress)}
                  markerEnd={arrowProgress > 0.85 ? "url(#pitch-neon-arrow)" : undefined}
                />
                {arr.label && arrowProgress > 0.6 && (
                  <g transform={`translate(${mx}, ${my})`} opacity={interpolate(arrowProgress, [0.6, 1], [0, 1])}>
                    <rect x={-48} y={-12} width={96} height={20} rx={5} fill="#022C22" stroke={neon} strokeWidth={1.2} />
                    <text x={0} y={2} textAnchor="middle" fill={neon} fontSize={10} fontWeight={800}>
                      {arr.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Animated player tokens */}
          {players.map((p, idx) => {
            const curX = interpolate(moveProgress, [0, 1], [p.x, p.endX ?? p.x]);
            const curY = interpolate(moveProgress, [0, 1], [p.y, p.endY ?? p.y]);
            const [px, py] = toPx(curX, curY);
            const isHome = p.team === "home";

            return (
              <g key={`p-${p.team}-${p.number}-${idx}`} transform={`translate(${px}, ${py})`}>
                <circle cx={0} cy={4} r={19} fill="rgba(0,0,0,0.35)" />
                <circle
                  cx={0}
                  cy={0}
                  r={18}
                  fill={isHome ? neon : "#F8FAFC"}
                  stroke={isHome ? "#022C22" : "#EF4444"}
                  strokeWidth={3}
                />
                <text
                  x={0}
                  y={5}
                  textAnchor="middle"
                  fill={isHome ? "#022C22" : "#0F172A"}
                  fontSize={14}
                  fontWeight={800}
                >
                  {p.number}
                </text>
                {p.label && (
                  <text
                    x={0}
                    y={32}
                    textAnchor="middle"
                    fill="#F0FDF4"
                    fontSize={11}
                    fontWeight={800}
                    letterSpacing={0.8}
                  >
                    {p.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom xG & Possession Stat Overlay Bar */}
      <div
        style={{
          marginTop: 12,
          padding: "12px 18px",
          borderRadius: 14,
          backgroundColor: "rgba(2, 44, 34, 0.9)",
          border: `1px solid ${theme.border}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: theme.textMuted }}>xG</span>
          <span style={{ fontSize: 22, fontWeight: 800, color: neon }}>
            {(homeXg * moveProgress).toFixed(2)}
          </span>
          <span style={{ fontSize: 14, fontWeight: 700, color: theme.textMuted }}>vs</span>
          <span style={{ fontSize: 20, fontWeight: 800, color: "#F8FAFC" }}>
            {(awayXg * moveProgress).toFixed(2)}
          </span>
        </div>

        {/* Possession bar */}
        <div style={{ flex: 1, maxWidth: 280 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>
            <span style={{ color: neon }}>POSSESSION {possessionHome}%</span>
            <span style={{ color: "#CBD5E1" }}>{100 - possessionHome}%</span>
          </div>
          <div style={{ height: 8, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.16)", overflow: "hidden", display: "flex" }}>
            <div style={{ width: `${possessionHome * moveProgress}%`, backgroundColor: neon, height: "100%" }} />
          </div>
        </div>

        <div style={{ fontSize: 13, fontWeight: 800, color: neon, letterSpacing: 0.6 }}>
          {statNote}
        </div>
      </div>
    </div>
  );
};
