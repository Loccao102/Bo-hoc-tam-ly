import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { V5_FONTS } from "../../fontsV5";

export type TeardownProductCategory =
  | "smartphone"
  | "drink_cup"
  | "headphones"
  | "charger"
  | "sneaker"
  | "phone_case"
  | "generic_box";

export type ExplodedLayerSpec = {
  label: string;
  cost: string;
  pct?: string;
  note?: string;
  color?: string;
};

export type SupplyChainNodeSpec = {
  step: string;
  title: string;
  location?: string;
  priceTag: string;
  note?: string;
  highlight?: boolean;
};

export type ReceiptRowSpec = {
  label: string;
  amount: string;
  pct?: string;
  isHighlight?: boolean;
  isTotal?: boolean;
};

/* -------------------------------------------------------------------------- */
/* Modern 2026 Editorial Studio Palette (Apple × Vox × Warm Paper Lab)        */
/* -------------------------------------------------------------------------- */

const UI = {
  card: "#FFFFFF",
  tray: "#F4F6F9",
  trayDeep: "#EBF0F5",
  ink: "#0F172A",
  inkSoft: "#64748B",
  inkMuted: "#94A3B8",
  border: "rgba(15, 23, 42, 0.08)",
  borderStrong: "rgba(15, 23, 42, 0.14)",
  shadow: "0 20px 48px -16px rgba(15, 23, 42, 0.10), 0 4px 12px rgba(15, 23, 42, 0.04)",
  shadowSm: "0 8px 20px -6px rgba(15, 23, 42, 0.08)",
  emerald: "#059669",
  emeraldSoft: "#ECFDF5",
  emeraldBorder: "rgba(5, 150, 105, 0.25)",
  coral: "#E11D48",
  coralSoft: "#FFF1F2",
  coralBorder: "rgba(225, 29, 72, 0.22)",
  amber: "#D97706",
  amberSoft: "#FFFBEB",
  sky: "#0284C7",
  skySoft: "#F0F9FF",
  violet: "#7C3AED",
};

const SERIES_COLORS = [UI.emerald, UI.sky, UI.amber, UI.coral, UI.violet, "#0D9488"];

function parsePct(pct?: string): number {
  if (!pct) return 0;
  const m = pct.replace(",", ".").match(/[\d.]+/);
  return m ? Math.min(100, Math.max(4, parseFloat(m[0]))) : 0;
}

const ModernCardShell: React.FC<{ children: React.ReactNode; bg?: string; padding?: string }> = ({
  children,
  bg = UI.card,
  padding = "26px 26px",
}) => (
  <div
    style={{
      width: "100%",
      height: "100%",
      backgroundColor: bg,
      borderRadius: 30,
      border: `1.5px solid ${UI.border}`,
      boxShadow: UI.shadow,
      padding,
      position: "relative",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      fontFamily: V5_FONTS.sans,
      color: UI.ink,
    }}
  >
    {children}
  </div>
);

/** Sleek 2026 Modern Flat-Depth Vector Product Art (0-Quota, Soft Shadows & Gradients) */
const ModernProductSVG: React.FC<{
  category: TeardownProductCategory;
  accentColor?: string;
  explodeGap: number;
}> = ({ category, accentColor = UI.emerald, explodeGap }) => {
  if (category === "smartphone") {
    const fanX = explodeGap * 148;
    return (
      <g>
        <defs>
          <linearGradient id="phoneBackGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
          <linearGradient id="phoneBoardGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="phoneOledGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>
          <filter id="softDropV10" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#0F172A" floodOpacity="0.16" />
          </filter>
        </defs>

        {/* Subtle CAD rails */}
        <line x1={-fanX - 30} y1={0} x2={fanX + 30} y2={0} stroke="#CBD5E1" strokeWidth={2} strokeDasharray="6 6" />

        {/* Left: Titanium Back + Triple Lens Module */}
        <g transform={`translate(${-fanX}, 0)`} filter="url(#softDropV10)">
          <rect x={-62} y={-110} width={124} height={220} rx={24} fill="url(#phoneBackGrad)" stroke="#94A3B8" strokeWidth={1.5} />
          <rect x={-48} y={-96} width={58} height={58} rx={14} fill="#E2E8F0" stroke="#94A3B8" strokeWidth={1.2} />
          <circle cx={-33} cy={-81} r={10} fill="#0F172A" stroke="#64748B" strokeWidth={2} />
          <circle cx={-33} cy={-53} r={10} fill="#0F172A" stroke="#64748B" strokeWidth={2} />
          <circle cx={-7} cy={-67} r={10} fill="#0F172A" stroke="#64748B" strokeWidth={2} />
          <rect x={-46} y={76} width={92} height={24} rx={12} fill="#0F172A" />
          <text x={0} y={92} textAnchor="middle" fill="#FFFFFF" fontSize={11.5} fontWeight={800}>
            3 CAMERA
          </text>
        </g>

        {/* Center: Mainboard (SoC 3nm + NAND + Battery) */}
        <g transform="translate(0, 0)" filter="url(#softDropV10)">
          <rect x={-64} y={-110} width={128} height={220} rx={22} fill="url(#phoneBoardGrad)" />
          <rect x={-50} y={-92} width={54} height={52} rx={10} fill="#F59E0B" />
          <text x={-23} y={-62} textAnchor="middle" fill="#0F172A" fontSize={11.5} fontWeight={900}>
            SoC 3nm
          </text>
          <rect x={12} y={-90} width={38} height={48} rx={8} fill="#38BDF8" />
          <text x={31} y={-62} textAnchor="middle" fill="#0F172A" fontSize={10.5} fontWeight={900}>
            NAND
          </text>
          <rect x={-50} y={-24} width={100} height={120} rx={14} fill="#10B981" />
          <text x={0} y={41} textAnchor="middle" fill="#FFFFFF" fontSize={13.5} fontWeight={900}>
            PIN LI-ION
          </text>
        </g>

        {/* Right: OLED 120Hz Glass */}
        <g transform={`translate(${fanX}, 0)`} filter="url(#softDropV10)">
          <rect x={-62} y={-110} width={124} height={220} rx={24} fill="url(#phoneOledGrad)" />
          <rect x={-20} y={-96} width={40} height={9} rx={4.5} fill="#0F172A" />
          <path d="M -38 -62 L 32 8" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.22} />
          <rect x={-48} y={76} width={96} height={24} rx={12} fill="rgba(255,255,255,0.20)" />
          <text x={0} y={92} textAnchor="middle" fill="#FFFFFF" fontSize={11.5} fontWeight={800}>
            OLED 120Hz
          </text>
        </g>
      </g>
    );
  }

  if (category === "drink_cup") {
    return (
      <g transform="scale(1.14)">
        <defs>
          <linearGradient id="matchaGradV10" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
          <linearGradient id="milkGradV10" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F1F5F9" />
          </linearGradient>
          <linearGradient id="syrupGradV10" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <filter id="cupDropV10" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#0F172A" floodOpacity="0.12" />
          </filter>
        </defs>

        {/* Lid & Straw */}
        <g transform={`translate(0, ${-explodeGap * 16})`} filter="url(#cupDropV10)">
          <rect x={16} y={-142} width={15} height={68} rx={7} fill="#E11D48" transform="rotate(11)" />
          <path d="M -82 -76 Q 0 -122 82 -76 Z" fill="#FFFFFF" fillOpacity={0.94} stroke="#CBD5E1" strokeWidth={2} />
          <ellipse cx={0} cy={-76} rx={86} ry={12} fill="#F8FAFC" stroke="#CBD5E1" strokeWidth={2} />
        </g>

        {/* Matcha Layer */}
        <g transform={`translate(0, ${-explodeGap * 4})`} filter="url(#cupDropV10)">
          <path d="M -78 -56 L 78 -56 L 71 -2 L -71 -2 Z" fill={accentColor === UI.emerald ? "url(#matchaGradV10)" : accentColor} />
          <text x={0} y={-24} textAnchor="middle" fill="#FFFFFF" fontSize={13.5} fontWeight={800} letterSpacing={0.5}>
            4G MATCHA NHẬT
          </text>
        </g>

        {/* Fresh Milk + Ice Layer */}
        <g transform={`translate(0, ${explodeGap * 6})`} filter="url(#cupDropV10)">
          <path d="M -70 4 L 70 4 L 62 58 L -62 58 Z" fill="url(#milkGradV10)" stroke="#CBD5E1" strokeWidth={1.8} />
          <rect x={-42} y={11} width={18} height={16} rx={5} fill="#E0F2FE" transform="rotate(-10 -33 19)" />
          <rect x={24} y={11} width={18} height={16} rx={5} fill="#E0F2FE" transform="rotate(12 33 19)" />
          <text x={0} y={48} textAnchor="middle" fill="#334155" fontSize={12.5} fontWeight={800}>
            150ML SỮA TƯƠI
          </text>
        </g>

        {/* Syrup + PET Base */}
        <g transform={`translate(0, ${explodeGap * 16})`} filter="url(#cupDropV10)">
          <path d="M -60 64 L 60 64 L 52 106 L -52 106 Z" fill="url(#syrupGradV10)" />
          <text x={0} y={90} textAnchor="middle" fill="#0F172A" fontSize={12} fontWeight={800}>
            SYRUP + LY PET
          </text>
        </g>
      </g>
    );
  }

  if (category === "headphones") {
    return (
      <g>
        <path
          d={`M -88 ${-12 - explodeGap * 16} C -88 ${-128 - explodeGap * 16}, 88 ${-128 - explodeGap * 16}, 88 ${-12 - explodeGap * 16}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth={16}
          strokeLinecap="round"
        />
        <g transform={`translate(${-explodeGap * 16}, 18)`}>
          <rect x={-102} y={-38} width={44} height={94} rx={20} fill="#0F172A" />
          <circle cx={-48} cy={10} r={22} fill={UI.sky} />
        </g>
        <g transform={`translate(${explodeGap * 16}, 18)`}>
          <rect x={58} y={-38} width={44} height={94} rx={20} fill="#0F172A" />
          <rect x={28} y={-12} width={26} height={42} rx={8} fill={UI.emerald} />
        </g>
      </g>
    );
  }

  if (category === "charger") {
    return (
      <g>
        <g transform={`translate(0, ${-explodeGap * 12})`}>
          <rect x={-76} y={-88} width={152} height={150} rx={26} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={2} />
          <rect x={-38} y={-50} width={76} height={42} rx={10} fill="#F59E0B" />
          <text x={0} y={-24} textAnchor="middle" fill="#0F172A" fontSize={15} fontWeight={900}>
            CHIP GaN
          </text>
          <rect x={-46} y={10} width={92} height={32} rx={10} fill={UI.emerald} />
          <text x={0} y={31} textAnchor="middle" fill="#FFFFFF" fontSize={13} fontWeight={800}>
            BIẾN ÁP 65W
          </text>
        </g>
        <g transform={`translate(0, ${explodeGap * 14})`}>
          <rect x={-36} y={72} width={14} height={46} rx={5} fill="#94A3B8" />
          <rect x={22} y={72} width={14} height={46} rx={5} fill="#94A3B8" />
        </g>
      </g>
    );
  }

  return (
    <g>
      <g transform={`translate(0, ${-explodeGap * 16})`}>
        <rect x={-86} y={-90} width={172} height={52} rx={16} fill="#F59E0B" />
        <text x={0} y={-58} textAnchor="middle" fill="#0F172A" fontSize={15} fontWeight={900}>
          VỎ & BAO BÌ
        </text>
      </g>
      <rect x={-86} y={-24} width={172} height={60} rx={16} fill={accentColor} />
      <text x={0} y={12} textAnchor="middle" fill="#FFFFFF" fontSize={15} fontWeight={900}>
        LÕI LINH KIỆN
      </text>
      <g transform={`translate(0, ${explodeGap * 16})`}>
        <rect x={-86} y={52} width={172} height={52} rx={16} fill={UI.sky} />
        <text x={0} y={84} textAnchor="middle" fill="#FFFFFF" fontSize={15} fontWeight={900}>
          GIA CÔNG
        </text>
      </g>
    </g>
  );
};

/* -------------------------------------------------------------------------- */
/* 1. Modern Exploded Product Blueprint Stage (2026 Editorial UI)             */
/* -------------------------------------------------------------------------- */

export const UniversalExplodedStageV6: React.FC<{
  productName?: string;
  productCategory?: TeardownProductCategory;
  accentColor?: string;
  cutoutSrc?: string;
  retailPrice?: string;
  bomTotal?: string;
  bomPct?: string;
  layers?: ExplodedLayerSpec[];
  compact?: boolean;
}> = ({
  productName = "SẢN PHẨM THỰC TẾ",
  productCategory = "smartphone",
  accentColor = UI.emerald,
  cutoutSrc,
  retailPrice = "25.000.000Đ",
  bomTotal = "~12.000.000Đ",
  bomPct = "48% GIÁ BÁN",
  layers = [
    { label: "Chip xử lý & Modem 5G", cost: "3.300K", pct: "27%" },
    { label: "Màn hình OLED 120Hz", cost: "2.700K", pct: "23%" },
    { label: "Cụm 3 ống kính Camera", cost: "2.200K", pct: "18%" },
    { label: "Khung vỏ, RAM, Pin & Lắp ráp", cost: "3.800K", pct: "32%" },
  ],
  compact = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const explodeGap = spring({ frame: Math.max(0, frame - 5), fps, config: { damping: 16, stiffness: 95 } });

  return (
    <ModernCardShell padding={compact ? "22px 24px" : "22px 26px"}>
      {/* Clean Micro-Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div style={{ fontSize: 15, fontWeight: 800, color: UI.inkSoft, letterSpacing: 1.2, textTransform: "uppercase" }}>
          {productName}
        </div>
        <div
          style={{
            padding: "6px 14px",
            borderRadius: 999,
            backgroundColor: UI.coralSoft,
            color: UI.coral,
            fontSize: 16,
            fontWeight: 900,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          Giá bán {retailPrice}
        </div>
      </div>

      {/* Main Split: Showcase Tray + Modern Breakdown Rows */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: compact ? "column" : "row",
          alignItems: "center",
          gap: compact ? 18 : 24,
          margin: "14px 0",
          minHeight: 0,
        }}
      >
        {/* Clean Light Studio Showcase Tray */}
        <div
          style={{
            flex: compact ? "0 0 43%" : "0 0 44%",
            width: "100%",
            height: compact ? "auto" : "100%",
            background: `linear-gradient(180deg, ${UI.tray} 0%, ${UI.trayDeep} 100%)`,
            borderRadius: 22,
            border: `1px solid ${UI.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          {cutoutSrc ? (
            <Img
              src={staticFile(cutoutSrc)}
              style={{
                maxWidth: "80%",
                maxHeight: "86%",
                objectFit: "contain",
                transform: `scale(${0.92 + explodeGap * 0.08})`,
                filter: "drop-shadow(0 16px 28px rgba(15,23,42,0.18))",
              }}
            />
          ) : (
            <svg
              viewBox={productCategory === "smartphone" ? "-230 -132 460 264" : "-140 -164 280 315"}
              style={{ width: "100%", height: "100%", maxHeight: compact ? 370 : 440 }}
            >
              <ModernProductSVG
                category={productCategory}
                accentColor={accentColor}
                explodeGap={explodeGap}
              />
            </svg>
          )}
        </div>

        {/* Sleek Breakdown Rows with Built-in Share Bars */}
        <div style={{ flex: 1, width: "100%", display: "flex", flexDirection: "column", justifyContent: "space-evenly", gap: 10 }}>
          {layers.slice(0, 6).map((layer, idx) => {
            const sp = spring({
              frame: Math.max(0, frame - 8 - idx * 6),
              fps,
              config: { damping: 16, stiffness: 120 },
            });
            const color = layer.color || SERIES_COLORS[idx % SERIES_COLORS.length];
            const pctNum = parsePct(layer.pct) || Math.max(12, 42 - idx * 8);
            return (
              <div
                key={idx}
                style={{
                  padding: compact ? "14px 18px" : "12px 16px",
                  borderRadius: 18,
                  backgroundColor: "#F8FAFC",
                  border: `1px solid ${UI.border}`,
                  opacity: sp,
                  transform: `translateY(${interpolate(sp, [0, 1], [14, 0])}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        backgroundColor: color,
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: compact ? 22 : 18, fontWeight: 800, color: UI.ink, lineHeight: 1.2 }}>
                        {layer.label}
                      </div>
                      {layer.note && (
                        <div style={{ fontSize: 15, fontWeight: 500, color: UI.inkSoft, marginTop: 2 }}>
                          {layer.note}
                        </div>
                      )}
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div
                      style={{
                        fontSize: compact ? 24 : 20,
                        fontWeight: 900,
                        color: UI.ink,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {layer.cost}
                    </div>
                    {layer.pct && (
                      <div style={{ fontSize: 14, fontWeight: 700, color: UI.inkSoft, fontVariantNumeric: "tabular-nums" }}>
                        {layer.pct}
                      </div>
                    )}
                  </div>
                </div>
                {/* Thin proportional share bar */}
                <div style={{ height: 5, borderRadius: 999, backgroundColor: "rgba(15, 23, 42, 0.06)", marginTop: 10, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${pctNum * sp}%`,
                      height: "100%",
                      borderRadius: 999,
                      backgroundColor: color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sleek High-Contrast Dark Total Summary Pill */}
      <div
        style={{
          padding: compact ? "16px 22px" : "14px 20px",
          borderRadius: 18,
          backgroundColor: UI.ink,
          color: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <span style={{ fontSize: compact ? 18 : 16, fontWeight: 700, color: "#CBD5E1", letterSpacing: 0.4 }}>
          Tổng giá vốn linh kiện / nguyên liệu
        </span>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
          <span style={{ fontSize: compact ? 28 : 24, fontWeight: 900, color: "#34D399", fontVariantNumeric: "tabular-nums" }}>
            {bomTotal}
          </span>
          <span
            style={{
              padding: "3px 10px",
              borderRadius: 999,
              backgroundColor: "rgba(52, 211, 153, 0.16)",
              color: "#6EE7B7",
              fontSize: 14,
              fontWeight: 800,
            }}
          >
            {bomPct}
          </span>
        </div>
      </div>
    </ModernCardShell>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Modern Markup Duel (Sleek Comparison Cards + Floating Pill Multiplier)  */
/* -------------------------------------------------------------------------- */

export const UniversalMarkupDuelV6: React.FC<{
  title?: string;
  leftLabel?: string;
  leftSub?: string;
  leftPrice?: string;
  rightLabel?: string;
  rightSub?: string;
  rightPrice?: string;
  stampText?: string;
  bottomTakeaway?: string;
  compact?: boolean;
}> = ({
  title = "SO SÁNH CHÊNH LỆCH GIÁ",
  leftLabel = "GIÁ NGUYÊN LIỆU",
  leftSub = "4g bột matcha Nhật + sữa + ly",
  leftPrice = "16.000đ",
  rightLabel = "GIÁ BÁN LẺ",
  rightSub = "Mặt bằng + Nhân sự + App + Lãi",
  rightPrice = "75.000đ",
  stampText = "GẤP 4,7 LẦN",
  bottomTakeaway = "Tiền nguyên liệu chỉ chiếm ~21% — 59.000đ còn lại gánh chi phí vận hành.",
  compact = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const leftPop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 115 } });
  const rightPop = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 16, stiffness: 115 } });
  const badgeSpring = spring({ frame: Math.max(0, frame - 22), fps, config: { damping: 12, stiffness: 180 } });

  return (
    <ModernCardShell padding={compact ? "26px 26px" : "24px 28px"}>
      <div style={{ fontSize: 15, fontWeight: 800, color: UI.inkSoft, letterSpacing: 1.4, textTransform: "uppercase" }}>
        {title}
      </div>

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: compact ? "column" : "row",
          alignItems: "stretch",
          justifyContent: "center",
          gap: 18,
          margin: "20px 0",
          position: "relative",
        }}
      >
        {/* Cost Card */}
        <div
          style={{
            flex: 1,
            backgroundColor: UI.emeraldSoft,
            borderRadius: 24,
            border: `1.5px solid ${UI.emeraldBorder}`,
            padding: "28px 24px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            opacity: leftPop,
            transform: `translateY(${interpolate(leftPop, [0, 1], [16, 0])}px)`,
          }}
        >
          <span
            style={{
              padding: "5px 14px",
              borderRadius: 999,
              backgroundColor: UI.emerald,
              color: "#FFFFFF",
              fontSize: 14,
              fontWeight: 800,
              letterSpacing: 0.8,
            }}
          >
            {leftLabel}
          </span>
          <div
            style={{
              fontSize: compact ? 64 : 52,
              fontWeight: 900,
              color: UI.ink,
              margin: "14px 0 8px 0",
              lineHeight: 1.02,
              fontVariantNumeric: "tabular-nums",
              letterSpacing: -1.5,
            }}
          >
            {leftPrice}
          </div>
          <div style={{ fontSize: compact ? 20 : 17, fontWeight: 600, color: UI.inkSoft }}>{leftSub}</div>
        </div>

        {/* Retail Card */}
        <div
          style={{
            flex: 1,
            backgroundColor: UI.coralSoft,
            borderRadius: 24,
            border: `1.5px solid ${UI.coralBorder}`,
            padding: "28px 24px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            opacity: rightPop,
            transform: `translateY(${interpolate(rightPop, [0, 1], [16, 0])}px)`,
          }}
        >
          <span
            style={{
              padding: "5px 14px",
              borderRadius: 999,
              backgroundColor: UI.coral,
              color: "#FFFFFF",
              fontSize: 14,
              fontWeight: 800,
              letterSpacing: 0.8,
            }}
          >
            {rightLabel}
          </span>
          <div
            style={{
              fontSize: compact ? 64 : 52,
              fontWeight: 900,
              color: UI.coral,
              margin: "14px 0 8px 0",
              lineHeight: 1.02,
              fontVariantNumeric: "tabular-nums",
              letterSpacing: -1.5,
            }}
          >
            {rightPrice}
          </div>
          <div style={{ fontSize: compact ? 20 : 17, fontWeight: 600, color: UI.inkSoft }}>{rightSub}</div>
        </div>

        {/* Floating Modern Dark Multiplier Badge */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(-50%, -50%) scale(${badgeSpring})`,
            padding: "12px 26px",
            borderRadius: 999,
            backgroundColor: UI.ink,
            color: "#FFFFFF",
            boxShadow: "0 16px 32px rgba(15, 23, 42, 0.28)",
            fontSize: compact ? 28 : 24,
            fontWeight: 900,
            letterSpacing: 0.5,
            whiteSpace: "nowrap",
            zIndex: 10,
          }}
        >
          {stampText}
        </div>
      </div>

      <div
        style={{
          padding: "14px 20px",
          borderRadius: 16,
          backgroundColor: UI.tray,
          fontSize: compact ? 19 : 17,
          fontWeight: 700,
          color: UI.ink,
          textAlign: "center",
        }}
      >
        {bottomTakeaway}
      </div>
    </ModernCardShell>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Modern Supply Chain Stepper (Clean Timeline & Price Escalation)         */
/* -------------------------------------------------------------------------- */

export const UniversalSupplyChainV6: React.FC<{
  title?: string;
  nodes?: SupplyChainNodeSpec[];
  compact?: boolean;
}> = ({
  title = "HÀNH TRÌNH ĐỘI GIÁ",
  nodes = [
    { step: "01", title: "Mỏ khoáng sản & Cát tinh khiết", location: "Úc / Nam Mỹ", priceTag: "~1,5tr" },
    { step: "02", title: "Nhà máy màn hình & Camera", location: "Bắc Ninh / Thái Nguyên", priceTag: "~8,2tr", highlight: true },
    { step: "03", title: "Lắp ráp & Kiểm định EMS", location: "Dây chuyền tự động", priceTag: "12,0tr" },
    { step: "04", title: "R&D, Marketing, Thuế & Bán lẻ", location: "Cửa hàng tại VN", priceTag: "25,0tr", highlight: true },
  ],
  compact = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <ModernCardShell padding={compact ? "26px 26px" : "24px 28px"}>
      <div style={{ fontSize: 15, fontWeight: 800, color: UI.inkSoft, letterSpacing: 1.4, textTransform: "uppercase" }}>
        {title}
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-evenly", gap: 14, margin: "16px 0" }}>
        {nodes.slice(0, 5).map((n, idx) => {
          const sp = spring({
            frame: Math.max(0, frame - 6 - idx * 8),
            fps,
            config: { damping: 16, stiffness: 120 },
          });
          return (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                opacity: sp,
                transform: `translateY(${interpolate(sp, [0, 1], [16, 0])}px)`,
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  backgroundColor: n.highlight ? UI.coral : UI.ink,
                  color: "#FFFFFF",
                  fontSize: 16,
                  fontWeight: 900,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {n.step}
              </div>
              <div
                style={{
                  flex: 1,
                  padding: "16px 20px",
                  borderRadius: 18,
                  backgroundColor: n.highlight ? UI.coralSoft : UI.tray,
                  border: `1.5px solid ${n.highlight ? UI.coralBorder : UI.border}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontSize: compact ? 21 : 18, fontWeight: 800, color: UI.ink }}>{n.title}</div>
                  {n.location && <div style={{ fontSize: 15, fontWeight: 500, color: UI.inkSoft, marginTop: 2 }}>{n.location}</div>}
                </div>
                <div
                  style={{
                    padding: "7px 14px",
                    borderRadius: 999,
                    backgroundColor: n.highlight ? UI.coral : UI.ink,
                    color: "#FFFFFF",
                    fontSize: compact ? 20 : 18,
                    fontWeight: 900,
                    fontVariantNumeric: "tabular-nums",
                    whiteSpace: "nowrap",
                  }}
                >
                  {n.priceTag}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ fontSize: 13, fontWeight: 700, color: UI.inkMuted, textAlign: "right", letterSpacing: 0.8 }}>
        CHUỖI CUNG ỨNG THỰC TẾ · BÒ BÓC GIÁ
      </div>
    </ModernCardShell>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Modern Audit Receipt Card (Sleek Fintech Breakdown + Visual Share Bars) */
/* -------------------------------------------------------------------------- */

export const UniversalReceiptRollV6: React.FC<{
  shopName?: string;
  itemName?: string;
  rows?: ReceiptRowSpec[];
  stampText?: string;
  compact?: boolean;
}> = ({
  shopName = "SỔ SÁCH VẬN HÀNH",
  itemName = "01 LY MATCHA LATTE · 75.000Đ",
  rows = [
    { label: "Nguyên liệu (4g Matcha + Sữa + Ly)", amount: "16.000đ", pct: "21%" },
    { label: "Mặt bằng trung tâm", amount: "18.000đ", pct: "24%" },
    { label: "Nhân sự ca kíp", amount: "14.000đ", pct: "19%" },
    { label: "Điện máy lạnh + Khấu hao + App", amount: "17.000đ", pct: "23%" },
    { label: "Lãi ròng thực tế chủ quán", amount: "~10.000đ", pct: "13%", isHighlight: true },
  ],
  stampText = "LÃI THẬT ~13%",
  compact = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardEnter = spring({ frame, fps, config: { damping: 18, stiffness: 105 } });
  const badgePop = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 13, stiffness: 190 } });

  return (
    <ModernCardShell bg="#F8FAFC" padding={compact ? "24px 24px" : "22px 26px"}>
      {/* Clean White Receipt Sheet */}
      <div
        style={{
          flex: 1,
          backgroundColor: "#FFFFFF",
          borderRadius: 24,
          border: `1.5px solid ${UI.border}`,
          boxShadow: UI.shadowSm,
          padding: compact ? "26px 26px 22px 26px" : "22px 26px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          transform: `translateY(${interpolate(cardEnter, [0, 1], [24, 0])}px)`,
          opacity: cardEnter,
        }}
      >
        {/* Top Audit Title */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, paddingBottom: 18, borderBottom: `1.5px solid ${UI.border}` }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: UI.inkSoft, letterSpacing: 1.4, textTransform: "uppercase" }}>
              {shopName}
            </div>
            <div style={{ fontSize: compact ? 26 : 22, fontWeight: 900, color: UI.ink, marginTop: 4, letterSpacing: -0.5 }}>
              {itemName}
            </div>
          </div>
          <div
            style={{
              padding: "8px 16px",
              borderRadius: 999,
              backgroundColor: UI.emeraldSoft,
              border: `1.5px solid ${UI.emeraldBorder}`,
              color: UI.emerald,
              fontSize: compact ? 18 : 16,
              fontWeight: 900,
              whiteSpace: "nowrap",
              transform: `scale(${badgePop})`,
            }}
          >
            {stampText}
          </div>
        </div>

        {/* Clean Rows with Integrated Horizontal Share Bars */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-evenly", gap: 12, margin: "18px 0" }}>
          {rows.map((r, idx) => {
            const sp = spring({
              frame: Math.max(0, frame - 6 - idx * 6),
              fps,
              config: { damping: 16, stiffness: 125 },
            });
            const pctVal = parsePct(r.pct) || 20;
            const barColor = r.isHighlight ? UI.emerald : SERIES_COLORS[idx % SERIES_COLORS.length];
            return (
              <div
                key={idx}
                style={{
                  padding: r.isHighlight ? "16px 18px" : "10px 4px",
                  borderRadius: r.isHighlight ? 18 : 0,
                  backgroundColor: r.isHighlight ? UI.emeraldSoft : "transparent",
                  border: r.isHighlight ? `1.5px solid ${UI.emeraldBorder}` : "none",
                  opacity: sp,
                  transform: `translateY(${interpolate(sp, [0, 1], [10, 0])}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
                  <span style={{ fontSize: compact ? 23 : 19, fontWeight: r.isHighlight ? 900 : 700, color: r.isHighlight ? UI.emerald : UI.ink }}>
                    {r.label}
                  </span>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>
                    <span style={{ fontSize: compact ? 26 : 21, fontWeight: 900, color: r.isHighlight ? UI.emerald : UI.ink }}>
                      {r.amount}
                    </span>
                    {r.pct && (
                      <span style={{ fontSize: 15, fontWeight: 700, color: UI.inkSoft }}>
                        {r.pct}
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ height: 6, borderRadius: 999, backgroundColor: "rgba(15, 23, 42, 0.06)", marginTop: 9, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${Math.min(100, pctVal * 2.6) * sp}%`,
                      height: "100%",
                      borderRadius: 999,
                      backgroundColor: barColor,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Clean Subtle Footer */}
        <div
          style={{
            borderTop: `1.5px solid ${UI.border}`,
            paddingTop: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 14,
            fontWeight: 600,
            color: UI.inkMuted,
          }}
        >
          <span>Ước tính cơ cấu ngành · 2026</span>
          <span style={{ fontWeight: 800, color: UI.inkSoft }}>BÒ BÓC GIÁ</span>
        </div>
      </div>
    </ModernCardShell>
  );
};
