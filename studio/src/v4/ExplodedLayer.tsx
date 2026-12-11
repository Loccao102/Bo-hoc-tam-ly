import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";
import { ChannelTheme } from "./channelThemes";

export interface ProductLayerSpec {
  name: string;
  material: string;
  spec: string;
  costLabel?: string;
  color?: string;
}

export interface ExplodedLayerProps {
  theme: ChannelTheme;
  productName?: string;
  productSubtitle?: string;
  layers?: ProductLayerSpec[];
  compact?: boolean;
}

const DEFAULT_LAYERS: ProductLayerSpec[] = [
  {
    name: "Sapphire Top Glass",
    material: "Synthetic Al2O3 · 2.1mm",
    spec: "9 Mohs scratch resistance",
    costLabel: "$18",
    color: "#38BDF8",
  },
  {
    name: "Titanium Grade-5 Bezel",
    material: "CNC Ti-6Al-4V",
    spec: "PVD brushed finish",
    costLabel: "$34",
    color: "#94A3B8",
  },
  {
    name: "Micro-OLED Driver Board",
    material: "6-Layer Rigid-Flex PCB",
    spec: "4nm SoC + PMIC",
    costLabel: "$62",
    color: "#06B6D4",
  },
  {
    name: "Solid-State Cell",
    material: "Li-CoO2 · 420mAh",
    spec: "High-density pouch",
    costLabel: "$9",
    color: "#22D3EE",
  },
  {
    name: "Forged Chassis Base",
    material: "316L Stainless Back",
    spec: "IP68 laser-welded seal",
    costLabel: "$14",
    color: "#64748B",
  },
];

export const ExplodedLayer: React.FC<ExplodedLayerProps> = ({
  theme,
  productName = "TEARDOWN SCHEMATIC",
  productSubtitle = "EXPLODED BILL OF MATERIALS",
  layers = DEFAULT_LAYERS,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = layers.length > 0 ? layers.slice(0, 6) : DEFAULT_LAYERS;
  const count = items.length;

  const explodeProgress = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 75, mass: 1.1 },
  });

  const floatPhase = Math.sin(frame * 0.06) * 4;
  const vbW = 900;
  const vbH = compact ? 760 : 720;
  const centerX = 330;
  const startY = compact ? 150 : 145;
  const collapsedGap = 18;
  const expandedGap = Math.min(108, Math.floor(460 / Math.max(count, 1)));

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: compact ? "24px 20px" : "28px 32px",
        background: `radial-gradient(circle at 32% 45%, ${theme.bgSecondary} 0%, ${theme.bg} 78%)`,
        borderRadius: 24,
        border: `1.5px solid ${theme.border}`,
        position: "relative",
        overflow: "hidden",
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Technical blueprint grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${theme.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${theme.gridColor} 1px, transparent 1px)`,
          backgroundSize: "36px 36px",
          pointerEvents: "none",
        }}
      />

      {/* Header */}
      <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: 2.2,
              color: theme.accent,
              textTransform: "uppercase",
            }}
          >
            {productSubtitle}
          </div>
          <div
            style={{
              fontSize: compact ? 26 : 30,
              fontWeight: 800,
              color: theme.text,
              marginTop: 4,
            }}
          >
            {productName}
          </div>
        </div>
        <div
          style={{
            padding: "6px 14px",
            borderRadius: 999,
            border: `1px solid ${theme.accent}`,
            color: theme.accent,
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: 1.4,
            backgroundColor: "rgba(6, 182, 212, 0.1)",
          }}
        >
          {count} LAYERS
        </div>
      </div>

      {/* Isometric Exploded SVG */}
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          zIndex: 2,
          overflow: "visible",
        }}
      >
        <defs>
          <linearGradient id="layer-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Central vertical alignment axis */}
        <line
          x1={centerX}
          y1={startY - 35}
          x2={centerX}
          y2={startY + (count - 1) * expandedGap + 70}
          stroke={theme.accent}
          strokeWidth={1.6}
          strokeDasharray="6 6"
          opacity={0.45 * explodeProgress}
        />

        {/* Render bottom-to-top so upper layers overlap naturally */}
        {[...items].reverse().map((layer, revIdx) => {
          const idx = count - 1 - revIdx;
          const layerDelay = idx * 4;
          const itemSpring = spring({
            frame: Math.max(0, frame - layerDelay),
            fps,
            config: { damping: 15, stiffness: 90 },
          });

          const y =
            startY +
            idx * interpolate(explodeProgress, [0, 1], [collapsedGap, expandedGap]) +
            floatPhase * (1 - idx * 0.12);

          const layerColor = layer.color || theme.accent;
          const rx = 165 - idx * 4;
          const ry = 54;
          const thickness = 16;

          const calloutStartX = centerX + rx * 0.72;
          const calloutMidX = centerX + 215;
          const calloutEndX = centerX + 255;
          const labelOpacity = interpolate(itemSpring, [0.35, 1], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          return (
            <g key={`${layer.name}-${idx}`} opacity={interpolate(itemSpring, [0, 0.2], [0, 1], { extrapolateRight: "clamp" })}>
              {/* Layer 3D extruded slab (isometric diamond/rounded plate) */}
              <g transform={`translate(${centerX}, ${y})`}>
                {/* Drop shadow */}
                <path
                  d={`M 0 ${-ry + 10} L ${rx} 10 L 0 ${ry + 10} L ${-rx} 10 Z`}
                  fill="rgba(0,0,0,0.34)"
                />
                {/* Extruded side wall */}
                <path
                  d={`M ${-rx} 0 L 0 ${ry} L ${rx} 0 L ${rx} ${thickness} L 0 ${ry + thickness} L ${-rx} ${thickness} Z`}
                  fill={layerColor}
                  fillOpacity={0.38}
                  stroke={layerColor}
                  strokeWidth={2}
                />
                {/* Top face */}
                <path
                  d={`M 0 ${-ry} L ${rx} 0 L 0 ${ry} L ${-rx} 0 Z`}
                  fill={theme.surface}
                  stroke={layerColor}
                  strokeWidth={2.4}
                />
                <path
                  d={`M 0 ${-ry} L ${rx} 0 L 0 ${ry} L ${-rx} 0 Z`}
                  fill={layerColor}
                  fillOpacity={0.18}
                />
                <path
                  d={`M 0 ${-ry} L ${rx} 0 L 0 ${ry} L ${-rx} 0 Z`}
                  fill="url(#layer-sheen)"
                />
                {/* Inner micro-circuit / material detail lines */}
                <path
                  d={`M 0 ${-ry * 0.52} L ${rx * 0.52} 0 L 0 ${ry * 0.52} L ${-rx * 0.52} 0 Z`}
                  fill="none"
                  stroke={layerColor}
                  strokeWidth={1.4}
                  strokeDasharray="4 4"
                  opacity={0.75}
                />
                {/* Layer index chip */}
                <circle cx={-rx * 0.55} cy={0} r={14} fill={layerColor} />
                <text
                  x={-rx * 0.55}
                  y={5}
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize={13}
                  fontWeight={800}
                >
                  0{idx + 1}
                </text>
              </g>

              {/* Leader callout line & spec card */}
              <g opacity={labelOpacity}>
                <circle cx={calloutStartX} cy={y} r={5} fill={layerColor} />
                <polyline
                  points={`${calloutStartX},${y} ${calloutMidX},${y - 8} ${calloutEndX},${y - 8}`}
                  fill="none"
                  stroke={layerColor}
                  strokeWidth={2}
                />
                <g transform={`translate(${calloutEndX + 10}, ${y - 34})`}>
                  <rect
                    x={0}
                    y={0}
                    width={295}
                    height={56}
                    rx={10}
                    fill={theme.surface}
                    fillOpacity={0.92}
                    stroke={layerColor}
                    strokeOpacity={0.55}
                    strokeWidth={1.5}
                  />
                  <text x={14} y={22} fill={theme.text} fontSize={16} fontWeight={800}>
                    {layer.name}
                  </text>
                  <text x={14} y={42} fill={theme.textMuted} fontSize={13} fontWeight={600}>
                    {layer.material} · {layer.spec}
                  </text>
                  {layer.costLabel && (
                    <g transform="translate(232, 10)">
                      <rect x={0} y={0} width={52} height={22} rx={6} fill={layerColor} fillOpacity={0.2} />
                      <text x={26} y={15} textAnchor="middle" fill={layerColor} fontSize={12} fontWeight={800}>
                        {layer.costLabel}
                      </text>
                    </g>
                  )}
                </g>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
