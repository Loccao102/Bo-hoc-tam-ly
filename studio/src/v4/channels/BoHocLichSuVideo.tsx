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

export type BoHocLichSuVideoProps = {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
};

type ExtendedBeat = ShowrunnerBeat & {
  highlight_words?: string[];
};

/* -------------------------------------------------------------------------- */
/* Đông Sơn & Sử Ký Điện Ảnh Palette (Lacquer · Dó-Paper · Bronze · Vermilion)*/
/* -------------------------------------------------------------------------- */

const HIST = {
  lacquer: "#17120E",
  lacquerDeep: "#100C09",
  lacquerCard: "#221A14",
  parchment: "#F5EAD6",
  parchmentEdge: "#E5D2B0",
  inkDark: "#261A12",
  inkMuted: "#594333",
  cream: "#FEF3C7",
  creamMuted: "#D6C5A3",
  bronze: "#D97706",
  gold: "#F59E0B",
  goldSoft: "rgba(217, 119, 6, 0.16)",
  vermilion: "#991B1B",
  crimson: "#DC2626",
  crimsonSoft: "rgba(153, 27, 27, 0.22)",
  waterDeep: "#1B3B48",
  waterFoam: "#7DD3FC",
  borderBronze: "rgba(217, 119, 6, 0.45)",
  borderBronzeDim: "rgba(217, 119, 6, 0.22)",
};

const SERIF_FONT = "'Georgia', 'Times New Roman', 'Be Vietnam Pro', serif";

/* -------------------------------------------------------------------------- */
/* Rotating Đông Sơn Bronze Drum Watermark & Lacquer Frame                    */
/* -------------------------------------------------------------------------- */

const DongSonBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const rotation = frame * 0.08;
  const grainSeed = Math.floor(frame / 4) % 9;

  const rays = 14;
  const sunPoints: string[] = [];
  for (let i = 0; i < rays * 2; i++) {
    const angle = (i * Math.PI) / rays;
    const r = i % 2 === 0 ? 115 : 42;
    sunPoints.push(`${Math.cos(angle) * r},${Math.sin(angle) * r}`);
  }

  return (
    <AbsoluteFill style={{ backgroundColor: HIST.lacquer, pointerEvents: "none", overflow: "hidden" }}>
      {/* Warm candlelight radial depth */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 42%, rgba(217, 119, 6, 0.14) 0%, rgba(23, 18, 14, 0.4) 55%, rgba(10, 7, 5, 0.92) 100%)",
        }}
      />

      {/* Rotating Trống Đồng (Đông Sơn Bronze Drum) Watermark */}
      <svg
        viewBox="-420 -420 840 840"
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 980,
          height: 980,
          transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
          opacity: 0.11,
        }}
      >
        <circle cx={0} cy={0} r={400} fill="none" stroke={HIST.gold} strokeWidth={4} />
        <circle cx={0} cy={0} r={372} fill="none" stroke={HIST.bronze} strokeWidth={2} strokeDasharray="8 8" />
        <circle cx={0} cy={0} r={320} fill="none" stroke={HIST.gold} strokeWidth={3} />
        <circle cx={0} cy={0} r={245} fill="none" stroke={HIST.bronze} strokeWidth={2} strokeDasharray="12 6" />
        <circle cx={0} cy={0} r={168} fill="none" stroke={HIST.gold} strokeWidth={3} />
        <circle cx={0} cy={0} r={126} fill="none" stroke={HIST.bronze} strokeWidth={1.8} />

        {/* 14-Ray Central Sun Star */}
        <polygon points={sunPoints.join(" ")} fill={HIST.gold} fillOpacity={0.55} stroke={HIST.gold} strokeWidth={2} />
        <circle cx={0} cy={0} r={26} fill={HIST.lacquer} stroke={HIST.gold} strokeWidth={3} />

        {/* Stylized Lạc Bird & Geometric Sawtooth Ring */}
        {Array.from({ length: 16 }).map((_, i) => {
          const deg = i * 22.5;
          return (
            <g key={`bird-${i}`} transform={`rotate(${deg}) translate(0, -282)`}>
              <path d="M -22 6 Q -4 -10 18 -2 L 26 -8 L 14 4 Q 0 12 -18 10 Z" fill={HIST.gold} />
            </g>
          );
        })}
        {Array.from({ length: 36 }).map((_, i) => {
          const deg = i * 10;
          return (
            <g key={`tooth-${i}`} transform={`rotate(${deg}) translate(0, -206)`}>
              <polygon points="-6,8 0,-8 6,8" fill="none" stroke={HIST.bronze} strokeWidth={1.6} />
            </g>
          );
        })}
      </svg>

      {/* Subtle Gilded Outer Border Frame */}
      <div
        style={{
          position: "absolute",
          inset: 16,
          borderRadius: 16,
          border: `1.5px solid ${HIST.borderBronzeDim}`,
          boxShadow: "inset 0 0 90px rgba(0, 0, 0, 0.72)",
        }}
      />

      {/* Subtle Film Grain Overlay */}
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.045 }}>
        <filter id={`hist-grain-${grainSeed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="2" seed={grainSeed + 3} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#hist-grain-${grainSeed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Vermilion Imperial Seal Stamp (Ấn Triện)                                   */
/* -------------------------------------------------------------------------- */

const ImperialSealStamp: React.FC<{ labelTop?: string; labelBottom?: string; size?: number }> = ({
  labelTop = "SỬ",
  labelBottom = "VIỆT",
  size = 46,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 6,
      backgroundColor: HIST.vermilion,
      border: "2px solid #FCA5A5",
      boxShadow: "0 4px 12px rgba(153, 27, 27, 0.55), inset 0 0 0 2px rgba(254, 243, 199, 0.25)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      lineHeight: 1.02,
      color: "#FEF3C7",
      fontFamily: SERIF_FONT,
      fontWeight: 900,
      fontSize: size * 0.28,
      letterSpacing: 1,
      flexShrink: 0,
      transform: "rotate(-3deg)",
    }}
  >
    <span>{labelTop}</span>
    <span>{labelBottom}</span>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Bespoke Visual 1: Animated Vietnam / Bạch Đằng River Tactical Map SVG      */
/* -------------------------------------------------------------------------- */

interface HistMapPin {
  label: string;
  x: number;
  y: number;
  year?: string;
  isDanger?: boolean;
}

interface HistMapRoute {
  from: [number, number];
  via?: [number, number];
  to: [number, number];
  label?: string;
  color?: string;
  dashed?: boolean;
}

const DEFAULT_BACH_DANG_PINS: HistMapPin[] = [
  { label: "Hải Môn (Vua Nam Hán)", x: 565, y: 98, year: "TIẾP ỨNG" },
  { label: "Bạch Đằng (Bãi cọc)", x: 486, y: 158, year: "938", isDanger: true },
  { label: "Cổ Loa", x: 432, y: 144, year: "ĐẠI BẢN DOANH" },
];

const DEFAULT_BACH_DANG_ROUTES: HistMapRoute[] = [
  { from: [565, 98], via: [535, 138], to: [486, 158], label: "Thủy quân Nam Hán", color: HIST.crimson },
  { from: [448, 146], via: [468, 152], to: [486, 158], label: "Phản công Ngô Quyền", color: HIST.gold, dashed: true },
];

const RouteArrow: React.FC<{
  route: HistMapRoute;
  progress: number;
  markerId: string;
}> = ({ route, progress, markerId }) => {
  const [x1, y1] = route.from;
  const [x2, y2] = route.to;
  const [cx, cy] = route.via ?? [(x1 + x2) / 2, (y1 + y2) / 2 - 36];
  const d = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
  const approxLen = Math.hypot(cx - x1, cy - y1) + Math.hypot(x2 - cx, y2 - cy);
  const strokeColor = route.color || HIST.gold;

  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={strokeColor}
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={route.dashed ? "10 8" : `${approxLen}`}
        strokeDashoffset={route.dashed ? (1 - progress) * 140 : approxLen * (1 - progress)}
        markerEnd={progress > 0.8 ? `url(#${markerId})` : undefined}
        opacity={Math.max(0.2, progress)}
      />
      {route.label && progress > 0.48 && (
        <g transform={`translate(${cx}, ${cy - 18})`} opacity={interpolate(progress, [0.48, 1], [0, 1])}>
          <rect
            x={-78}
            y={-15}
            width={156}
            height={26}
            rx={6}
            fill="rgba(23, 18, 14, 0.92)"
            stroke={strokeColor}
            strokeWidth={1.4}
          />
          <text x={0} y={2} textAnchor="middle" fill={HIST.cream} fontSize={12.5} fontWeight={800}>
            {route.label}
          </text>
        </g>
      )}
    </g>
  );
};

const BachDangTacticalMap: React.FC<{
  regionTitle?: string;
  subtitle?: string;
  zoomTarget?: { x: number; y: number; scale: number };
  pins?: HistMapPin[];
  routes?: HistMapRoute[];
  compact: boolean;
}> = ({
  regionTitle = "CHIẾN TRƯỜNG CỬA SÔNG BẠCH ĐẰNG (938)",
  subtitle = "SA BÀN THỦY CHIẾN ĐẠI VIỆT",
  zoomTarget,
  pins = DEFAULT_BACH_DANG_PINS,
  routes = DEFAULT_BACH_DANG_ROUTES,
  compact,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const zoomAnim = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 20, stiffness: 45 } });
  const targetScale = zoomTarget?.scale ?? 1.28;
  const targetX = zoomTarget?.x ?? 478;
  const targetY = zoomTarget?.y ?? 154;
  const curScale = interpolate(zoomAnim, [0, 1], [1, targetScale]);
  const panX = interpolate(zoomAnim, [0, 1], [0, (450 - targetX) * (targetScale - 1) * 0.58]);
  const panY = interpolate(zoomAnim, [0, 1], [0, (320 - targetY) * (targetScale - 1) * 0.58]);

  const routeProgress = interpolate(frame, [8, 54], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stakeRise = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 14, stiffness: 85 } });
  const waveShift = (frame * 1.4) % 40;
  const pulse = 1 + Math.sin(frame * 0.16) * 0.25;

  const isLowTideBeat = /triều rút|sập bẫy|phản công|pha 2/i.test(`${regionTitle} ${subtitle}`);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: HIST.lacquerCard,
        borderRadius: 22,
        border: `2px solid ${HIST.borderBronze}`,
        boxShadow: "0 18px 44px rgba(0, 0, 0, 0.55)",
        padding: compact ? "18px 18px" : "22px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: 2, color: HIST.gold, textTransform: "uppercase" }}>
            {subtitle}
          </div>
          <div style={{ fontSize: compact ? 22 : 26, fontFamily: SERIF_FONT, fontWeight: 800, color: HIST.cream, marginTop: 2 }}>
            {regionTitle}
          </div>
        </div>
        <div
          style={{
            padding: "5px 12px",
            borderRadius: 8,
            border: `1px solid ${HIST.borderBronze}`,
            backgroundColor: isLowTideBeat ? HIST.crimsonSoft : HIST.goldSoft,
            color: isLowTideBeat ? "#FCA5A5" : HIST.gold,
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 1.1,
            flexShrink: 0,
          }}
        >
          {isLowTideBeat ? "TRIỀU KIỆT · LỘ CỌC" : `TỶ LỆ ${curScale.toFixed(2)}x`}
        </div>
      </div>

      {/* Interactive SVG Map + Bạch Đằng Tide & Stakes Overlay */}
      <div style={{ flex: 1, position: "relative", borderRadius: 14, overflow: "hidden", border: `1.5px solid ${HIST.borderBronzeDim}` }}>
        <svg viewBox="0 0 900 640" style={{ width: "100%", height: "100%", display: "block" }}>
          <defs>
            <linearGradient id="bach-dang-sea" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1B2A30" />
              <stop offset="100%" stopColor="#121C22" />
            </linearGradient>
            <marker id="hist-arrow-gold" viewBox="0 0 12 12" refX={9} refY={6} markerWidth={8} markerHeight={8} orient="auto-start-reverse">
              <path d="M 0 1 L 11 6 L 0 11 z" fill={HIST.gold} />
            </marker>
            <marker id="hist-arrow-red" viewBox="0 0 12 12" refX={9} refY={6} markerWidth={8} markerHeight={8} orient="auto-start-reverse">
              <path d="M 0 1 L 11 6 L 0 11 z" fill={HIST.crimson} />
            </marker>
          </defs>

          {/* Sea / Estuary Backdrop */}
          <rect x={0} y={0} width={900} height={640} fill="url(#bach-dang-sea)" />

          {/* Animated Tide Ripples */}
          {[95, 175, 255, 345, 435, 525].map((wy, wi) => (
            <path
              key={`wave-${wi}`}
              d={`M ${-40 + waveShift} ${wy} Q ${140 + waveShift} ${wy - 10} ${320 + waveShift} ${wy} T ${680 + waveShift} ${wy} T ${960 + waveShift} ${wy}`}
              fill="none"
              stroke={HIST.waterFoam}
              strokeOpacity={0.1}
              strokeWidth={2}
            />
          ))}

          {/* MapZoom Camera Group */}
          <g transform={`translate(${450 + panX}, ${320 + panY}) scale(${curScale}) translate(-450, -320)`}>
            {/* Topographic Antique Contours */}
            <ellipse cx={455} cy={315} rx={360} ry={248} fill="none" stroke="rgba(217, 119, 6, 0.14)" strokeWidth={1.4} />
            <ellipse cx={455} cy={315} rx={240} ry={170} fill="none" stroke="rgba(217, 119, 6, 0.18)" strokeWidth={1.4} />

            {/* Stylized Vietnam S-Curve Landmass */}
            <path
              d="M 340 82 L 420 70 L 495 96 L 524 148 L 486 184 L 468 238 L 498 296 L 542 356 L 552 424 L 516 488 L 468 548 L 426 576 L 398 548 L 424 494 L 468 440 L 482 374 L 444 316 L 414 252 L 392 198 L 344 150 Z"
              fill="#35281C"
              stroke={HIST.gold}
              strokeWidth={3}
              strokeLinejoin="round"
            />

            {/* Bạch Đằng & Red River Estuary Waterway */}
            <path d="M 368 112 Q 428 144 504 162" fill="none" stroke="#38BDF8" strokeOpacity={0.55} strokeWidth={7} strokeLinecap="round" />
            <path d="M 368 112 Q 428 144 504 162" fill="none" stroke="#BAE6FD" strokeOpacity={0.45} strokeWidth={2} strokeDasharray="8 6" />

            {/* Emerging Iron-Tipped Wooden Stakes Cluster around Bạch Đằng (486, 158) */}
            <g transform="translate(486, 158)">
              {[
                [-16, -6],
                [-6, 4],
                [4, -5],
                [14, 5],
                [-10, 12],
                [8, 12],
              ].map(([sx, sy], si) => {
                const h = interpolate(stakeRise, [0, 1], [3, isLowTideBeat ? 18 : 12]);
                return (
                  <g key={`stake-${si}`} transform={`translate(${sx}, ${sy})`}>
                    <line x1={0} y1={0} x2={0} y2={-h} stroke="#A16207" strokeWidth={3.2} strokeLinecap="round" />
                    <polygon points={`-2.4,${-h + 2} 0,${-h - 4} 2.4,${-h + 2}`} fill="#E2E8F0" />
                  </g>
                );
              })}
            </g>

            {/* Hoàng Sa & Trường Sa Sovereign Archipelagos */}
            <g opacity={0.85}>
              <circle cx={652} cy={312} r={4} fill={HIST.gold} />
              <circle cx={664} cy={318} r={3} fill={HIST.gold} />
              <text x={658} y={338} textAnchor="middle" fill={HIST.cream} fontSize={12} fontWeight={700}>
                Hoàng Sa
              </text>
              <circle cx={676} cy={476} r={4} fill={HIST.gold} />
              <circle cx={690} cy={486} r={3} fill={HIST.gold} />
              <text x={682} y={506} textAnchor="middle" fill={HIST.cream} fontSize={12} fontWeight={700}>
                Trường Sa
              </text>
            </g>

            {/* Animated Fleet / March RouteArrows */}
            {routes.map((route, idx) => {
              const isRed = (route.color || "").toLowerCase().includes("991") || (route.color || "").toLowerCase().includes("dc2");
              return (
                <RouteArrow
                  key={`r-${idx}`}
                  route={route}
                  progress={routeProgress}
                  markerId={isRed ? "hist-arrow-red" : "hist-arrow-gold"}
                />
              );
            })}

            {/* Pulsing Battle Pins */}
            {pins.map((pin, idx) => {
              const pinSpring = spring({ frame: Math.max(0, frame - idx * 6), fps, config: { damping: 14, stiffness: 115 } });
              const pinColor = pin.isDanger ? HIST.crimson : HIST.gold;
              return (
                <g key={`${pin.label}-${idx}`} transform={`translate(${pin.x}, ${pin.y})`} opacity={pinSpring}>
                  <circle cx={0} cy={0} r={17 * pulse} fill={pinColor} fillOpacity={0.25} stroke={pinColor} strokeWidth={1.6} />
                  <circle cx={0} cy={0} r={7} fill={pinColor} stroke={HIST.cream} strokeWidth={2} />
                  <g transform="translate(13, -20)">
                    <rect
                      x={0}
                      y={0}
                      width={Math.max(116, pin.label.length * 8.2 + 20)}
                      height={pin.year ? 38 : 24}
                      rx={6}
                      fill="rgba(23, 18, 14, 0.92)"
                      stroke={pinColor}
                      strokeWidth={1.4}
                    />
                    <text x={9} y={16} fill={HIST.cream} fontSize={13} fontWeight={800}>
                      {pin.label}
                    </text>
                    {pin.year && (
                      <text x={9} y={31} fill={pin.isDanger ? "#FCA5A5" : HIST.gold} fontSize={11} fontWeight={800}>
                        {pin.year}
                      </text>
                    )}
                  </g>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Bottom Inset Legend Strip: Cọc Gỗ & Thủy Triều */}
        <div
          style={{
            position: "absolute",
            left: 14,
            right: 14,
            bottom: 12,
            padding: "8px 14px",
            borderRadius: 10,
            backgroundColor: "rgba(23, 18, 14, 0.88)",
            border: `1px solid ${HIST.borderBronzeDim}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 12.5,
            fontWeight: 700,
            color: HIST.creamMuted,
          }}
        >
          <span>▲ BÃI CỌC BỊT SẮT NGÔ QUYỀN</span>
          <span style={{ color: HIST.gold }}>BIÊN ĐỘ TRIỀU ~3M · NĂM 938</span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bespoke Visual 2: Aged Dó-Paper Chronicle Scroll (NewspaperZoom)           */
/* -------------------------------------------------------------------------- */

const ImperialScrollDoc: React.FC<{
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
  const sweep = interpolate(frame, [10, 52], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      {/* Top Wooden Scroll Rod */}
      <div
        style={{
          height: 16,
          borderRadius: 999,
          background: "linear-gradient(180deg, #92400E 0%, #451A03 100%)",
          border: `1.5px solid ${HIST.gold}`,
          boxShadow: "0 6px 16px rgba(0,0,0,0.55)",
          margin: "0 -6px",
          zIndex: 3,
        }}
      />

      {/* Aged Dó-Paper Parchment Body */}
      <div
        style={{
          flex: 1,
          background: `linear-gradient(160deg, ${HIST.parchment} 0%, ${HIST.parchmentEdge} 100%)`,
          borderLeft: `3px solid ${HIST.bronze}`,
          borderRight: `3px solid ${HIST.bronze}`,
          padding: compact ? "24px 26px" : "30px 36px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          boxShadow: "inset 0 0 42px rgba(120, 74, 30, 0.22)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `2px double ${HIST.bronze}`,
            paddingBottom: 12,
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 1.4, color: HIST.vermilion }}>
              {masthead || "ĐẠI VIỆT SỬ KÝ TOÀN THƯ"}
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, color: HIST.inkMuted, marginTop: 2 }}>
              {docType || "CHÍNH SỬ"} · {date || "NĂM 938"}
            </div>
          </div>
          <ImperialSealStamp labelTop="CHÍNH" labelBottom="SỬ" size={44} />
        </div>

        <div
          style={{
            fontSize: compact ? 27 : 33,
            fontFamily: SERIF_FONT,
            fontWeight: 800,
            color: HIST.inkDark,
            lineHeight: 1.24,
            marginTop: 16,
          }}
        >
          {headline}
        </div>

        <div
          style={{
            fontSize: compact ? 21 : 24,
            fontFamily: SERIF_FONT,
            lineHeight: 1.56,
            color: HIST.inkMuted,
            flex: 1,
            marginTop: 14,
          }}
        >
          {excerptBefore}
          {highlightedText && (
            <span
              style={{
                backgroundImage: `linear-gradient(90deg, rgba(217, 119, 6, 0.34) ${sweep}%, transparent ${sweep}%)`,
                color: HIST.inkDark,
                fontWeight: 800,
                padding: "2px 6px",
                borderRadius: 4,
                borderBottom: `2px solid ${HIST.vermilion}`,
              }}
            >
              {highlightedText}
            </span>
          )}
          {excerptAfter}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", borderTop: `1px solid rgba(120, 74, 30, 0.28)`, paddingTop: 10, fontSize: 12, fontWeight: 800, color: HIST.inkMuted }}>
          <span>TƯ LIỆU LỊCH SỬ · BÒ HỌC LỊCH SỬ</span>
          <span style={{ color: HIST.vermilion }}>ẤN TRIỆN XÁC THỰC</span>
        </div>
      </div>

      {/* Bottom Wooden Scroll Rod */}
      <div
        style={{
          height: 16,
          borderRadius: 999,
          background: "linear-gradient(180deg, #92400E 0%, #451A03 100%)",
          border: `1.5px solid ${HIST.gold}`,
          boxShadow: "0 6px 16px rgba(0,0,0,0.55)",
          margin: "0 -6px",
          zIndex: 3,
        }}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bespoke Visual 3: Tidal Hydrological Chart, Stakes Cross-Section, Compare  */
/* -------------------------------------------------------------------------- */

const HistoricalTideChart: React.FC<{
  title?: string;
  subtitle?: string;
  unit?: string;
  points?: Array<{ label: string; value: number; callout?: string; isDanger?: boolean }>;
  compact: boolean;
}> = ({ title = "BIỂU ĐỒ THỦY TRIỀU BẠCH ĐẰNG", subtitle = "THỦY VĂN CỬA BIỂN", unit = "m", points = [], compact }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [6, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pts = points.length > 1 ? points : [{ label: "06:00", value: 1.2 }, { label: "16:30", value: 0.6 }];

  const maxV = Math.max(...pts.map((p) => p.value), 3.6);
  const W = 820;
  const H = 430;
  const padX = 70;
  const padY = 58;
  const plotW = W - padX * 2;
  const plotH = H - padY * 2;

  const coords = pts.map((p, i) => ({
    x: padX + (i / (pts.length - 1)) * plotW,
    y: padY + plotH - (p.value / maxV) * plotH,
    ...p,
  }));

  const stakeLineY = padY + plotH - (1.8 / maxV) * plotH;
  const lineD = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const areaD = `${lineD} L ${coords[coords.length - 1].x} ${padY + plotH} L ${coords[0].x} ${padY + plotH} Z`;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: HIST.lacquerCard,
        borderRadius: 22,
        border: `2px solid ${HIST.borderBronze}`,
        padding: compact ? "22px 20px" : "26px 28px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: 2, color: HIST.gold }}>{subtitle}</div>
        <div style={{ fontSize: compact ? 23 : 27, fontFamily: SERIF_FONT, fontWeight: 800, color: HIST.cream, marginTop: 4 }}>
          {title}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", flex: 1, overflow: "visible" }}>
        <defs>
          <linearGradient id="tide-water-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0C4A6E" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        {/* Horizontal Bronze Grid */}
        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
          const gy = padY + plotH * t;
          return <line key={i} x1={padX} y1={gy} x2={W - padX} y2={gy} stroke={HIST.borderBronzeDim} strokeWidth={1.2} />;
        })}

        {/* Stake Tip Elevation Threshold */}
        <line x1={padX} y1={stakeLineY} x2={W - padX} y2={stakeLineY} stroke={HIST.crimson} strokeWidth={2.2} strokeDasharray="8 6" />
        <text x={W - padX} y={stakeLineY - 8} textAnchor="end" fill="#FCA5A5" fontSize={13} fontWeight={800}>
          ▲ ĐỈNH BÃI CỌC BỊT SẮT (~1,8m)
        </text>

        <path d={areaD} fill="url(#tide-water-grad)" opacity={progress} />
        <path
          d={lineD}
          fill="none"
          stroke={HIST.gold}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={1800}
          strokeDashoffset={1800 * (1 - progress)}
        />

        {coords.map((c, idx) => {
          const visible = progress >= (idx / Math.max(1, coords.length - 1)) * 0.82;
          const color = c.isDanger ? HIST.crimson : HIST.gold;
          return (
            <g key={idx} opacity={visible ? 1 : 0}>
              <circle cx={c.x} cy={c.y} r={9} fill={HIST.lacquer} stroke={color} strokeWidth={4} />
              <text x={c.x} y={c.y + 26} textAnchor="middle" fill={HIST.cream} fontSize={14} fontWeight={800}>
                {c.value}{unit}
              </text>
              <text x={c.x} y={H - 12} textAnchor="middle" fill={HIST.creamMuted} fontSize={14} fontWeight={700}>
                {c.label}
              </text>
              {c.callout && (
                <g transform={`translate(${c.x}, ${c.y - 26})`}>
                  <rect x={-86} y={-22} width={172} height={26} rx={6} fill={color} />
                  <text x={0} y={-5} textAnchor="middle" fill="#FFFFFF" fontSize={12} fontWeight={900}>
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

const HistoricalBarChart: React.FC<{
  title?: string;
  subtitle?: string;
  unit?: string;
  bars?: Array<{ label: string; value: number; displayValue?: string; highlight?: boolean; isDanger?: boolean }>;
  compact: boolean;
}> = ({ title = "TÁC ĐỘNG CHIẾN DỊCH", subtitle = "THỐNG KÊ SỬ LIỆU", unit = "%", bars = [], compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const maxVal = Math.max(...bars.map((b) => Math.abs(b.value)), 1);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: HIST.lacquerCard,
        borderRadius: 22,
        border: `2px solid ${HIST.borderBronze}`,
        padding: compact ? "22px 20px" : "26px 28px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: 2, color: HIST.gold }}>{subtitle}</div>
        <div style={{ fontSize: compact ? 23 : 27, fontFamily: SERIF_FONT, fontWeight: 800, color: HIST.cream, marginTop: 4 }}>
          {title}
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>
        {bars.map((bar, idx) => {
          const anim = spring({ frame: Math.max(0, frame - idx * 5), fps, config: { damping: 16, stiffness: 86 } });
          const pct = Math.max(8, (Math.abs(bar.value) / maxVal) * 100);
          return (
            <div key={`${bar.label}-${idx}`} style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontSize: compact ? 18 : 20, fontWeight: 800, color: HIST.cream }}>{bar.label}</span>
                <span style={{ fontSize: compact ? 19 : 21, fontWeight: 900, color: bar.isDanger ? "#FCA5A5" : HIST.gold }}>
                  {bar.displayValue || `${bar.value}${unit}`}
                </span>
              </div>
              <div style={{ height: 28, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.06)", border: `1px solid ${HIST.borderBronzeDim}`, overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${pct * anim}%`,
                    background: bar.isDanger
                      ? "linear-gradient(90deg, #991B1B 0%, #DC2626 100%)"
                      : "linear-gradient(90deg, #B45309 0%, #F59E0B 100%)",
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

interface HistSplitSide {
  title: string;
  badge?: string;
  value?: string;
  bullets?: string[];
  isWinner?: boolean;
}

const HistoricalSplitTablets: React.FC<{
  title?: string;
  left?: HistSplitSide;
  right?: HistSplitSide;
  compact: boolean;
}> = ({ title = "TƯƠNG QUAN LỊCH SỬ", left, right, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lAnim = spring({ frame, fps, config: { damping: 16, stiffness: 88 } });
  const rAnim = spring({ frame: Math.max(0, frame - 7), fps, config: { damping: 16, stiffness: 88 } });

  const renderTablet = (side: HistSplitSide | undefined, anim: number) => {
    if (!side) return null;
    const isWin = Boolean(side.isWinner);
    return (
      <div
        style={{
          flex: 1,
          background: isWin
            ? `linear-gradient(160deg, ${HIST.parchment} 0%, ${HIST.parchmentEdge} 100%)`
            : "linear-gradient(160deg, #2A1B16 0%, #1C1310 100%)",
          borderRadius: 18,
          border: `2px solid ${isWin ? HIST.gold : HIST.vermilion}`,
          padding: compact ? "22px 18px" : "26px 24px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 16,
          transform: `translateY(${interpolate(anim, [0, 1], [24, 0])}px)`,
          opacity: anim,
        }}
      >
        <div>
          <span
            style={{
              display: "inline-block",
              padding: "4px 10px",
              borderRadius: 6,
              backgroundColor: isWin ? HIST.vermilion : "rgba(220, 38, 38, 0.2)",
              color: isWin ? HIST.cream : "#FCA5A5",
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 1.2,
            }}
          >
            {side.badge || "SỬ LIỆU"}
          </span>
          <div style={{ fontSize: compact ? 20 : 24, fontFamily: SERIF_FONT, fontWeight: 800, color: isWin ? HIST.inkDark : HIST.cream, marginTop: 10 }}>
            {side.title}
          </div>
          {side.value && (
            <div style={{ fontSize: compact ? 34 : 42, fontFamily: SERIF_FONT, fontWeight: 900, color: isWin ? HIST.vermilion : HIST.gold, marginTop: 8 }}>
              {side.value}
            </div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          {(side.bullets || []).map((b, i) => (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: compact ? 15 : 16.5, color: isWin ? HIST.inkMuted : HIST.creamMuted, fontWeight: 700 }}>
              <span style={{ color: isWin ? HIST.vermilion : HIST.crimson }}>{isWin ? "◆" : "✕"}</span>
              <span>{b}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.8, color: HIST.gold }}>{title}</div>
      <div style={{ flex: 1, display: "flex", flexDirection: compact ? "column" : "row", gap: compact ? 16 : 22, position: "relative" }}>
        {renderTablet(left, lAnim)}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: 52,
            height: 52,
            borderRadius: "50%",
            backgroundColor: HIST.vermilion,
            border: `2.5px solid ${HIST.gold}`,
            color: HIST.cream,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: SERIF_FONT,
            fontWeight: 900,
            fontSize: 17,
            zIndex: 4,
          }}
        >
          VS
        </div>
        {renderTablet(right, rAnim)}
      </div>
    </div>
  );
};

const HistoricalStakesDiorama: React.FC<{
  src?: string;
  headline: string;
  caption?: string;
  credit?: string;
  compact: boolean;
}> = ({ src, headline, caption, credit, compact }) => {
  const frame = useCurrentFrame();
  const tideLevel = interpolate(Math.sin(frame * 0.055), [-1, 1], [155, 255]);
  const scale = interpolate(frame, [0, 120], [1.0, 1.09], { extrapolateRight: "clamp" });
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
        backgroundColor: HIST.lacquerCard,
        borderRadius: 22,
        border: `2px solid ${HIST.borderBronze}`,
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: resolvedSrc ? 0 : compact ? 24 : 30,
      }}
    >
      {resolvedSrc ? (
        <Img src={resolvedSrc} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} />
      ) : (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: 1.8, color: HIST.gold }}>
              MẶT CẮT TRẬN ĐỊA CỌC NGẦM BẠCH ĐẰNG
            </span>
            <span style={{ fontSize: 12, fontWeight: 800, color: "#7DD3FC" }}>
              MỰC TRIỀU ĐỘNG
            </span>
          </div>

          {/* Animated River Cross-Section with Iron-Tipped Stakes */}
          <svg viewBox="0 0 760 400" style={{ width: "100%", flex: 1 }}>
            <defs>
              <linearGradient id="river-fill" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0284C7" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#0F172A" stopOpacity="0.9" />
              </linearGradient>
            </defs>

            {/* Night sky & distant mountains */}
            <path d="M 0 185 L 140 120 L 290 165 L 470 105 L 640 155 L 760 125 L 760 400 L 0 400 Z" fill="#231A13" />

            {/* Riverbed */}
            <path d="M 0 325 Q 190 310 380 330 T 760 320 L 760 400 L 0 400 Z" fill="#3B291C" stroke={HIST.bronze} strokeWidth={2} />

            {/* Animated Ancient Warship Silhouette */}
            <g transform={`translate(${380 + Math.sin(frame * 0.04) * 18}, ${tideLevel - 28}) rotate(${Math.sin(frame * 0.07) * 3})`}>
              <path d="M -85 16 Q -40 34 40 34 L 92 8 L -96 4 Z" fill="#451A03" stroke={HIST.gold} strokeWidth={2.2} />
              <line x1={0} y1={12} x2={0} y2={-78} stroke={HIST.gold} strokeWidth={3} />
              <path d="M 2 -72 Q 52 -42 46 -4 L 2 -12 Z" fill={HIST.vermilion} stroke={HIST.gold} strokeWidth={1.6} />
            </g>

            {/* Wooden Iron-Tipped Stakes Planted in Riverbed */}
            {[110, 195, 280, 365, 450, 535, 620].map((sx, si) => {
              const tipY = 200 + (si % 2) * 14;
              return (
                <g key={`d-stake-${si}`}>
                  <rect x={sx - 9} y={tipY + 18} width={18} height={340 - tipY} fill="#78350F" stroke="#451A03" strokeWidth={2} />
                  <polygon points={`${sx - 9},${tipY + 18} ${sx},${tipY - 12} ${sx + 9},${tipY + 18}`} fill="#CBD5E1" stroke="#475569" strokeWidth={1.5} />
                </g>
              );
            })}

            {/* Translucent Oscillating River Water Layer */}
            <path
              d={`M 0 ${tideLevel} Q 190 ${tideLevel - 10} 380 ${tideLevel} T 760 ${tideLevel} L 760 335 L 0 335 Z`}
              fill="url(#river-fill)"
            />
            <path
              d={`M 0 ${tideLevel} Q 190 ${tideLevel - 10} 380 ${tideLevel} T 760 ${tideLevel}`}
              fill="none"
              stroke="#7DD3FC"
              strokeWidth={3}
            />
          </svg>

          <div style={{ borderTop: `1px solid ${HIST.borderBronzeDim}`, paddingTop: 12, display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12 }}>
            <div style={{ fontSize: compact ? 19 : 21, fontFamily: SERIF_FONT, fontWeight: 700, color: HIST.cream }}>
              {caption || headline}
            </div>
            {credit && (
              <div style={{ fontSize: 12, fontWeight: 800, color: HIST.gold, flexShrink: 0 }}>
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
/* BullHost Bronze Historian Medallion                                        */
/* -------------------------------------------------------------------------- */

const BronzeBullMedallion: React.FC<{ cowMood: CowMood; compact: boolean }> = ({ cowMood, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mapping = COW_MOOD_MAP[cowMood] || COW_MOOD_MAP.strategist;
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 112 } });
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
          background: "radial-gradient(circle at 45% 35%, #3A2A1E 0%, #1A130E 100%)",
          border: `4px solid ${HIST.gold}`,
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.65), 0 0 0 5px rgba(217, 119, 6, 0.22)",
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
          outfit="explorer"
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
          padding: "4px 13px",
          borderRadius: 6,
          backgroundColor: HIST.vermilion,
          color: HIST.cream,
          border: `1.5px solid ${HIST.gold}`,
          fontSize: 11.5,
          fontWeight: 900,
          letterSpacing: 1.3,
          boxShadow: "0 4px 12px rgba(0,0,0,0.45)",
        }}
      >
        {mapping.label}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Warm Cream + Gilded Gold Kinetic Captions                                  */
/* -------------------------------------------------------------------------- */

const AUTO_HIST_HIGHLIGHT =
  /^(\d+[\d.,]*|938|939|1288|1785|ngô|quyền|bạch|đằng|hoằng|tháo|nam|hán|thủy|triều|cọc|độc|lập|vạn|nghìn)$/i;

const HistoryKineticCaption: React.FC<{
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
        backgroundColor: "rgba(17, 12, 9, 0.9)",
        border: `1.5px solid ${HIST.borderBronze}`,
        borderRadius: 18,
        padding: compact ? "16px 22px" : "14px 22px",
        boxShadow: "0 12px 30px rgba(0, 0, 0, 0.55)",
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
        const isHit = normalizedHL.has(clean) || AUTO_HIST_HIGHLIGHT.test(clean);

        if (isHit) {
          return (
            <span
              key={`${idx}-${word}`}
              style={{
                backgroundColor: "rgba(217, 119, 6, 0.26)",
                border: `1px solid ${HIST.gold}`,
                color: "#FDE68A",
                padding: "1px 8px",
                borderRadius: 7,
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
              color: HIST.cream,
              fontSize: compact ? 27 : 22,
              fontWeight: 700,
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

const renderHistoryModule = (beat: ExtendedBeat, compact: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  switch (beat.visual_module) {
    case "VietnamMap":
    case "TacticalMap":
      return (
        <BachDangTacticalMap
          regionTitle={vp.regionTitle}
          subtitle={vp.subtitle}
          zoomTarget={vp.zoomTarget}
          pins={vp.pins}
          routes={vp.routes}
          compact={compact}
        />
      );
    case "NewspaperZoom":
      return (
        <ImperialScrollDoc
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
    case "LineChart":
      return (
        <HistoricalTideChart
          title={vp.title}
          subtitle={vp.subtitle}
          unit={vp.unit}
          points={vp.points}
          compact={compact}
        />
      );
    case "BarChart":
      return (
        <HistoricalBarChart
          title={vp.title}
          subtitle={vp.subtitle}
          unit={vp.unit}
          bars={vp.bars}
          compact={compact}
        />
      );
    case "SplitCompare":
      return (
        <HistoricalSplitTablets
          title={vp.title}
          left={vp.left}
          right={vp.right}
          compact={compact}
        />
      );
    default:
      return (
        <HistoricalStakesDiorama
          src={vp.src}
          headline={beat.headline}
          caption={vp.caption}
          credit={vp.credit}
          compact={compact}
        />
      );
  }
};

const BoHocLichSuBeatStage: React.FC<{
  beat: ExtendedBeat;
  isLong: boolean;
}> = ({ beat, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 90 } });
  const keypoints = beat.keypoints || [];

  if (isLong) {
    return (
      <AbsoluteFill style={{ padding: "98px 54px 44px 54px", display: "flex", flexDirection: "row", gap: 34 }}>
        <div style={{ flex: "0 0 58%", height: "100%", opacity: enter, transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px)` }}>
          {renderHistoryModule(beat, false)}
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
          <div style={{ display: "inline-flex", alignSelf: "flex-start", padding: "5px 12px", borderRadius: 6, backgroundColor: HIST.crimsonSoft, border: `1px solid ${HIST.gold}`, color: HIST.gold, fontSize: 13, fontWeight: 800, letterSpacing: 1.5 }}>
            {beat.kicker || "HỒ SƠ SỬ VIỆT"}
          </div>
          <div style={{ fontSize: 44, fontFamily: SERIF_FONT, fontWeight: 900, color: HIST.cream, lineHeight: 1.15 }}>
            {beat.headline}
          </div>
          {beat.statCallout && (
            <div style={{ padding: "12px 18px", borderRadius: 10, backgroundColor: HIST.goldSoft, borderLeft: `5px solid ${HIST.gold}`, color: "#FDE68A", fontSize: 23, fontWeight: 800 }}>
              {beat.statCallout}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {keypoints.map((kp, i) => (
              <div key={i} style={{ padding: "12px 16px", borderRadius: 10, backgroundColor: HIST.lacquerCard, border: `1px solid ${HIST.borderBronzeDim}`, fontSize: 19, fontWeight: 600, color: HIST.cream }}>
                <span style={{ color: HIST.gold, fontWeight: 900, marginRight: 10 }}>◈</span>
                {kp}
              </div>
            ))}
          </div>
          <div style={{ marginTop: "auto" }}>
            <HistoryKineticCaption
              text={beat.narration}
              highlightWords={beat.highlight_words}
              durationFrames={beat.durationFrames}
              compact={false}
            />
          </div>
        </div>
        {beat.cow_mood && <BronzeBullMedallion cowMood={beat.cow_mood} compact={false} />}
      </AbsoluteFill>
    );
  }

  /* 9:16 Vertical Short Layout (1080x1920) */
  return (
    <AbsoluteFill
      style={{
        padding: "122px 44px 104px 44px",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      {/* Top Historical Headline Block */}
      <div style={{ opacity: enter, transform: `translateY(${interpolate(enter, [0, 1], [-14, 0])}px)` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 10 }}>
          <span
            style={{
              padding: "5px 12px",
              borderRadius: 6,
              backgroundColor: HIST.goldSoft,
              border: `1px solid ${HIST.borderBronze}`,
              color: HIST.gold,
              fontSize: 13.5,
              fontWeight: 800,
              letterSpacing: 1.5,
            }}
          >
            {beat.kicker || "HỒ SƠ CHIẾN THUẬT"}
          </span>
          {beat.statCallout && (
            <span
              style={{
                padding: "5px 12px",
                borderRadius: 6,
                backgroundColor: HIST.vermilion,
                border: `1px solid ${HIST.gold}`,
                color: HIST.cream,
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              {beat.statCallout}
            </span>
          )}
        </div>
        <div style={{ fontSize: 45, fontFamily: SERIF_FONT, fontWeight: 900, color: HIST.cream, lineHeight: 1.15 }}>
          {beat.headline}
        </div>
      </div>

      {/* Main Bespoke Historical Visual Stage */}
      <div
        style={{
          flex: 1,
          minHeight: 820,
          opacity: enter,
          transform: `scale(${interpolate(enter, [0, 1], [0.97, 1])})`,
        }}
      >
        {renderHistoryModule(beat, true)}
      </div>

      {/* Warm Cream + Gilded Gold Kinetic Captions */}
      <div style={{ zIndex: 20 }}>
        <HistoryKineticCaption
          text={beat.narration}
          highlightWords={beat.highlight_words}
          durationFrames={beat.durationFrames}
          compact={true}
        />
      </div>

      {beat.cow_mood && <BronzeBullMedallion cowMood={beat.cow_mood} compact={true} />}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* BoHocLichSuVideo Root Export                                               */
/* -------------------------------------------------------------------------- */

export const BoHocLichSuVideo: React.FC<BoHocLichSuVideoProps> = ({
  bundle,
  mode,
  noMusic = false,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isLong = mode ? mode === "long16x9" : width > height;
  const progressPct = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames)) * 100));

  const currentBeatIdx = Math.max(
    0,
    bundle.beats.findIndex((b) => frame >= b.startFrame && frame < b.startFrame + b.durationFrames)
  );
  const beatNumber = String(currentBeatIdx + 1).padStart(2, "0");
  const totalBeatsStr = String(Math.max(1, bundle.beats.length)).padStart(2, "0");
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY, color: HIST.cream, overflow: "hidden" }}>
      <FontStyles />
      <DongSonBackdrop />

      {/* Top Historical Dossier Header */}
      <div
        style={{
          position: "absolute",
          top: isLong ? 22 : 34,
          left: isLong ? 54 : 44,
          right: isLong ? 54 : 44,
          zIndex: 35,
          height: 60,
          borderRadius: 12,
          backgroundColor: "rgba(23, 18, 14, 0.88)",
          border: `1.5px solid ${HIST.borderBronze}`,
          padding: "0 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 8px 24px rgba(0, 0, 0, 0.45)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <ImperialSealStamp labelTop="SỬ" labelBottom="VIỆT" size={40} />
          <div>
            <div style={{ fontSize: 15.5, fontFamily: SERIF_FONT, fontWeight: 900, letterSpacing: 1.5, color: HIST.cream }}>
              BÒ HỌC LỊCH SỬ
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: 1.4, color: HIST.gold }}>
              HỒ SƠ CHIẾN THUẬT · SỬ KÝ ĐIỆN ẢNH
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              padding: "4px 10px",
              borderRadius: 6,
              backgroundColor: HIST.goldSoft,
              border: `1px solid ${HIST.borderBronze}`,
              color: "#FDE68A",
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 1,
            }}
          >
            {bundle.episodeId} · HỒ SƠ {beatNumber}/{totalBeatsStr}
          </span>
        </div>
      </div>

      {/* Beat Sequences */}
      {bundle.beats.map((beat) => (
        <Sequence key={beat.id} from={beat.startFrame} durationInFrames={beat.durationFrames}>
          <BoHocLichSuBeatStage beat={beat as ExtendedBeat} isLong={isLong} />
        </Sequence>
      ))}

      {/* Gilded Bronze Progress Bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 8,
          backgroundColor: "rgba(255, 255, 255, 0.08)",
          zIndex: 40,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${HIST.vermilion} 0%, ${HIST.gold} 100%)`,
          }}
        />
      </div>

      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
