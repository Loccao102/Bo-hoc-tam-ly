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
import { BullHost } from "../../components/BullHost";
import { FontStyles } from "../../components/PaperElements";
import { FONT_FAMILY } from "../../theme";
import {
  COW_MOOD_MAP,
  CowMood,
  ShowrunnerBeat,
  ShowrunnerBundle,
} from "../channelThemes";

export type BoBocGiaVideoProps = {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
};

type ExtendedBeat = ShowrunnerBeat & {
  highlight_words?: string[];
};

/* -------------------------------------------------------------------------- */
/* Lab Blueprint Palette (Ice-White · Slate · Electric Cyan · Price Coral)    */
/* -------------------------------------------------------------------------- */

const LAB = {
  bg: "#F4F7FA",
  bgGridMinor: "rgba(15, 23, 42, 0.045)",
  bgGridMajor: "rgba(6, 182, 212, 0.13)",
  card: "#FFFFFF",
  cardTint: "#EDF4F8",
  ink: "#0F172A",
  inkMuted: "#475569",
  inkSoft: "#64748B",
  cyan: "#06B6D4",
  cyanDark: "#0891B2",
  cyanSoft: "rgba(6, 182, 212, 0.12)",
  coral: "#F43F5E",
  coralDark: "#E11D48",
  coralSoft: "rgba(244, 63, 94, 0.11)",
  emerald: "#10B981",
  emeraldSoft: "rgba(16, 185, 129, 0.12)",
  border: "rgba(15, 23, 42, 0.12)",
  borderCyan: "rgba(6, 182, 212, 0.4)",
  shadow: "0 14px 36px rgba(15, 23, 42, 0.08)",
};

const MONO_FONT = "'JetBrains Mono', 'Consolas', 'Courier New', monospace";

function formatVnd(amount: number, currency: "USD" | "VND" = "VND"): string {
  if (currency === "USD") {
    return `$${Math.round(amount).toLocaleString("en-US")}`;
  }
  const rounded = Math.round(amount);
  if (rounded >= 1_000_000) {
    return `${(rounded / 1_000_000).toFixed(1).replace(/\.0$/, "")}tr đ`;
  }
  return `${rounded.toLocaleString("de-DE")}đ`;
}

function formatTimecode(frame: number, fps: number): string {
  const totalSec = Math.floor(frame / Math.max(1, fps));
  const mm = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const ss = String(totalSec % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

/* -------------------------------------------------------------------------- */
/* Precision Millimeter Ruler & Blueprint Background                          */
/* -------------------------------------------------------------------------- */

const LabBlueprintBackdrop: React.FC<{ isLong: boolean }> = ({ isLong }) => {
  const tickCount = isLong ? 22 : 38;
  return (
    <AbsoluteFill style={{ backgroundColor: LAB.bg, pointerEvents: "none" }}>
      {/* Minor engineering grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${LAB.bgGridMinor} 1px, transparent 1px), linear-gradient(90deg, ${LAB.bgGridMinor} 1px, transparent 1px)`,
          backgroundSize: "24px 24px",
        }}
      />
      {/* Major blueprint grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${LAB.bgGridMajor} 1px, transparent 1px), linear-gradient(90deg, ${LAB.bgGridMajor} 1px, transparent 1px)`,
          backgroundSize: "120px 120px",
        }}
      />
      {/* Soft top-left Keynote spotlight radial */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 22% 16%, rgba(6, 182, 212, 0.08) 0%, rgba(244, 247, 250, 0) 52%), radial-gradient(circle at 82% 78%, rgba(244, 63, 94, 0.06) 0%, rgba(244, 247, 250, 0) 48%)",
        }}
      />

      {/* Left Millimeter Ruler Edge Ticks */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 90,
          bottom: 70,
          width: 24,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          opacity: 0.65,
        }}
      >
        {Array.from({ length: tickCount }).map((_, i) => {
          const isMajor = i % 5 === 0;
          return (
            <div key={`lt-${i}`} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div
                style={{
                  width: isMajor ? 14 : 7,
                  height: isMajor ? 2 : 1,
                  backgroundColor: isMajor ? LAB.cyanDark : LAB.inkSoft,
                }}
              />
              {isMajor && (
                <span
                  style={{
                    fontSize: 9,
                    fontFamily: MONO_FONT,
                    fontWeight: 700,
                    color: LAB.inkSoft,
                  }}
                >
                  {String(i * 10).padStart(3, "0")}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Right Millimeter Ruler Edge Ticks */}
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 90,
          bottom: 70,
          width: 18,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "flex-end",
          opacity: 0.55,
        }}
      >
        {Array.from({ length: tickCount }).map((_, i) => {
          const isMajor = i % 5 === 0;
          return (
            <div
              key={`rt-${i}`}
              style={{
                width: isMajor ? 14 : 6,
                height: isMajor ? 2 : 1,
                backgroundColor: isMajor ? LAB.coral : LAB.inkSoft,
              }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Bespoke Visual 1: Animated Exploded Product / Boba Cup Teardown SVG        */
/* -------------------------------------------------------------------------- */

interface TeardownLayer {
  name: string;
  material?: string;
  spec?: string;
  costLabel?: string;
  color?: string;
}

const DEFAULT_BOBA_LAYERS: TeardownLayer[] = [
  { name: "Ly PP + Màng ép + Ống hút", material: "Bao bì in logo", spec: "700ml", costLabel: "2.300đ", color: "#64748B" },
  { name: "Đá viên tinh khiết + RO", material: "Nước lọc RO", spec: "180g đá", costLabel: "700đ", color: "#38BDF8" },
  { name: "Sữa tươi & Bột kem béo", material: "Sữa thanh trùng", spec: "120ml · Đắt nhất", costLabel: "3.900đ", color: "#06B6D4" },
  { name: "Cốt trà Oolong ủ sẵn", material: "Trà lá sỉ 280k/kg", spec: "200ml cốt", costLabel: "1.800đ", color: "#0EA5E9" },
  { name: "Syrup & Đường mía", material: "Đường pha chế", spec: "30ml · 70%", costLabel: "900đ", color: "#6366F1" },
  { name: "Trân châu đường đen", material: "Hạt bột năng", spec: "60g topping", costLabel: "2.200đ", color: "#F43F5E" },
];

const LabExplodedTeardown: React.FC<{
  productName?: string;
  productSubtitle?: string;
  layers?: TeardownLayer[];
  compact: boolean;
}> = ({
  productName = "LY TRÀ SỮA SIZE L (700ML)",
  productSubtitle = "BẢN VẼ BÓC TÁCH GIÁ VỐN (BOM)",
  layers = DEFAULT_BOBA_LAYERS,
  compact,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = layers.length > 0 ? layers.slice(0, 6) : DEFAULT_BOBA_LAYERS;
  const count = items.length;
  const explode = spring({ frame, fps, config: { damping: 16, stiffness: 72, mass: 1.05 } });
  const floatY = Math.sin(frame * 0.065) * 3.5;

  const vbW = 920;
  const vbH = compact ? 760 : 690;
  const cx = 250;
  const topY = compact ? 118 : 104;
  const collapsedStep = 24;
  const expandedStep = Math.min(106, Math.floor((vbH - 210) / Math.max(1, count - 1)));

  // Determine highest-cost layer to highlight with coral price badge
  const parsedCosts = items.map((l) => {
    const raw = (l.costLabel || "").replace(/[^\d]/g, "");
    return raw ? parseInt(raw, 10) : 0;
  });
  const maxCost = Math.max(...parsedCosts, 1);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: LAB.card,
        borderRadius: 24,
        border: `1.5px solid ${LAB.border}`,
        boxShadow: LAB.shadow,
        padding: compact ? "22px 22px 18px 22px" : "24px 28px",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle CAD dot pattern inside card */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "radial-gradient(rgba(15, 23, 42, 0.07) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          pointerEvents: "none",
        }}
      />

      {/* Card Header */}
      <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12, fontFamily: MONO_FONT, fontWeight: 700, letterSpacing: 1.6, color: LAB.cyanDark }}>
            {productSubtitle}
          </div>
          <div style={{ fontSize: compact ? 25 : 28, fontWeight: 800, color: LAB.ink, marginTop: 3 }}>
            {productName}
          </div>
        </div>
        <div
          style={{
            padding: "6px 12px",
            borderRadius: 8,
            backgroundColor: LAB.cyanSoft,
            border: `1px solid ${LAB.borderCyan}`,
            fontFamily: MONO_FONT,
            fontSize: 12,
            fontWeight: 800,
            color: LAB.cyanDark,
          }}
        >
          BOM · {count} LỚP
        </div>
      </div>

      {/* Isometric Multi-Layer Boba / Product Stack SVG */}
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        style={{ width: "100%", height: "100%", position: "relative", zIndex: 2, overflow: "visible" }}
      >
        <defs>
          <linearGradient id="lab-cup-sheen" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        {/* Central vertical blueprint axis */}
        <line
          x1={cx}
          y1={topY - 52}
          x2={cx}
          y2={topY + (count - 1) * expandedStep + 76}
          stroke={LAB.cyan}
          strokeWidth={1.6}
          strokeDasharray="6 5"
          opacity={0.55 * explode}
        />

        {/* Animated Straw emerging at top */}
        <g transform={`translate(${cx + 28}, ${topY - 58 - explode * 10})`} opacity={explode}>
          <rect
            x={-8}
            y={-28}
            width={16}
            height={78}
            rx={6}
            fill={LAB.ink}
            transform="rotate(11)"
          />
          <rect
            x={-5}
            y={-26}
            width={4}
            height={70}
            rx={2}
            fill="rgba(255,255,255,0.35)"
            transform="rotate(11)"
          />
        </g>

        {/* Render bottom-to-top so upper layers naturally overlap */}
        {[...items].reverse().map((layer, revIdx) => {
          const idx = count - 1 - revIdx;
          const itemSpring = spring({
            frame: Math.max(0, frame - idx * 4),
            fps,
            config: { damping: 15, stiffness: 88 },
          });

          const y =
            topY +
            idx * interpolate(explode, [0, 1], [collapsedStep, expandedStep]) +
            floatY * (1 - idx * 0.12);

          // Taper radius like a real cup (wider at top lid, narrower at base)
          const rx = 128 - idx * 9;
          const ry = 32 - idx * 1.4;
          const depth = idx === 0 ? 16 : 26;
          const baseColor = layer.color || LAB.cyan;
          const isMostExpensive = parsedCosts[idx] === maxCost && maxCost > 0;
          const tagBg = isMostExpensive ? LAB.coral : LAB.ink;

          const callStartX = cx + rx * 0.92;
          const callMidX = cx + 172;
          const callEndX = cx + 206;
          const labelAlpha = interpolate(itemSpring, [0.3, 1], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          return (
            <g
              key={`${layer.name}-${idx}`}
              opacity={interpolate(itemSpring, [0, 0.2], [0, 1], { extrapolateRight: "clamp" })}
            >
              {/* Cup Layer Cylinder */}
              <g transform={`translate(${cx}, ${y})`}>
                {/* Ground shadow */}
                <ellipse cx={0} cy={depth + 9} rx={rx * 0.92} ry={ry * 0.72} fill="rgba(15, 23, 42, 0.08)" />

                {/* Cylinder side wall */}
                <path
                  d={`M ${-rx} 0 A ${rx} ${ry} 0 0 0 ${rx} 0 L ${rx - 5} ${depth} A ${rx - 5} ${ry * 0.92} 0 0 1 ${-(rx - 5)} ${depth} Z`}
                  fill={baseColor}
                  fillOpacity={idx === 0 ? 0.25 : 0.78}
                  stroke={LAB.ink}
                  strokeOpacity={0.22}
                  strokeWidth={1.6}
                />
                {/* Cylinder sheen */}
                <path
                  d={`M ${-rx} 0 A ${rx} ${ry} 0 0 0 ${rx} 0 L ${rx - 5} ${depth} A ${rx - 5} ${ry * 0.92} 0 0 1 ${-(rx - 5)} ${depth} Z`}
                  fill="url(#lab-cup-sheen)"
                />

                {/* Top elliptical surface */}
                <ellipse
                  cx={0}
                  cy={0}
                  rx={rx}
                  ry={ry}
                  fill={idx === 0 ? "#FFFFFF" : baseColor}
                  fillOpacity={idx === 0 ? 0.95 : 0.32}
                  stroke={baseColor}
                  strokeWidth={2.4}
                />

                {/* Layer-specific tactile detail (ice cubes on idx 1, boba pearls on bottom layer) */}
                {idx === 1 && (
                  <g opacity={0.85}>
                    <rect x={-38} y={-10} width={22} height={16} rx={4} fill="#E0F2FE" stroke="#0284C7" strokeWidth={1.5} transform="rotate(-8)" />
                    <rect x={4} y={-14} width={24} height={17} rx={4} fill="#F0F9FF" stroke="#0284C7" strokeWidth={1.5} transform="rotate(10)" />
                    <rect x={-12} y={0} width={20} height={14} rx={4} fill="#BAE6FD" stroke="#0284C7" strokeWidth={1.5} transform="rotate(4)" />
                  </g>
                )}
                {idx === count - 1 && (
                  <g>
                    {[-44, -24, -6, 14, 34, -32, -12, 8, 26].map((px, pi) => (
                      <circle
                        key={`pearl-${pi}`}
                        cx={px}
                        cy={pi < 5 ? 6 : 16}
                        r={7.5}
                        fill="#1E1B18"
                        stroke="#F43F5E"
                        strokeWidth={1.2}
                      />
                    ))}
                  </g>
                )}

                {/* Index chip on left */}
                <g transform={`translate(${-rx - 22}, 4)`}>
                  <circle cx={0} cy={0} r={14} fill={LAB.card} stroke={baseColor} strokeWidth={2} />
                  <text x={0} y={4.5} textAnchor="middle" fill={LAB.ink} fontSize={12} fontFamily={MONO_FONT} fontWeight={800}>
                    0{idx + 1}
                  </text>
                </g>
              </g>

              {/* Precision CAD Leader Callout + VND Price Tag */}
              <g opacity={labelAlpha}>
                <circle cx={callStartX} cy={y + 4} r={4.5} fill={baseColor} stroke="#FFFFFF" strokeWidth={1.8} />
                <polyline
                  points={`${callStartX},${y + 4} ${callMidX},${y - 4} ${callEndX},${y - 4}`}
                  fill="none"
                  stroke={isMostExpensive ? LAB.coral : LAB.cyanDark}
                  strokeWidth={2}
                />

                <g transform={`translate(${callEndX + 8}, ${y - 34})`}>
                  <rect
                    x={0}
                    y={0}
                    width={438}
                    height={60}
                    rx={12}
                    fill={isMostExpensive ? "#FFF1F2" : "#F8FAFC"}
                    stroke={isMostExpensive ? LAB.coral : "rgba(15, 23, 42, 0.14)"}
                    strokeWidth={isMostExpensive ? 2 : 1.4}
                  />
                  {/* Left color accent strip */}
                  <rect x={0} y={0} width={6} height={60} rx={3} fill={baseColor} />
                  <text x={18} y={24} fill={LAB.ink} fontSize={17} fontWeight={800}>
                    {layer.name}
                  </text>
                  <text x={18} y={46} fill={LAB.inkMuted} fontSize={13.5} fontWeight={600}>
                    {[layer.material, layer.spec].filter(Boolean).join(" · ")}
                  </text>

                  {/* Crisp Price Tag Pill */}
                  {layer.costLabel && (
                    <g transform="translate(332, 13)">
                      <rect x={0} y={0} width={94} height={34} rx={8} fill={tagBg} />
                      <text
                        x={47}
                        y={22}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={16}
                        fontFamily={MONO_FONT}
                        fontWeight={800}
                      >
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

/* -------------------------------------------------------------------------- */
/* Bespoke Visual 2: Animated Thermal Receipt & Donut Markup Meter            */
/* -------------------------------------------------------------------------- */

interface CostSlice {
  label: string;
  amount: number;
  color?: string;
  isMarkup?: boolean;
}

const LabThermalReceipt: React.FC<{
  title?: string;
  subtitle?: string;
  currency?: "USD" | "VND";
  retailPrice?: number;
  slices?: CostSlice[];
  compact: boolean;
}> = ({
  title = "PHÂN TÍCH GIÁ VỐN VS GIÁ BÁN",
  subtitle = "HÓA ĐƠN PHÒNG LAB · COGS AUDIT",
  currency = "VND",
  retailPrice = 65000,
  slices = [],
  compact,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items: CostSlice[] =
    slices.length > 0
      ? slices
      : [
          { label: "Nguyên liệu & Bao bì", amount: 11800, color: LAB.cyan },
          { label: "Vận hành & Lãi gộp", amount: 53200, color: LAB.coral, isMarkup: true },
        ];

  const computedTotal = items.reduce((a, s) => a + Math.max(0, s.amount), 0);
  const total = retailPrice > 0 ? retailPrice : Math.max(1, computedTotal);
  const cogsTotal = items.filter((s) => !s.isMarkup).reduce((a, s) => a + Math.max(0, s.amount), 0);
  const markupTotal = Math.max(0, total - cogsTotal);
  const markupRatio = cogsTotal > 0 ? total / cogsTotal : 1;
  const markupPct = Math.round((markupTotal / total) * 100);
  const cogsPct = 100 - markupPct;

  const anim = spring({ frame, fps, config: { damping: 16, stiffness: 72 } });
  const radius = 104;
  const strokeWidth = 30;
  const circumference = 2 * Math.PI * radius;
  let cumFrac = 0;

  const palette = [LAB.cyan, "#38BDF8", "#6366F1", LAB.coral, LAB.emerald];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: LAB.card,
        borderRadius: 24,
        border: `1.5px solid ${LAB.border}`,
        boxShadow: LAB.shadow,
        padding: compact ? "22px 22px 20px 22px" : "26px 30px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 16,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div>
          <div style={{ fontSize: 12, fontFamily: MONO_FONT, fontWeight: 700, letterSpacing: 1.5, color: LAB.cyanDark }}>
            {subtitle}
          </div>
          <div style={{ fontSize: compact ? 24 : 28, fontWeight: 800, color: LAB.ink, marginTop: 3 }}>
            {title}
          </div>
        </div>
        <div
          style={{
            padding: "8px 14px",
            borderRadius: 12,
            backgroundColor: LAB.coralSoft,
            border: `1.5px solid ${LAB.coral}`,
            textAlign: "right",
            flexShrink: 0,
          }}
        >
          <div style={{ fontSize: 10, fontFamily: MONO_FONT, fontWeight: 800, color: LAB.coralDark, letterSpacing: 1.2 }}>
            MARKUP RATIO
          </div>
          <div style={{ fontSize: 22, fontFamily: MONO_FONT, fontWeight: 900, color: LAB.coralDark }}>
            {markupRatio.toFixed(1)}x
          </div>
        </div>
      </div>

      {/* Main Split: Animated Donut + Thermal Receipt Paper */}
      <div
        style={{
          display: "flex",
          flexDirection: compact ? "column" : "row",
          alignItems: "center",
          gap: compact ? 16 : 26,
          flex: 1,
        }}
      >
        {/* Donut Meter */}
        <div style={{ width: compact ? 250 : 280, height: compact ? 250 : 280, flexShrink: 0, position: "relative" }}>
          <svg viewBox="0 0 280 280" style={{ width: "100%", height: "100%" }}>
            <circle cx={140} cy={140} r={radius} fill="none" stroke="#E2E8F0" strokeWidth={strokeWidth} />
            {items.map((slice, idx) => {
              const frac = Math.max(0, slice.amount) / total;
              const startOffset = cumFrac * circumference;
              cumFrac += frac;
              const dashLen = Math.max(0, frac * circumference * anim - 3);
              const color = slice.isMarkup ? slice.color || LAB.coral : slice.color || palette[idx % palette.length];
              return (
                <circle
                  key={`${slice.label}-${idx}`}
                  cx={140}
                  cy={140}
                  r={radius}
                  fill="none"
                  stroke={color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dashLen} ${circumference}`}
                  strokeDashoffset={-startOffset * anim}
                  strokeLinecap="butt"
                  transform="rotate(-90 140 140)"
                />
              );
            })}
            <text x={140} y={118} textAnchor="middle" fill={LAB.inkSoft} fontSize={12} fontFamily={MONO_FONT} fontWeight={800}>
              GIÁ BÁN LẺ
            </text>
            <text x={140} y={154} textAnchor="middle" fill={LAB.ink} fontSize={30} fontFamily={MONO_FONT} fontWeight={900}>
              {formatVnd(total * anim, currency)}
            </text>
            <text x={140} y={178} textAnchor="middle" fill={LAB.cyanDark} fontSize={13} fontFamily={MONO_FONT} fontWeight={800}>
              COGS {cogsPct}%
            </text>
          </svg>
        </div>

        {/* Thermal Receipt Card */}
        <div
          style={{
            flex: 1,
            width: "100%",
            backgroundColor: "#FAFBFD",
            borderRadius: 16,
            border: "1.5px dashed rgba(15, 23, 42, 0.22)",
            padding: compact ? "16px 18px" : "20px 22px",
            display: "flex",
            flexDirection: "column",
            gap: 11,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderBottom: "1px dashed rgba(15, 23, 42, 0.18)",
              paddingBottom: 8,
              fontFamily: MONO_FONT,
              fontSize: 12,
              fontWeight: 800,
              color: LAB.inkSoft,
            }}
          >
            <span>HẠNG MỤC CHI PHÍ</span>
            <span>SỐ TIỀN (%)</span>
          </div>

          {items.map((slice, idx) => {
            const pct = Math.round((slice.amount / total) * 100);
            const color = slice.isMarkup ? slice.color || LAB.coral : slice.color || palette[idx % palette.length];
            const rowAnim = spring({ frame: Math.max(0, frame - idx * 5), fps, config: { damping: 16, stiffness: 90 } });
            return (
              <div key={`${slice.label}-${idx}`} style={{ opacity: rowAnim }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color, flexShrink: 0 }} />
                    <span style={{ fontSize: 15.5, fontWeight: 700, color: LAB.ink }}>{slice.label}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexShrink: 0 }}>
                    <span style={{ fontSize: 17, fontFamily: MONO_FONT, fontWeight: 800, color: slice.isMarkup ? LAB.coralDark : LAB.ink }}>
                      {formatVnd(slice.amount * rowAnim, currency)}
                    </span>
                    <span style={{ fontSize: 12, fontFamily: MONO_FONT, fontWeight: 700, color: LAB.inkSoft }}>
                      {pct}%
                    </span>
                  </div>
                </div>
                <div style={{ height: 6, borderRadius: 999, backgroundColor: "#E2E8F0", marginTop: 6, overflow: "hidden" }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${interpolate(rowAnim, [0, 1], [0, Math.max(4, pct)])}%`,
                      backgroundColor: color,
                      borderRadius: 999,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Stacked COGS vs Markup Meter */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontFamily: MONO_FONT, fontWeight: 800, marginBottom: 6 }}>
          <span style={{ color: LAB.cyanDark }}>
            GIÁ VỐN / CHI PHÍ: {formatVnd(cogsTotal, currency)} ({cogsPct}%)
          </span>
          <span style={{ color: LAB.coralDark }}>
            PHẦN CHÊNH / LÃI: {formatVnd(markupTotal, currency)} ({markupPct}%)
          </span>
        </div>
        <div style={{ height: 14, borderRadius: 999, backgroundColor: "#E2E8F0", display: "flex", overflow: "hidden" }}>
          <div style={{ width: `${cogsPct * anim}%`, backgroundColor: LAB.cyan, height: "100%" }} />
          <div style={{ width: `${markupPct * anim}%`, backgroundColor: LAB.coral, height: "100%" }} />
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bespoke Visual 3: Lab Bar Chart, Line Chart, SplitCompare, Blueprint Card  */
/* -------------------------------------------------------------------------- */

const LabBarChart: React.FC<{
  title?: string;
  subtitle?: string;
  unit?: string;
  bars?: Array<{ label: string; value: number; displayValue?: string; highlight?: boolean; isDanger?: boolean }>;
  compact: boolean;
}> = ({ title = "SO SÁNH CHI PHÍ", subtitle = "LAB TELEMETRY", unit = "đ", bars = [], compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const maxVal = Math.max(...bars.map((b) => Math.abs(b.value)), 1);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: LAB.card,
        borderRadius: 24,
        border: `1.5px solid ${LAB.border}`,
        boxShadow: LAB.shadow,
        padding: compact ? "22px 22px" : "26px 30px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        <div style={{ fontSize: 12, fontFamily: MONO_FONT, fontWeight: 700, letterSpacing: 1.5, color: LAB.cyanDark }}>
          {subtitle}
        </div>
        <div style={{ fontSize: compact ? 24 : 28, fontWeight: 800, color: LAB.ink, marginTop: 4 }}>
          {title}
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: compact ? 16 : 18, marginTop: 12 }}>
        {bars.map((bar, idx) => {
          const anim = spring({ frame: Math.max(0, frame - idx * 4), fps, config: { damping: 16, stiffness: 88 } });
          const pct = Math.max(8, (Math.abs(bar.value) / maxVal) * 100);
          const color = bar.isDanger ? LAB.coral : bar.highlight ? LAB.cyan : "#334155";
          return (
            <div key={`${bar.label}-${idx}`} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontSize: compact ? 18 : 20, fontWeight: 800, color: LAB.ink }}>{bar.label}</span>
                <span
                  style={{
                    fontSize: compact ? 19 : 21,
                    fontFamily: MONO_FONT,
                    fontWeight: 900,
                    color: bar.isDanger ? LAB.coralDark : bar.highlight ? LAB.cyanDark : LAB.ink,
                  }}
                >
                  {bar.displayValue || `${bar.value}${unit}`}
                </span>
              </div>
              <div style={{ height: compact ? 26 : 30, borderRadius: 10, backgroundColor: "#EBF1F6", overflow: "hidden", position: "relative" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${pct * anim}%`,
                    background: bar.isDanger
                      ? "linear-gradient(90deg, #FB7185 0%, #F43F5E 100%)"
                      : bar.highlight
                      ? "linear-gradient(90deg, #22D3EE 0%, #06B6D4 100%)"
                      : "linear-gradient(90deg, #64748B 0%, #334155 100%)",
                    borderRadius: 10,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const LabLineChart: React.FC<{
  title?: string;
  subtitle?: string;
  unit?: string;
  points?: Array<{ label: string; value: number; callout?: string; isDanger?: boolean }>;
  compact: boolean;
}> = ({ title = "ĐIỂM HÒA VỐN", subtitle = "UNIT ECONOMICS CURVE", unit = "tr", points = [], compact }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [6, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const pts = points.length > 1 ? points : [{ label: "A", value: 0 }, { label: "B", value: 10 }];
  const values = pts.map((p) => p.value);
  const minV = Math.min(...values, 0);
  const maxV = Math.max(...values, 10);
  const range = Math.max(1, maxV - minV);

  const W = 820;
  const H = 430;
  const padX = 76;
  const padY = 58;
  const plotW = W - padX * 2;
  const plotH = H - padY * 2;

  const coords = pts.map((p, i) => ({
    x: padX + (i / (pts.length - 1)) * plotW,
    y: padY + plotH - ((p.value - minV) / range) * plotH,
    ...p,
  }));

  const zeroY = padY + plotH - ((0 - minV) / range) * plotH;
  const lineD = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const areaD = `${lineD} L ${coords[coords.length - 1].x} ${zeroY} L ${coords[0].x} ${zeroY} Z`;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: LAB.card,
        borderRadius: 24,
        border: `1.5px solid ${LAB.border}`,
        boxShadow: LAB.shadow,
        padding: compact ? "22px 22px" : "26px 30px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        <div style={{ fontSize: 12, fontFamily: MONO_FONT, fontWeight: 700, letterSpacing: 1.5, color: LAB.cyanDark }}>
          {subtitle}
        </div>
        <div style={{ fontSize: compact ? 24 : 28, fontWeight: 800, color: LAB.ink, marginTop: 4 }}>
          {title}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", flex: 1, overflow: "visible" }}>
        <defs>
          <linearGradient id="lab-area-fill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={LAB.cyan} stopOpacity="0.28" />
            <stop offset="100%" stopColor={LAB.cyan} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal reference lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
          const gy = padY + plotH * t;
          return <line key={idx} x1={padX} y1={gy} x2={W - padX} y2={gy} stroke="rgba(15, 23, 42, 0.08)" strokeWidth={1.2} />;
        })}

        {/* Zero break-even axis */}
        <line x1={padX} y1={zeroY} x2={W - padX} y2={zeroY} stroke={LAB.coral} strokeWidth={2} strokeDasharray="7 5" />
        <text x={padX - 10} y={zeroY + 4} textAnchor="end" fill={LAB.coralDark} fontSize={12} fontFamily={MONO_FONT} fontWeight={800}>
          0{unit}
        </text>

        <path d={areaD} fill="url(#lab-area-fill)" opacity={progress} />
        <path
          d={lineD}
          fill="none"
          stroke={LAB.cyanDark}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={1800}
          strokeDashoffset={1800 * (1 - progress)}
        />

        {coords.map((c, idx) => {
          const dotVisible = progress >= idx / Math.max(1, coords.length - 1) * 0.85;
          const color = c.isDanger || c.value < 0 ? LAB.coral : LAB.cyanDark;
          return (
            <g key={idx} opacity={dotVisible ? 1 : 0}>
              <circle cx={c.x} cy={c.y} r={9} fill="#FFFFFF" stroke={color} strokeWidth={4} />
              <text x={c.x} y={H - 14} textAnchor="middle" fill={LAB.inkMuted} fontSize={15} fontWeight={700}>
                {c.label}
              </text>
              {c.callout && (
                <g transform={`translate(${c.x}, ${c.y - 24})`}>
                  <rect x={-64} y={-22} width={128} height={26} rx={7} fill={color} />
                  <text x={0} y={-5} textAnchor="middle" fill="#FFFFFF" fontSize={12} fontFamily={MONO_FONT} fontWeight={800}>
                    {c.callout}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

interface SplitSide {
  title: string;
  badge?: string;
  value?: string;
  bullets?: string[];
  isWinner?: boolean;
}

const LabSplitCompare: React.FC<{
  title?: string;
  left?: SplitSide;
  right?: SplitSide;
  compact: boolean;
}> = ({ title = "SO SÁNH GIÁ TRỊ", left, right, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const leftAnim = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const rightAnim = spring({ frame: Math.max(0, frame - 7), fps, config: { damping: 16, stiffness: 90 } });

  const renderSide = (side: SplitSide | undefined, anim: number, isRight: boolean) => {
    if (!side) return null;
    const accent = side.isWinner ? LAB.cyanDark : LAB.coral;
    const tint = side.isWinner ? LAB.cyanSoft : LAB.coralSoft;
    return (
      <div
        style={{
          flex: 1,
          backgroundColor: LAB.card,
          borderRadius: 20,
          border: `2px solid ${side.isWinner ? LAB.cyan : "rgba(244, 63, 94, 0.35)"}`,
          boxShadow: LAB.shadow,
          padding: compact ? "22px 18px" : "26px 24px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 14,
          transform: `translateY(${interpolate(anim, [0, 1], [24, 0])}px)`,
          opacity: anim,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 7, backgroundColor: accent }} />
        <div>
          <span
            style={{
              display: "inline-block",
              padding: "4px 10px",
              borderRadius: 6,
              backgroundColor: tint,
              color: accent,
              fontSize: 12,
              fontFamily: MONO_FONT,
              fontWeight: 800,
              letterSpacing: 1.2,
            }}
          >
            {side.badge || (isRight ? "COGS" : "RETAIL")}
          </span>
          <div style={{ fontSize: compact ? 21 : 24, fontWeight: 800, color: LAB.ink, marginTop: 10 }}>
            {side.title}
          </div>
          {side.value && (
            <div style={{ fontSize: compact ? 40 : 48, fontFamily: MONO_FONT, fontWeight: 900, color: accent, marginTop: 8 }}>
              {side.value}
            </div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {(side.bullets || []).map((b, i) => (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: compact ? 15.5 : 17, color: LAB.inkMuted, fontWeight: 600 }}>
              <span style={{ color: accent, fontWeight: 900 }}>{side.isWinner ? "✓" : "✕"}</span>
              <span>{b}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ fontSize: 13, fontFamily: MONO_FONT, fontWeight: 800, letterSpacing: 1.8, color: LAB.cyanDark }}>
        {title}
      </div>
      <div style={{ flex: 1, display: "flex", gap: compact ? 14 : 22, position: "relative" }}>
        {renderSide(left, leftAnim, false)}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: 52,
            height: 52,
            borderRadius: "50%",
            backgroundColor: LAB.ink,
            color: "#FFFFFF",
            border: "3px solid #FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: MONO_FONT,
            fontWeight: 900,
            fontSize: 17,
            boxShadow: "0 8px 22px rgba(15, 23, 42, 0.28)",
            zIndex: 4,
          }}
        >
          VS
        </div>
        {renderSide(right, rightAnim, true)}
      </div>
    </div>
  );
};

const LabBenchmarkDoc: React.FC<{
  masthead?: string;
  date?: string;
  docType?: string;
  headline?: string;
  excerptBefore?: string;
  highlightedText?: string;
  excerptAfter?: string;
  compact: boolean;
}> = ({ masthead, date, docType, headline, excerptBefore, highlightedText, excerptAfter, compact }) => {
  const frame = useCurrentFrame();
  const sweep = interpolate(frame, [10, 48], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: LAB.card,
        borderRadius: 24,
        border: `1.5px solid ${LAB.border}`,
        boxShadow: LAB.shadow,
        padding: compact ? "26px 26px" : "32px 38px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `2px solid ${LAB.ink}`, paddingBottom: 12 }}>
        <span style={{ fontSize: 13, fontFamily: MONO_FONT, fontWeight: 800, color: LAB.ink, letterSpacing: 1.2 }}>
          {masthead || "LAB BENCHMARK REPORT"}
        </span>
        <span style={{ fontSize: 12, fontFamily: MONO_FONT, fontWeight: 800, color: LAB.cyanDark }}>
          {docType || "AUDIT"} · {date || "2025"}
        </span>
      </div>

      <div style={{ fontSize: compact ? 28 : 34, fontWeight: 800, color: LAB.ink, lineHeight: 1.22, marginTop: 18 }}>
        {headline}
      </div>

      <div style={{ fontSize: compact ? 21 : 24, lineHeight: 1.58, color: LAB.inkMuted, fontWeight: 600, flex: 1, marginTop: 18 }}>
        {excerptBefore}
        {highlightedText && (
          <span
            style={{
              backgroundImage: `linear-gradient(90deg, rgba(6, 182, 212, 0.28) ${sweep}%, transparent ${sweep}%)`,
              color: LAB.ink,
              fontWeight: 800,
              padding: "2px 6px",
              borderRadius: 6,
            }}
          >
            {highlightedText}
          </span>
        )}
        {excerptAfter}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTop: `1px solid ${LAB.border}` }}>
        <span style={{ fontSize: 12, fontFamily: MONO_FONT, fontWeight: 700, color: LAB.inkSoft }}>
          VERIFIED UNIT ECONOMICS · BÒ BÓC GIÁ LAB
        </span>
        <span
          style={{
            padding: "4px 10px",
            borderRadius: 6,
            backgroundColor: LAB.coralSoft,
            color: LAB.coralDark,
            fontSize: 12,
            fontFamily: MONO_FONT,
            fontWeight: 800,
          }}
        >
          KEY FINDING
        </span>
      </div>
    </div>
  );
};

const LabSchematicCard: React.FC<{
  src?: string;
  headline: string;
  caption?: string;
  credit?: string;
  compact: boolean;
}> = ({ src, headline, caption, credit, compact }) => {
  const frame = useCurrentFrame();
  const spin = interpolate(frame, [0, 180], [0, 360]);
  const scale = interpolate(frame, [0, 120], [1.0, 1.07], { extrapolateRight: "clamp" });
  const resolvedSrc = src
    ? src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")
      ? src
      : staticFile(src.replace(/^\/+/, ""))
    : null;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: LAB.card,
        borderRadius: 24,
        border: `1.5px solid ${LAB.border}`,
        boxShadow: LAB.shadow,
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: resolvedSrc ? 0 : compact ? 28 : 34,
      }}
    >
      {resolvedSrc ? (
        <Img src={resolvedSrc} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} />
      ) : (
        <>
          {/* Technical CAD X-Ray Boba Cup Schematic */}
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO_FONT, fontSize: 12, fontWeight: 800, color: LAB.cyanDark }}>
            <span>CAD-SPEC · 700ML VESSEL</span>
            <span>SCALE 1:1 · ±0.5%</span>
          </div>

          <svg viewBox="0 0 600 420" style={{ width: "100%", flex: 1 }}>
            {/* Rotating calibration reticle */}
            <g transform={`translate(300, 210) rotate(${spin * 0.25})`}>
              <circle cx={0} cy={0} r={148} fill="none" stroke={LAB.cyan} strokeOpacity={0.25} strokeWidth={1.6} strokeDasharray="10 8" />
              <circle cx={0} cy={0} r={116} fill="none" stroke={LAB.ink} strokeOpacity={0.1} strokeWidth={1.2} />
            </g>

            {/* Cup wireframe silhouette */}
            <g transform="translate(300, 215)">
              <rect x={14} y={-158} width={14} height={95} rx={5} fill={LAB.ink} transform="rotate(10)" />
              <path d="M -78 -86 L 78 -86 L 56 108 L -56 108 Z" fill="#E0F2FE" fillOpacity={0.5} stroke={LAB.ink} strokeWidth={3} />
              <ellipse cx={0} cy={-86} rx={78} ry={16} fill="#FFFFFF" stroke={LAB.cyanDark} strokeWidth={3} />
              <path d="M -68 -24 L 68 -24 L 60 56 L -60 56 Z" fill={LAB.cyan} fillOpacity={0.22} />
              {/* Pearls */}
              {[-34, -16, 2, 20, 36, -24, -6, 12, 28].map((px, i) => (
                <circle key={i} cx={px} cy={i < 5 ? 82 : 95} r={7} fill={LAB.ink} />
              ))}
              {/* Dimension lines */}
              <line x1={-118} y1={-86} x2={-118} y2={108} stroke={LAB.coral} strokeWidth={1.8} />
              <line x1={-126} y1={-86} x2={-110} y2={-86} stroke={LAB.coral} strokeWidth={1.8} />
              <line x1={-126} y1={108} x2={-110} y2={108} stroke={LAB.coral} strokeWidth={1.8} />
              <text x={-130} y={14} textAnchor="end" fill={LAB.coralDark} fontSize={14} fontFamily={MONO_FONT} fontWeight={800}>
                165mm
              </text>

              <line x1={-78} y1={-122} x2={78} y2={-122} stroke={LAB.cyanDark} strokeWidth={1.8} />
              <text x={0} y={-130} textAnchor="middle" fill={LAB.cyanDark} fontSize={14} fontFamily={MONO_FONT} fontWeight={800}>
                Ø 95mm · 700ml
              </text>
            </g>
          </svg>

          <div style={{ borderTop: `1px solid ${LAB.border}`, paddingTop: 14, display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12 }}>
            <div style={{ fontSize: compact ? 20 : 22, fontWeight: 800, color: LAB.ink, lineHeight: 1.3 }}>
              {caption || headline}
            </div>
            {credit && (
              <div style={{ fontSize: 12, fontFamily: MONO_FONT, fontWeight: 800, color: LAB.cyanDark, flexShrink: 0 }}>
                {credit}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* BullHost Lab Frame Badge                                                   */
/* -------------------------------------------------------------------------- */

const LabBullBadge: React.FC<{ cowMood: CowMood; compact: boolean }> = ({ cowMood, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mapping = COW_MOOD_MAP[cowMood] || COW_MOOD_MAP.explaining;
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 115 } });
  const mouthOpen = 0.25 + Math.abs(Math.sin(frame * 0.28)) * 0.55;
  const size = compact ? 168 : 186;

  return (
    <div
      style={{
        position: "absolute",
        right: compact ? 34 : 44,
        bottom: compact ? 255 : 38,
        zIndex: 25,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `scale(${pop})`,
        transformOrigin: "bottom right",
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          backgroundColor: "#FFFFFF",
          border: `3.5px solid ${LAB.cyan}`,
          boxShadow: "0 14px 32px rgba(15, 23, 42, 0.16), 0 0 0 6px rgba(6, 182, 212, 0.12)",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <BullHost
          mood={mapping.mood}
          pose={mapping.pose}
          prop={mapping.prop}
          outfit="tech"
          lookAt={mapping.lookAt}
          mouthOpen={mouthOpen}
          chalkMode={false}
          scale={compact ? 0.54 : 0.58}
          closeup
          pip
        />
      </div>
      <div
        style={{
          marginTop: -14,
          padding: "4px 12px",
          borderRadius: 999,
          backgroundColor: LAB.ink,
          color: "#FFFFFF",
          border: `2px solid ${LAB.cyan}`,
          fontSize: 11,
          fontFamily: MONO_FONT,
          fontWeight: 900,
          letterSpacing: 1.2,
          boxShadow: "0 4px 12px rgba(15, 23, 42, 0.2)",
        }}
      >
        {mapping.label}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Kinetic Lab Subtitles (Chunked, Zero Clipping, Cyan/Coral Highlight Pills) */
/* -------------------------------------------------------------------------- */

const AUTO_LAB_HIGHLIGHT =
  /^(\d+[\d.,]*\s*(?:đ|k|tr|%|ml|g|lần|nghìn|triệu|trăm)?|cogs|margin|app|syrup|topping|oolong)$/i;

const LabKineticCaption: React.FC<{
  text?: string;
  highlightWords?: string[];
  durationFrames: number;
  compact: boolean;
}> = ({ text, highlightWords = [], durationFrames, compact }) => {
  const frame = useCurrentFrame();
  if (!text || !text.trim()) return null;

  const words = text.trim().split(/\s+/);
  const chunkSize = compact ? 9 : 14;
  const chunks: string[][] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize));
  }

  const progress = Math.min(0.999, Math.max(0, frame / Math.max(1, durationFrames)));
  const chunkIdx = Math.min(chunks.length - 1, Math.floor(progress * chunks.length));
  const activeWords = chunks[chunkIdx];
  const normalizedHL = new Set(highlightWords.map((w) => w.toLowerCase()));

  return (
    <div
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.96)",
        border: `2px solid ${LAB.ink}`,
        borderRadius: 18,
        padding: compact ? "16px 22px" : "14px 22px",
        boxShadow: "0 10px 28px rgba(15, 23, 42, 0.12)",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: compact ? "center" : "flex-start",
        gap: "6px 7px",
        lineHeight: 1.35,
      }}
    >
      {activeWords.map((word, idx) => {
        const clean = word.replace(/[.,!?;:()""']/g, "").toLowerCase();
        const isExplicit = normalizedHL.has(clean);
        const isNumeric = AUTO_LAB_HIGHLIGHT.test(clean);
        const isPriceWord = /(đ|nghìn|triệu|lần|%|lỗ|ròng|vốn)/i.test(clean);

        if (isExplicit || isNumeric) {
          const isCoral = isPriceWord && !isExplicit;
          return (
            <span
              key={`${idx}-${word}`}
              style={{
                backgroundColor: isCoral ? LAB.coral : LAB.cyan,
                color: "#FFFFFF",
                padding: "2px 9px",
                borderRadius: 8,
                fontSize: compact ? 27 : 22,
                fontWeight: 900,
              }}
            >
              {word}
            </span>
          );
        }

        return (
          <span
            key={`${idx}-${word}`}
            style={{
              color: LAB.ink,
              fontSize: compact ? 27 : 22,
              fontWeight: 800,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Visual Dispatcher & Beat Stage                                             */
/* -------------------------------------------------------------------------- */

const renderLabModule = (beat: ExtendedBeat, compact: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  switch (beat.visual_module) {
    case "ExplodedLayer":
      return (
        <LabExplodedTeardown
          productName={vp.productName}
          productSubtitle={vp.productSubtitle}
          layers={vp.layers}
          compact={compact}
        />
      );
    case "CostBreakdown":
      return (
        <LabThermalReceipt
          title={vp.title}
          subtitle={vp.subtitle}
          currency={vp.currency}
          retailPrice={vp.retailPrice}
          slices={vp.slices}
          compact={compact}
        />
      );
    case "BarChart":
      return (
        <LabBarChart
          title={vp.title}
          subtitle={vp.subtitle}
          unit={vp.unit}
          bars={vp.bars}
          compact={compact}
        />
      );
    case "LineChart":
      return (
        <LabLineChart
          title={vp.title}
          subtitle={vp.subtitle}
          unit={vp.unit}
          points={vp.points}
          compact={compact}
        />
      );
    case "SplitCompare":
      return (
        <LabSplitCompare
          title={vp.title}
          left={vp.left}
          right={vp.right}
          compact={compact}
        />
      );
    case "NewspaperZoom":
      return (
        <LabBenchmarkDoc
          masthead={vp.masthead}
          date={vp.date}
          docType={vp.docType}
          headline={vp.headline}
          excerptBefore={vp.excerptBefore}
          highlightedText={vp.highlightedText}
          excerptAfter={vp.excerptAfter}
          compact={compact}
        />
      );
    default:
      return (
        <LabSchematicCard
          src={vp.src}
          headline={beat.headline}
          caption={vp.caption}
          credit={vp.credit}
          compact={compact}
        />
      );
  }
};

const BoBocGiaBeatStage: React.FC<{
  beat: ExtendedBeat;
  isLong: boolean;
}> = ({ beat, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 95 } });
  const keypoints = beat.keypoints || [];

  if (isLong) {
    return (
      <AbsoluteFill style={{ padding: "94px 54px 44px 54px", display: "flex", flexDirection: "row", gap: 34 }}>
        <div style={{ flex: "0 0 58%", height: "100%", opacity: enter, transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px)` }}>
          {renderLabModule(beat, false)}
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
          <div style={{ display: "inline-flex", alignSelf: "flex-start", padding: "5px 12px", borderRadius: 8, backgroundColor: LAB.cyanSoft, border: `1px solid ${LAB.borderCyan}`, color: LAB.cyanDark, fontSize: 13, fontFamily: MONO_FONT, fontWeight: 800 }}>
            {beat.kicker || "COGS LAB"}
          </div>
          <div style={{ fontSize: 44, fontWeight: 900, color: LAB.ink, lineHeight: 1.14 }}>
            {beat.headline}
          </div>
          {beat.statCallout && (
            <div style={{ padding: "12px 18px", borderRadius: 12, backgroundColor: LAB.coralSoft, borderLeft: `5px solid ${LAB.coral}`, color: LAB.coralDark, fontSize: 24, fontFamily: MONO_FONT, fontWeight: 900 }}>
              {beat.statCallout}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {keypoints.map((kp, i) => (
              <div key={i} style={{ padding: "12px 16px", borderRadius: 12, backgroundColor: LAB.card, border: `1px solid ${LAB.border}`, fontSize: 19, fontWeight: 700, color: LAB.ink }}>
                <span style={{ color: LAB.cyanDark, fontFamily: MONO_FONT, marginRight: 10 }}>0{i + 1}</span>
                {kp}
              </div>
            ))}
          </div>
          <div style={{ marginTop: "auto" }}>
            <LabKineticCaption
              text={beat.narration}
              highlightWords={beat.highlight_words}
              durationFrames={beat.durationFrames}
              compact={false}
            />
          </div>
        </div>
        {beat.cow_mood && <LabBullBadge cowMood={beat.cow_mood} compact={false} />}
      </AbsoluteFill>
    );
  }

  /* 9:16 Vertical Short Layout (1080x1920) */
  return (
    <AbsoluteFill
      style={{
        padding: "118px 44px 104px 44px",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      {/* Top Headline & Stat Strip */}
      <div style={{ opacity: enter, transform: `translateY(${interpolate(enter, [0, 1], [-14, 0])}px)` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 10 }}>
          <span
            style={{
              padding: "5px 12px",
              borderRadius: 8,
              backgroundColor: LAB.cyanSoft,
              border: `1px solid ${LAB.borderCyan}`,
              color: LAB.cyanDark,
              fontSize: 14,
              fontFamily: MONO_FONT,
              fontWeight: 800,
              letterSpacing: 1.2,
            }}
          >
            {beat.kicker || "PHÒNG THÍ NGHIỆM GIÁ VỐN"}
          </span>
          {beat.statCallout && (
            <span
              style={{
                padding: "5px 12px",
                borderRadius: 8,
                backgroundColor: LAB.coral,
                color: "#FFFFFF",
                fontSize: 13.5,
                fontFamily: MONO_FONT,
                fontWeight: 900,
              }}
            >
              {beat.statCallout}
            </span>
          )}
        </div>
        <div style={{ fontSize: 46, fontWeight: 900, color: LAB.ink, lineHeight: 1.13, letterSpacing: -0.6 }}>
          {beat.headline}
        </div>
      </div>

      {/* Main Bespoke Visual Module Stage */}
      <div
        style={{
          flex: 1,
          minHeight: 820,
          opacity: enter,
          transform: `scale(${interpolate(enter, [0, 1], [0.97, 1])})`,
        }}
      >
        {renderLabModule(beat, true)}
      </div>

      {/* Kinetic Subtitles in Lower Safe Zone */}
      <div style={{ zIndex: 20 }}>
        <LabKineticCaption
          text={beat.narration}
          highlightWords={beat.highlight_words}
          durationFrames={beat.durationFrames}
          compact={true}
        />
      </div>

      {beat.cow_mood && <LabBullBadge cowMood={beat.cow_mood} compact={true} />}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* BoBocGiaVideo Root Export                                                  */
/* -------------------------------------------------------------------------- */

export const BoBocGiaVideo: React.FC<BoBocGiaVideoProps> = ({
  bundle,
  mode,
  noMusic = false,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const isLong = mode ? mode === "long16x9" : width > height;
  const progressPct = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames)) * 100));

  const currentBeatIdx = Math.max(
    0,
    bundle.beats.findIndex((b) => frame >= b.startFrame && frame < b.startFrame + b.durationFrames)
  );
  const beatNumber = String(currentBeatIdx + 1).padStart(2, "0");
  const totalBeatsStr = String(Math.max(1, bundle.beats.length)).padStart(2, "0");
  const pulse = 0.55 + Math.abs(Math.sin(frame * 0.16)) * 0.45;
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY, color: LAB.ink, overflow: "hidden" }}>
      <FontStyles />
      <LabBlueprintBackdrop isLong={isLong} />

      {/* Top Lab Telemetry Bar */}
      <div
        style={{
          position: "absolute",
          top: isLong ? 22 : 34,
          left: isLong ? 54 : 44,
          right: isLong ? 54 : 44,
          zIndex: 35,
          height: 54,
          borderRadius: 14,
          backgroundColor: "rgba(255, 255, 255, 0.92)",
          border: `1.5px solid ${LAB.border}`,
          boxShadow: "0 6px 20px rgba(15, 23, 42, 0.06)",
          padding: "0 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              width: 11,
              height: 11,
              borderRadius: "50%",
              backgroundColor: LAB.cyan,
              opacity: pulse,
              boxShadow: `0 0 10px ${LAB.cyan}`,
            }}
          />
          <span style={{ fontSize: 15, fontWeight: 900, letterSpacing: 1.4, color: LAB.ink }}>
            BÒ BÓC GIÁ
          </span>
          <span style={{ fontSize: 13, fontFamily: MONO_FONT, fontWeight: 700, color: LAB.inkSoft }}>
            · PHÒNG THÍ NGHIỆM GIÁ VỐN
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              padding: "4px 9px",
              borderRadius: 6,
              backgroundColor: LAB.ink,
              color: "#FFFFFF",
              fontSize: 11.5,
              fontFamily: MONO_FONT,
              fontWeight: 800,
              letterSpacing: 1,
            }}
          >
            COGS ANALYSIS
          </span>
          <span style={{ fontSize: 13, fontFamily: MONO_FONT, fontWeight: 800, color: LAB.cyanDark }}>
            {beatNumber}/{totalBeatsStr} · {formatTimecode(frame, fps)}
          </span>
        </div>
      </div>

      {/* Beat Sequences */}
      {bundle.beats.map((beat) => (
        <Sequence key={beat.id} from={beat.startFrame} durationInFrames={beat.durationFrames}>
          <BoBocGiaBeatStage beat={beat as ExtendedBeat} isLong={isLong} />
        </Sequence>
      ))}

      {/* Precision Cyan/Coral Progress Hairline */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 8,
          backgroundColor: "rgba(15, 23, 42, 0.08)",
          zIndex: 40,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${LAB.cyan} 0%, ${LAB.coral} 100%)`,
          }}
        />
      </div>

      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
