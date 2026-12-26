import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export type StagePreset = "binh_than_dock" | "vu_dai_village" | "atlas_studio";

export interface CameraTarget {
  cx: number;
  cy: number;
  zoom: number;
  shake?: number;
}

/** Layered hand-drawn OverSimplified-inspired 2D cartoon stage */
export const CartoonStageBackdrop: React.FC<{
  preset: StagePreset;
  width: number;
  height: number;
  floorY: number;
}> = ({ preset, width, height, floorY }) => {
  const frame = useCurrentFrame();
  const cloudShift = (frame * 0.35) % (width + 420);

  if (preset === "binh_than_dock") {
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="bt-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE6B8" />
            <stop offset="48%" stopColor="#F5C38A" />
            <stop offset="100%" stopColor="#E6A16E" />
          </linearGradient>
          <linearGradient id="bt-river" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5D8C93" />
            <stop offset="100%" stopColor="#355F67" />
          </linearGradient>
        </defs>
        <rect x={-420} y={-240} width={width + 840} height={height + 480} fill="url(#bt-sky)" />
        {/* Warm sun disc */}
        <circle cx={width * 0.72} cy={height * 0.24} r={height * 0.085} fill="#FEF3C7" opacity={0.85} />
        <circle cx={width * 0.72} cy={height * 0.24} r={height * 0.115} fill="#FEF3C7" opacity={0.25} />

        {/* Stylized drifting cartoon clouds */}
        {[0, 1, 2].map((i) => {
          const cx = ((cloudShift + i * 480) % (width + 420)) - 210;
          const cy = height * (0.12 + i * 0.07);
          return (
            <g key={i} transform={`translate(${cx}, ${cy})`} opacity={0.75}>
              <path
                d="M -60 12 Q -55 -20 -18 -14 Q -2 -34 26 -16 Q 58 -16 62 12 Z"
                fill="#FFF8EB"
                stroke="#3A2820"
                strokeOpacity={0.22}
                strokeWidth={3}
              />
            </g>
          );
        })}

        {/* Distant karst mountains (Chí Linh / Lục Đầu vibes) */}
        <path
          d={`M -40 ${floorY - 190} Q ${width * 0.14} ${floorY - 400} ${width * 0.28} ${floorY - 220} Q ${width * 0.45} ${floorY - 360} ${width * 0.65} ${floorY - 210} Q ${width * 0.85} ${floorY - 420} ${width + 40} ${floorY - 200} L ${width + 40} ${floorY} L -40 ${floorY} Z`}
          fill="#B98A68"
          opacity={0.55}
        />
        <path
          d={`M -40 ${floorY - 150} Q ${width * 0.22} ${floorY - 290} ${width * 0.42} ${floorY - 160} Q ${width * 0.7} ${floorY - 310} ${width + 40} ${floorY - 155} L ${width + 40} ${floorY} L -40 ${floorY} Z`}
          fill="#7D624F"
          opacity={0.55}
        />

        {/* Shimmering Lục Đầu River */}
        <rect x={-420} y={floorY - 140} width={width + 840} height={160} fill="url(#bt-river)" />
        {[0, 1, 2, 3, 4].map((i) => {
          const rx = ((i * 290 + frame * 0.9) % (width + 180)) - 90;
          const ry = floorY - 108 + i * 21;
          return <line key={i} x1={rx} y1={ry} x2={rx + 96} y2={ry} stroke="#E0F2FE" strokeOpacity={0.35} strokeWidth={4} strokeLinecap="round" />;
        })}

        {/* Grand royal Trần dynasty pagoda pavilion & dragon-prow war junk on Lục Đầu river */}
        <g transform={`translate(${width * 0.77}, ${floorY - 220}) scale(0.95)`}>
          {/* Tiered sweeping curved pagoda roof */}
          <path d="M -150 -48 Q -40 -76 0 -116 Q 40 -76 150 -48 L 122 -32 L -122 -32 Z" fill="#7F1D1D" stroke="#1C1511" strokeWidth={5} strokeLinejoin="round" />
          <path d="M -112 -86 Q 0 -150 112 -86 L 86 -72 L -86 -72 Z" fill="#991B1B" stroke="#1C1511" strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M -150 -48 Q -162 -60 -154 -68 M 150 -48 Q 162 -60 154 -68" fill="none" stroke="#D97706" strokeWidth={4.5} strokeLinecap="round" />
          <rect x={-102} y={-32} width={204} height={58} fill="#451A03" stroke="#1C1511" strokeWidth={4.5} />
          <rect x={-82} y={-24} width={164} height={42} fill="#F59E0B" opacity={0.34} />
          {/* Tall fluttering Trần battle pennant */}
          <line x1={0} y1={-114} x2={0} y2={-184} stroke="#1C1511" strokeWidth={5} />
          <path d={`M 0 -182 L 48 ${-166 + Math.sin(frame * 0.2) * 5} L 0 -148 Z`} fill="#DC2626" stroke="#1C1511" strokeWidth={3.5} strokeLinejoin="round" />
        </g>

        {/* Anchored Đại Việt dragon-prow wooden war boat bobbing on the river */}
        <g transform={`translate(${width * 0.26}, ${floorY - 96 + Math.sin(frame * 0.08) * 4}) scale(0.9)`}>
          <path d="M -126 -14 L -102 22 L 96 22 L 136 -30 L 122 -36 L 88 2 L -96 2 Z" fill="#5C3116" stroke="#1C1511" strokeWidth={5} strokeLinejoin="round" />
          <line x1={-10} y1={2} x2={-10} y2={-126} stroke="#1C1511" strokeWidth={6} />
          <path d={`M -6 -116 Q ${58 + Math.sin(frame * 0.1) * 6} -72 -6 -22 Z`} fill="#B91C1C" stroke="#1C1511" strokeWidth={4.2} strokeLinejoin="round" />
          <path d="M -6 -116 Q 28 -72 -6 -22" fill="none" stroke="#F59E0B" strokeWidth={3} />
          {/* Cute carved dragon figurehead curve */}
          <circle cx={128} cy={-24} r={5} fill="#FEF08A" />
        </g>

        {/* Wooden Binh Than Dock Floor */}
        <rect x={-420} y={floorY - 14} width={width + 840} height={height - floorY + 420} fill="#8C5A37" stroke="#1C1511" strokeWidth={6} />
        <rect x={-420} y={floorY - 14} width={width + 840} height={24} fill="#A97049" />
        {/* Plank lines */}
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={i} x1={i * 120 - 80} y1={floorY + 10} x2={i * 120 - 130} y2={height + 120} stroke="#1C1511" strokeOpacity={0.26} strokeWidth={4} />
        ))}
        {/* Wooden dock posts with coiled mooring rope */}
        {[width * 0.08, width * 0.92].map((px, idx) => (
          <g key={idx}>
            <rect x={px - 20} y={floorY - 120} width={40} height={126} rx={8} fill="#6B4226" stroke="#1C1511" strokeWidth={5} />
            <ellipse cx={px} cy={floorY - 118} rx={20} ry={7} fill="#9C6644" stroke="#1C1511" strokeWidth={3.5} />
            <path d={`M ${px - 22} ${floorY - 76} Q ${px} ${floorY - 68} ${px + 22} ${floorY - 76}`} fill="none" stroke="#EAB308" strokeWidth={5} strokeLinecap="round" />
            <path d={`M ${px - 22} ${floorY - 64} Q ${px} ${floorY - 56} ${px + 22} ${floorY - 64}`} fill="none" stroke="#CA8A04" strokeWidth={5} strokeLinecap="round" />
          </g>
        ))}
      </svg>
    );
  }

  if (preset === "vu_dai_village") {
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="vd-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F4ECD8" />
            <stop offset="100%" stopColor="#E4D2AF" />
          </linearGradient>
        </defs>
        <rect x={-420} y={-240} width={width + 840} height={height + 480} fill="url(#vd-sky)" />
        {/* Distant thatched village cottage */}
        <g transform={`translate(${width * 0.16}, ${floorY - 6})`}>
          <rect x={-96} y={-88} width={192} height={88} fill="#C89F72" stroke="#1C1511" strokeWidth={4.5} />
          <rect x={-26} y={-62} width={52} height={62} fill="#451A03" stroke="#1C1511" strokeWidth={4} />
          <path d="M -124 -80 Q 0 -178 124 -80 Z" fill="#A16207" stroke="#1C1511" strokeWidth={5} strokeLinejoin="round" />
        </g>

        {/* Iconic Northern Vietnam mossy brick village gate (Cổng làng Vũ Đại!) */}
        <g transform={`translate(${width * 0.5}, ${floorY - 6})`}>
          <rect x={-136} y={-196} width={272} height={196} rx={6} fill="#9A4831" stroke="#1C1511" strokeWidth={5.5} />
          {/* Dark arched gate opening */}
          <path d="M -62 0 L -62 -106 A 62 62 0 0 1 62 -106 L 62 0 Z" fill="#292018" stroke="#1C1511" strokeWidth={5} />
          {/* Layered mossy tiled gate roof */}
          <path d="M -166 -190 Q 0 -266 166 -190 L 146 -170 L -146 -170 Z" fill="#7F1D1D" stroke="#1C1511" strokeWidth={5.5} strokeLinejoin="round" />
          <rect x={-66} y={-188} width={132} height={32} rx={6} fill="#FEF3C7" stroke="#1C1511" strokeWidth={3.5} />
          {/* Stone moss flecks */}
          <path d="M -126 -140 Q -92 -156 -72 -128 Q -98 -110 -126 -120 Z" fill="#3F6212" opacity={0.75} />
        </g>

        {/* Layered leafy bamboo groves + clay water jar (lu nước) */}
        {[width * 0.08, width * 0.88].map((bx, i) => (
          <g key={i} opacity={0.78}>
            <path d={`M ${bx} ${floorY} Q ${bx + (i === 0 ? 28 : -28)} ${floorY - 260} ${bx + (i === 0 ? 52 : -52)} ${floorY - 460}`} fill="none" stroke="#365314" strokeWidth={11} strokeLinecap="round" />
            {[0.45, 0.68, 0.88].map((t, li) => {
              const lx = bx + (i === 0 ? 52 : -52) * t * t;
              const ly = floorY - 460 * t;
              return (
                <g key={li} transform={`translate(${lx}, ${ly})`}>
                  <path d="M 0 0 C 20 -18, 46 -12, 58 0 C 36 6, 16 4, 0 0 Z" fill="#3F6212" stroke="#1C1511" strokeWidth={2} />
                  <path d="M 0 0 C -16 -20, -40 -16, -50 -4 C -30 4, -14 2, 0 0 Z" fill="#4D7C0F" stroke="#1C1511" strokeWidth={2} />
                </g>
              );
            })}
          </g>
        ))}
        {/* Terracotta clay water jar (lu nước sành) */}
        <g transform={`translate(${width * 0.82}, ${floorY - 4})`}>
          <ellipse cx={0} cy={-30} rx={30} ry={34} fill="#7C2D12" stroke="#1C1511" strokeWidth={4.5} />
          <ellipse cx={0} cy={-60} rx={22} ry={7} fill="#9A3412" stroke="#1C1511" strokeWidth={4} />
        </g>

        {/* Courtyard soil */}
        <rect x={-420} y={floorY - 12} width={width + 840} height={height - floorY + 420} fill="#C29F74" stroke="#1C1511" strokeWidth={6} />
      </svg>
    );
  }

  // atlas_studio
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="at-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DBEAFE" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
      </defs>
      <rect x={-420} y={-240} width={width + 840} height={height + 480} fill="url(#at-sky)" />
      {/* Subtle cartography grid */}
      {Array.from({ length: 18 }).map((_, i) => (
        <line key={`v${i}`} x1={i * 120 - 360} y1={-240} x2={i * 120 - 360} y2={floorY} stroke="#0284C7" strokeOpacity={0.08} strokeWidth={2} />
      ))}
      {/* Rolling green map hills */}
      <path d={`M -420 ${floorY - 90} Q ${width * 0.28} ${floorY - 260} ${width * 0.6} ${floorY - 100} Q ${width * 0.85} ${floorY - 230} ${width + 420} ${floorY - 90} L ${width + 420} ${floorY} L -420 ${floorY} Z`} fill="#86EFAC" stroke="#1C1511" strokeOpacity={0.22} strokeWidth={4} />
      {/* Map table ground */}
      <rect x={-420} y={floorY - 12} width={width + 840} height={height - floorY + 420} fill="#E7D8B9" stroke="#1C1511" strokeWidth={6} />
    </svg>
  );
};

/** Manga/comic radial speed lines overlay for punch-in moments */
export const ComicSpeedLines: React.FC<{ opacity?: number; color?: string }> = ({
  opacity = 0.22,
  color = "#1C1511",
}) => {
  const frame = useCurrentFrame();
  const rot = (frame % 3) * 4;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <svg width="100%" height="100%" viewBox="0 0 1080 1920">
        <g transform={`translate(540, 920) rotate(${rot})`}>
          {Array.from({ length: 28 }).map((_, i) => {
            const ang = (i / 28) * Math.PI * 2;
            const r1 = 360 + ((i * 37) % 120);
            const r2 = 1280;
            return (
              <line
                key={i}
                x1={Math.cos(ang) * r1}
                y1={Math.sin(ang) * r1}
                x2={Math.cos(ang) * r2}
                y2={Math.sin(ang) * r2}
                stroke={color}
                strokeWidth={(i % 3 === 0 ? 7 : 3.5)}
                strokeLinecap="round"
              />
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Spiky comic impact starburst behind dramatic reveals */
export const ComicImpactBurst: React.FC<{ x: number; y: number; radius?: number; color?: string; opacity?: number }> = ({
  x,
  y,
  radius = 300,
  color = "#FDE047",
  opacity = 0.9,
}) => {
  const frame = useCurrentFrame();
  const rot = frame * 0.4;
  const pts: string[] = [];
  const spikes = 16;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.62;
    const a = (i / (spikes * 2)) * Math.PI * 2;
    pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot})`} opacity={opacity}>
      <polygon points={pts.join(" ")} fill={color} stroke="#1C1511" strokeWidth={5.5} strokeLinejoin="round" />
    </g>
  );
};

/** Pop-up comic reaction badge ('?!', '!', 'SỐC!') */
export const ReactionPop: React.FC<{ x: number; y: number; text: string; color?: string; scale?: number }> = ({
  x,
  y,
  text,
  color = "#EF4444",
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <text
      x={0}
      y={0}
      textAnchor="middle"
      fontFamily="Be Vietnam Pro, sans-serif"
      fontWeight={900}
      fontSize={68}
      fill={color}
      stroke="#1C1511"
      strokeWidth={11}
      paintOrder="stroke"
    >
      {text}
    </text>
  </g>
);

/** Crisp hand-drawn comic speech bubble with Vietnamese font safety */
export const SpeechBubble: React.FC<{
  x: number;
  y: number;
  text: string;
  speaker?: string;
  tailX?: number;
  maxWidth?: number;
  bg?: string;
  accent?: string;
}> = ({ x, y, text, speaker, maxWidth = 680, bg = "#FFFDF7", accent = "#B91C1C" }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: "translate(-50%, 0)",
      maxWidth,
      width: "max-content",
      backgroundColor: bg,
      border: "5px solid #1C1511",
      borderRadius: 30,
      padding: "20px 30px",
      boxShadow: "0 10px 0 rgba(28, 21, 17, 0.22)",
      fontFamily: "Be Vietnam Pro, sans-serif",
      color: "#1C1511",
    }}
  >
    {speaker && (
      <div
        style={{
          fontSize: 22,
          fontWeight: 900,
          color: accent,
          textTransform: "uppercase",
          letterSpacing: 1.2,
          marginBottom: 6,
        }}
      >
        {speaker}
      </div>
    )}
    <div style={{ fontSize: 33, fontWeight: 800, lineHeight: 1.32, textAlign: "center" }}>{text}</div>
  </div>
);
