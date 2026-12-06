import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BullHost } from "../components/BullHost";
import {
  ArchivalPortrait,
  FontStyles,
  PaperNote,
  RubberStamp,
  ScribbleDefs,
  SectionHeadline,
} from "../components/PaperElements";
import { FONT_FAMILY, PALETTE, THEMES } from "../theme";

const TH = THEMES["mind-lab"];

/* ============================================================================
 * Authentic tap08 Paper Zine 16:9 Canvas (boiling ink border + organic doodles)
 * ==========================================================================*/
const PaperBackground16x9: React.FC<{ chalkMode?: boolean }> = ({
  chalkMode = false,
}) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame * 0.025) * 5;

  if (chalkMode) {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: PALETTE.chalkBg,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 44%, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0.25) 78%)",
          }}
        />
        <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
          <rect
            x="22"
            y="22"
            width="1876"
            height="1036"
            fill="none"
            stroke="rgba(220,224,232,0.52)"
            strokeWidth="2.6"
            filter="url(#scribble-soft)"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: PALETTE.paper,
        backgroundImage: `radial-gradient(${PALETTE.paperDot} 1.6px, transparent 1.6px)`,
        backgroundSize: "38px 38px",
        overflow: "hidden",
      }}
    >
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        {/* Organic watercolor paper sweeps — exact tap08 palette */}
        <path d="M 0 0 L 440 0 Q 270 210 0 340 Z" fill={TH.blobTopLeft} opacity={0.86} />
        <circle cx={1750} cy={195 + drift * 0.6} r={96} fill={TH.blobTopRight} opacity={0.88} />
        <path
          d="M 1920 690 Q 1650 860 1440 1080 L 1920 1080 Z"
          fill={TH.blobBottomRight}
          opacity={0.86}
        />

        {/* Delicate floating editorial margin doodles */}
        <g stroke="#B8AF9F" strokeWidth="2.2" fill="none" opacity={0.6}>
          <path d="M 120 260 L 138 260 M 129 251 L 129 269 M 123 254 L 135 266 M 135 254 L 123 266" />
          <circle cx="310" cy="180" r="8" strokeDasharray="3 3" />
          <path d="M 1810 380 Q 1818 370 1826 380 T 1842 380" />
          <path d="M 88 790 Q 96 782 104 790 T 120 790" />
          <circle cx="1790" cy="760" r="8" strokeDasharray="3 3" />
          <path d="M 520 990 L 534 990 M 527 983 L 527 997" />
          <path d="M 1340 152 Q 1348 144 1356 152" />
        </g>

        {/* Hand-drawn boiling ink outer editorial frame */}
        <rect
          x="22"
          y="22"
          width="1876"
          height="1036"
          fill="none"
          stroke={PALETTE.ink}
          strokeWidth="2.6"
          filter="url(#scribble-soft)"
        />
      </svg>
    </div>
  );
};

/* ============================================================================
 * Authentic tap08 Top HUD & Bottom Caption/Equalizer (16:9 proportioned)
 * ==========================================================================*/
const TopHud16x9: React.FC<{ label: string; chalkMode?: boolean }> = ({
  label,
  chalkMode = false,
}) => (
  <div
    style={{
      position: "absolute",
      top: 46,
      left: 58,
      right: 58,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      zIndex: 30,
      fontFamily: FONT_FAMILY,
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        backgroundColor: chalkMode ? "#2A2D33" : PALETTE.card,
        border: `2.4px solid ${chalkMode ? "rgba(220,224,232,0.5)" : PALETTE.ink}`,
        borderRadius: 10,
        padding: "8px 18px",
        boxShadow: chalkMode ? "0 3px 10px rgba(0,0,0,0.35)" : "3px 4px 0 rgba(35,33,31,0.14)",
      }}
    >
      <span
        style={{
          width: 11,
          height: 11,
          borderRadius: "50%",
          backgroundColor: PALETTE.coral,
          display: "inline-block",
        }}
      />
      <span
        style={{
          fontSize: 20,
          fontWeight: 800,
          color: chalkMode ? "#F2F4F8" : PALETTE.ink,
          letterSpacing: "0.02em",
        }}
      >
        BÒ HỌC TÂM LÝ · {label}
      </span>
    </div>
    <div
      style={{
        backgroundColor: chalkMode ? "#2A2D33" : PALETTE.card,
        border: `2.4px solid ${chalkMode ? "rgba(220,224,232,0.5)" : PALETTE.ink}`,
        borderRadius: 10,
        padding: "8px 20px",
        boxShadow: chalkMode ? "0 3px 10px rgba(0,0,0,0.35)" : "3px 4px 0 rgba(35,33,31,0.14)",
      }}
    >
      <span
        style={{
          fontSize: 20,
          fontWeight: 800,
          color: chalkMode ? "#F2F4F8" : PALETTE.ink,
        }}
      >
        Bò Học Tâm Lý
      </span>
    </div>
  </div>
);

const DemoCaptionBar: React.FC<{
  words: string[];
  chalkMode?: boolean;
  progressPct: number;
}> = ({ words, chalkMode = false, progressPct }) => {
  const frame = useCurrentFrame();
  const activeIdx = Math.floor(frame / 14) % words.length;
  const mouth = 0.25 + 0.55 * Math.abs(Math.sin(frame * 0.28));

  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        bottom: 42,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        zIndex: 40,
      }}
    >
      {!chalkMode && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "8px 20px",
            marginBottom: 14,
          }}
        >
          {words.map((w, i) => {
            const isActive = i === activeIdx;
            return (
              <span
                key={`${w}-${i}`}
                style={{
                  fontFamily: FONT_FAMILY,
                  fontSize: 44,
                  fontWeight: 800,
                  lineHeight: 1.15,
                  color: isActive ? PALETTE.goldPop : "#FFFFFF",
                  WebkitTextStroke: `8.5px ${PALETTE.ink}`,
                  paintOrder: "stroke fill",
                  textShadow: "0px 4px 0px rgba(35,33,31,0.35)",
                  transform: isActive ? "scale(1.08) translateY(-2px)" : "scale(1)",
                  display: "inline-block",
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      )}

      {/* Authentic tap08 19-bar mini colorful waveform */}
      <div style={{ display: "flex", alignItems: "center", gap: 5, height: 24 }}>
        {Array.from({ length: 19 }).map((_, i) => {
          const dist = Math.abs(i - 9) / 9;
          const h = Math.max(
            5,
            5 + mouth * 22 * (0.35 + 0.65 * Math.abs(Math.sin(frame * 0.4 + i * 0.85)) * (1 - dist * 0.45))
          );
          return (
            <div
              key={i}
              style={{
                width: 4.5,
                height: h,
                borderRadius: 4,
                backgroundColor: chalkMode
                  ? i % 2 === 0
                    ? "#8B80F9"
                    : "#D6D8E0"
                  : i % 2 === 0
                  ? TH.waveA
                  : TH.waveB,
              }}
            />
          );
        })}
      </div>
      <div
        style={{
          marginTop: 8,
          width: 340,
          height: 5,
          borderRadius: 4,
          backgroundColor: chalkMode ? "rgba(255,255,255,0.16)" : "rgba(35,33,31,0.16)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${progressPct}%`,
            backgroundColor: TH.progress,
            borderRadius: 4,
          }}
        />
      </div>
    </div>
  );
};

/* ============================================================================
 * DEMO 1 (0-4s): Cute BullHost Closeup (Blush Halo + Sunburst) + Taped Hook Note
 * ==========================================================================*/
const Demo1HostHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 145 } });
  const brushLen = interpolate(frame, [10, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const mouth = 0.25 + 0.55 * Math.abs(Math.sin(frame * 0.34));

  return (
    <AbsoluteFill>
      <PaperBackground16x9 />
      <TopHud16x9 label="HOẠT ẢNH 01 · MỞ ĐẦU & BIỂU CẢM BÒ" />

      <div
        style={{
          position: "absolute",
          top: 145,
          left: 88,
          right: 88,
          bottom: 185,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 56,
        }}
      >
        {/* Left: Authentic tap08 Closeup Cute BullHost (exact reference pose: point_up!) */}
        <div style={{ flex: 0.85, display: "flex", justifyContent: "center", transform: `scale(${0.92 + 0.08 * enter})` }}>
          <BullHost
            mood="curious"
            pose="point_up"
            prop="none"
            outfit="mind"
            lookAt="right"
            mouthOpen={mouth}
            closeup
          />
        </div>

        {/* Right: Warm Tilted PaperNote Hook */}
        <div style={{ flex: 1.25, transform: `translateY(${(1 - enter) * 24}px)`, opacity: enter }}>
          <PaperNote
            topRuleColor={PALETTE.mustard}
            pinStyle="tape"
            rotateDeg={-0.9}
            style={{
              padding: "46px 52px 42px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
            }}
          >
            <div
              style={{
                border: `2px solid ${TH.secondary}`,
                borderRadius: 4,
                padding: "6px 18px",
                marginBottom: 20,
                fontFamily: FONT_FAMILY,
                fontSize: 22,
                fontWeight: 800,
                color: TH.secondary,
                letterSpacing: "0.04em",
              }}
            >
              THÍ NGHIỆM CÓ THẬT NĂM 1951
            </div>
            <div
              style={{
                fontFamily: FONT_FAMILY,
                fontSize: 60,
                fontWeight: 800,
                color: PALETTE.ink,
                lineHeight: 1.15,
              }}
            >
              75% CHỌN TIN ĐÁM ĐÔNG HƠN MẮT MÌNH?!
            </div>
            {/* Animated hand-drawn coral brush stroke */}
            <svg width="340" height="26" viewBox="0 0 340 26" style={{ marginTop: 18 }}>
              <path
                d="M 10 14 Q 95 6 175 14 T 330 12"
                fill="none"
                stroke={PALETTE.coral}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="360"
                strokeDashoffset={360 * (1 - brushLen)}
                filter="url(#scribble-soft)"
              />
            </svg>
          </PaperNote>
        </div>
      </div>

      <DemoCaptionBar words={["Bạn", "có", "tin", "mắt", "mình", "không?"]} progressPct={16} />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * DEMO 2 (4-8s): Hand-Drawn Line-Boil Stick-Figure Comic (Exact tap08 f2 DNA!)
 * ==========================================================================*/
const Demo2StickComic: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 155 } });
  const mouth = 0.2 + 0.5 * Math.abs(Math.sin(frame * 0.32));
  const crowdPop = (i: number) =>
    spring({ frame: Math.max(0, frame - (10 + i * 11)), fps, config: { damping: 13, stiffness: 190 } });
  const wavePulse = Math.sin(frame * 0.35) * 4;
  const sweatY = (frame * 1.4) % 18;

  return (
    <AbsoluteFill>
      <PaperBackground16x9 />
      <TopHud16x9 label="HOẠT ẢNH 02 · TRANH VẼ TAY LINE-BOIL" />

      <div style={{ position: "absolute", top: 112, left: 0, right: 0 }}>
        <SectionHeadline headline="KHI CẢ PHÒNG ĐỒNG THANH NÓI SAI" accentColor={PALETTE.coral} />
      </div>

      <div
        style={{
          position: "absolute",
          top: 220,
          left: 72,
          right: 68,
          bottom: 185,
          display: "flex",
          alignItems: "center",
          gap: 38,
        }}
      >
        {/* Left: Kraft PaperNote holding authentic scribble-boil stick-figure comic */}
        <div style={{ flex: 1.45, transform: `translateY(${(1 - enter) * 24}px)`, opacity: enter }}>
          <PaperNote
            kraft
            pinStyle="tape"
            rotateDeg={-0.7}
            style={{ padding: "26px 28px 22px", display: "flex", flexDirection: "column", alignItems: "center" }}
          >
            <svg width="1100" height="450" viewBox="0 0 1100 450" style={{ width: "100%", height: "auto" }}>
              {/* Left Comic Panel: 5 Stick Figures with Megaphones shouting A! */}
              <g transform="translate(16, 12)">
                <rect
                  x="0"
                  y="0"
                  width="545"
                  height="355"
                  rx="10"
                  fill="#FCFBF7"
                  stroke={PALETTE.ink}
                  strokeWidth="3.5"
                  filter="url(#scribble-soft)"
                />
                <rect x="26" y="16" width="493" height="42" rx="6" fill={PALETTE.coral} />
                <text x="272" y="44" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="22" fontWeight="800">
                  7 DIỄN VIÊN CÀI SẴN: “CHẮC CHẮN LÀ A!”
                </text>

                {[0, 1, 2, 3, 4].map((idx) => {
                  const s = crowdPop(idx);
                  const cx = 68 + idx * 96;
                  const cy = 205;
                  return (
                    <g
                      key={idx}
                      transform={`translate(${cx}, ${cy}) scale(${s})`}
                      filter="url(#scribble-boil)"
                    >
                      {/* Speech bubble */}
                      <rect x="-26" y="-118" width="52" height="34" rx="10" fill="#FFF4D1" stroke={PALETTE.ink} strokeWidth="2.6" />
                      <text x="0" y="-94" textAnchor="middle" fill={PALETTE.coral} fontFamily={FONT_FAMILY} fontSize="22" fontWeight="900">
                        A!
                      </text>
                      {/* Cute stick figure head & body */}
                      <circle cx="0" cy="-42" r="22" fill="#FFF" stroke={PALETTE.ink} strokeWidth="3.5" />
                      <circle cx="-7" cy="-45" r="2.8" fill={PALETTE.ink} />
                      <circle cx="7" cy="-45" r="2.8" fill={PALETTE.ink} />
                      <path d="M -7 -33 Q 0 -27 7 -33" fill="none" stroke={PALETTE.ink} strokeWidth="2.8" strokeLinecap="round" />
                      <line x1="0" y1="-20" x2="0" y2="54" stroke={PALETTE.ink} strokeWidth="4" strokeLinecap="round" />
                      <line x1="0" y1="54" x2="-20" y2="108" stroke={PALETTE.ink} strokeWidth="4" strokeLinecap="round" />
                      <line x1="0" y1="54" x2="20" y2="108" stroke={PALETTE.ink} strokeWidth="4" strokeLinecap="round" />
                      {/* Arm holding megaphone */}
                      <line x1="0" y1="4" x2="28" y2="-14" stroke={PALETTE.ink} strokeWidth="3.8" strokeLinecap="round" />
                      <polygon points="24,-14 48,-28 48,0" fill={PALETTE.coral} stroke={PALETTE.ink} strokeWidth="2.4" />
                      {idx === 4 && (
                        <g stroke={PALETTE.coral} strokeWidth="3" strokeLinecap="round" transform={`translate(${wavePulse * 0.5}, 0)`}>
                          <line x1="56" y1="-26" x2="68" y2="-32" />
                          <line x1="58" y1="-14" x2="72" y2="-14" />
                          <line x1="56" y1="-2" x2="68" y2="4" />
                        </g>
                      )}
                    </g>
                  );
                })}
              </g>

              {/* Right Comic Panel: Lone Confused Stick Figure looking at A/B/C */}
              <g transform="translate(585, 12)">
                <rect
                  x="0"
                  y="0"
                  width="498"
                  height="355"
                  rx="10"
                  fill="#FCFBF7"
                  stroke={PALETTE.ink}
                  strokeWidth="3.5"
                  filter="url(#scribble-soft)"
                />
                <rect x="26" y="16" width="446" height="42" rx="6" fill={PALETTE.teal} />
                <text x="249" y="44" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="22" fontWeight="800">
                  BẠN (NGỒI CUỐI BÀN)
                </text>

                {/* Hand-drawn lines A B C */}
                <g transform="translate(55, 102)" filter="url(#scribble-soft)">
                  <rect x="0" y="0" width="165" height="205" rx="6" fill="#FAF6EC" stroke={PALETTE.ink} strokeWidth="2.6" />
                  <line x1="36" y1="158" x2="36" y2="88" stroke={PALETTE.coral} strokeWidth="7" strokeLinecap="round" />
                  <line x1="82" y1="158" x2="82" y2="26" stroke={PALETTE.ink} strokeWidth="7" strokeLinecap="round" />
                  <line x1="128" y1="158" x2="128" y2="56" stroke={PALETTE.teal} strokeWidth="7" strokeLinecap="round" />
                  <text x="36" y="188" textAnchor="middle" fill={PALETTE.coral} fontFamily={FONT_FAMILY} fontSize="22" fontWeight="900">A</text>
                  <text x="82" y="188" textAnchor="middle" fill={PALETTE.ink} fontFamily={FONT_FAMILY} fontSize="22" fontWeight="900">B</text>
                  <text x="128" y="188" textAnchor="middle" fill={PALETTE.teal} fontFamily={FONT_FAMILY} fontSize="22" fontWeight="900">C</text>
                </g>

                {/* Confused sweating stick figure */}
                <g transform="translate(345, 205)" filter="url(#scribble-boil)">
                  <circle cx="0" cy="-42" r="28" fill="#FFF" stroke={PALETTE.ink} strokeWidth="3.8" />
                  <circle cx="-9" cy="-46" r="3.4" fill={PALETTE.ink} />
                  <circle cx="9" cy="-46" r="3.4" fill={PALETTE.ink} />
                  <path d="M -9 -30 Q 0 -36 9 -30" fill="none" stroke={PALETTE.ink} strokeWidth="3" strokeLinecap="round" />
                  {/* Animated sweat drop */}
                  <path
                    d={`M 34 ${-54 + sweatY} Q 42 ${-40 + sweatY} 34 ${-34 + sweatY} Q 26 ${-40 + sweatY} 34 ${-54 + sweatY} Z`}
                    fill="#7CC3E8"
                    stroke={PALETTE.ink}
                    strokeWidth="2"
                  />
                  {/* Floating ? marks */}
                  <text x="-60" y={-68 + wavePulse} fill={PALETTE.teal} fontFamily={FONT_FAMILY} fontSize="34" fontWeight="900">?</text>
                  <text x="54" y={-74 - wavePulse} fill={PALETTE.coral} fontFamily={FONT_FAMILY} fontSize="30" fontWeight="900">?</text>
                  <line x1="0" y1="-14" x2="0" y2="62" stroke={PALETTE.ink} strokeWidth="4.2" strokeLinecap="round" />
                  <line x1="0" y1="62" x2="-24" y2="112" stroke={PALETTE.ink} strokeWidth="4.2" strokeLinecap="round" />
                  <line x1="0" y1="62" x2="24" y2="112" stroke={PALETTE.ink} strokeWidth="4.2" strokeLinecap="round" />
                  <line x1="0" y1="12" x2="-38" y2="-10" stroke={PALETTE.ink} strokeWidth="4" strokeLinecap="round" />
                  <line x1="0" y1="12" x2="34" y2="28" stroke={PALETTE.ink} strokeWidth="4" strokeLinecap="round" />
                </g>

                <text x="345" y="340" textAnchor="middle" fill={PALETTE.inkSoft} fontFamily={FONT_FAMILY} fontSize="20" fontWeight="700">
                  “Ủa… rõ ràng là C mà ta?!”
                </text>
              </g>

              {/* Bottom coral punchline banner */}
              <rect x="60" y="390" width="980" height="48" rx="8" fill={PALETTE.coral} stroke={PALETTE.ink} strokeWidth="2.8" />
              <text x="550" y="421" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="22" fontWeight="800">
                MẮT THẤY VẠCH C — NHƯNG ÁP LỰC ĐÁM ĐÔNG KÉO SANG VẠCH A!
              </text>
            </svg>
          </PaperNote>
        </div>

        {/* Right: Cute Full-Body Shrugging BullHost (EXACT tap08 vibe!) */}
        <div style={{ flex: 0.5, display: "flex", justifyContent: "center" }}>
          <BullHost
            mood="skeptical"
            pose="shrug"
            prop="none"
            outfit="mind"
            lookAt="left"
            mouthOpen={mouth}
            scale={1.35}
          />
        </div>
      </div>

      <DemoCaptionBar words={["Cả", "bảy", "người", "đồng", "thanh", "đọc", "sai"]} progressPct={33} />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * DEMO 3 (8-12s): PaperNote Data Bars + Pinned Archival Photo + Stamp + Native PiP
 * ==========================================================================*/
const Demo3DataArchival: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
  const barProg = interpolate(frame, [10, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const mouth = 0.25 + 0.5 * Math.abs(Math.sin(frame * 0.3));

  const rows = [
    { label: "Trả lời một mình (đối chứng)", val: 3, text: "< 1%", col: PALETTE.teal },
    { label: "Trung bình hùa sai (12 lượt ép)", val: 36.8, text: "36,8%", col: PALETTE.mustard },
    { label: "Hùa sai ít nhất 1 lần", val: 75, text: "75%!", col: PALETTE.sketchRed },
  ];

  return (
    <AbsoluteFill>
      <PaperBackground16x9 />
      <TopHud16x9 label="HOẠT ẢNH 03 · BIỂU ĐỒ & ẢNH TƯ LIỆU THẬT" />

      <div style={{ position: "absolute", top: 110, left: 0, right: 0 }}>
        <SectionHeadline headline="KẾT QUẢ THÍ NGHIỆM SOLOMON ASCH (1956)" accentColor={PALETTE.coral} />
      </div>

      {/* Exact tap08 tilted PaperNote with pinned ArchivalPortrait + crisp bars */}
      <div
        style={{
          position: "absolute",
          top: 224,
          left: 110,
          right: 170,
          transform: `translateY(${(1 - enter) * 22}px)`,
          opacity: enter,
        }}
      >
        <PaperNote
          topRuleColor={PALETTE.coral}
          pinStyle="tape"
          rotateDeg={-0.6}
          style={{
            padding: "36px 46px 34px",
            display: "flex",
            alignItems: "center",
            gap: 48,
          }}
        >
          <div style={{ flexShrink: 0 }}>
            <ArchivalPortrait
              src="art/experiments/asch_experiment.png"
              caption={"Thẻ đường kẻ mẫu\nSolomon Asch (1951)"}
              width={320}
              height={360}
              rotateDeg={-2.2}
              pin="pin"
            />
          </div>

          <div style={{ flex: 1, fontFamily: FONT_FAMILY }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: TH.secondary, marginBottom: 20 }}>
              KẾT QUẢ TRÊN 123 SINH VIÊN (ASCH, 1956)
            </div>

            {rows.map((r, i) => (
              <div key={i} style={{ marginBottom: 22 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 25, fontWeight: 800, marginBottom: 8 }}>
                  <span style={{ color: PALETTE.ink }}>{r.label}</span>
                  <span style={{ color: r.col }}>{r.text}</span>
                </div>
                <div
                  style={{
                    height: 38,
                    backgroundColor: "#E4DDD0",
                    border: `2.6px solid ${PALETTE.ink}`,
                    borderRadius: 6,
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <div style={{ width: `${Math.max(3, r.val * barProg)}%`, height: "100%", backgroundColor: r.col }} />
                  <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, borderLeft: "2px dashed rgba(35,33,31,0.35)" }} />
                </div>
              </div>
            ))}

            <div style={{ fontSize: 19, fontWeight: 600, color: PALETTE.inkSoft, lineHeight: 1.4 }}>
              Asch, S. E. (1956), Psychological Monographs, 70(9), 1–70: 3 trên 4 người từng chọn đáp án sai theo đám đông ít nhất 1 lần.
            </div>
          </div>
        </PaperNote>
      </div>

      {/* Authentic tap08 RubberStamp */}
      <div style={{ position: "absolute", top: -64, right: 32 }}>
        <RubberStamp label="75% HÙA THEO!" tone="red" delayFrames={24} />
      </div>

      {/* Authentic tap08 Native BullHost PiP (dashed red inner ring!) */}
      <div style={{ position: "absolute", right: 74, bottom: 138, zIndex: 35 }}>
        <BullHost mood="curious" pose="talk" outfit="mind" lookAt="left" mouthOpen={mouth} pip />
      </div>

      <DemoCaptionBar words={["Có", "tới", "75%", "hùa", "theo", "đám", "đông"]} progressPct={50} />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * DEMO 4 (12-16s): PaperNote Quote + Smooth Animated Highlighter + Cute Bull
 * ==========================================================================*/
const Demo4QuoteHighlight: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 165 } });
  const hl = interpolate(frame, [14, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const mouth = 0.22 + 0.48 * Math.abs(Math.sin(frame * 0.28));

  return (
    <AbsoluteFill>
      <PaperBackground16x9 />
      <TopHud16x9 label="HOẠT ẢNH 04 · TRÍCH DẪN & BÚT DẠ QUANG" />

      <div style={{ position: "absolute", top: 110, left: 0, right: 0 }}>
        <SectionHeadline headline="VÌ SAO HỌ CHỌN SAI DÙ MẮT THẤY RÕ?" accentColor={TH.secondary} />
      </div>

      <div
        style={{
          position: "absolute",
          top: 228,
          left: 92,
          right: 72,
          bottom: 185,
          display: "flex",
          alignItems: "center",
          gap: 48,
        }}
      >
        <div style={{ flex: 1.4, transform: `translateY(${(1 - enter) * 20}px)`, opacity: enter }}>
          <PaperNote
            topRuleColor={TH.secondary}
            pinStyle="pin"
            pinColor={TH.secondary}
            rotateDeg={-0.65}
            style={{ padding: "42px 52px 38px" }}
          >
            <div style={{ fontSize: 64, fontWeight: 800, color: PALETTE.coral, lineHeight: 0.6, marginBottom: 16 }}>
              “
            </div>
            <div style={{ fontFamily: FONT_FAMILY, fontSize: 38, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.42 }}>
              Phần lớn người hùa theo không hề tin đám đông đúng. Họ chỉ{" "}
              <span
                style={{
                  background: `linear-gradient(180deg, transparent 38%, rgba(244, 182, 58, ${0.52 * hl}) 38%)`,
                  borderBottom: `4.5px solid rgba(212, 82, 67, ${0.9 * hl})`,
                  padding: "0 6px",
                }}
              >
                sợ cảm giác bị cô lập khi đi ngược cả phòng
              </span>
              .
            </div>
            <div style={{ marginTop: 28, paddingTop: 18, borderTop: "2px dashed #C7BEAD", fontFamily: FONT_FAMILY }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: TH.secondary }}>
                Solomon E. Asch (1956)
              </div>
              <div style={{ fontSize: 20, fontWeight: 600, color: PALETTE.inkSoft, marginTop: 4 }}>
                Psychological Monographs: General and Applied, 70(9), 1–70
              </div>
            </div>
          </PaperNote>
        </div>

        <div style={{ flex: 0.55, display: "flex", justifyContent: "center" }}>
          <BullHost
            mood="thinking"
            pose="think_chin"
            prop="magnifying_glass"
            outfit="mind"
            lookAt="left"
            mouthOpen={mouth}
            scale={1.32}
          />
        </div>
      </div>

      <div style={{ position: "absolute", top: -64, right: 32 }}>
        <RubberStamp label="ĐÃ KIỂM CHỨNG" tone="teal" delayFrames={22} />
      </div>

      <DemoCaptionBar words={["Họ", "chỉ", "sợ", "bị", "cô", "lập"]} progressPct={66} />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * DEMO 5 (16-20s): SplitCompare Kraft Slash vs Green Pin + Excited BullHost
 * ==========================================================================*/
const Demo5SplitCompare: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
  const slashProg = interpolate(frame, [14, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const mouth = 0.25 + 0.55 * Math.abs(Math.sin(frame * 0.35));

  return (
    <AbsoluteFill>
      <PaperBackground16x9 />
      <TopHud16x9 label="HOẠT ẢNH 05 · PHẢN BIỆN & CƠ CHẾ PHÁ BẪY" />

      <div style={{ position: "absolute", top: 110, left: 0, right: 0 }}>
        <SectionHeadline headline="SỨC MẠNH ĐÁM ĐÔNG NẰM Ở ĐÂU?" accentColor={PALETTE.mustard} />
      </div>

      <div
        style={{
          position: "absolute",
          top: 235,
          left: 84,
          right: 76,
          bottom: 185,
          display: "flex",
          alignItems: "center",
          gap: 36,
          transform: `translateY(${(1 - enter) * 20}px)`,
          opacity: enter,
        }}
      >
        {/* Left Kraft Card with Animated Red Hand-Drawn X Slash */}
        <div style={{ flex: 1, position: "relative" }}>
          <PaperNote
            kraft
            pinStyle="tape"
            rotateDeg={-1.1}
            style={{
              minHeight: 330,
              padding: "44px 36px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              fontFamily: FONT_FAMILY,
            }}
          >
            <div style={{ fontSize: 38, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.2 }}>
              DO ĐÁM ĐÔNG QUÁ ĐÔNG
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: PALETTE.inkSoft, marginTop: 16, lineHeight: 1.4 }}>
              Nghĩ rằng thêm nhiều người là áp lực tăng mãi
            </div>
            <svg width="100%" height="100%" viewBox="0 0 420 220" style={{ position: "absolute", inset: 0 }}>
              <line
                x1="55"
                y1="52"
                x2={55 + 310 * slashProg}
                y2={52 + 110 * slashProg}
                stroke={PALETTE.coral}
                strokeWidth="9"
                strokeLinecap="round"
                opacity={0.86}
                filter="url(#scribble-soft)"
              />
              <line
                x1="365"
                y1="52"
                x2={365 - 310 * Math.max(0, (slashProg - 0.35) / 0.65)}
                y2={52 + 110 * Math.max(0, (slashProg - 0.35) / 0.65)}
                stroke={PALETTE.coral}
                strokeWidth="9"
                strokeLinecap="round"
                opacity={slashProg > 0.35 ? 0.86 : 0}
                filter="url(#scribble-soft)"
              />
            </svg>
          </PaperNote>
        </div>

        {/* Right White Card with Sage Pushpin & Checkmark Badge */}
        <div style={{ flex: 1 }}>
          <PaperNote
            topRuleColor={PALETTE.sage}
            pinStyle="pin"
            pinColor={PALETTE.sage}
            rotateDeg={1.0}
            style={{
              minHeight: 330,
              padding: "36px 36px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              fontFamily: FONT_FAMILY,
            }}
          >
            <div
              style={{
                backgroundColor: PALETTE.sage,
                color: "#FFF",
                fontSize: 20,
                fontWeight: 800,
                padding: "6px 18px",
                borderRadius: 6,
                marginBottom: 18,
              }}
            >
              ✓ CƠ CHẾ GỐC (ASCH, 1955)
            </div>
            <div style={{ fontSize: 38, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.2 }}>
              CHỈ CẦN 1 ĐỒNG MINH
            </div>
            <div style={{ fontSize: 25, fontWeight: 700, color: PALETTE.teal, marginTop: 14, lineHeight: 1.4 }}>
              Tỷ lệ hùa sai rớt thẳng từ 36,8% xuống 5,5% (giảm 85%!)
            </div>
          </PaperNote>
        </div>

        {/* Right: Excited Cute BullHost with Sparkle + Lightbulb */}
        <div style={{ flex: 0.65, display: "flex", justifyContent: "center" }}>
          <BullHost
            mood="excited"
            pose="point_up"
            prop="lightbulb"
            outfit="mind"
            lookAt="left"
            mouthOpen={mouth}
            scale={1.3}
          />
        </div>
      </div>

      <DemoCaptionBar words={["Chỉ", "cần", "đúng", "một", "người", "nói", "thật!"]} progressPct={83} />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * DEMO 6 (20-24s): Dark Chalkboard Twist Moment (Exact tap08 chalkMode!)
 * ==========================================================================*/
const Demo6ChalkTwist: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const circleLen = interpolate(frame, [16, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      <PaperBackground16x9 chalkMode />
      <TopHud16x9 label="HOẠT ẢNH 06 · BẢNG PHẤN TWIST & LẶNG" chalkMode />

      <div
        style={{
          position: "absolute",
          top: 150,
          left: 110,
          right: 110,
          bottom: 185,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 64,
        }}
      >
        <div style={{ flex: 0.75, display: "flex", justifyContent: "center", transform: `scale(${0.92 + 0.08 * enter})` }}>
          <BullHost
            mood="curious"
            pose="think_chin"
            prop="none"
            outfit="mind"
            lookAt="right"
            mouthOpen={0.04}
            chalkMode
            scale={1.55}
          />
        </div>

        <div style={{ flex: 1.3, position: "relative", opacity: enter }}>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 24, fontWeight: 800, color: PALETTE.goldPop, letterSpacing: "0.08em" }}>
            CÂU HỎI ĐỂ NGẪM…
          </div>
          <div
            style={{
              marginTop: 22,
              fontFamily: FONT_FAMILY,
              fontSize: 58,
              fontWeight: 800,
              color: "#F3F4F8",
              lineHeight: 1.24,
            }}
          >
            Trên mạng xã hội hôm nay, liệu{" "}
            <span style={{ color: PALETTE.goldPop }}>hàng nghìn bình luận</span> kia có đang là “7 diễn viên” của riêng bạn?
          </div>
          {/* Hand-drawn chalk underline */}
          <svg width="520" height="32" viewBox="0 0 520 32" style={{ marginTop: 22 }}>
            <path
              d="M 8 18 Q 140 6 270 18 T 510 14"
              fill="none"
              stroke={PALETTE.goldPop}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="560"
              strokeDashoffset={560 * (1 - circleLen)}
              filter="url(#scribble-boil)"
            />
          </svg>
        </div>
      </div>

      <DemoCaptionBar words={["..."]} chalkMode progressPct={100} />
    </AbsoluteFill>
  );
};

export const ZineShowcase16x9: React.FC = () => {
  return (
    <AbsoluteFill>
      <FontStyles />
      <ScribbleDefs />
      <Sequence from={0} durationInFrames={120}>
        <Demo1HostHook />
      </Sequence>
      <Sequence from={120} durationInFrames={120}>
        <Demo2StickComic />
      </Sequence>
      <Sequence from={240} durationInFrames={120}>
        <Demo3DataArchival />
      </Sequence>
      <Sequence from={360} durationInFrames={120}>
        <Demo4QuoteHighlight />
      </Sequence>
      <Sequence from={480} durationInFrames={120}>
        <Demo5SplitCompare />
      </Sequence>
      <Sequence from={600} durationInFrames={120}>
        <Demo6ChalkTwist />
      </Sequence>
    </AbsoluteFill>
  );
};
