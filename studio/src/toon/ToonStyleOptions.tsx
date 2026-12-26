import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadBeVietnam } from "@remotion/google-fonts/BeVietnamPro";
import { loadFont as loadNotoSerif } from "@remotion/google-fonts/NotoSerif";

loadBeVietnam("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin", "vietnamese"] });
loadNotoSerif("normal", { weights: ["700", "900"], subsets: ["latin", "vietnamese"] });

type StyleId =
  | "ink_clean"
  | "wobbly_sketch"
  | "dong_ho_brush"
  | "rubber_hose"
  | "stick_bean"
  | "gouache_soft";

interface StyleCardMeta {
  id: StyleId;
  code: string;
  title: string;
  subtitle: string;
  bestFor: string;
  badgeColor: string;
  bg: string;
  ground: string;
}

const STYLES: StyleCardMeta[] = [
  {
    id: "ink_clean",
    code: "OPTION A",
    title: "Chubby Ink Clean",
    subtitle: "Nét mực đậm đều · Tô phẳng sạch (OverSimplified × ToonFlow)",
    bestFor: "Hợp cả 3 kênh · Dễ đọc trên 9:16",
    badgeColor: "#B91C1C",
    bg: "#FBE5BD",
    ground: "#A97049",
  },
  {
    id: "wobbly_sketch",
    code: "OPTION B",
    title: "Wobbly Pencil Zine",
    subtitle: "Nét bút chì rung tay + gạch bóng chéo · Giấy kraft (Casually Explained)",
    bestFor: "Chống mùi AI 100% · Rất hợp Gen Z",
    badgeColor: "#475569",
    bg: "#F3E9D2",
    ground: "#D6C4A0",
  },
  {
    id: "dong_ho_brush",
    code: "OPTION C",
    title: "Đông Hồ / Bút Lông Việt",
    subtitle: "Nét mực tàu thanh-đậm · Son đỏ, vàng đồng, giấy dó cách tân",
    bestFor: "Bản sắc độc quyền Sử & Văn Việt",
    badgeColor: "#7F1D1D",
    bg: "#EFE2C4",
    ground: "#9A6F43",
  },
  {
    id: "rubber_hose",
    code: "OPTION D",
    title: "Bold Rubber-Hose",
    subtitle: "Tay chân ống uốn cong · Mắt bánh pie · Cel-shading 2 tầng rực rỡ",
    bestFor: "Hài hước, năng lượng cao · Shorts viral",
    badgeColor: "#EA580C",
    bg: "#FEF08A",
    ground: "#FB923C",
  },
  {
    id: "stick_bean",
    code: "OPTION E",
    title: "Stick-Bean Minimal",
    subtitle: "Đúng chất người que + bụng béo · Tay chân nét mảnh · Phụ kiện màu nổi",
    bestFor: "Sản xuất nhanh nhất · Rất duyên dáng",
    badgeColor: "#0369A1",
    bg: "#F8FAFC",
    ground: "#CBD5E1",
  },
  {
    id: "gouache_soft",
    code: "OPTION F",
    title: "Watercolor / Gouache",
    subtitle: "Viền nâu mảnh đồng tông · Tô màu bột mềm + ánh sáng viền điện ảnh",
    bestFor: "Cực sang cho Long-Form 10–20 phút",
    badgeColor: "#0F766E",
    bg: "#E6EFEA",
    ground: "#B5A287",
  },
];

/** Renders Trần Quốc Toản (chubby bean cartoon holding orange + waving red-gold flag) in 6 distinct linework styles */
const StyledHeroCharacter: React.FC<{ styleId: StyleId }> = ({ styleId }) => {
  const isSketch = styleId === "wobbly_sketch";
  const isBrush = styleId === "dong_ho_brush";
  const isRubber = styleId === "rubber_hose";
  const isStick = styleId === "stick_bean";
  const isGouache = styleId === "gouache_soft";

  // Stroke & color system per option
  const ink =
    isBrush ? "#231510" : isGouache ? "#5C3A2E" : isSketch ? "#262320" : "#18120F";
  const bodyFill =
    isGouache
      ? "url(#gouache-red)"
      : isBrush
      ? "#A3221C"
      : isRubber
      ? "#E11D48"
      : isSketch
      ? "#D96654"
      : isStick
      ? "#DC2626"
      : "#B91C1C";
  const skinFill =
    isGouache
      ? "url(#gouache-skin)"
      : isBrush
      ? "#F5E2BD"
      : isSketch
      ? "#FCF6E8"
      : isStick
      ? "#FFFFFF"
      : "#FFF2DE";
  const sashColor = isBrush ? "#D4A037" : isRubber ? "#FDE047" : isGouache ? "#E6B450" : "#F59E0B";
  const headStroke = isGouache ? 2.6 : isStick ? 4.5 : isBrush ? 6.4 : isRubber ? 6.8 : 5.4;
  const bodyStroke = isGouache ? 2.4 : isStick ? 4.5 : isBrush ? 6.2 : isRubber ? 6.8 : 5.4;
  const limbOuter = isStick ? 7.5 : isRubber ? 21 : isBrush ? 18 : isGouache ? 13 : 16.5;
  const limbInner = isStick ? 0 : isRubber ? 11.5 : isBrush ? 10 : isGouache ? 10 : 10;

  // Chubbiness tweaks per style
  const beanRx = isStick ? 36 : isRubber ? 48 : isBrush ? 46 : isGouache ? 43 : 45;
  const beanRy = isStick ? 40 : isRubber ? 42 : 44;
  const headRx = isRubber ? 50 : isBrush ? 46 : isStick ? 40 : 45;
  const headRy = isRubber ? 45 : isBrush ? 41 : isStick ? 39 : 41;

  // Filter hook for real hand-drawn wobble / ink bleed
  const filterAttr =
    isSketch ? "url(#fx-pencil-wobble)" : isBrush ? "url(#fx-brush-bleed)" : isGouache ? "url(#fx-gouache-grain)" : undefined;

  return (
    <g filter={filterAttr} transform="translate(260, 295)">
      {/* Ground shadow */}
      <ellipse
        cx={0}
        cy={68}
        rx={isStick ? 44 : 62}
        ry={12}
        fill={isBrush ? "rgba(35,21,16,0.22)" : isGouache ? "rgba(92,58,46,0.18)" : "rgba(24,18,15,0.22)"}
      />

      {/* Flag behind right hand */}
      <g transform="translate(70, -48)">
        <line x1={0} y1={108} x2={0} y2={-114} stroke={ink} strokeWidth={isGouache ? 6 : 9} strokeLinecap="round" />
        {!isStick && (
          <line x1={0} y1={108} x2={0} y2={-114} stroke="#8B5A2B" strokeWidth={isGouache ? 4 : 4.5} strokeLinecap="round" />
        )}
        <circle cx={0} cy={-118} r={7} fill={sashColor} stroke={ink} strokeWidth={isGouache ? 2 : 3} />
        <path
          d={
            isBrush
              ? "M 2 -110 Q 54 -120 112 -104 L 98 -72 L 116 -38 Q 56 -50 2 -44 Z"
              : "M 2 -108 Q 56 -116 112 -106 L 100 -72 L 114 -40 Q 56 -48 2 -42 Z"
          }
          fill={isBrush ? "#9E1B16" : isGouache ? "#C94C3F" : "#B91C1C"}
          stroke={ink}
          strokeWidth={isGouache ? 2.6 : 4.4}
          strokeLinejoin="round"
        />
        {isSketch && (
          <path d="M 10 -100 L 100 -100 M 10 -50 L 100 -50" stroke={ink} strokeWidth={1.5} opacity={0.28} strokeDasharray="6 4" />
        )}
        <text
          x={52}
          y={-78}
          textAnchor="middle"
          fill="#FEF08A"
          fontFamily={isBrush ? "Noto Serif, serif" : "Be Vietnam Pro, sans-serif"}
          fontWeight={900}
          fontSize={10.2}
        >
          PHÁ CƯỜNG ĐỊCH
        </text>
        <text
          x={52}
          y={-62}
          textAnchor="middle"
          fill="#FEF08A"
          fontFamily={isBrush ? "Noto Serif, serif" : "Be Vietnam Pro, sans-serif"}
          fontWeight={900}
          fontSize={10.2}
        >
          BÁO HOÀNG ÂN
        </text>
      </g>

      {/* LEGS */}
      {[
        { d: isRubber ? "M -18 14 C -26 42, -32 52, -26 64" : "M -18 14 Q -22 40 -26 64", fx: -30 },
        { d: isRubber ? "M 18 14 C 28 42, 34 52, 26 64" : "M 18 14 Q 24 40 26 64", fx: 30 },
      ].map((leg, idx) => (
        <g key={idx}>
          <path d={leg.d} fill="none" stroke={ink} strokeWidth={limbOuter} strokeLinecap="round" strokeLinejoin="round" />
          {limbInner > 0 && (
            <path
              d={leg.d}
              fill="none"
              stroke={isGouache ? "#4B4440" : isBrush ? "#2E2522" : "#2D2A28"}
              strokeWidth={limbInner}
              strokeLinecap="round"
            />
          )}
          <ellipse
            cx={leg.fx}
            cy={65}
            rx={isRubber ? 17 : isStick ? 10 : 14}
            ry={isRubber ? 9.5 : isStick ? 5.5 : 7.5}
            fill={isRubber ? "#FDE047" : isStick ? ink : "#451A03"}
            stroke={ink}
            strokeWidth={isGouache ? 2 : 3.6}
          />
        </g>
      ))}

      {/* LEFT ARM holding fresh orange */}
      <g>
        <path
          d={isRubber ? "M -34 -36 C -64 -26, -74 -6, -62 6" : "M -32 -36 Q -62 -22 -64 4"}
          fill="none"
          stroke={ink}
          strokeWidth={limbOuter}
          strokeLinecap="round"
        />
        {limbInner > 0 && (
          <path
            d={isRubber ? "M -34 -36 C -64 -26, -74 -6, -62 6" : "M -32 -36 Q -62 -22 -64 4"}
            fill="none"
            stroke={isGouache ? "#C94C3F" : bodyFill}
            strokeWidth={limbInner}
            strokeLinecap="round"
          />
        )}
        {/* Hand / Glove */}
        <circle
          cx={-63}
          cy={5}
          r={isRubber ? 12.5 : isStick ? 5.5 : 9}
          fill={isRubber ? "#FFFFFF" : skinFill}
          stroke={ink}
          strokeWidth={isGouache ? 2 : 3.5}
        />
        {/* Fresh Orange prop */}
        <g transform="translate(-76, -12)">
          <circle cx={0} cy={0} r={14} fill="#F97316" stroke={ink} strokeWidth={isGouache ? 2 : 3.8} />
          <path d="M 0 -14 Q 6 -21 11 -15 Q 5 -11 0 -14 Z" fill="#16A34A" stroke={ink} strokeWidth={2} />
        </g>
      </g>

      {/* CHUBBY BEAN TORSO */}
      <g>
        <ellipse cx={0} cy={-18} rx={beanRx} ry={beanRy} fill={bodyFill} stroke={ink} strokeWidth={bodyStroke} />

        {/* Style-specific shading inside torso */}
        {isSketch && (
          <g clipPath="url(#clip-sketch-body)" opacity={0.38}>
            {Array.from({ length: 10 }).map((_, i) => (
              <line key={i} x1={-50 + i * 8} y1={-60} x2={-15 + i * 8} y2={30} stroke="#1C1917" strokeWidth={2} />
            ))}
          </g>
        )}
        {isRubber && (
          <>
            {/* Crisp 2-tier cel shadow */}
            <path d="M 10 -58 A 48 42 0 0 1 10 22 A 34 44 0 0 0 10 -58 Z" fill="#9F1239" opacity={0.55} />
            <ellipse cx={-20} cy={-36} rx={10} ry={18} fill="#FFFFFF" opacity={0.28} transform="rotate(18 -20 -36)" />
          </>
        )}
        {isBrush && (
          <>
            {/* Dong Ho folk swirl motif on chest */}
            <circle cx={0} cy={-14} r={14} fill="none" stroke={sashColor} strokeWidth={3} strokeDasharray="7 3" />
            <circle cx={0} cy={-14} r={5} fill={sashColor} />
          </>
        )}
        {isGouache && (
          <ellipse cx={-16} cy={-32} rx={18} ry={24} fill="#FFFFFF" opacity={0.22} transform="rotate(15 -16 -32)" />
        )}
        {!isRubber && !isGouache && !isStick && (
          <path d="M -22 -44 Q -32 -18 -18 4" fill="none" stroke="#FFFFFF" strokeOpacity={0.24} strokeWidth={5.5} strokeLinecap="round" />
        )}

        {/* Traditional Collar & Belt */}
        <path d={`M -16 -54 L 8 -26 L -12 -24`} fill="none" stroke={sashColor} strokeWidth={isGouache ? 4 : 5} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${-beanRx + 4} -4 Q 0 6 ${beanRx - 4} -4`} fill="none" stroke={sashColor} strokeWidth={isGouache ? 6.5 : 8.5} strokeLinecap="round" />
      </g>

      {/* RIGHT ARM raised holding flag */}
      <g>
        <path
          d={isRubber ? "M 34 -36 C 58 -38, 72 -32, 70 -48" : "M 32 -36 Q 58 -30 70 -48"}
          fill="none"
          stroke={ink}
          strokeWidth={limbOuter}
          strokeLinecap="round"
        />
        {limbInner > 0 && (
          <path
            d={isRubber ? "M 34 -36 C 58 -38, 72 -32, 70 -48" : "M 32 -36 Q 58 -30 70 -48"}
            fill="none"
            stroke={isGouache ? "#C94C3F" : bodyFill}
            strokeWidth={limbInner}
            strokeLinecap="round"
          />
        )}
        <circle
          cx={70}
          cy={-48}
          r={isRubber ? 12.5 : isStick ? 5.5 : 9}
          fill={isRubber ? "#FFFFFF" : skinFill}
          stroke={ink}
          strokeWidth={isGouache ? 2 : 3.5}
        />
      </g>

      {/* HEAD */}
      <g transform={`translate(0, ${isStick ? -96 : -94})`}>
        <ellipse cx={0} cy={0} rx={headRx} ry={headRy} fill={skinFill} stroke={ink} strokeWidth={headStroke} />

        {/* Ears (skip on ultra-minimal stick-bean) */}
        {!isStick && (
          <>
            <circle cx={-headRx - 1} cy={4} r={7.5} fill={skinFill} stroke={ink} strokeWidth={isGouache ? 2.2 : 4} />
            <circle cx={headRx + 1} cy={4} r={7.5} fill={skinFill} stroke={ink} strokeWidth={isGouache ? 2.2 : 4} />
          </>
        )}

        {/* Blush cheeks */}
        <ellipse cx={-22} cy={10} rx={8} ry={4.6} fill={isGouache ? "#E98A7A" : "#FCA5A5"} opacity={isStick ? 0.65 : 0.6} />
        <ellipse cx={22} cy={10} rx={8} ry={4.6} fill={isGouache ? "#E98A7A" : "#FCA5A5"} opacity={isStick ? 0.65 : 0.6} />

        {/* EYES — distinct personality per art style! */}
        {isRubber ? (
          /* Classic Cuphead / Rubber-Hose pie-cut eyes */
          <>
            <ellipse cx={-13} cy={-3} rx={9.5} ry={13} fill="#FFFFFF" stroke={ink} strokeWidth={3.6} />
            <ellipse cx={14} cy={-3} rx={9.5} ry={13} fill="#FFFFFF" stroke={ink} strokeWidth={3.6} />
            <path d="M -11 -3 L -11 -11 A 6 9 0 1 0 -6 -3 Z" fill={ink} />
            <path d="M 16 -3 L 16 -11 A 6 9 0 1 0 21 -3 Z" fill={ink} />
          </>
        ) : isBrush ? (
          /* Sharp heroic ink-brush eyes (Đông Hồ / Water Puppet inspired) */
          <>
            <path d="M -22 -2 Q -13 -11 -4 -1 Q -13 4 -22 -2 Z" fill={ink} />
            <path d="M 5 -1 Q 14 -11 23 -2 Q 14 4 5 -1 Z" fill={ink} />
            <circle cx={-12} cy={-3} r={2} fill="#FEF3C7" />
            <circle cx={14} cy={-3} r={2} fill="#FEF3C7" />
          </>
        ) : isStick ? (
          /* Minimalist cute dot eyes */
          <>
            <circle cx={-12} cy={-2} r={4.2} fill={ink} />
            <circle cx={12} cy={-2} r={4.2} fill={ink} />
          </>
        ) : (
          /* Expressive oval cartoon eyes */
          <>
            <ellipse cx={-13} cy={-3} rx={5.6} ry={7.2} fill={ink} />
            <ellipse cx={14} cy={-3} rx={5.6} ry={7.2} fill={ink} />
            <circle cx={-11.2} cy={-5.8} r={2} fill="#FFFFFF" />
            <circle cx={15.8} cy={-5.8} r={2} fill="#FFFFFF" />
          </>
        )}

        {/* Fierce/cute eyebrows */}
        <path d="M -23 -18 L -6 -12 M 24 -18 L 7 -12" stroke={ink} strokeWidth={isGouache ? 3.2 : 4.2} strokeLinecap="round" />

        {/* Grin / Determined mouth */}
        {isRubber ? (
          <g>
            <path d="M -16 11 Q 0 8 16 11 Q 14 27 0 27 Q -14 27 -16 11 Z" fill="#7F1D1D" stroke={ink} strokeWidth={3.5} />
            <path d="M -10 12 L 10 12 L 8 16 L -8 16 Z" fill="#FFFFFF" />
          </g>
        ) : (
          <path d="M -10 15 Q 0 22 10 14" fill="none" stroke={ink} strokeWidth={isGouache ? 3 : 3.8} strokeLinecap="round" />
        )}

        {/* Khăn đóng hat (styled per linework!) */}
        <g transform="translate(0, -24)">
          <path
            d="M -48 12 C -52 -20, 52 -20, 48 12 C 30 4, -30 4, -48 12 Z"
            fill={isBrush ? "#231915" : isGouache ? "#334155" : "#1E293B"}
            stroke={ink}
            strokeWidth={isGouache ? 2.4 : 4.8}
            strokeLinejoin="round"
          />
          <path d="M -44 2 Q 0 -10 44 2" fill="none" stroke={sashColor} strokeWidth={4} />
          <circle cx={0} cy={-3} r={5.5} fill={sashColor} stroke={ink} strokeWidth={2.2} />
        </g>
      </g>
    </g>
  );
};

export const ToonStyleOptions16x9: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FBF5E9",
        fontFamily: "Be Vietnam Pro, sans-serif",
        padding: "30px 36px",
        boxSizing: "border-box",
      }}
    >
      {/* Shared SVG Filters for Authentic Linework Textures */}
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          {/* Option B: Wobbly hand-drawn pencil linework */}
          <filter id="fx-pencil-wobble" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="4.8" xChannelSelector="R" yChannelSelector="G" />
          </filter>

          {/* Option C: Soft organic East-Asian brush ink bleed */}
          <filter id="fx-brush-bleed" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves="2" seed="11" result="bnoise" />
            <feDisplacementMap in="SourceGraphic" in2="bnoise" scale="3.0" xChannelSelector="R" yChannelSelector="G" />
          </filter>

          {/* Option F: Subtle gouache paper edge texture */}
          <filter id="fx-gouache-grain" x="-8%" y="-8%" width="116%" height="116%">
            <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="3" result="gnoise" />
            <feDisplacementMap in="SourceGraphic" in2="gnoise" scale="1.6" />
          </filter>

          <clipPath id="clip-sketch-body">
            <ellipse cx={0} cy={-18} rx={45} ry={44} />
          </clipPath>

          <linearGradient id="gouache-red" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D6604D" />
            <stop offset="100%" stopColor="#9A3628" />
          </linearGradient>
          <linearGradient id="gouache-skin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF5E6" />
            <stop offset="100%" stopColor="#F2D4B6" />
          </linearGradient>
        </defs>
      </svg>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 900, color: "#B91C1C", letterSpacing: 2 }}>
            SO SÁNH TRỰC DIỆN 6 PHONG CÁCH NÉT VẼ · CÙNG 1 NHÂN VẬT “NGƯỜI QUE BÉO CÓ ĐẶC TÍNH”
          </div>
          <div style={{ fontFamily: "Noto Serif, serif", fontSize: 38, fontWeight: 900, color: "#1C1511", marginTop: 2 }}>
            Chọn Option Nét Vẽ Bạn Ưng Nhất (A → F)
          </div>
        </div>
        <div style={{ backgroundColor: "#1C1511", color: "#FEF3C7", padding: "9px 20px", borderRadius: 99, fontSize: 16, fontWeight: 800 }}>
          100% Render Code Remotion · $0 AI Video
        </div>
      </div>

      {/* 3x2 Style Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 22, flex: 1 }}>
        {STYLES.map((st) => (
          <div
            key={st.id}
            style={{
              position: "relative",
              borderRadius: 24,
              border: st.id === "gouache_soft" ? "3px solid #5C3A2E" : "5px solid #1C1511",
              overflow: "hidden",
              backgroundColor: st.bg,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Option Badge */}
            <div style={{ position: "absolute", top: 14, left: 16, zIndex: 2, display: "flex", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  backgroundColor: st.badgeColor,
                  color: "#FFFFFF",
                  fontSize: 13,
                  fontWeight: 900,
                  padding: "5px 12px",
                  borderRadius: 99,
                  border: "2.5px solid #1C1511",
                  letterSpacing: 1,
                }}
              >
                {st.code}
              </span>
              <span style={{ fontSize: 20, fontWeight: 900, color: "#1C1511" }}>{st.title}</span>
            </div>

            {/* Stage Canvas */}
            <svg width={598} height={378} viewBox="0 0 598 378" style={{ display: "block" }}>
              {/* Subtle style-matched background decor */}
              {st.id === "wobbly_sketch" && (
                <g opacity={0.14}>
                  {Array.from({ length: 18 }).map((_, i) => (
                    <line key={i} x1={0} y1={i * 22} x2={598} y2={i * 22} stroke="#475569" strokeWidth={1.2} />
                  ))}
                </g>
              )}
              {st.id === "dong_ho_brush" && (
                <circle cx={470} cy={120} r={62} fill="#DC2626" opacity={0.22} />
              )}
              {st.id === "rubber_hose" && (
                <g opacity={0.25}>
                  <circle cx={90} cy={120} r={46} fill="#F97316" />
                  <circle cx={510} cy={220} r={62} fill="#EC4899" />
                </g>
              )}
              {st.id === "stick_bean" && (
                <g opacity={0.35}>
                  {Array.from({ length: 14 }).map((_, i) => (
                    <line key={i} x1={i * 46} y1={0} x2={i * 46} y2={378} stroke="#94A3B8" strokeWidth={1} />
                  ))}
                </g>
              )}
              {st.id === "gouache_soft" && (
                <ellipse cx={290} cy={220} rx={220} ry={120} fill="#FEF3C7" opacity={0.55} />
              )}

              {/* Ground strip */}
              <rect x={-10} y={336} width={620} height={60} fill={st.ground} stroke={st.id === "gouache_soft" ? "#5C3A2E" : "#1C1511"} strokeWidth={st.id === "gouache_soft" ? 2 : 4} />

              {/* Hero character drawn in this exact style */}
              <g transform="translate(0, -14) scale(0.95)">
                <StyledHeroCharacter styleId={st.id} />
              </g>
            </svg>

            {/* Footer Description Bar */}
            <div
              style={{
                backgroundColor: "#FFFDF7",
                borderTop: "3px solid #1C1511",
                padding: "8px 16px 10px",
                marginTop: "auto",
              }}
            >
              <div style={{ fontSize: 13.5, fontWeight: 700, color: "#1C1511", lineHeight: 1.28 }}>{st.subtitle}</div>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: st.badgeColor, marginTop: 3 }}>✓ {st.bestFor}</div>
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
