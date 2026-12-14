import React from "react";
import {
  AbsoluteFill,
  Audio,
  Series,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BullHost } from "../../components/BullHost";
import { FontStyles } from "../../components/PaperElements";
import { V5_FONTS } from "../../v5/fontsV5";
import { KineticCaptionV5 } from "../../v5/KineticCaptionV5";
import { ParallaxArchive25D } from "../../v5/engines/history/ParallaxArchive25D";
import {
  COW_MOOD_MAP,
  CowMood,
  ShowrunnerBeat,
  ShowrunnerBundle,
} from "../channelThemes";
import { computeV4MouthOpen } from "../v4MotionHelpers";

export type BoBocGiaVideoProps = {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
};

type ExtendedBeat = ShowrunnerBeat & {
  highlight_words?: string[];
};

/* -------------------------------------------------------------------------- */
/* Editorial Dark Espresso-Slate Studio Palette (v8)                          */
/* -------------------------------------------------------------------------- */

const LAB = {
  bg: "#101216",
  surface: "#171B22",
  surfaceElevated: "#1E242E",
  paper: "#F6F1E5",
  paperInk: "#171412",
  ink: "#FAF6EE",
  inkMuted: "#A8B3C4",
  amber: "#F59E0B",
  amberBright: "#FCD34D",
  crimson: "#EF4444",
  crimsonSoft: "rgba(239, 68, 68, 0.16)",
  emerald: "#10B981",
  emeraldSoft: "rgba(16, 185, 129, 0.16)",
  cyan: "#38BDF8",
  border: "rgba(250, 246, 238, 0.14)",
  borderAmber: "rgba(245, 158, 11, 0.42)",
};

const MONO_FONT = V5_FONTS.mono;
const FONT_FAMILY = V5_FONTS.sans;

function formatVnd(amount: number, currency: "USD" | "VND" = "VND"): string {
  if (currency === "USD") {
    return `$${Math.round(amount).toLocaleString("en-US")}`;
  }
  const rounded = Math.round(amount);
  if (Math.abs(rounded) >= 1_000_000) {
    return `${(rounded / 1_000_000).toFixed(1).replace(/\.0$/, "")}tr`;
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
/* Module 1: Illuminated 3D Boba Cup Cross-Section (BobaBomCupV8)             */
/* -------------------------------------------------------------------------- */

interface TeardownLayer {
  name: string;
  material?: string;
  spec?: string;
  costLabel?: string;
  color?: string;
}

const DEFAULT_BOBA_LAYERS: TeardownLayer[] = [
  { name: "Ly PP + Màng ép + Ống hút", material: "Bao bì in logo", spec: "Đắt hơn cốt trà", costLabel: "2.300đ", color: "#94A3B8" },
  { name: "Đá viên tinh khiết RO", material: "180g đá sạch", spec: "Vận hành máy đá", costLabel: "700đ", color: "#38BDF8" },
  { name: "Sữa tươi & Bột kem béo", material: "120ml pha chuẩn", spec: "Lớp đắt nhất", costLabel: "3.900đ", color: "#F59E0B" },
  { name: "Cốt trà Oolong ủ sẵn", material: "6g trà sỉ 280k/kg", spec: "200ml cốt trà", costLabel: "1.800đ", color: "#10B981" },
  { name: "Syrup & Đường mía", material: "30ml mức 70%", spec: "Tạo vị ngọt", costLabel: "900đ", color: "#A78BFA" },
  { name: "Trân châu đường đen", material: "60g topping nấu", spec: "Bột năng + đường", costLabel: "2.200đ", color: "#EF4444" },
];

const BobaBomCupV8: React.FC<{
  productName?: string;
  productSubtitle?: string;
  layers?: TeardownLayer[];
  compact: boolean;
}> = ({
  productName = "LY TRÀ SỮA SIZE L (700ML)",
  productSubtitle = "BÓC TÁCH ĐỊNH LƯỢNG BOM",
  layers = DEFAULT_BOBA_LAYERS,
  compact,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = layers.length > 0 ? layers.slice(0, 6) : DEFAULT_BOBA_LAYERS;
  const reveal = spring({ frame, fps, config: { damping: 16, stiffness: 88 } });

  const cupLayers = [
    { topY: 70, h: 48, wTop: 214, wBot: 204, fill: "rgba(148, 163, 184, 0.34)", stroke: "#CBD5E1", tag: "2.300đ" },
    { topY: 122, h: 66, wTop: 202, wBot: 190, fill: "rgba(56, 189, 248, 0.32)", stroke: "#38BDF8", tag: "700đ" },
    { topY: 192, h: 98, wTop: 188, wBot: 170, fill: "rgba(245, 158, 11, 0.45)", stroke: "#FBBF24", tag: "3.900đ" },
    { topY: 294, h: 86, wTop: 168, wBot: 152, fill: "rgba(16, 185, 129, 0.38)", stroke: "#34D399", tag: "1.800đ" },
    { topY: 384, h: 52, wTop: 150, wBot: 140, fill: "rgba(167, 139, 250, 0.36)", stroke: "#C4B5FD", tag: "900đ" },
    { topY: 440, h: 78, wTop: 138, wBot: 122, fill: "rgba(239, 68, 68, 0.44)", stroke: "#FCA5A5", tag: "2.200đ" },
  ];

  const cx = 152;
  const floatY = Math.sin(frame * 0.06) * 4;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: LAB.surface,
        borderRadius: 18,
        border: `1.5px solid ${LAB.borderAmber}`,
        padding: compact ? "22px 22px 18px 22px" : "24px 28px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontFamily: MONO_FONT, fontSize: 12.5, fontWeight: 800, color: LAB.amber, letterSpacing: 1.8 }}>
            {productSubtitle}
          </div>
          <div style={{ fontSize: compact ? 26 : 28, fontWeight: 900, color: LAB.ink, marginTop: 3 }}>
            {productName}
          </div>
        </div>
        <div
          style={{
            padding: "6px 12px",
            borderRadius: 8,
            backgroundColor: "rgba(245, 158, 11, 0.16)",
            border: `1.5px solid ${LAB.amber}`,
            fontFamily: MONO_FONT,
            fontSize: 13,
            fontWeight: 900,
            color: LAB.amberBright,
          }}
        >
          6 LỚP BOM
        </div>
      </div>

      {/* Left 3D Cross-Section Cup + Right Clean Layer Cards */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 14, minHeight: 0, marginTop: 10 }}>
        <svg viewBox="0 0 304 560" style={{ width: compact ? "35%" : "32%", height: "100%", overflow: "visible" }}>
          <defs>
            <linearGradient id="cup-glass-shine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.03" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.18" />
            </linearGradient>
          </defs>

          <g transform={`translate(0, ${floatY})`}>
            {/* Straw */}
            <rect x={cx + 12} y={10} width={16} height={115} rx={4} fill="#F59E0B" transform={`rotate(9, ${cx + 20}, 80)`} />
            {/* Lid Dome */}
            <ellipse cx={cx} cy={70} rx={112} ry={16} fill="#334155" stroke="#CBD5E1" strokeWidth={2.5} />

            {/* Exploding Cost Layers inside Cup */}
            {cupLayers.map((cl, idx) => {
              const rowAnim = spring({ frame: Math.max(0, frame - idx * 4), fps, config: { damping: 16, stiffness: 95 } });
              const dy = interpolate(rowAnim, [0, 1], [-18, 0]);
              const pathD = `M ${cx - cl.wTop / 2} ${cl.topY + dy} L ${cx + cl.wTop / 2} ${cl.topY + dy} L ${cx + cl.wBot / 2} ${cl.topY + cl.h + dy} L ${cx - cl.wBot / 2} ${cl.topY + cl.h + dy} Z`;
              return (
                <g key={idx} opacity={rowAnim}>
                  <path d={pathD} fill={cl.fill} stroke={cl.stroke} strokeWidth={2.2} strokeLinejoin="round" />
                  <path d={pathD} fill="url(#cup-glass-shine)" />
                  <text
                    x={cx}
                    y={cl.topY + cl.h / 2 + dy + 6}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={18}
                    fontWeight={900}
                    fontFamily={MONO_FONT}
                    style={{ textShadow: "0 2px 6px rgba(0,0,0,0.9)" }}
                  >
                    {cl.tag}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Right Breakdown List */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", height: "94%", gap: 8 }}>
          {items.map((layer, idx) => {
            const rowAnim = spring({ frame: Math.max(0, frame - idx * 4), fps, config: { damping: 16, stiffness: 100 } });
            const col = layer.color || LAB.amber;
            const isMax = (layer.costLabel || "").includes("3.900") || (layer.costLabel || "").includes("2.300");
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  backgroundColor: isMax ? "rgba(245, 158, 11, 0.14)" : LAB.surfaceElevated,
                  borderLeft: `4px solid ${col}`,
                  borderRadius: 10,
                  padding: "8px 14px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  opacity: rowAnim,
                  transform: `translateX(${interpolate(rowAnim, [0, 1], [22, 0])}px)`,
                }}
              >
                <div style={{ paddingRight: 8 }}>
                  <div style={{ fontSize: compact ? 18 : 16, fontWeight: 800, color: LAB.ink, lineHeight: 1.2 }}>
                    {layer.name}
                  </div>
                  <div style={{ fontSize: compact ? 13 : 12, fontWeight: 600, color: LAB.inkMuted, marginTop: 2 }}>
                    {layer.spec || layer.material}
                  </div>
                </div>
                <div
                  style={{
                    fontFamily: MONO_FONT,
                    fontSize: compact ? 22 : 20,
                    fontWeight: 900,
                    color: isMax ? LAB.amberBright : col,
                    flexShrink: 0,
                  }}
                >
                  {layer.costLabel}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Total Bar */}
      <div
        style={{
          marginTop: 12,
          padding: "12px 18px",
          borderRadius: 12,
          backgroundColor: "#0B0D11",
          border: `1.5px solid ${LAB.borderAmber}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: reveal,
        }}
      >
        <span style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 800, color: LAB.inkMuted }}>
          TỔNG NGUYÊN LIỆU + VỎ LY (18,2%)
        </span>
        <span style={{ fontFamily: MONO_FONT, fontSize: 28, fontWeight: 900, color: LAB.amberBright }}>
          11.800đ
        </span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Module 2: Thermal Cafe Receipt Slicer (ReceiptSliceV8)                     */
/* -------------------------------------------------------------------------- */

const ReceiptSliceV8: React.FC<{ vp: Record<string, any>; compact: boolean }> = ({ vp, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 86 } });

  const slices: Array<{ label: string; amount: number; color?: string; isMarkup?: boolean }> =
    Array.isArray(vp.slices) && vp.slices.length > 0
      ? vp.slices
      : [
          { label: "Nguyên liệu & Bao bì (18,2%)", amount: 11800, color: "#38BDF8" },
          { label: "Mặt bằng & Nhân sự (35%)", amount: 22800, color: "#F59E0B" },
          { label: "App giao hàng & Voucher (22%)", amount: 14300, color: "#EF4444" },
          { label: "Điện, POS, Hao hụt & Thuế (9,7%)", amount: 6300, color: "#94A3B8" },
          { label: "Lãi ròng chủ quán (15,1%)", amount: 9800, color: "#10B981", isMarkup: true },
        ];
  const total = Number(vp.retailPrice) || 65000;
  const currency = vp.currency === "USD" ? "USD" : "VND";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      {/* Top Dark Proportional Bar Card */}
      <div
        style={{
          backgroundColor: LAB.surface,
          borderRadius: 16,
          border: `1.5px solid ${LAB.border}`,
          padding: "16px 20px",
          opacity: enter,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
          <span style={{ fontFamily: MONO_FONT, fontSize: 13, fontWeight: 800, color: LAB.amber, letterSpacing: 1.5 }}>
            {vp.title || "PHÂN RÃ HÓA ĐƠN 65.000Đ"}
          </span>
          <span style={{ fontFamily: MONO_FONT, fontSize: 24, fontWeight: 900, color: LAB.ink }}>
            {formatVnd(total, currency)}
          </span>
        </div>
        <div style={{ height: 22, borderRadius: 6, overflow: "hidden", display: "flex", backgroundColor: "#0B0D11" }}>
          {slices.map((s, idx) => (
            <div
              key={idx}
              style={{
                width: `${(s.amount / total) * 100 * enter}%`,
                height: "100%",
                backgroundColor: s.color || LAB.amber,
                borderRight: "2px solid #101216",
              }}
            />
          ))}
        </div>
      </div>

      {/* Physical Serrated Thermal Paper Cafe Receipt */}
      <div
        style={{
          flex: 1,
          backgroundColor: LAB.paper,
          color: LAB.paperInk,
          padding: compact ? "22px 24px" : "24px 28px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          clipPath:
            "polygon(0% 0%, 4% 1.5%, 8% 0%, 12% 1.5%, 16% 0%, 20% 1.5%, 24% 0%, 28% 1.5%, 32% 0%, 36% 1.5%, 40% 0%, 44% 1.5%, 48% 0%, 52% 1.5%, 56% 0%, 60% 1.5%, 64% 0%, 68% 1.5%, 72% 0%, 76% 1.5%, 80% 0%, 84% 1.5%, 88% 0%, 92% 1.5%, 96% 0%, 100% 1.5%, 100% 98.5%, 96% 100%, 92% 98.5%, 88% 100%, 84% 98.5%, 80% 100%, 76% 98.5%, 72% 100%, 68% 98.5%, 64% 100%, 60% 98.5%, 56% 100%, 52% 98.5%, 48% 100%, 44% 98.5%, 40% 100%, 36% 98.5%, 32% 100%, 28% 98.5%, 24% 100%, 20% 98.5%, 16% 100%, 12% 98.5%, 8% 100%, 4% 98.5%, 0% 100%)",
          boxShadow: "0 24px 55px rgba(0,0,0,0.65)",
          transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
        }}
      >
        <div style={{ textAlign: "center", borderBottom: "2px dashed rgba(23,20,18,0.28)", paddingBottom: 12 }}>
          <div style={{ fontFamily: MONO_FONT, fontSize: 18, fontWeight: 900, letterSpacing: 2 }}>
            PHIẾU BÓC TÁCH GIÁ VỐN · POS
          </div>
          <div style={{ fontFamily: MONO_FONT, fontSize: 12.5, fontWeight: 700, color: "#57534E", marginTop: 2 }}>
            {vp.subtitle || "1x OOLONG TRÂN CHÂU SIZE L (700ML)"}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12, margin: "12px 0" }}>
          {slices.map((s, idx) => {
            const rowAnim = spring({ frame: Math.max(0, frame - idx * 5), fps, config: { damping: 16, stiffness: 95 } });
            const isProfit = Boolean(s.isMarkup);
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: isProfit ? "12px 14px" : "8px 10px",
                  borderRadius: 8,
                  backgroundColor: isProfit ? "rgba(16, 185, 129, 0.16)" : "rgba(23,20,18,0.04)",
                  borderLeft: `5px solid ${s.color || LAB.amber}`,
                  opacity: rowAnim,
                }}
              >
                <span style={{ fontSize: compact ? 19 : 18, fontWeight: isProfit ? 900 : 700, color: LAB.paperInk }}>
                  {s.label}
                </span>
                <span
                  style={{
                    fontFamily: MONO_FONT,
                    fontSize: compact ? 23 : 21,
                    fontWeight: 900,
                    color: isProfit ? "#047857" : "#991B1B",
                  }}
                >
                  {isProfit ? "" : "-"}
                  {formatVnd(s.amount * rowAnim, currency)}
                </span>
              </div>
            );
          })}
        </div>

        <div style={{ borderTop: "2px dashed rgba(23,20,18,0.28)", paddingTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 900, color: "#44403C" }}>
            LÃI RÒNG CÒN LẠI / LY
          </span>
          <span style={{ fontFamily: MONO_FONT, fontSize: 34, fontWeight: 900, color: "#047857" }}>
            {formatVnd((slices.find((x) => x.isMarkup)?.amount ?? 9800) * enter, currency)}
          </span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Module 3: Dark Head-to-Head Card (SplitCompareV8)                          */
/* -------------------------------------------------------------------------- */

const DarkSplitCompareV8: React.FC<{ vp: Record<string, any>; compact: boolean }> = ({ vp, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const anim = spring({ frame, fps, config: { damping: 16, stiffness: 100 } });
  const left = vp.left || { title: "BẠN TRẢ TẠI QUẦY", badge: "GIÁ MENU", value: "65.000đ", bullets: [] };
  const right = vp.right || { title: "GIÁ VỐN TRỰC TIẾP", badge: "COGS 18,2%", value: "11.800đ", bullets: [], isWinner: true };

  const renderCard = (side: any, isWin: boolean) => {
    const col = isWin ? LAB.emerald : LAB.crimson;
    return (
      <div
        style={{
          flex: 1,
          backgroundColor: LAB.surface,
          borderRadius: 16,
          border: `1.5px solid ${isWin ? "rgba(16,185,129,0.5)" : "rgba(239,68,68,0.45)"}`,
          borderTop: `5px solid ${col}`,
          padding: compact ? "22px 22px" : "24px 26px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 12,
          opacity: anim,
          transform: `translateY(${interpolate(anim, [0, 1], [18, 0])}px)`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <span style={{ fontFamily: MONO_FONT, fontSize: 12.5, fontWeight: 900, color: col, letterSpacing: 1.5 }}>
              {side.badge}
            </span>
            <div style={{ fontSize: compact ? 28 : 26, fontWeight: 900, color: LAB.ink, marginTop: 4 }}>{side.title}</div>
          </div>
          <div style={{ fontFamily: MONO_FONT, fontSize: compact ? 52 : 48, fontWeight: 900, color: col, lineHeight: 1 }}>
            {side.value}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {(side.bullets || []).map((b: string, i: number) => (
            <div
              key={i}
              style={{
                padding: "9px 14px",
                borderRadius: 8,
                backgroundColor: "rgba(255,255,255,0.04)",
                fontSize: compact ? 19 : 16,
                fontWeight: 600,
                color: LAB.ink,
              }}
            >
              <span style={{ color: col, fontWeight: 900, marginRight: 8 }}>▸</span>
              {b}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: compact ? "column" : "row", gap: 16, position: "relative" }}>
      {renderCard(left, Boolean(left.isWinner))}
      {renderCard(right, Boolean(right.isWinner))}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Module 4: Break-Even Gauge & P&L Curve (BreakEvenGaugeV8)                  */
/* -------------------------------------------------------------------------- */

const BreakEvenGaugeV8: React.FC<{ vp: Record<string, any>; compact: boolean }> = ({ vp, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = interpolate(frame, [4, 46], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const points: Array<{ label: string; value: number; callout?: string; isDanger?: boolean }> =
    Array.isArray(vp.points) && vp.points.length >= 2
      ? vp.points
      : [
          { label: "100 ly", value: -28, callout: "LỖ -28TR", isDanger: true },
          { label: "150 ly", value: -8 },
          { label: "180 ly", value: 4, callout: "HÒA VỐN" },
          { label: "250 ly", value: 42 },
          { label: "350 ly", value: 98, callout: "+98TR" },
        ];
  const minV = Math.min(...points.map((p) => p.value), -30);
  const maxV = Math.max(...points.map((p) => p.value), 100) * 1.15;
  const span = Math.max(1, maxV - minV);

  const vbW = 860;
  const vbH = 440;
  const padL = 78;
  const padR = 52;
  const padT = 56;
  const padB = 64;
  const plotW = vbW - padL - padR;
  const plotH = vbH - padT - padB;
  const zeroY = padT + plotH - ((0 - minV) / span) * plotH;

  const coords = points.map((p, i) => ({
    ...p,
    x: padL + (i / (points.length - 1)) * plotW,
    y: padT + plotH - ((p.value - minV) / span) * plotH,
  }));
  const dLine = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: LAB.surface,
        borderRadius: 18,
        border: `1.5px solid ${LAB.border}`,
        padding: compact ? "22px 20px" : "26px 28px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Hero Break-Even KPI Banner */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${LAB.border}`, paddingBottom: 14 }}>
        <div>
          <div style={{ fontFamily: MONO_FONT, fontSize: 13, fontWeight: 800, color: LAB.amber, letterSpacing: 1.6 }}>
            NGƯỠNG SINH TỬ MẶT BẰNG
          </div>
          <div style={{ fontSize: compact ? 24 : 26, fontWeight: 900, color: LAB.ink, marginTop: 4 }}>
            {vp.title || "LỢI NHUẬN THÁNG THEO SẢN LƯỢNG"}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: MONO_FONT, fontSize: 40, fontWeight: 900, color: LAB.emerald, lineHeight: 1 }}>
            180 LY
          </div>
          <div style={{ fontFamily: MONO_FONT, fontSize: 12, fontWeight: 800, color: LAB.inkMuted }}>/ NGÀY HÒA VỐN</div>
        </div>
      </div>

      {/* Curve SVG */}
      <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: "100%", flex: 1, overflow: "visible", marginTop: 10 }}>
        {/* Danger Zone below 0 */}
        <rect x={padL} y={zeroY} width={plotW} height={padT + plotH - zeroY} fill="rgba(239, 68, 68, 0.10)" />
        <line x1={padL} y1={zeroY} x2={vbW - padR} y2={zeroY} stroke={LAB.crimson} strokeWidth={2.5} strokeDasharray="8 6" />
        <text x={padL + 10} y={zeroY - 10} fill="#FCA5A5" fontSize={14} fontWeight={900} fontFamily={MONO_FONT}>
          ĐIỂM HÒA VỐN (0 ĐỒNG)
        </text>

        <path d={dLine} fill="none" stroke={LAB.emerald} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1800} strokeDashoffset={1800 * (1 - draw)} />

        {coords.map((c, idx) => {
          const pop = spring({ frame: Math.max(0, frame - idx * 5), fps, config: { damping: 14, stiffness: 120 } });
          const col = c.value < 0 ? LAB.crimson : LAB.emerald;
          return (
            <g key={idx} opacity={pop}>
              <circle cx={c.x} cy={c.y} r={9} fill={LAB.bg} stroke={col} strokeWidth={4} />
              <text x={c.x} y={vbH - 14} textAnchor="middle" fill={LAB.ink} fontSize={17} fontWeight={800}>
                {c.label}
              </text>
              {c.callout && (
                <g transform={`translate(${c.x}, ${c.y - 34})`}>
                  <rect x={-52} y={-15} width={104} height={26} rx={5} fill={col} />
                  <text x={0} y={3} textAnchor="middle" fill="#0B0D11" fontSize={13.5} fontWeight={900} fontFamily={MONO_FONT}>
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

/* -------------------------------------------------------------------------- */
/* Dispatcher & Compact BullHost Badge                                        */
/* -------------------------------------------------------------------------- */

const renderLabModule = (beat: ExtendedBeat, compact: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  switch (beat.visual_module) {
    case "ExplodedLayer":
      return <BobaBomCupV8 productName={vp.productName} productSubtitle={vp.productSubtitle} layers={vp.layers} compact={compact} />;
    case "CostBreakdown":
      return <ReceiptSliceV8 vp={vp} compact={compact} />;
    case "SplitCompare":
      return <DarkSplitCompareV8 vp={vp} compact={compact} />;
    case "LineChart":
      return <BreakEvenGaugeV8 vp={vp} compact={compact} />;
    default:
      return (
        <div style={{ width: "100%", height: "100%", borderRadius: 18, overflow: "hidden", border: `1.5px solid ${LAB.border}` }}>
          <ParallaxArchive25D
            src={beat.asset_path || (typeof vp.src === "string" ? vp.src : undefined)}
            cutoutSrc={beat.cutout_path || (typeof vp.cutoutSrc === "string" ? vp.cutoutSrc : undefined)}
            depthText={vp.depthText}
            annotations={vp.annotations}
            headline={beat.headline}
            caption={vp.caption}
            credit={beat.source_credit || vp.credit}
            stylePreset="noir_biz"
            compact={compact}
          />
        </div>
      );
  }
};

const LabBullBadge: React.FC<{
  bundle: ShowrunnerBundle;
  beat: ShowrunnerBeat;
  cowMood: CowMood;
  compact: boolean;
}> = ({ bundle, beat, cowMood, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mapping = COW_MOOD_MAP[cowMood] || COW_MOOD_MAP.explaining;
  const pop = spring({ frame, fps, config: { damping: 18, stiffness: 100 } });
  const mouthOpen = computeV4MouthOpen(bundle, beat, frame);

  return (
    <div
      style={{
        position: "absolute",
        right: compact ? 22 : 30,
        bottom: compact ? 245 : 24,
        zIndex: 25,
        transform: `scale(${pop})`,
        transformOrigin: "bottom right",
        opacity: 0.94,
        filter: "drop-shadow(0 12px 22px rgba(0, 0, 0, 0.75))",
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
        scale={compact ? 0.36 : 0.44}
      />
    </div>
  );
};

const LabKineticCaption: React.FC<{ beat: ExtendedBeat; compact: boolean }> = ({ beat, compact }) => (
  <div
    style={{
      backgroundColor: "rgba(10, 12, 16, 0.86)",
      borderLeft: `4px solid ${LAB.amber}`,
      padding: compact ? "8px 14px" : "6px 12px",
      borderRadius: 6,
    }}
  >
    <KineticCaptionV5
      text={beat.narration || beat.headline}
      wordTimings={beat.wordTimings}
      highlightWords={beat.highlight_words || []}
      durationFrames={beat.durationFrames}
      accentColor={LAB.amberBright}
      textColor={LAB.ink}
      compact={compact}
    />
  </div>
);

const BoBocGiaBeatStage: React.FC<{ bundle: ShowrunnerBundle; beat: ExtendedBeat; isLong: boolean }> = ({
  bundle,
  beat,
  isLong,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 95 } });
  const keypoints = beat.keypoints || [];

  if (isLong) {
    return (
      <AbsoluteFill style={{ backgroundColor: LAB.bg, padding: "94px 54px 44px 54px", display: "flex", flexDirection: "row", gap: 34 }}>
        <div style={{ flex: "0 0 58%", height: "100%", opacity: enter }}>{renderLabModule(beat, false)}</div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
          <div style={{ display: "inline-flex", alignSelf: "flex-start", padding: "5px 12px", borderRadius: 6, backgroundColor: "rgba(245,158,11,0.16)", border: `1px solid ${LAB.borderAmber}`, color: LAB.amberBright, fontSize: 13, fontFamily: MONO_FONT, fontWeight: 800 }}>
            {beat.kicker || "COGS LAB"}
          </div>
          <div style={{ fontFamily: V5_FONTS.serifEditorial, fontSize: 44, fontWeight: 800, color: LAB.ink, lineHeight: 1.14 }}>
            {beat.headline}
          </div>
          {beat.statCallout && (
            <div style={{ padding: "12px 18px", borderRadius: 8, backgroundColor: LAB.crimsonSoft, borderLeft: `5px solid ${LAB.crimson}`, color: "#FCA5A5", fontSize: 24, fontFamily: MONO_FONT, fontWeight: 900 }}>
              {beat.statCallout}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {keypoints.map((kp, i) => (
              <div key={i} style={{ padding: "12px 16px", borderRadius: 8, backgroundColor: LAB.surface, border: `1px solid ${LAB.border}`, fontSize: 19, fontWeight: 700, color: LAB.ink }}>
                <span style={{ color: LAB.amber, fontFamily: MONO_FONT, marginRight: 10 }}>0{i + 1}</span>
                {kp}
              </div>
            ))}
          </div>
          <div style={{ marginTop: "auto" }}>
            <LabKineticCaption beat={beat} compact={false} />
          </div>
        </div>
        {beat.cow_mood && <LabBullBadge bundle={bundle} beat={beat} cowMood={beat.cow_mood} compact={false} />}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill
      style={{
        backgroundColor: LAB.bg,
        padding: "102px 32px 144px 32px",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <div style={{ opacity: enter, padding: "0 4px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 8 }}>
          <span
            style={{
              padding: "4px 11px",
              borderRadius: 4,
              backgroundColor: LAB.amber,
              color: "#0B0D11",
              fontSize: 12.5,
              fontFamily: MONO_FONT,
              fontWeight: 900,
              letterSpacing: 1.2,
            }}
          >
            {beat.kicker || "BÓC GIÁ F&B"}
          </span>
          {beat.statCallout && (
            <span
              style={{
                padding: "4px 11px",
                borderRadius: 4,
                backgroundColor: LAB.crimson,
                color: "#FFFFFF",
                fontSize: 12.5,
                fontFamily: MONO_FONT,
                fontWeight: 900,
              }}
            >
              {beat.statCallout}
            </span>
          )}
        </div>
        <div style={{ fontFamily: V5_FONTS.serifEditorial, fontSize: 44, fontWeight: 800, color: LAB.ink, lineHeight: 1.12, letterSpacing: -0.4 }}>
          {beat.headline}
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 860, opacity: enter }}>{renderLabModule(beat, true)}</div>

      <div style={{ zIndex: 20 }}>
        <LabKineticCaption beat={beat} compact={true} />
      </div>

      {beat.cow_mood && <LabBullBadge bundle={bundle} beat={beat} cowMood={beat.cow_mood} compact={true} />}
    </AbsoluteFill>
  );
};

export const BoBocGiaVideo: React.FC<BoBocGiaVideoProps> = ({ bundle, mode, noMusic = false }) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const isLong = mode ? mode === "long16x9" : width > height;
  const progressPct = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames)) * 100));
  const currentBeatIdx = Math.max(
    0,
    bundle.beats.findIndex((b) => frame >= b.startFrame && frame < b.startFrame + b.durationFrames)
  );
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;

  return (
    <AbsoluteFill style={{ backgroundColor: LAB.bg, fontFamily: FONT_FAMILY, color: LAB.ink, overflow: "hidden" }}>
      <FontStyles />

      {/* Minimal Top Espresso Studio Bar */}
      <div
        style={{
          position: "absolute",
          top: isLong ? 22 : 34,
          left: isLong ? 54 : 32,
          right: isLong ? 54 : 32,
          zIndex: 35,
          height: 48,
          borderBottom: `1px solid ${LAB.borderAmber}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: LAB.amber }} />
          <span style={{ fontSize: 15, fontWeight: 900, letterSpacing: 1.6, color: LAB.ink }}>BÒ BÓC GIÁ</span>
          <span style={{ fontSize: 12.5, fontFamily: MONO_FONT, fontWeight: 700, color: LAB.inkMuted }}>· UNIT ECONOMICS</span>
        </div>
        <div style={{ fontSize: 13, fontFamily: MONO_FONT, fontWeight: 800, color: LAB.amberBright }}>
          {String(currentBeatIdx + 1).padStart(2, "0")}/{String(Math.max(1, bundle.beats.length)).padStart(2, "0")} · {formatTimecode(frame, fps)}
        </div>
      </div>

      {/* Zero-Overlap Hard Cuts (No White Ghosting!) */}
      <Series>
        {bundle.beats.map((beat) => (
          <Series.Sequence key={beat.id} durationInFrames={beat.durationFrames}>
            <BoBocGiaBeatStage bundle={bundle} beat={beat as ExtendedBeat} isLong={isLong} />
          </Series.Sequence>
        ))}
      </Series>

      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, backgroundColor: "rgba(255,255,255,0.08)", zIndex: 40 }}>
        <div style={{ width: `${progressPct}%`, height: "100%", background: `linear-gradient(90deg, ${LAB.amber} 0%, ${LAB.emerald} 100%)` }} />
      </div>

      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
