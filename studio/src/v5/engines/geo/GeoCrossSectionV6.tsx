import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { V5_FONTS } from "../../fontsV5";

export type GeoCrossSectionPreset =
  | "flood_subsidence"
  | "strait_depth"
  | "river_dam"
  | "mountain_rainshadow";

export type CrossSectionMetric = {
  label: string;
  value: string;
  tone?: "danger" | "sky" | "amber" | "emerald";
};

export interface GeoCrossSectionV6Props {
  preset?: GeoCrossSectionPreset;
  title?: string;
  subtitle?: string;
  leftElevationLabel?: string;
  rightElevationLabel?: string;
  sinkRateLabel?: string;
  undergroundLabel?: string;
  waterLabel?: string;
  metrics?: CrossSectionMetric[];
  sourceNote?: string;
  compact?: boolean;
}

const C = {
  bg: "#08121E",
  surface: "#0D1B2A",
  border: "rgba(148, 163, 184, 0.16)",
  ink: "#F8FAFC",
  muted: "#94A3B8",
  sky: "#38BDF8",
  skySoft: "rgba(56, 189, 248, 0.14)",
  danger: "#FB7185",
  dangerSolid: "#E11D48",
  dangerSoft: "rgba(244, 63, 94, 0.14)",
  amber: "#FBBF24",
  amberSoft: "rgba(251, 191, 36, 0.14)",
  emerald: "#34D399",
};

const TONE_MAP: Record<NonNullable<CrossSectionMetric["tone"]>, string> = {
  danger: C.danger,
  sky: C.sky,
  amber: C.amber,
  emerald: C.emerald,
};

export const GeoCrossSectionV6: React.FC<GeoCrossSectionV6Props> = ({
  preset = "flood_subsidence",
  title = "MẶT CẮT ĐỊA HÌNH",
  subtitle = "MÔ HÌNH ĐỊA LÝ 2D",
  leftElevationLabel = "MẶT ĐƯỜNG +0,5M",
  rightElevationLabel = "TRIỀU CƯỜNG +1,7M",
  sinkRateLabel = "LÚN 2–5 CM/NĂM",
  undergroundLabel = "ĐẤT PHÙ SA YẾU",
  waterLabel = "SÔNG SÀI GÒN",
  metrics = [
    { label: "CAO ĐỘ NỀN", value: "0,5–1,0M", tone: "amber" },
    { label: "ĐỈNH TRIỀU", value: ">1,7M", tone: "sky" },
  ],
  sourceNote,
  compact = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const tideSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 18, stiffness: 70 },
  });
  const sinkShift = interpolate(frame, [16, 95], [0, 14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const waveDx = Math.sin(frame * 0.08) * 14;

  const vw = compact ? 960 : 1200;
  const vh = compact ? 640 : 560;

  // Keep only 2 spacious KPIs in compact 9:16 so screen stays calm & uncluttered
  const visibleMetrics = compact ? metrics.slice(0, 2) : metrics.slice(0, 3);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: C.bg,
        padding: compact ? "360px 32px 410px 32px" : "24px 32px 20px 32px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: compact ? 18 : 16,
        overflow: "hidden",
        position: "relative",
        fontFamily: V5_FONTS.sans,
      }}
    >
      {/* Optional clean header for 16:9 Long-Form only (9:16 uses EditorialHeaderV6) */}
      {!compact && (
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", opacity: enter }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: C.sky, letterSpacing: 1.8, textTransform: "uppercase" }}>
              {subtitle}
            </div>
            <div style={{ fontSize: 28, fontWeight: 900, color: C.ink, marginTop: 2 }}>{title}</div>
          </div>
          <div
            style={{
              padding: "6px 14px",
              borderRadius: 999,
              backgroundColor: C.dangerSoft,
              color: C.danger,
              fontSize: 15,
              fontWeight: 800,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {sinkRateLabel}
          </div>
        </div>
      )}

      {/* Main Clean Minimalist Diagram Card */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          backgroundColor: C.surface,
          borderRadius: 24,
          border: `1.5px solid ${C.border}`,
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.42)",
          overflow: "hidden",
          position: "relative",
          opacity: enter,
        }}
      >
        <svg
          viewBox={`0 0 ${vw} ${vh}`}
          preserveAspectRatio="xMidYMid meet"
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          <defs>
            <linearGradient id="cleanWaterV7" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#0369A1" stopOpacity="0.96" />
            </linearGradient>
            <linearGradient id="cleanEarthV7" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
            <linearGradient id="cleanSkyGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F2238" />
              <stop offset="100%" stopColor="#0D1B2A" />
            </linearGradient>
          </defs>

          <rect x={0} y={0} width={vw} height={vh} fill="url(#cleanSkyGlow)" />

          {preset === "flood_subsidence" && (() => {
            const groundY = vh * 0.56 + sinkShift;
            const splitX = vw * 0.54;
            const tideY = interpolate(tideSpring, [0, 1], [vh * 0.60, vh * 0.32]);
            const deltaMidY = (tideY + groundY) * 0.5;

            return (
              <g>
                {/* Clean Minimalist City Silhouette (Left) — low-contrast calm backdrop */}
                <g transform={`translate(0, ${groundY})`} opacity={0.92}>
                  <path d="M 86 0 L 94 -138 L 128 -154 L 150 -128 L 154 0 Z" fill="#1E293B" stroke="#475569" strokeWidth={2} />
                  <rect x={176} y={-92} width={68} height={92} rx={6} fill="#253447" />
                  <rect x={260} y={-68} width={78} height={68} rx={6} fill="#1E293B" />
                  <rect x={354} y={-50} width={86} height={50} rx={6} fill="#253447" />
                </g>

                {/* Single Clean Earth Block (Left) */}
                <path
                  d={`M 0 ${groundY} L ${splitX} ${groundY} L ${splitX + 26} ${vh} L 0 ${vh} Z`}
                  fill="url(#cleanEarthV7)"
                />
                {/* Crisp top street surface line */}
                <line x1={0} y1={groundY} x2={splitX} y2={groundY} stroke={C.amber} strokeWidth={4} />

                {/* Subtle Sinking Indicator inside Earth (Calm, Single Focus) */}
                <g transform={`translate(${splitX * 0.48}, ${groundY + 72})`}>
                  <rect x={-148} y={-24} width={296} height={48} rx={24} fill="rgba(225, 29, 72, 0.16)" stroke={C.danger} strokeWidth={1.8} />
                  <text
                    x={0}
                    y={7}
                    textAnchor="middle"
                    fill="#FDA4AF"
                    fontSize={22}
                    fontWeight={800}
                    fontFamily={V5_FONTS.sans}
                  >
                    ↓ {sinkRateLabel}
                  </text>
                </g>

                {/* Clean Rising River Block (Right) */}
                <path
                  d={`M ${splitX + 8} ${tideY} Q ${splitX + 120 + waveDx} ${tideY - 12} ${splitX + 240} ${tideY} T ${vw} ${tideY} L ${vw} ${vh} L ${splitX + 26} ${vh} Z`}
                  fill="url(#cleanWaterV7)"
                />
                {/* Crisp water top crest */}
                <path
                  d={`M ${splitX + 8} ${tideY} Q ${splitX + 120 + waveDx} ${tideY - 12} ${splitX + 240} ${tideY} T ${vw} ${tideY}`}
                  fill="none"
                  stroke="#BAE6FD"
                  strokeWidth={4}
                />

                {/* Minimal River Bank Divider */}
                <path
                  d={`M ${splitX - 6} ${groundY - 10} L ${splitX + 12} ${groundY - 10} L ${splitX + 34} ${vh} L ${splitX + 10} ${vh} Z`}
                  fill="#64748B"
                />

                {/* Faint Horizontal Reference Guides */}
                <line x1={0} y1={groundY} x2={vw} y2={groundY} stroke={C.amber} strokeWidth={1.8} strokeDasharray="8 8" opacity={0.45} />
                <line x1={splitX - 24} y1={tideY} x2={vw} y2={tideY} stroke="#7DD3FC" strokeWidth={2} strokeDasharray="8 8" opacity={0.55} />

                {/* Focal Label 1: Street Level (+0.5m) */}
                <g transform={`translate(178, ${groundY - 178})`}>
                  <rect x={-136} y={-28} width={272} height={56} rx={14} fill="rgba(15, 23, 42, 0.90)" stroke={C.amber} strokeWidth={2} />
                  <text x={0} y={8} textAnchor="middle" fill="#FDE68A" fontSize={23} fontWeight={900} fontFamily={V5_FONTS.sans}>
                    {leftElevationLabel}
                  </text>
                </g>

                {/* Focal Label 2: Tide Peak (+1.7m) */}
                <g transform={`translate(${splitX + (vw - splitX) * 0.52}, ${tideY - 56})`}>
                  <rect x={-152} y={-28} width={304} height={56} rx={14} fill="rgba(12, 74, 110, 0.92)" stroke="#7DD3FC" strokeWidth={2} />
                  <text x={0} y={8} textAnchor="middle" fill="#FFFFFF" fontSize={23} fontWeight={900} fontFamily={V5_FONTS.sans}>
                    {rightElevationLabel}
                  </text>
                </g>

                {/* Focal Label 3 (HERO): Vertical Elevation Delta Bracket (+1.2m) */}
                <g>
                  <line x1={splitX - 18} y1={tideY} x2={splitX - 18} y2={groundY} stroke={C.dangerSolid} strokeWidth={5} />
                  <line x1={splitX - 32} y1={tideY} x2={splitX - 4} y2={tideY} stroke={C.dangerSolid} strokeWidth={4} />
                  <line x1={splitX - 32} y1={groundY} x2={splitX - 4} y2={groundY} stroke={C.dangerSolid} strokeWidth={4} />

                  <rect
                    x={splitX - 210}
                    y={deltaMidY - 30}
                    width={182}
                    height={60}
                    rx={16}
                    fill={C.dangerSolid}
                  />
                  <text
                    x={splitX - 119}
                    y={deltaMidY + 8}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={25}
                    fontWeight={900}
                    fontFamily={V5_FONTS.sans}
                  >
                    +1,2 MÉT
                  </text>
                </g>

                {/* Calm River Caption */}
                <text
                  x={splitX + (vw - splitX) * 0.52}
                  y={groundY + 78}
                  textAnchor="middle"
                  fill="#E0F2FE"
                  fontSize={23}
                  fontWeight={800}
                  letterSpacing={1}
                  opacity={0.92}
                >
                  {waterLabel}
                </text>
              </g>
            );
          })()}

          {preset === "strait_depth" && (() => {
            const waterY = vh * 0.34;
            const seabedY = vh * 0.74;
            const shipX = interpolate(tideSpring, [0, 1], [vw * 0.25, vw * 0.48]);
            return (
              <g>
                <rect x={0} y={waterY} width={vw} height={vh - waterY} fill="url(#cleanWaterV7)" />
                <path
                  d={`M 0 ${vh * 0.24} L ${vw * 0.22} ${vh * 0.24} L ${vw * 0.32} ${seabedY} L ${vw * 0.68} ${seabedY} L ${vw * 0.78} ${vh * 0.24} L ${vw} ${vh * 0.24} L ${vw} ${vh} L 0 ${vh} Z`}
                  fill="url(#cleanEarthV7)"
                />
                <g transform={`translate(${shipX}, ${waterY})`}>
                  <path d="M -120 -18 L 120 -18 L 96 58 L -96 58 Z" fill="#E11D48" />
                  <rect x={-82} y={-52} width={52} height={34} rx={4} fill="#FBBF24" />
                  <rect x={-22} y={-52} width={52} height={34} rx={4} fill="#34D399" />
                  <rect x={38} y={-52} width={52} height={34} rx={4} fill="#38BDF8" />
                </g>
                <line x1={vw * 0.5} y1={waterY} x2={vw * 0.5} y2={seabedY} stroke={C.amber} strokeWidth={4} strokeDasharray="8 6" />
                <rect x={vw * 0.5 + 18} y={(waterY + seabedY) * 0.5 - 28} width={220} height={56} rx={14} fill="rgba(15, 23, 42, 0.92)" stroke={C.amber} strokeWidth={2} />
                <text x={vw * 0.5 + 128} y={(waterY + seabedY) * 0.5 + 8} textAnchor="middle" fill="#FDE68A" fontSize={23} fontWeight={900}>
                  {rightElevationLabel || "ĐỘ SÂU ~25M"}
                </text>
              </g>
            );
          })()}

          {preset === "river_dam" && (() => {
            const damX = vw * 0.46;
            return (
              <g>
                <rect x={0} y={vh * 0.30} width={damX} height={vh * 0.54} fill="url(#cleanWaterV7)" />
                <path d={`M 0 ${vh * 0.72} L ${damX} ${vh * 0.64} L ${damX} ${vh * 0.84} L 0 ${vh * 0.84} Z`} fill="#92400E" />
                <path d={`M ${damX - 10} ${vh * 0.22} L ${damX + 26} ${vh * 0.22} L ${damX + 54} ${vh * 0.84} L ${damX - 16} ${vh * 0.84} Z`} fill="#64748B" />
                <rect x={damX + 42} y={vh * 0.62} width={vw - damX - 42} height={vh * 0.22} fill="url(#cleanWaterV7)" opacity={0.85} />
                <rect x={0} y={vh * 0.84} width={vw} height={vh * 0.16} fill="url(#cleanEarthV7)" />
                <text x={damX * 0.5} y={vh * 0.77} textAnchor="middle" fill="#FEF3C7" fontSize={22} fontWeight={900}>
                  PHÙ SA BỊ CHẶN
                </text>
                <text x={damX + (vw - damX) * 0.52} y={vh * 0.54} textAnchor="middle" fill="#FDA4AF" fontSize={23} fontWeight={900}>
                  {undergroundLabel || "HẠ LƯU SẠT LỞ"}
                </text>
              </g>
            );
          })()}

          {preset === "mountain_rainshadow" && (
            <g>
              <path
                d={`M 0 ${vh * 0.84} L ${vw * 0.26} ${vh * 0.74} L ${vw * 0.50} ${vh * 0.24} L ${vw * 0.74} ${vh * 0.74} L ${vw} ${vh * 0.84} L ${vw} ${vh} L 0 ${vh} Z`}
                fill="url(#cleanEarthV7)"
              />
              <path d={`M 60 ${vh * 0.58} Q ${vw * 0.26} ${vh * 0.52} ${vw * 0.42} ${vh * 0.26}`} fill="none" stroke={C.sky} strokeWidth={7} strokeLinecap="round" />
              <text x={vw * 0.24} y={vh * 0.34} textAnchor="middle" fill="#7DD3FC" fontSize={25} fontWeight={900}>
                {leftElevationLabel || "SƯỜN ĐÓN GIÓ · MƯA"}
              </text>
              <path d={`M ${vw * 0.58} ${vh * 0.28} Q ${vw * 0.74} ${vh * 0.48} ${vw - 70} ${vh * 0.62}`} fill="none" stroke={C.amber} strokeWidth={7} strokeDasharray="16 10" strokeLinecap="round" />
              <text x={vw * 0.78} y={vh * 0.36} textAnchor="middle" fill="#FDE68A" fontSize={25} fontWeight={900}>
                {rightElevationLabel || "SƯỜN KHUẤT GIÓ · KHÔ"}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Bottom Clean KPI Row (2 spacious cards on left in 9:16 -> 0 collision with BullHost cameo!) */}
      <div style={{ display: "flex", gap: 16, paddingRight: compact ? 225 : 0, zIndex: 4 }}>
        {visibleMetrics.map((m, idx) => {
          const itemSpring = spring({
            frame: Math.max(0, frame - 8 - idx * 6),
            fps,
            config: { damping: 16, stiffness: 120 },
          });
          const accent = TONE_MAP[m.tone || "sky"];
          return (
            <div
              key={idx}
              style={{
                flex: 1,
                padding: compact ? "16px 20px" : "14px 20px",
                borderRadius: 18,
                backgroundColor: C.surface,
                border: `1.5px solid ${C.border}`,
                boxShadow: "0 12px 28px rgba(0, 0, 0, 0.28)",
                opacity: itemSpring,
                transform: `translateY(${interpolate(itemSpring, [0, 1], [12, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: C.muted,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                }}
              >
                {m.label}
              </div>
              <div
                style={{
                  fontSize: compact ? 32 : 26,
                  fontWeight: 900,
                  color: accent,
                  marginTop: 4,
                  fontVariantNumeric: "tabular-nums",
                  letterSpacing: -0.5,
                }}
              >
                {m.value}
              </div>
            </div>
          );
        })}
      </div>

      {sourceNote && !compact && (
        <div style={{ fontSize: 13, color: C.muted, textAlign: "right" }}>{sourceNote}</div>
      )}
    </div>
  );
};
