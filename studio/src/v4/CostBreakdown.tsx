import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";
import { ChannelTheme } from "./channelThemes";

export interface CostSlice {
  label: string;
  amount: number;
  color?: string;
  isMarkup?: boolean;
}

export interface CostBreakdownProps {
  theme: ChannelTheme;
  title?: string;
  subtitle?: string;
  currency?: "USD" | "VND";
  retailPrice?: number;
  slices?: CostSlice[];
  compact?: boolean;
  unitLabel?: string;
  totalLabel?: string;
  badgeLabel?: string;
  marginSuffix?: string;
  primarySummaryLabel?: string;
  secondarySummaryLabel?: string;
}

const DEFAULT_SLICES: CostSlice[] = [
  { label: "Components & Silicon (BOM)", amount: 145, color: "#06B6D4" },
  { label: "Assembly & QA", amount: 32, color: "#38BDF8" },
  { label: "Logistics & Packaging", amount: 23, color: "#818CF8" },
  { label: "Brand & Retail Markup", amount: 499, color: "#F59E0B", isMarkup: true },
];

function formatMoney(amount: number, currency: "USD" | "VND", unitLabel?: string): string {
  if (unitLabel) {
    return `${Math.round(amount).toLocaleString("vi-VN")}${unitLabel}`;
  }
  if (currency === "VND") {
    if (amount >= 1_000_000) {
      return `${(amount / 1_000_000).toFixed(1).replace(/\.0$/, "")}tr ₫`;
    }
    if (amount >= 1_000) {
      return `${Math.round(amount / 1_000)}k ₫`;
    }
    return `${Math.round(amount).toLocaleString("en-US")} ₫`;
  }
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

export const CostBreakdown: React.FC<CostBreakdownProps> = ({
  theme,
  title = "COGS VS RETAIL MARKUP",
  subtitle = "UNIT ECONOMICS BREAKDOWN",
  currency = "USD",
  retailPrice,
  slices = DEFAULT_SLICES,
  compact = false,
  unitLabel,
  totalLabel,
  badgeLabel,
  marginSuffix,
  primarySummaryLabel,
  secondarySummaryLabel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isVi = currency === "VND" || Boolean(unitLabel);
  const effectiveTotalLabel = totalLabel ?? (isVi ? "TỔNG QUY ĐỔI" : "RETAIL PRICE");
  const effectiveBadgeLabel = badgeLabel ?? (isVi ? "TỶ LỆ" : "MARKUP");
  const effectiveMarginSuffix = marginSuffix ?? (isVi ? "% TỶ TRỌNG" : "% MARGIN");
  const effectivePrimaryLabel = primarySummaryLabel ?? (isVi ? "PHẦN CHÍNH" : "COGS");
  const effectiveSecondaryLabel = secondarySummaryLabel ?? (isVi ? "PHẦN CUỐI" : "MARKUP");

  const items = slices.length > 0 ? slices : DEFAULT_SLICES;
  const computedTotal = items.reduce((acc, s) => acc + Math.max(0, s.amount), 0);
  const total = retailPrice && retailPrice > 0 ? retailPrice : Math.max(1, computedTotal);

  const cogsTotal = items
    .filter((s) => !s.isMarkup)
    .reduce((acc, s) => acc + Math.max(0, s.amount), 0);
  const markupTotal = Math.max(0, total - cogsTotal);
  const markupRatio = cogsTotal > 0 ? total / cogsTotal : 1;
  const grossMarginPct = Math.round((markupTotal / total) * 100);

  const anim = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 70 },
  });

  const radius = 128;
  const strokeWidth = 38;
  const circumference = 2 * Math.PI * radius;

  let cumulativeFraction = 0;
  const fallbackColors = [theme.accent, "#38BDF8", "#818CF8", theme.danger, "#F59E0B"];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: compact ? "24px 22px" : "30px 34px",
        background: `linear-gradient(155deg, ${theme.bgSecondary} 0%, ${theme.bg} 100%)`,
        borderRadius: 24,
        border: `1.5px solid ${theme.border}`,
        position: "relative",
        overflow: "hidden",
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Subtle grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `radial-gradient(${theme.gridColor} 1.4px, transparent 1.4px)`,
          backgroundSize: "28px 28px",
          pointerEvents: "none",
        }}
      />

      {/* Header */}
      <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 2.2, color: theme.accent, textTransform: "uppercase" }}>
            {subtitle}
          </div>
          <div style={{ fontSize: compact ? 26 : 30, fontWeight: 800, color: theme.text, marginTop: 4 }}>
            {title}
          </div>
        </div>
        <div
          style={{
            padding: "8px 16px",
            borderRadius: 12,
            backgroundColor: "rgba(239, 68, 68, 0.14)",
            border: `1.5px solid ${theme.danger}`,
            textAlign: "right",
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, color: theme.danger, letterSpacing: 1.3 }}>
            {effectiveBadgeLabel}
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: theme.text }}>
            {markupRatio.toFixed(1)}x
          </div>
        </div>
      </div>

      {/* Main Content: Donut + Breakdown List */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: compact ? "column" : "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: compact ? 20 : 32,
          flex: 1,
          marginTop: 14,
        }}
      >
        {/* Animated SVG Donut */}
        <div style={{ position: "relative", width: compact ? 290 : 330, height: compact ? 290 : 330, flexShrink: 0 }}>
          <svg viewBox="0 0 340 340" style={{ width: "100%", height: "100%" }}>
            {/* Track */}
            <circle
              cx={170}
              cy={170}
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth={strokeWidth}
            />
            {items.map((slice, idx) => {
              const frac = Math.max(0, slice.amount) / total;
              const startOffset = cumulativeFraction * circumference;
              cumulativeFraction += frac;
              const dashLength = Math.max(0, frac * circumference * anim - 4);
              const color = slice.color || fallbackColors[idx % fallbackColors.length];

              return (
                <circle
                  key={`${slice.label}-${idx}`}
                  cx={170}
                  cy={170}
                  r={radius}
                  fill="none"
                  stroke={color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={-startOffset * anim}
                  strokeLinecap="butt"
                  transform="rotate(-90 170 170)"
                />
              );
            })}
            {/* Center KPI */}
            <text x={170} y={148} textAnchor="middle" fill={theme.textMuted} fontSize={14} fontWeight={700} letterSpacing={1.5}>
              {effectiveTotalLabel}
            </text>
            <text x={170} y={188} textAnchor="middle" fill={theme.text} fontSize={36} fontWeight={800}>
              {formatMoney(total * anim, currency, unitLabel)}
            </text>
            <text x={170} y={214} textAnchor="middle" fill={theme.accent} fontSize={15} fontWeight={700}>
              {grossMarginPct}{effectiveMarginSuffix}
            </text>
          </svg>
        </div>

        {/* Stacked Legend & Bars */}
        <div style={{ flex: 1, width: "100%", display: "flex", flexDirection: "column", gap: 14 }}>
          {items.map((slice, idx) => {
            const pct = Math.round((slice.amount / total) * 100);
            const color = slice.color || fallbackColors[idx % fallbackColors.length];
            const barSpring = spring({
              frame: Math.max(0, frame - idx * 5),
              fps,
              config: { damping: 18, stiffness: 90 },
            });

            return (
              <div
                key={`${slice.label}-${idx}`}
                style={{
                  padding: "12px 16px",
                  borderRadius: 14,
                  backgroundColor: "rgba(255,255,255,0.04)",
                  border: `1px solid ${slice.isMarkup ? color : "rgba(255,255,255,0.08)"}`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 4,
                        backgroundColor: color,
                        display: "inline-block",
                      }}
                    />
                    <span style={{ fontSize: 16, fontWeight: 700, color: theme.text }}>
                      {slice.label}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                    <span style={{ fontSize: 18, fontWeight: 800, color }}>
                      {formatMoney(slice.amount * barSpring, currency, unitLabel)}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: theme.textMuted }}>
                      ({pct}%)
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: "rgba(255,255,255,0.08)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${interpolate(barSpring, [0, 1], [0, Math.max(3, pct)])}%`,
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

      {/* Bottom Stacked COGS vs Markup Summary Bar */}
      <div style={{ position: "relative", zIndex: 2, marginTop: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
          <span style={{ color: theme.accent }}>
            {effectivePrimaryLabel}: {formatMoney(cogsTotal, currency, unitLabel)} ({100 - grossMarginPct}%)
          </span>
          <span style={{ color: theme.danger }}>
            {effectiveSecondaryLabel}: {formatMoney(markupTotal, currency, unitLabel)} ({grossMarginPct}%)
          </span>
        </div>
        <div
          style={{
            height: 14,
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.08)",
            display: "flex",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${(100 - grossMarginPct) * anim}%`,
              backgroundColor: theme.accent,
              height: "100%",
            }}
          />
          <div
            style={{
              width: `${grossMarginPct * anim}%`,
              backgroundColor: theme.danger,
              height: "100%",
            }}
          />
        </div>
      </div>
    </div>
  );
};
