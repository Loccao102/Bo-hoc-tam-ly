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
import { AnimatedBarChartV5 } from "../../v5/engines/editorial/AnimatedBarChartV5";
import { NewspaperZoomV5 } from "../../v5/engines/editorial/NewspaperZoomV5";
import {
  UniversalExplodedStageV6,
  UniversalMarkupDuelV6,
  UniversalSupplyChainV6,
  UniversalReceiptRollV6,
} from "../../v5/engines/teardown/UniversalTeardownV6";
import {
  CinemaPhotoHookV11,
  SplitTruthWipeV11,
  OdometerShockV11,
  CheatCodeCardV11,
} from "../../v5/engines/teardown/TeardownCinemaV11";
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
/* Illustrated Paper-Zine Cartoon Palette (Bò Bóc Giá v9 — Signature Brand!)  */
/* -------------------------------------------------------------------------- */

const ZINE = {
  paper: "#FAF3E5",
  paperDot: "#DFD3BC",
  card: "#FFFDF8",
  creamWarm: "#F6EBD4",
  ink: "#1E1D1B",
  inkSoft: "#524C44",
  amber: "#F59E0B",
  amberSoft: "#FEF3C7",
  coral: "#E11D48",
  coralSoft: "#FFE4E6",
  emerald: "#059669",
  emeraldSoft: "#D1FAE5",
  sky: "#0284C7",
  skySoft: "#E0F2FE",
  purple: "#7C3AED",
  purpleSoft: "#EDE9FE",
  tape: "rgba(244, 206, 114, 0.82)",
};

const FONT_SANS = V5_FONTS.sans;
const FONT_MONO = V5_FONTS.mono;

const COMIC_BORDER = `4px solid ${ZINE.ink}`;
const COMIC_SHADOW = `7px 7px 0px ${ZINE.ink}`;
const COMIC_SHADOW_SM = `4px 4px 0px ${ZINE.ink}`;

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

/** Shared Comic Card Container with Paper-Zine Aesthetic */
const ComicStageCard: React.FC<{
  children: React.ReactNode;
  bg?: string;
  padding?: string;
}> = ({ children, bg = ZINE.card, padding = "26px 26px" }) => (
  <div
    style={{
      width: "100%",
      height: "100%",
      backgroundColor: bg,
      borderRadius: 24,
      border: COMIC_BORDER,
      boxShadow: COMIC_SHADOW,
      padding,
      position: "relative",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
    }}
  >
    {children}
  </div>
);

/** Inline On-Stage BullHost Actor (Big, Expressive, Lip-Synced!) */
const OnStageBull: React.FC<{
  bundle: ShowrunnerBundle;
  beat: ShowrunnerBeat;
  cowMood?: CowMood;
  scale?: number;
  style?: React.CSSProperties;
}> = ({ bundle, beat, cowMood = "explaining", scale = 0.84, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mapping = COW_MOOD_MAP[cowMood] || COW_MOOD_MAP.explaining;
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const mouthOpen = computeV4MouthOpen(bundle, beat, frame);

  return (
    <div
      style={{
        transform: `scale(${pop})`,
        transformOrigin: "bottom center",
        filter: "drop-shadow(0 8px 0 rgba(30, 29, 27, 0.14))",
        ...style,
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
        scale={scale}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 1: Cartoon Boba Shopfront + Queuing Shippers + SANG NHƯỢNG Stamp     */
/* -------------------------------------------------------------------------- */

const CartoonShopHook: React.FC<{
  bundle: ShowrunnerBundle;
  beat: ExtendedBeat;
  vp: Record<string, any>;
  compact: boolean;
}> = ({ bundle, beat, vp, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const priceBounce = Math.sin(frame * 0.14) * 6;
  const scootX = Math.sin(frame * 0.12) * 5;
  const stampLocal = Math.max(0, frame - 42);
  const stampSlam = spring({ frame: stampLocal, fps, config: { damping: 11, stiffness: 220 } });
  const stampScale = interpolate(stampSlam, [0, 1], [2.2, 1.0]);
  const stampOpacity = frame >= 42 ? interpolate(stampLocal, [0, 4], [0, 1], { extrapolateRight: "clamp" }) : 0;
  const priceTag = String(vp.priceTag || "65.000Đ");
  const stampText = String(vp.stampText || "SANG NHƯỢNG!");

  return (
    <ComicStageCard bg="#FFF9EC" padding={compact ? "22px 22px" : "20px 24px"}>
      {/* Soft Sky-to-Sidewalk Comic Illustration */}
      <svg viewBox="0 0 920 820" style={{ width: "100%", flex: 1, overflow: "visible" }}>
        {/* Warm Pastel Sky & Fluffy Comic Clouds */}
        <rect x={10} y={10} width={900} height={630} rx={20} fill="#E6F4F8" stroke={ZINE.ink} strokeWidth={4} />
        <g fill="#FFFFFF" stroke={ZINE.ink} strokeWidth={3.5} opacity={0.95}>
          <path d="M 85 110 Q 95 75 135 80 Q 160 55 200 78 Q 230 78 232 110 Z" />
          <path d="M 650 130 Q 665 96 705 102 Q 735 78 770 104 Q 800 106 802 130 Z" />
        </g>

        {/* Sidewalk & Street */}
        <rect x={10} y={615} width={900} height={190} rx={16} fill="#E5DEC9" stroke={ZINE.ink} strokeWidth={4} />
        <line x1={10} y1={712} x2={910} y2={712} stroke="#8C8375" strokeWidth={4} strokeDasharray="24 18" />

        {/* Shop Building */}
        <g transform="translate(86, 155)">
          {/* Building Body */}
          <rect x={28} y={85} width={540} height={385} rx={12} fill="#FFFDF7" stroke={ZINE.ink} strokeWidth={5} />
          {/* Rooftop Signboard */}
          <rect x={80} y={12} width={436} height={82} rx={14} fill={ZINE.amber} stroke={ZINE.ink} strokeWidth={5} />
          <text
            x={298}
            y={66}
            textAnchor="middle"
            fill={ZINE.ink}
            fontSize={40}
            fontWeight={900}
            fontFamily={FONT_SANS}
          >
            TRÀ SỮA HOT TREND
          </text>

          {/* Striped Awning */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <path
              key={i}
              d={`M ${14 + i * 71} 96 L ${85 + i * 71} 96 L ${79 + i * 71} 168 Q ${49 + i * 71} 192 ${20 + i * 71} 168 Z`}
              fill={i % 2 === 0 ? ZINE.coral : "#FFFDF8"}
              stroke={ZINE.ink}
              strokeWidth={4}
              strokeLinejoin="round"
            />
          ))}

          {/* Big Cafe Window */}
          <rect x={68} y={206} width={286} height={192} rx={14} fill="#D9F2F7" stroke={ZINE.ink} strokeWidth={4.5} />
          <line x1={96} y1={226} x2={140} y2={270} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.75} />
          <line x1={122} y1={226} x2={150} y2={254} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />

          {/* Cute Cartoon Boba Cup inside Window */}
          <g transform={`translate(210, ${308 + priceBounce * 0.4})`}>
            <rect x={8} y={-88} width={16} height={62} rx={4} fill={ZINE.coral} stroke={ZINE.ink} strokeWidth={3.5} transform="rotate(12)" />
            <path d="M -46 -32 L 46 -32 L 34 62 L -34 62 Z" fill="#FDE68A" stroke={ZINE.ink} strokeWidth={4.5} strokeLinejoin="round" />
            <ellipse cx={0} cy={-32} rx={48} ry={11} fill="#FFFFFF" stroke={ZINE.ink} strokeWidth={4} />
            {/* Pearls */}
            {[-20, -6, 9, 22, -13, 3, 17].map((px, pi) => (
              <circle key={pi} cx={px} cy={pi < 4 ? 46 : 31} r={7} fill={ZINE.ink} />
            ))}
          </g>

          {/* Shop Door */}
          <rect x={392} y={214} width={142} height={256} rx={10} fill="#BFE7D5" stroke={ZINE.ink} strokeWidth={4.5} />
          <rect x={410} y={232} width={106} height={112} rx={6} fill="#FFFDF8" stroke={ZINE.ink} strokeWidth={3.5} />
          <circle cx={412} cy={372} r={8} fill={ZINE.amber} stroke={ZINE.ink} strokeWidth={3} />
          {/* OPEN -> CLOSED door sign */}
          <rect x={422} y={266} width={82} height={42} rx={6} fill={ZINE.emerald} stroke={ZINE.ink} strokeWidth={3} />
          <text x={463} y={295} textAnchor="middle" fill="#FFFFFF" fontSize={21} fontWeight={900} fontFamily={FONT_SANS}>
            ĐÔNG!
          </text>
        </g>

        {/* Bouncing Giant Comic Price Tag */}
        <g transform={`translate(742, ${212 + priceBounce}) rotate(7)`}>
          <rect x={-136} y={-52} width={272} height={106} rx={18} fill={ZINE.amber} stroke={ZINE.ink} strokeWidth={5} />
          <circle cx={-104} cy={0} r={11} fill="#FFFDF8" stroke={ZINE.ink} strokeWidth={3.5} />
          <text x={16} y={14} textAnchor="middle" fill={ZINE.ink} fontSize={44} fontWeight={900} fontFamily={FONT_MONO}>
            {priceTag}
          </text>
        </g>

        {/* Cartoon Shippers Queuing Outside */}
        {[
          { x: 118, col: "#10B981", delay: 0 },
          { x: 268, col: "#F97316", delay: 1.4 },
          { x: 418, col: "#10B981", delay: 2.8 },
        ].map((sh, idx) => (
          <g key={idx} transform={`translate(${sh.x + Math.sin(frame * 0.14 + sh.delay) * 4 + scootX * 0.3}, 562)`}>
            {/* Scooter wheels */}
            <circle cx={-28} cy={88} r={22} fill="#333" stroke={ZINE.ink} strokeWidth={4} />
            <circle cx={-28} cy={88} r={8} fill="#E5E7EB" />
            <circle cx={42} cy={88} r={22} fill="#333" stroke={ZINE.ink} strokeWidth={4} />
            <circle cx={42} cy={88} r={8} fill="#E5E7EB" />
            {/* Scooter frame */}
            <path d="M -32 82 L 38 82 L 54 34 L 28 34 L 16 64 L -20 64 Z" fill={sh.col} stroke={ZINE.ink} strokeWidth={4} strokeLinejoin="round" />
            {/* Delivery Thermal Box */}
            <rect x={-52} y={14} width={52} height={48} rx={7} fill={sh.col} stroke={ZINE.ink} strokeWidth={4} />
            <text x={-26} y={45} textAnchor="middle" fill="#FFFFFF" fontSize={18} fontWeight={900} fontFamily={FONT_MONO}>
              APP
            </text>
            {/* Shipper Helmet & Torso */}
            <rect x={4} y={24} width={30} height={42} rx={10} fill={sh.col} stroke={ZINE.ink} strokeWidth={3.8} />
            <circle cx={22} cy={4} r={19} fill={sh.col} stroke={ZINE.ink} strokeWidth={4} />
            <path d="M 22 -4 L 42 -4 L 38 10 L 22 10 Z" fill="#FDE68A" stroke={ZINE.ink} strokeWidth={3} />
          </g>
        ))}

        {/* Big Dramatic Red Stamp: SANG NHƯỢNG! */}
        <g
          transform={`translate(425, 420) rotate(-12) scale(${stampScale})`}
          opacity={stampOpacity}
        >
          <rect x={-255} y={-62} width={510} height={124} rx={16} fill="rgba(255, 253, 248, 0.94)" stroke={ZINE.coral} strokeWidth={9} />
          <rect x={-240} y={-48} width={480} height={96} rx={10} fill="none" stroke={ZINE.coral} strokeWidth={3.5} strokeDasharray="10 7" />
          <text
            x={0}
            y={18}
            textAnchor="middle"
            fill={ZINE.coral}
            fontSize={52}
            fontWeight={900}
            letterSpacing={2}
            fontFamily={FONT_SANS}
          >
            {stampText}
          </text>
        </g>
      </svg>

      {/* Bottom Punchy Comic Takeaway Strip + Big BullHost on Stage! */}
      <div
        style={{
          marginTop: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          padding: "14px 20px",
          borderRadius: 18,
          backgroundColor: ZINE.amberSoft,
          border: COMIC_BORDER,
          boxShadow: COMIC_SHADOW_SM,
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: compact ? 28 : 24, fontWeight: 900, color: ZINE.ink, lineHeight: 1.2 }}>
            Đông kín shipper — sao vẫn lỗ?
          </div>
          <div style={{ fontSize: compact ? 22 : 18, fontWeight: 700, color: ZINE.coral, marginTop: 4 }}>
            Bò Bóc Giá mổ xẻ từng đồng ngay!
          </div>
        </div>
        <div style={{ width: compact ? 150 : 120, height: compact ? 130 : 105, position: "relative", flexShrink: 0 }}>
          <OnStageBull
            bundle={bundle}
            beat={beat}
            cowMood={beat.cow_mood || "detective"}
            scale={compact ? 0.68 : 0.56}
            style={{ position: "absolute", right: -10, bottom: -18 }}
          />
        </div>
      </div>
    </ComicStageCard>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 2: Cartoon Balance Scale (Plastic Cup 2.300đ > Tea Leaves 1.800đ!)   */
/* -------------------------------------------------------------------------- */

const CartoonScaleCompare: React.FC<{
  bundle: ShowrunnerBundle;
  beat: ExtendedBeat;
  vp: Record<string, any>;
  compact: boolean;
}> = ({ bundle, beat, vp, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tipAnim = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 10, stiffness: 80 } });
  const wobble = Math.sin(frame * 0.14) * 1.4;
  // Left (Cup 2.300đ) tilts DOWN (-11 deg), Right (Tea 1.800đ) lifts UP!
  const beamDeg = interpolate(tipAnim, [0, 1], [4, -11]) + wobble;
  const rad = (beamDeg * Math.PI) / 180;
  const arm = 275;
  const cx = 460;
  const cy = 275;
  const leftX = cx - Math.cos(rad) * arm;
  const leftY = cy - Math.sin(rad) * arm;
  const rightX = cx + Math.cos(rad) * arm;
  const rightY = cy + Math.sin(rad) * arm;

  return (
    <ComicStageCard bg="#FFFDF6" padding={compact ? "22px 22px" : "20px 24px"}>
      {/* Big Comic Surprise Callout */}
      <div
        style={{
          alignSelf: "center",
          padding: "10px 26px",
          borderRadius: 16,
          backgroundColor: ZINE.coral,
          border: COMIC_BORDER,
          boxShadow: COMIC_SHADOW_SM,
          color: "#FFFFFF",
          fontSize: compact ? 30 : 24,
          fontWeight: 900,
          letterSpacing: 0.4,
        }}
      >
        {vp.banner || "SỐC: VỎ NHỰA ĐẮT HƠN CẢ TRÀ!"}
      </div>

      {/* Animated Balance Scale SVG */}
      <svg viewBox="0 0 920 680" style={{ width: "100%", flex: 1, overflow: "visible" }}>
        {/* Center Pillar & Base */}
        <path d="M 355 625 L 565 625 L 535 568 L 385 568 Z" fill={ZINE.amber} stroke={ZINE.ink} strokeWidth={5} strokeLinejoin="round" />
        <rect x={442} y={248} width={36} height={324} rx={8} fill="#D6CEC0" stroke={ZINE.ink} strokeWidth={5} />
        <circle cx={cx} cy={cy} r={28} fill={ZINE.coral} stroke={ZINE.ink} strokeWidth={5} />
        <circle cx={cx} cy={cy} r={10} fill="#FFFDF8" />

        {/* Tilting Beam */}
        <line x1={leftX} y1={leftY} x2={rightX} y2={rightY} stroke={ZINE.ink} strokeWidth={18} strokeLinecap="round" />
        <line x1={leftX} y1={leftY} x2={rightX} y2={rightY} stroke={ZINE.amber} strokeWidth={8} strokeLinecap="round" />

        {/* LEFT PAN: Heavy Plastic Cup + Lid + Straw (2.300đ) */}
        <g transform={`translate(${leftX}, ${leftY})`}>
          <line x1={0} y1={0} x2={-78} y2={155} stroke={ZINE.ink} strokeWidth={4} />
          <line x1={0} y1={0} x2={78} y2={155} stroke={ZINE.ink} strokeWidth={4} />
          <path d="M -112 155 Q 0 198 112 155 Z" fill={ZINE.coralSoft} stroke={ZINE.ink} strokeWidth={5} strokeLinejoin="round" />

          {/* Chunky Plastic Cup */}
          <g transform="translate(0, 82)">
            <rect x={14} y={-95} width={18} height={70} rx={5} fill={ZINE.coral} stroke={ZINE.ink} strokeWidth={4} transform="rotate(14)" />
            <path d="M -54 -28 L 54 -28 L 38 72 L -38 72 Z" fill="#E2E8F0" stroke={ZINE.ink} strokeWidth={5} strokeLinejoin="round" />
            <ellipse cx={0} cy={-28} rx={58} ry={14} fill="#FFFFFF" stroke={ZINE.ink} strokeWidth={4.5} />
            <rect x={-32} y={8} width={64} height={30} rx={6} fill={ZINE.amber} stroke={ZINE.ink} strokeWidth={3.5} />
            <text x={0} y={30} textAnchor="middle" fill={ZINE.ink} fontSize={18} fontWeight={900} fontFamily={FONT_SANS}>
              LOGO
            </text>
          </g>

          {/* Giant Price Pill Underneath */}
          <g transform="translate(0, 232)">
            <rect x={-130} y={-40} width={260} height={82} rx={16} fill={ZINE.coral} stroke={ZINE.ink} strokeWidth={5} />
            <text x={0} y={-6} textAnchor="middle" fill="#FFE4E6" fontSize={21} fontWeight={800} fontFamily={FONT_SANS}>
              VỎ LY + ỐNG HÚT
            </text>
            <text x={0} y={30} textAnchor="middle" fill="#FFFFFF" fontSize={36} fontWeight={900} fontFamily={FONT_MONO}>
              2.300Đ
            </text>
          </g>
        </g>

        {/* RIGHT PAN: Lighter Green Oolong Tea Leaves (1.800đ) */}
        <g transform={`translate(${rightX}, ${rightY})`}>
          <line x1={0} y1={0} x2={-78} y2={155} stroke={ZINE.ink} strokeWidth={4} />
          <line x1={0} y1={0} x2={78} y2={155} stroke={ZINE.ink} strokeWidth={4} />
          <path d="M -112 155 Q 0 198 112 155 Z" fill={ZINE.emeraldSoft} stroke={ZINE.ink} strokeWidth={5} strokeLinejoin="round" />

          {/* Cute Cartoon Oolong Leaves + Teapot */}
          <g transform="translate(0, 96)">
            <path d="M -52 54 Q -78 -10 -12 -32 Q 16 14 -14 54 Z" fill="#10B981" stroke={ZINE.ink} strokeWidth={4.5} strokeLinejoin="round" />
            <path d="M 10 54 Q -10 -26 62 -40 Q 82 14 44 54 Z" fill="#34D399" stroke={ZINE.ink} strokeWidth={4.5} strokeLinejoin="round" />
            <line x1={-32} y1={46} x2={-16} y2={-12} stroke={ZINE.ink} strokeWidth={3.5} strokeLinecap="round" />
            <line x1={26} y1={46} x2={52} y2={-16} stroke={ZINE.ink} strokeWidth={3.5} strokeLinecap="round" />
          </g>

          {/* Price Pill Underneath */}
          <g transform="translate(0, 232)">
            <rect x={-130} y={-40} width={260} height={82} rx={16} fill={ZINE.emerald} stroke={ZINE.ink} strokeWidth={5} />
            <text x={0} y={-6} textAnchor="middle" fill="#D1FAE5" fontSize={21} fontWeight={800} fontFamily={FONT_SANS}>
              CỐT TRÀ OOLONG
            </text>
            <text x={0} y={30} textAnchor="middle" fill="#FFFFFF" fontSize={36} fontWeight={900} fontFamily={FONT_MONO}>
              1.800Đ
            </text>
          </g>
        </g>
      </svg>

      {/* Bottom BullHost Reaction */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 20px",
          borderRadius: 18,
          backgroundColor: ZINE.skySoft,
          border: COMIC_BORDER,
          boxShadow: COMIC_SHADOW_SM,
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: compact ? 27 : 22, fontWeight: 900, color: ZINE.ink }}>
            Vỏ nhựa 2.300đ &gt; Cốt trà 1.800đ!
          </div>
          <div style={{ fontSize: compact ? 21 : 17, fontWeight: 700, color: ZINE.sky, marginTop: 2 }}>
            Cùng bóc sạch cả 6 lớp bên trong ly 700ml
          </div>
        </div>
        <div style={{ width: compact ? 150 : 120, height: compact ? 128 : 100, position: "relative", flexShrink: 0 }}>
          <OnStageBull
            bundle={bundle}
            beat={beat}
            cowMood="skeptical"
            scale={compact ? 0.66 : 0.54}
            style={{ position: "absolute", right: -10, bottom: -18 }}
          />
        </div>
      </div>
    </ComicStageCard>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 3: Exploded Cartoon Boba Cup (6 Chunky Illustrated Layers)           */
/* -------------------------------------------------------------------------- */

interface TeardownLayer {
  name: string;
  material?: string;
  spec?: string;
  costLabel?: string;
  color?: string;
}

const DEFAULT_BOBA_LAYERS: TeardownLayer[] = [
  { name: "Vỏ ly + Ống hút", spec: "Đắt hơn cốt trà!", costLabel: "2.300đ", color: "#64748B" },
  { name: "Đá viên sạch", spec: "180g đá RO", costLabel: "700đ", color: "#0284C7" },
  { name: "Sữa & Kem béo", spec: "Lớp đắt nhất!", costLabel: "3.900đ", color: "#D97706" },
  { name: "Cốt trà Oolong", spec: "200ml trà ủ", costLabel: "1.800đ", color: "#059669" },
  { name: "Syrup đường", spec: "30ml tạo ngọt", costLabel: "900đ", color: "#7C3AED" },
  { name: "Trân châu đen", spec: "60g topping", costLabel: "2.200đ", color: "#E11D48" },
];

function parseCostAmount(raw?: string): number {
  const s = (raw || "").trim().toLowerCase();
  if (!s) return 0;
  let mul = 1;
  if (s.includes("tr")) mul = 1_000_000;
  else if (s.includes("k")) mul = 1_000;
  const numPart = s.replace(/[^0-9.,]/g, "");
  if (!numPart) return 0;
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(numPart)) {
    return (parseFloat(numPart.replace(/\./g, "").replace(",", ".")) || 0) * mul;
  }
  return (parseFloat(numPart.replace(",", ".")) || 0) * mul;
}

const EXPLODED_PASTEL_FILLS = ["#CBD5E1", "#7DD3FC", "#FCD34D", "#6EE7B7", "#C4B5FD", "#FDA4AF"];

const CartoonExplodedCup: React.FC<{
  productName?: string;
  layers?: TeardownLayer[];
  statCallout?: string;
  compact: boolean;
}> = ({
  productName = "BÓC 6 LỚP LY 700ML",
  layers = DEFAULT_BOBA_LAYERS,
  statCallout,
  compact,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = layers.length > 0 ? layers.slice(0, 6) : DEFAULT_BOBA_LAYERS;
  const reveal = spring({ frame, fps, config: { damping: 16, stiffness: 88 } });
  const floatY = Math.sin(frame * 0.08) * 5;

  const isDrink = /(ly|trà|matcha|cà phê|boba|nước|latte)/i.test(productName);
  const parsedCosts = items.map((l) => parseCostAmount(l.costLabel));
  const maxCost = Math.max(...parsedCosts, 0);
  const sumCost = parsedCosts.reduce((a, b) => a + b, 0);

  const count = Math.max(1, items.length);
  const startY = isDrink ? 96 : 64;
  const availH = isDrink ? 528 : 560;
  const gapY = count > 4 ? 10 : 14;
  const rowH = (availH - gapY * (count - 1)) / count;

  const cupLayers = items.map((layer, idx) => {
    const t0 = idx / count;
    const t1 = (idx + 1) / count;
    const wTop = isDrink ? 224 - t0 * 88 : 228;
    const wBot = isDrink ? 224 - t1 * 88 : 228;
    return {
      topY: startY + idx * (rowH + gapY),
      h: rowH,
      wTop,
      wBot,
      fill: EXPLODED_PASTEL_FILLS[idx % EXPLODED_PASTEL_FILLS.length],
      tag: layer.costLabel || "",
    };
  });

  const cx = 152;

  return (
    <ComicStageCard bg="#FFFDF8" padding={compact ? "20px 20px" : "20px 24px"}>
      {/* Header Strip */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <div style={{ fontSize: compact ? 28 : 24, fontWeight: 900, color: ZINE.ink }}>
          {productName}
        </div>
        <div
          style={{
            padding: "6px 16px",
            borderRadius: 12,
            backgroundColor: ZINE.amber,
            border: `3px solid ${ZINE.ink}`,
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 900,
            color: ZINE.ink,
            flexShrink: 0,
          }}
        >
          {items.length} LỚP
        </div>
      </div>

      {/* Left Cartoon Diagram + Right Chunky Comic Cards */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 16, minHeight: 0, marginTop: 10 }}>
        <svg viewBox="0 0 304 660" style={{ width: compact ? "38%" : "34%", height: "100%", overflow: "visible" }}>
          <g transform={`translate(0, ${floatY})`}>
            {isDrink && (
              <>
                <rect x={cx + 16} y={6} width={22} height={115} rx={6} fill={ZINE.coral} stroke={ZINE.ink} strokeWidth={4.5} transform={`rotate(10, ${cx + 24}, 80)`} />
                <ellipse cx={cx} cy={78} rx={118} ry={20} fill="#FFFDF8" stroke={ZINE.ink} strokeWidth={5} />
              </>
            )}

            {/* Dynamic Exploding Cartoon Layers */}
            {cupLayers.map((cl, idx) => {
              const rowAnim = spring({ frame: Math.max(0, frame - idx * 4), fps, config: { damping: 14, stiffness: 95 } });
              const dy = interpolate(rowAnim, [0, 1], [-24, 0]);
              const pathD = isDrink
                ? `M ${cx - cl.wTop / 2} ${cl.topY + dy} L ${cx + cl.wTop / 2} ${cl.topY + dy} L ${cx + cl.wBot / 2} ${cl.topY + cl.h + dy} L ${cx - cl.wBot / 2} ${cl.topY + cl.h + dy} Z`
                : "";
              return (
                <g key={idx} opacity={rowAnim}>
                  {isDrink ? (
                    <path d={pathD} fill={cl.fill} stroke={ZINE.ink} strokeWidth={4.5} strokeLinejoin="round" />
                  ) : (
                    <rect
                      x={cx - cl.wTop / 2}
                      y={cl.topY + dy}
                      width={cl.wTop}
                      height={cl.h}
                      rx={14}
                      fill={cl.fill}
                      stroke={ZINE.ink}
                      strokeWidth={4.5}
                    />
                  )}
                  {isDrink && idx === cupLayers.length - 1 && cl.h >= 52 && (
                    <g fill={ZINE.ink} opacity={0.85}>
                      <circle cx={cx - 38} cy={cl.topY + cl.h - 20 + dy} r={8} />
                      <circle cx={cx - 12} cy={cl.topY + cl.h - 16 + dy} r={8} />
                      <circle cx={cx + 18} cy={cl.topY + cl.h - 20 + dy} r={8} />
                      <circle cx={cx + 42} cy={cl.topY + cl.h - 17 + dy} r={7} />
                    </g>
                  )}
                  <rect
                    x={cx - 56}
                    y={cl.topY + cl.h / 2 - 18 + dy}
                    width={112}
                    height={34}
                    rx={10}
                    fill="#FFFDF8"
                    stroke={ZINE.ink}
                    strokeWidth={3}
                  />
                  <text
                    x={cx}
                    y={cl.topY + cl.h / 2 + 6 + dy}
                    textAnchor="middle"
                    fill={ZINE.ink}
                    fontSize={22}
                    fontWeight={900}
                    fontFamily={FONT_MONO}
                  >
                    {cl.tag}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Right Breakdown Cards */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", height: "96%", gap: 10 }}>
          {items.map((layer, idx) => {
            const rowAnim = spring({ frame: Math.max(0, frame - idx * 4), fps, config: { damping: 14, stiffness: 105 } });
            const col = layer.color || ZINE.amber;
            const amt = parsedCosts[idx] || 0;
            const isHot = maxCost > 0 ? amt >= maxCost * 0.75 : idx === 0;
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  backgroundColor: isHot ? ZINE.amberSoft : "#FAF5EA",
                  border: `3.5px solid ${ZINE.ink}`,
                  borderLeft: `12px solid ${col}`,
                  borderRadius: 14,
                  padding: "8px 16px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxShadow: "4px 4px 0 #1E1D1B",
                  opacity: rowAnim,
                  transform: `translateX(${interpolate(rowAnim, [0, 1], [24, 0])}px)`,
                }}
              >
                <div style={{ paddingRight: 8 }}>
                  <div style={{ fontSize: compact ? 24 : 20, fontWeight: 900, color: ZINE.ink, lineHeight: 1.15 }}>
                    {layer.name}
                  </div>
                  {(layer.spec || layer.material) && (
                    <div style={{ fontSize: compact ? 18 : 15, fontWeight: 700, color: isHot ? ZINE.coral : ZINE.inkSoft, marginTop: 2 }}>
                      {layer.spec || layer.material}
                    </div>
                  )}
                </div>
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: compact ? 29 : 24,
                    fontWeight: 900,
                    color: isHot ? ZINE.coral : ZINE.ink,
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

      {/* Bottom Total Banner */}
      <div
        style={{
          marginTop: 14,
          padding: "14px 22px",
          borderRadius: 16,
          backgroundColor: ZINE.ink,
          color: "#FFFDF8",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: reveal,
        }}
      >
        <span style={{ fontSize: compact ? 22 : 18, fontWeight: 900, color: "#FDE68A" }}>
          {statCallout && statCallout.length <= 28 ? statCallout : "TỔNG GIÁ VỐN BÓC TÁCH"}
        </span>
        <span style={{ fontFamily: FONT_MONO, fontSize: compact ? 40 : 32, fontWeight: 900, color: "#FCD34D" }}>
          {sumCost > 0 ? formatVnd(sumCost) : statCallout || "TỔNG BOM"}
        </span>
      </div>
    </ComicStageCard>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 4: Cartoon Money-Stack Contrast (65.000đ vs 11.800đ = x5.5 LẦN!)     */
/* -------------------------------------------------------------------------- */

const CartoonPriceContrast: React.FC<{
  bundle: ShowrunnerBundle;
  beat: ExtendedBeat;
  compact: boolean;
}> = ({ bundle, beat, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stackAnim = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 90 } });
  const burstAnim = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 10, stiffness: 160 } });
  const bigBills = 11;
  const smallBills = 2;

  return (
    <ComicStageCard bg="#FFFDF5" padding={compact ? "22px 22px" : "20px 24px"}>
      <svg viewBox="0 0 920 740" style={{ width: "100%", flex: 1, overflow: "visible" }}>
        {/* Ground Shadow Line */}
        <line x1={60} y1={608} x2={860} y2={608} stroke={ZINE.ink} strokeWidth={5} strokeLinecap="round" />

        {/* LEFT: Giant Money Stack (65.000đ) */}
        <g>
          {Array.from({ length: bigBills }).map((_, idx) => {
            const visible = stackAnim >= idx / bigBills;
            const y = 562 - idx * 36;
            return (
              <g key={`big-${idx}`} opacity={visible ? 1 : 0}>
                <rect x={92} y={y} width={276} height={42} rx={10} fill={idx % 2 === 0 ? "#F59E0B" : "#FBBF24"} stroke={ZINE.ink} strokeWidth={4.5} />
                <rect x={196} y={y} width={68} height={42} fill="#FFFDF8" stroke={ZINE.ink} strokeWidth={4} />
                <text x={230} y={y + 29} textAnchor="middle" fill={ZINE.ink} fontSize={22} fontWeight={900} fontFamily={FONT_MONO}>
                  ₫
                </text>
              </g>
            );
          })}
          {/* Top Big Label */}
          <g transform="translate(230, 128)">
            <rect x={-158} y={-52} width={316} height={102} rx={18} fill={ZINE.coral} stroke={ZINE.ink} strokeWidth={5} />
            <text x={0} y={-12} textAnchor="middle" fill="#FFE4E6" fontSize={22} fontWeight={800} fontFamily={FONT_SANS}>
              BẠN QUẸT THẺ
            </text>
            <text x={0} y={32} textAnchor="middle" fill="#FFFFFF" fontSize={44} fontWeight={900} fontFamily={FONT_MONO}>
              65.000Đ
            </text>
          </g>
          <text x={230} y={658} textAnchor="middle" fill={ZINE.ink} fontSize={28} fontWeight={900} fontFamily={FONT_SANS}>
            100% GIÁ MENU
          </text>
        </g>

        {/* CENTER: Comic Starburst x5.5 LẦN */}
        <g transform={`translate(486, 336) scale(${burstAnim}) rotate(-6)`}>
          <polygon
            points="0,-105 28,-54 88,-74 62,-20 118,8 62,32 82,88 26,60 0,108 -26,60 -82,88 -62,32 -118,8 -62,-20 -88,-74 -28,-54"
            fill="#FDE047"
            stroke={ZINE.ink}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <text x={0} y={-4} textAnchor="middle" fill={ZINE.coral} fontSize={44} fontWeight={900} fontFamily={FONT_MONO}>
            ×5,5
          </text>
          <text x={0} y={34} textAnchor="middle" fill={ZINE.ink} fontSize={26} fontWeight={900} fontFamily={FONT_SANS}>
            LẦN!
          </text>
        </g>

        {/* RIGHT: Tiny Stack (11.800đ) */}
        <g>
          {Array.from({ length: smallBills }).map((_, idx) => {
            const y = 562 - idx * 36;
            return (
              <g key={`sm-${idx}`}>
                <rect x={580} y={y} width={250} height={42} rx={10} fill="#10B981" stroke={ZINE.ink} strokeWidth={4.5} />
                <rect x={672} y={y} width={66} height={42} fill="#FFFDF8" stroke={ZINE.ink} strokeWidth={4} />
                <text x={705} y={y + 29} textAnchor="middle" fill={ZINE.ink} fontSize={22} fontWeight={900} fontFamily={FONT_MONO}>
                  ₫
                </text>
              </g>
            );
          })}
          {/* Top Small Stack Label */}
          <g transform="translate(705, 442)">
            <rect x={-148} y={-50} width={296} height={98} rx={18} fill={ZINE.emerald} stroke={ZINE.ink} strokeWidth={5} />
            <text x={0} y={-10} textAnchor="middle" fill="#D1FAE5" fontSize={22} fontWeight={800} fontFamily={FONT_SANS}>
              GIÁ VỐN (18,2%)
            </text>
            <text x={0} y={32} textAnchor="middle" fill="#FFFFFF" fontSize={42} fontWeight={900} fontFamily={FONT_MONO}>
              11.800Đ
            </text>
          </g>
          <text x={705} y={658} textAnchor="middle" fill={ZINE.emerald} fontSize={28} fontWeight={900} fontFamily={FONT_SANS}>
            CHƯA TỚI 1/5!
          </text>
        </g>
      </svg>

      {/* Bottom Plot-Twist Warning + Shocked BullHost */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 20px",
          borderRadius: 18,
          backgroundColor: ZINE.coralSoft,
          border: COMIC_BORDER,
          boxShadow: COMIC_SHADOW_SM,
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: compact ? 28 : 22, fontWeight: 900, color: ZINE.coral }}>
            KHOAN! Chủ quán KHÔNG lời 53K!
          </div>
          <div style={{ fontSize: compact ? 22 : 17, fontWeight: 800, color: ZINE.ink, marginTop: 2 }}>
            3 cái bẫy ẩn phía sau mới ăn sạch tiền!
          </div>
        </div>
        <div style={{ width: compact ? 150 : 120, height: compact ? 130 : 100, position: "relative", flexShrink: 0 }}>
          <OnStageBull
            bundle={bundle}
            beat={beat}
            cowMood="shocked"
            scale={compact ? 0.68 : 0.56}
            style={{ position: "absolute", right: -10, bottom: -18 }}
          />
        </div>
      </div>
    </ComicStageCard>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 5: Cartoon Cost Drains (3 Chunky Comic Cards Slicing -37.100đ!)      */
/* -------------------------------------------------------------------------- */

const CartoonCostDrains: React.FC<{
  bundle: ShowrunnerBundle;
  beat: ExtendedBeat;
  compact: boolean;
}> = ({ bundle, beat, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const drains = [
    {
      title: "APP GIAO HÀNG",
      sub: "Hoa hồng sàn & voucher",
      amount: "-14.300Đ",
      pct: "22%",
      bg: ZINE.coralSoft,
      accent: ZINE.coral,
      icon: (
        <svg viewBox="0 0 110 110" width={92} height={92}>
          <circle cx={30} cy={82} r={14} fill="#333" stroke={ZINE.ink} strokeWidth={4} />
          <circle cx={82} cy={82} r={14} fill="#333" stroke={ZINE.ink} strokeWidth={4} />
          <path d="M 26 78 L 80 78 L 90 42 L 70 42 L 60 62 L 32 62 Z" fill={ZINE.coral} stroke={ZINE.ink} strokeWidth={4} strokeLinejoin="round" />
          <rect x={12} y={24} width={44} height={38} rx={7} fill="#F59E0B" stroke={ZINE.ink} strokeWidth={4} />
          <text x={34} y={49} textAnchor="middle" fill={ZINE.ink} fontSize={16} fontWeight={900} fontFamily={FONT_MONO}>APP</text>
        </svg>
      ),
    },
    {
      title: "MẶT BẰNG ĐẸP",
      sub: "Thuê góc phố trung tâm",
      amount: "-13.000Đ",
      pct: "20%",
      bg: ZINE.amberSoft,
      accent: "#D97706",
      icon: (
        <svg viewBox="0 0 110 110" width={92} height={92}>
          <rect x={16} y={42} width={78} height={54} rx={8} fill="#FFFDF8" stroke={ZINE.ink} strokeWidth={4} />
          <path d="M 10 46 L 22 18 L 88 18 L 100 46 Z" fill={ZINE.amber} stroke={ZINE.ink} strokeWidth={4} strokeLinejoin="round" />
          <rect x={28} y={56} width={28} height={26} rx={4} fill="#7DD3FC" stroke={ZINE.ink} strokeWidth={3.5} />
          <rect x={64} y={56} width={20} height={40} rx={3} fill="#A7F3D0" stroke={ZINE.ink} strokeWidth={3.5} />
        </svg>
      ),
    },
    {
      title: "LƯƠNG BARISTA",
      sub: "Nhân sự pha chế & thu ngân",
      amount: "-9.800Đ",
      pct: "15%",
      bg: ZINE.skySoft,
      accent: ZINE.sky,
      icon: (
        <svg viewBox="0 0 110 110" width={92} height={92}>
          <circle cx={55} cy={30} r={19} fill="#FDE68A" stroke={ZINE.ink} strokeWidth={4} />
          <path d="M 24 94 C 24 62 86 62 86 94 Z" fill={ZINE.sky} stroke={ZINE.ink} strokeWidth={4} strokeLinejoin="round" />
          <rect x={39} y={64} width={32} height={30} rx={4} fill="#FFFDF8" stroke={ZINE.ink} strokeWidth={3.5} />
          <circle cx={48} cy={28} r={3} fill={ZINE.ink} />
          <circle cx={62} cy={28} r={3} fill={ZINE.ink} />
          <path d="M 48 37 Q 55 43 62 37" fill="none" stroke={ZINE.ink} strokeWidth={3} strokeLinecap="round" />
        </svg>
      ),
    },
  ];

  const barDrain = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 80 } });

  return (
    <ComicStageCard bg="#FFFDF6" padding={compact ? "22px 22px" : "20px 24px"}>
      {/* Top Big Loss Meter */}
      <div
        style={{
          padding: "16px 20px",
          borderRadius: 18,
          backgroundColor: ZINE.ink,
          color: "#FFFDF8",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
          <span style={{ fontSize: compact ? 24 : 20, fontWeight: 900, color: "#FCA5A5" }}>
            3 KHOẢN CẮT NGAY TẠI QUẦY
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: compact ? 38 : 30, fontWeight: 900, color: "#FB7185" }}>
            -37.100Đ
          </span>
        </div>
        <div style={{ height: 26, borderRadius: 10, backgroundColor: "#33312E", overflow: "hidden", display: "flex", border: "2px solid #FFFDF8" }}>
          <div style={{ width: `${57 * barDrain}%`, backgroundColor: ZINE.coral, height: "100%" }} />
          <div style={{ width: `${43 * barDrain}%`, backgroundColor: "#10B981", height: "100%", opacity: 0.35 }} />
        </div>
        <div style={{ marginTop: 6, fontFamily: FONT_MONO, fontSize: 19, fontWeight: 800, color: "#FDE68A" }}>
          NGỐN 57% DOANH THU — QUÁ NỬA LY TRÀ SỮA!
        </div>
      </div>

      {/* 3 Big Illustrated Cost Cards */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16, margin: "14px 0" }}>
        {drains.map((d, idx) => {
          const anim = spring({ frame: Math.max(0, frame - idx * 7), fps, config: { damping: 14, stiffness: 105 } });
          return (
            <div
              key={idx}
              style={{
                backgroundColor: d.bg,
                border: COMIC_BORDER,
                borderRadius: 20,
                padding: compact ? "16px 20px" : "12px 16px",
                boxShadow: COMIC_SHADOW_SM,
                display: "flex",
                alignItems: "center",
                gap: 16,
                opacity: anim,
                transform: `translateX(${interpolate(anim, [0, 1], [-30, 0])}px)`,
              }}
            >
              <div
                style={{
                  width: compact ? 96 : 76,
                  height: compact ? 96 : 76,
                  borderRadius: 16,
                  backgroundColor: "#FFFDF8",
                  border: `3.5px solid ${ZINE.ink}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {d.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: compact ? 29 : 23, fontWeight: 900, color: ZINE.ink, lineHeight: 1.15 }}>
                  {d.title}
                </div>
                <div style={{ fontSize: compact ? 21 : 17, fontWeight: 700, color: ZINE.inkSoft, marginTop: 4 }}>
                  {d.sub}
                </div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ fontFamily: FONT_MONO, fontSize: compact ? 34 : 26, fontWeight: 900, color: d.accent }}>
                  {d.amount}
                </div>
                <div
                  style={{
                    marginTop: 4,
                    display: "inline-block",
                    padding: "3px 10px",
                    borderRadius: 8,
                    backgroundColor: ZINE.ink,
                    color: "#FFFFFF",
                    fontFamily: FONT_MONO,
                    fontSize: 19,
                    fontWeight: 900,
                  }}
                >
                  {d.pct}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Host Callout */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 18px",
          borderRadius: 16,
          backgroundColor: ZINE.creamWarm,
          border: COMIC_BORDER,
        }}
      >
        <div style={{ fontSize: compact ? 24 : 19, fontWeight: 900, color: ZINE.ink }}>
          Chưa tính điện, máy lạnh &amp; thuế...
        </div>
        <div style={{ width: compact ? 132 : 108, height: compact ? 110 : 88, position: "relative", flexShrink: 0 }}>
          <OnStageBull
            bundle={bundle}
            beat={beat}
            cowMood="calculating"
            scale={compact ? 0.58 : 0.48}
            style={{ position: "absolute", right: -10, bottom: -16 }}
          />
        </div>
      </div>
    </ComicStageCard>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 6: Cartoon Serrated Paper Receipt (CostBreakdown v9)                 */
/* -------------------------------------------------------------------------- */

const CartoonReceiptV9: React.FC<{ vp: Record<string, any>; compact: boolean }> = ({ vp, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const stampLocal = Math.max(0, frame - 36);
  const stampSlam = spring({ frame: stampLocal, fps, config: { damping: 11, stiffness: 210 } });

  const slices: Array<{ label: string; amount: number; color?: string; isMarkup?: boolean }> =
    Array.isArray(vp.slices) && vp.slices.length > 0
      ? vp.slices
      : [
          { label: "Nguyên liệu & Vỏ ly (18%)", amount: 11800, color: "#0284C7" },
          { label: "Mặt bằng & Nhân sự (35%)", amount: 22800, color: "#D97706" },
          { label: "App & Voucher (22%)", amount: 14300, color: "#E11D48" },
          { label: "Điện, Hao hụt, Thuế (10%)", amount: 6300, color: "#64748B" },
          { label: "Lãi ròng chủ quán (15%)", amount: 9800, color: "#059669", isMarkup: true },
        ];
  const total = Number(vp.retailPrice) || 65000;
  const currency = vp.currency === "USD" ? "USD" : "VND";
  const profitAmount = slices.find((x) => x.isMarkup)?.amount ?? 9800;
  const netPct = total > 0 ? ((profitAmount / total) * 100).toFixed(1).replace(".", ",") : "0";
  const isBeverageReceipt = /(ly|trà|matcha|cà phê|boba|nước|latte)/i.test(String(vp.title || ""));

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Top Proportional Color Strip Card */}
      <div
        style={{
          backgroundColor: ZINE.card,
          borderRadius: 20,
          border: COMIC_BORDER,
          boxShadow: COMIC_SHADOW_SM,
          padding: "16px 22px",
          opacity: enter,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
          <span style={{ fontSize: compact ? 23 : 19, fontWeight: 900, color: ZINE.ink }}>
            {vp.title || "CHIA BÁNH HÓA ĐƠN 65.000Đ"}
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: compact ? 32 : 26, fontWeight: 900, color: ZINE.coral }}>
            {formatVnd(total, currency)}
          </span>
        </div>
        <div
          style={{
            height: 30,
            borderRadius: 10,
            overflow: "hidden",
            display: "flex",
            border: `3.5px solid ${ZINE.ink}`,
            backgroundColor: ZINE.creamWarm,
          }}
        >
          {slices.map((s, idx) => (
            <div
              key={idx}
              style={{
                width: `${(s.amount / total) * 100 * enter}%`,
                height: "100%",
                backgroundColor: s.color || ZINE.amber,
                borderRight: idx < slices.length - 1 ? `3px solid ${ZINE.ink}` : "none",
              }}
            />
          ))}
        </div>
      </div>

      {/* Thick-Ink Paper Cafe Receipt */}
      <div
        style={{
          flex: 1,
          backgroundColor: "#FFFDF8",
          border: COMIC_BORDER,
          borderRadius: 22,
          boxShadow: COMIC_SHADOW,
          padding: compact ? "24px 24px" : "20px 24px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
        }}
      >
        {/* Yellow Masking Tape Strip */}
        <div
          style={{
            position: "absolute",
            top: -15,
            left: "50%",
            transform: "translateX(-50%) rotate(-1.5deg)",
            width: 136,
            height: 30,
            backgroundColor: ZINE.tape,
            border: `2px solid ${ZINE.ink}`,
          }}
        />

        <div style={{ textAlign: "center", borderBottom: `3px dashed ${ZINE.ink}`, paddingBottom: 12 }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: compact ? 25 : 21, fontWeight: 900, color: ZINE.ink, letterSpacing: 1 }}>
            HÓA ĐƠN BÓC GIÁ · POS
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: compact ? 19 : 16, fontWeight: 700, color: ZINE.inkSoft, marginTop: 4 }}>
            {vp.subtitle || "1x OOLONG TRÂN CHÂU SIZE L"}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12, margin: "12px 0" }}>
          {slices.map((s, idx) => {
            const rowAnim = spring({ frame: Math.max(0, frame - idx * 5), fps, config: { damping: 14, stiffness: 105 } });
            const isProfit = Boolean(s.isMarkup);
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: isProfit ? "14px 16px" : "11px 14px",
                  borderRadius: 14,
                  backgroundColor: isProfit ? ZINE.emeraldSoft : "#F7F1E4",
                  border: `3px solid ${isProfit ? ZINE.emerald : ZINE.ink}`,
                  borderLeft: `12px solid ${s.color || ZINE.amber}`,
                  opacity: rowAnim,
                }}
              >
                <span style={{ fontSize: compact ? 25 : 20, fontWeight: 900, color: ZINE.ink }}>
                  {s.label}
                </span>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: compact ? 30 : 24,
                    fontWeight: 900,
                    color: isProfit ? ZINE.emerald : ZINE.coral,
                    flexShrink: 0,
                  }}
                >
                  {isProfit ? "+" : "-"}
                  {formatVnd(s.amount * rowAnim, currency)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Bottom Giant Green Net Profit Stamp */}
        <div
          style={{
            borderTop: `3px dashed ${ZINE.ink}`,
            paddingTop: 14,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            transform: `scale(${frame >= 36 ? interpolate(stampSlam, [0, 1], [1.14, 1]) : 1})`,
          }}
        >
          <div>
            <div style={{ fontSize: compact ? 22 : 18, fontWeight: 900, color: ZINE.inkSoft }}>
              {isBeverageReceipt ? "THỰC BỎ TÚI / LY" : "LÃI RÒNG THỰC TẾ"}
            </div>
            <div style={{ fontSize: compact ? 20 : 16, fontWeight: 800, color: ZINE.emerald }}>
              BIÊN LÃI RÒNG {netPct}%
            </div>
          </div>
          <div
            style={{
              padding: "10px 22px",
              borderRadius: 14,
              backgroundColor: ZINE.emerald,
              border: COMIC_BORDER,
              boxShadow: COMIC_SHADOW_SM,
              fontFamily: FONT_MONO,
              fontSize: compact ? 42 : 34,
              fontWeight: 900,
              color: "#FFFFFF",
            }}
          >
            {formatVnd(profitAmount * enter, currency)}
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 7: Cartoon Break-Even Graph (Paper-Zine P&L Curve v9)                */
/* -------------------------------------------------------------------------- */

const CartoonBreakEvenV9: React.FC<{
  vp: Record<string, any>;
  subtitle?: string;
  statCallout?: string;
  punchline?: string;
  compact: boolean;
}> = ({ vp, subtitle, statCallout, punchline, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = interpolate(frame, [4, 44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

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

  const rawMin = Math.min(...points.map((p) => p.value));
  const rawMax = Math.max(...points.map((p) => p.value));
  const minV = rawMin < 0 ? rawMin * 1.15 : Math.min(0, rawMin);
  const maxV = Math.max(rawMax * 1.18, minV + 10);
  const span = Math.max(1, maxV - minV);

  const vbW = 900;
  const vbH = 620;
  const padL = 74;
  const padR = 74;
  const padT = 82;
  const padB = 86;
  const plotW = vbW - padL - padR;
  const plotH = vbH - padT - padB;
  const zeroY = Math.max(padT, Math.min(padT + plotH, padT + plotH - ((0 - minV) / span) * plotH));

  const coords = points.map((p, i) => ({
    ...p,
    x: padL + (i / (points.length - 1)) * plotW,
    y: padT + plotH - ((p.value - minV) / span) * plotH,
  }));
  const dLine = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const kpiText =
    statCallout ||
    points[points.length - 1]?.callout ||
    `${points[points.length - 1]?.value ?? 0}${vp.unit || ""}`;

  return (
    <ComicStageCard bg="#FFFDF6" padding={compact ? "22px 22px" : "20px 24px"}>
      {/* Top Giant KPI Banner */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 14,
          padding: "16px 22px",
          borderRadius: 18,
          backgroundColor: ZINE.amberSoft,
          border: COMIC_BORDER,
          boxShadow: COMIC_SHADOW_SM,
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: compact ? 20 : 17, fontWeight: 900, color: ZINE.coral, textTransform: "uppercase" }}>
            {subtitle || vp.subtitle || "BIỂU ĐỒ TÀI CHÍNH"}
          </div>
          <div style={{ fontSize: compact ? 27 : 23, fontWeight: 900, color: ZINE.ink, marginTop: 2 }}>
            {vp.title || "PHÂN TÍCH ĐƯỜNG CONG GIÁ TRỊ"}
          </div>
        </div>
        <div
          style={{
            padding: "10px 18px",
            borderRadius: 14,
            backgroundColor: ZINE.emerald,
            border: `3.5px solid ${ZINE.ink}`,
            textAlign: "center",
            color: "#FFFFFF",
            flexShrink: 0,
            maxWidth: 260,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: kpiText.length > 10 ? (compact ? 24 : 20) : compact ? 34 : 28,
              fontWeight: 900,
              lineHeight: 1.1,
            }}
          >
            {kpiText}
          </div>
        </div>
      </div>

      {/* Illustrated Paper-Grid Graph */}
      <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: "100%", flex: 1, overflow: "visible", marginTop: 14 }}>
        {/* Profit Zone Top Tint */}
        <rect x={padL} y={padT} width={plotW} height={Math.max(0, zeroY - padT)} rx={10} fill="rgba(16, 185, 129, 0.11)" />
        {/* Danger Loss Zone Bottom Tint */}
        {minV < 0 && (
          <rect x={padL} y={zeroY} width={plotW} height={Math.max(0, padT + plotH - zeroY)} rx={10} fill="rgba(225, 29, 72, 0.14)" />
        )}

        {/* Subtle Notebook Grid Lines */}
        {[0.25, 0.5, 0.75].map((t, i) => (
          <line key={i} x1={padL} y1={padT + plotH * t} x2={vbW - padR} y2={padT + plotH * t} stroke="#D5C8B0" strokeWidth={2} strokeDasharray="6 8" />
        ))}

        {/* Axes */}
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke={ZINE.ink} strokeWidth={5} strokeLinecap="round" />
        <line x1={padL} y1={padT + plotH} x2={vbW - padR} y2={padT + plotH} stroke={ZINE.ink} strokeWidth={5} strokeLinecap="round" />

        {/* Break-Even Zero Line */}
        {minV < 0 && (
          <>
            <line x1={padL} y1={zeroY} x2={vbW - padR} y2={zeroY} stroke={ZINE.coral} strokeWidth={4.5} strokeDasharray="14 10" />
            <rect x={padL + 14} y={zeroY - 38} width={250} height={32} rx={8} fill={ZINE.coral} stroke={ZINE.ink} strokeWidth={3} />
            <text x={padL + 139} y={zeroY - 15} textAnchor="middle" fill="#FFFFFF" fontSize={19} fontWeight={900} fontFamily={FONT_MONO}>
              MỐC HÒA VỐN (0Đ)
            </text>
          </>
        )}

        {/* Big Bold Hand-Inked Curve */}
        <path
          d={dLine}
          fill="none"
          stroke={ZINE.ink}
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={2200}
          strokeDashoffset={2200 * (1 - draw)}
        />
        <path
          d={dLine}
          fill="none"
          stroke={ZINE.emerald}
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={2200}
          strokeDashoffset={2200 * (1 - draw)}
        />

        {/* Points & Chunky Comic Callout Bubbles */}
        {coords.map((c, idx) => {
          const pop = spring({ frame: Math.max(0, frame - idx * 5), fps, config: { damping: 12, stiffness: 130 } });
          const isNeg = c.value < 0;
          const col = isNeg ? ZINE.coral : ZINE.emerald;
          const bubbleY = c.y < 180 ? c.y + 52 : c.y - 54;
          return (
            <g key={idx} opacity={pop}>
              <circle cx={c.x} cy={c.y} r={14} fill="#FFFDF8" stroke={ZINE.ink} strokeWidth={5} />
              <circle cx={c.x} cy={c.y} r={7} fill={col} />
              <text x={c.x} y={vbH - 22} textAnchor="middle" fill={ZINE.ink} fontSize={26} fontWeight={900} fontFamily={FONT_SANS}>
                {c.label}
              </text>
              {c.callout && (
                <g transform={`translate(${idx === 0 ? c.x + 56 : idx === coords.length - 1 ? c.x - 26 : c.x}, ${bubbleY})`}>
                  <rect x={-88} y={-24} width={176} height={44} rx={12} fill={col} stroke={ZINE.ink} strokeWidth={4} />
                  <text x={0} y={7} textAnchor="middle" fill="#FFFFFF" fontSize={23} fontWeight={900} fontFamily={FONT_MONO}>
                    {c.callout}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Bottom Punchline */}
      <div
        style={{
          padding: "12px 20px",
          borderRadius: 14,
          backgroundColor: ZINE.coralSoft,
          border: `3.5px solid ${ZINE.ink}`,
          textAlign: "center",
          fontSize: compact ? 24 : 20,
          fontWeight: 900,
          color: ZINE.coral,
        }}
      >
        {vp.punchline || punchline || "CHI PHÍ CỐ ĐỊNH QUYẾT ĐỊNH ĐIỂM HÒA VỐN"}
      </div>
    </ComicStageCard>
  );
};

/* -------------------------------------------------------------------------- */
/* Scene 8: Cartoon Cup Split Outro (18,2% Drink vs 81,8% System + Bull CTA!) */
/* -------------------------------------------------------------------------- */

const CartoonCupSplitOutro: React.FC<{
  bundle: ShowrunnerBundle;
  beat: ExtendedBeat;
  compact: boolean;
}> = ({ bundle, beat, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fillAnim = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 90 } });
  const floatY = Math.sin(frame * 0.1) * 5;

  return (
    <ComicStageCard bg="#FFFDF6" padding={compact ? "22px 22px" : "20px 24px"}>
      <svg viewBox="0 0 920 710" style={{ width: "100%", flex: 1, overflow: "visible" }}>
        {/* Giant Cartoon Cup Cross-Section on Left */}
        <g transform={`translate(245, ${355 + floatY})`}>
          {/* Straw */}
          <rect x={32} y={-330} width={32} height={150} rx={8} fill={ZINE.coral} stroke={ZINE.ink} strokeWidth={5} transform="rotate(10)" />
          {/* Cup Top 81.8% = SYSTEM */}
          <path d="M -182 -210 L 182 -210 L 138 140 L -138 140 Z" fill={ZINE.amberSoft} stroke={ZINE.ink} strokeWidth={6} strokeLinejoin="round" />
          {/* Cup Bottom 18.2% = ACTUAL DRINK */}
          <path d="M -138 140 L 138 140 L 122 252 L -122 252 Z" fill={ZINE.emerald} stroke={ZINE.ink} strokeWidth={6} strokeLinejoin="round" />
          {/* Dome Lid */}
          <ellipse cx={0} cy={-210} rx={190} ry={28} fill="#FFFDF8" stroke={ZINE.ink} strokeWidth={6} />

          {/* Big Split Line & Labels INSIDE Cup */}
          <text x={0} y={-110} textAnchor="middle" fill={ZINE.coral} fontSize={58} fontWeight={900} fontFamily={FONT_MONO}>
            81,8%
          </text>
          <text x={0} y={-58} textAnchor="middle" fill={ZINE.ink} fontSize={26} fontWeight={900} fontFamily={FONT_SANS}>
            HỆ THỐNG · 53,2K
          </text>

          {/* 3 Mini Comic Pills Inside Upper Cup */}
          <g transform="translate(0, 10)">
            <rect x={-124} y={-24} width={248} height={44} rx={12} fill="#FFFDF8" stroke={ZINE.ink} strokeWidth={3.5} />
            <text x={0} y={6} textAnchor="middle" fill={ZINE.ink} fontSize={22} fontWeight={900} fontFamily={FONT_SANS}>
              Mặt bằng · Máy lạnh
            </text>
            <rect x={-106} y={32} width={212} height={44} rx={12} fill="#FFFDF8" stroke={ZINE.ink} strokeWidth={3.5} />
            <text x={0} y={62} textAnchor="middle" fill={ZINE.coral} fontSize={22} fontWeight={900} fontFamily={FONT_SANS}>
              App &amp; Shipper
            </text>
          </g>

          {/* Bottom 18.2% Drink Label */}
          <text x={0} y={194} textAnchor="middle" fill="#FFFFFF" fontSize={36} fontWeight={900} fontFamily={FONT_MONO}>
            18,2%
          </text>
          <text x={0} y={232} textAnchor="middle" fill="#D1FAE5" fontSize={21} fontWeight={900} fontFamily={FONT_SANS}>
            ĐỒ UỐNG · 11,8K
          </text>
        </g>

        {/* Right Side: Bold Comic Speech Bubble CTA */}
        <g transform={`translate(690, 210) scale(${fillAnim})`}>
          <path
            d="M -190 -118 L 190 -118 Q 210 -118 210 -98 L 210 92 Q 210 112 190 112 L 40 112 L 10 165 L -18 112 L -190 112 Q -210 112 -210 92 L -210 -98 Q -210 -118 -190 -118 Z"
            fill={ZINE.amber}
            stroke={ZINE.ink}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          <text x={0} y={-48} textAnchor="middle" fill={ZINE.ink} fontSize={26} fontWeight={900} fontFamily={FONT_SANS}>
            BẠN MUỐN BÒ
          </text>
          <text x={0} y={4} textAnchor="middle" fill={ZINE.coral} fontSize={38} fontWeight={900} fontFamily={FONT_SANS}>
            BÓC GIÁ MÓN NÀO
          </text>
          <text x={0} y={56} textAnchor="middle" fill={ZINE.ink} fontSize={30} fontWeight={900} fontFamily={FONT_SANS}>
            TIẾP THEO?
          </text>
        </g>
      </svg>

      {/* Big BullHost Standing on Right Corner of Outro Card! */}
      <div
        style={{
          position: "absolute",
          right: compact ? 36 : 44,
          bottom: compact ? 84 : 68,
          zIndex: 8,
        }}
      >
        <OnStageBull bundle={bundle} beat={beat} cowMood="explaining" scale={compact ? 0.92 : 0.72} />
      </div>

      {/* Bottom Clean CTA Strip */}
      <div
        style={{
          padding: "14px 22px",
          borderRadius: 16,
          backgroundColor: ZINE.ink,
          color: "#FDE68A",
          fontSize: compact ? 25 : 20,
          fontWeight: 900,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span>BÌNH LUẬN MÓN BẠN TÒ MÒ NHÉ!</span>
        <span style={{ color: "#FFFFFF", fontFamily: FONT_MONO }}>BÒ BÓC GIÁ</span>
      </div>
    </ComicStageCard>
  );
};

/* -------------------------------------------------------------------------- */
/* Dispatcher                                                                 */
/* -------------------------------------------------------------------------- */

const renderCartoonModule = (bundle: ShowrunnerBundle, beat: ExtendedBeat, compact: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  const sceneType = typeof vp.sceneType === "string" ? vp.sceneType : "";

  if (sceneType === "shop_hook") {
    return <CartoonShopHook bundle={bundle} beat={beat} vp={vp} compact={compact} />;
  }
  if (sceneType === "cup_vs_tea_scale") {
    return <CartoonScaleCompare bundle={bundle} beat={beat} vp={vp} compact={compact} />;
  }
  if (sceneType === "price_stack") {
    return <CartoonPriceContrast bundle={bundle} beat={beat} compact={compact} />;
  }
  if (sceneType === "cost_drains") {
    return <CartoonCostDrains bundle={bundle} beat={beat} compact={compact} />;
  }
  if (sceneType === "cup_split_outro") {
    return <CartoonCupSplitOutro bundle={bundle} beat={beat} compact={compact} />;
  }
  if (sceneType === "markup_duel") {
    return (
      <UniversalMarkupDuelV6
        title={vp.title || beat.headline}
        leftLabel={vp.leftLabel}
        leftSub={vp.leftSub}
        leftPrice={vp.leftPrice}
        rightLabel={vp.rightLabel}
        rightSub={vp.rightSub}
        rightPrice={vp.rightPrice}
        stampText={vp.stampText}
        bottomTakeaway={vp.bottomTakeaway || beat.keypoints?.[0]}
        compact={compact}
      />
    );
  }
  if (sceneType === "supply_chain") {
    return (
      <UniversalSupplyChainV6
        title={vp.title || beat.headline}
        nodes={vp.nodes}
        compact={compact}
      />
    );
  }
  if (sceneType === "receipt_roll") {
    return (
      <UniversalReceiptRollV6
        shopName={vp.shopName}
        itemName={vp.itemName || beat.headline}
        rows={vp.rows}
        stampText={vp.stampText}
        compact={compact}
      />
    );
  }
  if (sceneType === "universal_exploded") {
    return (
      <UniversalExplodedStageV6
        productName={vp.productName || beat.headline}
        productCategory={vp.productCategory || "smartphone"}
        accentColor={vp.accentColor}
        cutoutSrc={beat.cutout_path || vp.cutoutSrc}
        retailPrice={vp.retailPrice}
        bomTotal={vp.bomTotal}
        bomPct={vp.bomPct}
        layers={vp.layers}
        compact={compact}
      />
    );
  }

  switch (beat.visual_module) {
    case "ExplodedLayer":
      if (vp.productCategory) {
        return (
          <UniversalExplodedStageV6
            productName={vp.productName || beat.headline}
            productCategory={vp.productCategory}
            accentColor={vp.accentColor}
            cutoutSrc={beat.cutout_path || vp.cutoutSrc}
            retailPrice={vp.retailPrice}
            bomTotal={vp.bomTotal}
            bomPct={vp.bomPct}
            layers={vp.layers}
            compact={compact}
          />
        );
      }
      return (
        <CartoonExplodedCup
          productName={vp.productName}
          layers={vp.layers}
          statCallout={beat.statCallout}
          compact={compact}
        />
      );
    case "CostBreakdown":
      if (Array.isArray(vp.rows)) {
        return (
          <UniversalReceiptRollV6
            shopName={vp.shopName}
            itemName={vp.itemName || beat.headline}
            rows={vp.rows}
            stampText={vp.stampText}
            compact={compact}
          />
        );
      }
      return <CartoonReceiptV9 vp={vp} compact={compact} />;
    case "LineChart":
      return (
        <CartoonBreakEvenV9
          vp={vp}
          subtitle={vp.subtitle || beat.kicker}
          statCallout={beat.statCallout}
          punchline={beat.keypoints?.[0]}
          compact={compact}
        />
      );
    case "BarChart":
      return (
        <ComicStageCard bg="#EFE7D6" padding="8px">
          <div style={{ flex: 1, borderRadius: 16, overflow: "hidden", border: `3px solid ${ZINE.ink}` }}>
            <AnimatedBarChartV5
              stylePreset="parchment"
              title={vp.title || beat.headline}
              subtitle={vp.subtitle || beat.kicker}
              unit={vp.unit}
              bars={vp.bars}
              keypoints={beat.keypoints}
              compact={compact}
              cardEmbedded={true}
            />
          </div>
        </ComicStageCard>
      );
    case "NewspaperZoom":
      return (
        <ComicStageCard bg="#1A1512" padding="8px">
          <div style={{ flex: 1, borderRadius: 16, overflow: "hidden", border: `3px solid ${ZINE.ink}` }}>
            <NewspaperZoomV5
              stylePreset="parchment"
              masthead={vp.masthead}
              date={vp.date}
              docType={vp.docType}
              headline={vp.headline || beat.headline}
              excerptBefore={vp.excerptBefore}
              highlightedText={vp.highlightedText}
              excerptAfter={vp.excerptAfter}
              keypoints={beat.keypoints}
              compact={compact}
              cardEmbedded={true}
            />
          </div>
        </ComicStageCard>
      );
    default:
      return (
        <ComicStageCard bg="#FFFDF8" padding="14px">
          <div style={{ flex: 1, borderRadius: 16, overflow: "hidden", border: `3px solid ${ZINE.ink}`, position: "relative" }}>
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
          {beat.cow_mood && (
            <div style={{ position: "absolute", right: 20, bottom: 16, zIndex: 12 }}>
              <OnStageBull bundle={bundle} beat={beat} cowMood={beat.cow_mood} scale={compact ? 0.62 : 0.5} />
            </div>
          )}
        </ComicStageCard>
      );
  }
};

/* -------------------------------------------------------------------------- */
/* Beat Stage & Top-Level Composition                                         */
/* -------------------------------------------------------------------------- */

const CartoonKineticCaption: React.FC<{ beat: ExtendedBeat; compact: boolean }> = ({ beat, compact }) => (
  <KineticCaptionV5
    text={beat.narration || beat.headline}
    wordTimings={beat.wordTimings}
    highlightWords={beat.highlight_words || []}
    durationFrames={beat.durationFrames}
    accentColor={ZINE.coral}
    textColor={ZINE.ink}
    compact={compact}
    lightSurface={true}
  />
);

const BoBocGiaBeatStage: React.FC<{ bundle: ShowrunnerBundle; beat: ExtendedBeat; isLong: boolean }> = ({
  bundle,
  beat,
  isLong,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const keypoints = beat.keypoints || [];
  const vp = (beat.visualProps || {}) as Record<string, any>;
  const sceneType = typeof vp.sceneType === "string" ? vp.sceneType : "";

  /* Full-Bleed Cinema v11 Scenes (Edge-to-Edge Real Photography + High-Impact Motion + Live BullHost!) */
  if (
    sceneType === "cinema_photo" ||
    sceneType === "split_truth" ||
    sceneType === "odometer_shock" ||
    sceneType === "cheat_code"
  ) {
    return (
      <AbsoluteFill>
        {sceneType === "cinema_photo" && (
          <CinemaPhotoHookV11
            src={beat.asset_path || vp.src}
            eyebrow={vp.eyebrow || beat.kicker}
            headline={beat.headline}
            strikePrice={vp.strikePrice}
            revealPrice={vp.revealPrice}
            revealSub={vp.revealSub}
            calloutBadge={vp.calloutBadge}
            compact={!isLong}
          />
        )}
        {sceneType === "split_truth" && (
          <SplitTruthWipeV11
            topSrc={vp.topSrc || beat.asset_path}
            bottomSrc={vp.bottomSrc}
            topTag={vp.topTag}
            topTitle={vp.topTitle}
            topPrice={vp.topPrice}
            bottomTag={vp.bottomTag}
            bottomTitle={vp.bottomTitle}
            bottomPrice={vp.bottomPrice}
            compact={!isLong}
          />
        )}
        {sceneType === "odometer_shock" && (
          <OdometerShockV11
            bgSrc={beat.asset_path || vp.bgSrc}
            kicker={vp.kicker || beat.kicker}
            headline={beat.headline}
            fromValue={vp.fromValue}
            toValue={vp.toValue}
            suffix={vp.suffix}
            shockTag={vp.shockTag}
            subline={vp.subline}
            compact={!isLong}
          />
        )}
        {sceneType === "cheat_code" && (
          <CheatCodeCardV11
            bgSrc={beat.asset_path || vp.bgSrc}
            badge={vp.badge || beat.kicker}
            title={beat.headline}
            tips={vp.tips}
            compact={!isLong}
          />
        )}

        {/* Live Expressive BullHost Cameo Reacting on Dark Cinema Beats */}
        {beat.cow_mood && (
          <div style={{ position: "absolute", right: isLong ? 46 : 24, bottom: isLong ? 28 : 268, zIndex: 28 }}>
            <OnStageBull bundle={bundle} beat={beat} cowMood={beat.cow_mood} scale={isLong ? 0.56 : 0.62} />
          </div>
        )}

        {/* Crisp High-Contrast Dark-Surface Kinetic Subtitles */}
        <div
          style={{
            position: "absolute",
            left: isLong ? 120 : 34,
            right: isLong ? 220 : 34,
            bottom: isLong ? 34 : 158,
            zIndex: 30,
          }}
        >
          <KineticCaptionV5
            text={beat.narration || beat.headline}
            wordTimings={beat.wordTimings}
            highlightWords={beat.highlight_words || []}
            durationFrames={beat.durationFrames}
            accentColor="#FBBF24"
            textColor="#FFFFFF"
            compact={!isLong}
            lightSurface={false}
          />
        </div>
      </AbsoluteFill>
    );
  }

  if (isLong) {
    return (
      <AbsoluteFill style={{ padding: "94px 54px 44px 54px", display: "flex", flexDirection: "row", gap: 34 }}>
        <div style={{ flex: "0 0 58%", height: "100%", opacity: enter }}>
          {renderCartoonModule(bundle, beat, false)}
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
          <div
            style={{
              display: "inline-flex",
              alignSelf: "flex-start",
              padding: "8px 18px",
              borderRadius: 12,
              backgroundColor: ZINE.amber,
              border: `3.5px solid ${ZINE.ink}`,
              boxShadow: COMIC_SHADOW_SM,
              color: ZINE.ink,
              fontSize: 20,
              fontFamily: FONT_MONO,
              fontWeight: 900,
            }}
          >
            {beat.kicker || "BÒ BÓC GIÁ"}
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 48, fontWeight: 900, color: ZINE.ink, lineHeight: 1.12 }}>
            {beat.headline}
          </div>
          {beat.statCallout && (
            <div
              style={{
                padding: "12px 20px",
                borderRadius: 14,
                backgroundColor: ZINE.coral,
                border: `3.5px solid ${ZINE.ink}`,
                boxShadow: COMIC_SHADOW_SM,
                color: "#FFFFFF",
                fontSize: 26,
                fontFamily: FONT_MONO,
                fontWeight: 900,
              }}
            >
              {beat.statCallout}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {keypoints.map((kp, i) => (
              <div
                key={i}
                style={{
                  padding: "12px 16px",
                  borderRadius: 12,
                  backgroundColor: ZINE.card,
                  border: `3px solid ${ZINE.ink}`,
                  fontSize: 21,
                  fontWeight: 800,
                  color: ZINE.ink,
                }}
              >
                <span style={{ color: ZINE.coral, fontFamily: FONT_MONO, marginRight: 10 }}>0{i + 1}</span>
                {kp}
              </div>
            ))}
          </div>
          <div style={{ marginTop: "auto" }}>
            <CartoonKineticCaption beat={beat} compact={false} />
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill
      style={{
        padding: "104px 34px 168px 34px",
        display: "flex",
        flexDirection: "column",
        gap: 18,
      }}
    >
      {/* Modern 2026 Editorial Header (Clean, Crisp, Zero Clunky Borders) */}
      <div style={{ opacity: enter, padding: "0 4px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 10 }}>
          <span
            style={{
              padding: "6px 14px",
              borderRadius: 999,
              backgroundColor: "rgba(15, 23, 42, 0.06)",
              color: "#475569",
              fontSize: 17,
              fontWeight: 800,
              letterSpacing: 1.1,
              textTransform: "uppercase",
            }}
          >
            {(beat.kicker || "BÒ BÓC GIÁ").split("·")[0].trim()}
          </span>
          {beat.statCallout && (
            <span
              style={{
                padding: "6px 15px",
                borderRadius: 999,
                backgroundColor: "#FFF1F2",
                border: "1.5px solid rgba(225, 29, 72, 0.22)",
                color: "#E11D48",
                fontSize: 18,
                fontWeight: 900,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {beat.statCallout}
            </span>
          )}
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 50,
            fontWeight: 900,
            color: "#0F172A",
            lineHeight: 1.12,
            letterSpacing: -1.1,
          }}
        >
          {beat.headline}
        </div>
      </div>

      {/* Main Modern Stage */}
      <div style={{ flex: 1, minHeight: 780, opacity: enter }}>
        {renderCartoonModule(bundle, beat, true)}
      </div>

      {/* Big Safe-Zone Kinetic Subtitles */}
      <div style={{ zIndex: 25 }}>
        <CartoonKineticCaption beat={beat} compact={true} />
      </div>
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
    <AbsoluteFill
      style={{
        backgroundColor: "#F3F4F6",
        backgroundImage: "radial-gradient(circle at 18% 12%, #FFFFFF 0%, #F4F3EE 52%, #EAECEF 100%)",
        fontFamily: FONT_SANS,
        color: "#0F172A",
        overflow: "hidden",
      }}
    >
      <FontStyles />

      {/* Sleek Modern Editorial Top Bar */}
      <div
        style={{
          position: "absolute",
          top: isLong ? 22 : 34,
          left: isLong ? 54 : 34,
          right: isLong ? 54 : 34,
          zIndex: 35,
          height: 52,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 18px",
            borderRadius: 999,
            backgroundColor: "rgba(255, 255, 255, 0.92)",
            border: "1.5px solid rgba(15, 23, 42, 0.08)",
            boxShadow: "0 6px 18px rgba(15, 23, 42, 0.06)",
          }}
        >
          <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#E11D48" }} />
          <span style={{ fontSize: 19, fontWeight: 900, letterSpacing: 0.8, color: "#0F172A" }}>BÒ BÓC GIÁ</span>
        </div>
        <div
          style={{
            padding: "8px 16px",
            borderRadius: 999,
            backgroundColor: "rgba(255, 255, 255, 0.92)",
            border: "1.5px solid rgba(15, 23, 42, 0.08)",
            boxShadow: "0 6px 18px rgba(15, 23, 42, 0.06)",
            fontSize: 17,
            fontWeight: 800,
            fontVariantNumeric: "tabular-nums",
            color: "#475569",
          }}
        >
          {String(currentBeatIdx + 1).padStart(2, "0")}/{String(Math.max(1, bundle.beats.length)).padStart(2, "0")} · {formatTimecode(frame, fps)}
        </div>
      </div>

      {/* Zero-Overlap Hard Cuts */}
      <Series>
        {bundle.beats.map((beat) => (
          <Series.Sequence key={beat.id} durationInFrames={beat.durationFrames}>
            <BoBocGiaBeatStage bundle={bundle} beat={beat as ExtendedBeat} isLong={isLong} />
          </Series.Sequence>
        ))}
      </Series>

      {/* Bottom Thick Progress Bar */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 8, backgroundColor: "rgba(30,29,27,0.14)", zIndex: 40 }}>
        <div style={{ width: `${progressPct}%`, height: "100%", backgroundColor: ZINE.coral }} />
      </div>

      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
