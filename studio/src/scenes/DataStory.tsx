import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { ArchivalPortrait, PaperNote, SectionHeadline } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE, THEMES } from "../theme";
import { AlignedBeat, OutfitId, ThemeId } from "../types";

export const DataStory: React.FC<{
  beat: AlignedBeat;
  theme: ThemeId;
  outfit: OutfitId;
  mouthOpen: number;
}> = ({ beat, theme, outfit, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const th = THEMES[theme] || THEMES["mind-lab"];
  const isCutaway = beat.shot === "cutaway";
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 165 } });
  const barProg = interpolate(frame, [10, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const props = beat.sceneProps || {};
  const variant = props.variant || "jam_study_bars";

  const renderChart = () => {
    // 0. Zero-Hardcode Generic Paper Zine Bar Chart (for all 252 episodes via sceneProps.bars)
    if (Array.isArray(props.bars) && props.bars.length > 0) {
      const maxVal = Number(props.maxValue || 100);
      const toneColor = (t?: string) =>
        t === "red" || t === "coral"
          ? PALETTE.sketchRed
          : t === "gold" || t === "mustard"
          ? PALETTE.mustard
          : t === "sage" || t === "green"
          ? PALETTE.sage
          : PALETTE.teal;

      return (
        <div style={{ width: "100%", marginTop: props.photo ? 18 : 6, fontFamily: FONT_FAMILY }}>
          {(props.chartTitle || props.title) && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                marginBottom: 16,
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 800, color: th.secondary, lineHeight: 1.25 }}>
                {props.chartTitle || props.title}
              </div>
              {props.sampleBadge && (
                <div
                  style={{
                    flexShrink: 0,
                    padding: "4px 12px",
                    backgroundColor: "#FAF0D7",
                    border: `2px solid ${PALETTE.ink}`,
                    borderRadius: 6,
                    fontSize: 16,
                    fontWeight: 800,
                    color: PALETTE.ink,
                  }}
                >
                  {props.sampleBadge}
                </div>
              )}
            </div>
          )}

          {props.heroStat && (
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 16,
                marginBottom: 18,
                padding: "12px 18px",
                backgroundColor: "#FAF4E6",
                border: `2.4px dashed ${PALETTE.sketchRed}`,
                borderRadius: 8,
              }}
            >
              <span
                style={{
                  fontSize: 54,
                  fontWeight: 800,
                  color: PALETTE.sketchRed,
                  lineHeight: 1,
                }}
              >
                {props.heroStat}
              </span>
              {props.heroLabel && (
                <span style={{ fontSize: 21, fontWeight: 700, color: PALETTE.ink, lineHeight: 1.25 }}>
                  {props.heroLabel}
                </span>
              )}
            </div>
          )}

          {props.bars.map(
            (
              b: { label: string; value: number; valueText?: string; tone?: string },
              idx: number
            ) => {
              const barColor = toneColor(b.tone);
              const pct = Math.max(5, Math.min(100, (Number(b.value || 0) / maxVal) * 100));
              return (
                <div key={idx} style={{ marginBottom: 18 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      fontSize: 22,
                      fontWeight: 800,
                      marginBottom: 7,
                      gap: 12,
                    }}
                  >
                    <span style={{ color: PALETTE.ink, lineHeight: 1.2 }}>{b.label}</span>
                    <span style={{ color: barColor, flexShrink: 0 }}>
                      {b.valueText || `${b.value}%`}
                    </span>
                  </div>
                  <div
                    style={{
                      height: 36,
                      backgroundColor: "#E4DDD0",
                      border: `2.6px solid ${PALETTE.ink}`,
                      borderRadius: 7,
                      overflow: "hidden",
                      position: "relative",
                    }}
                  >
                    <div
                      style={{
                        width: `${pct * barProg}%`,
                        height: "100%",
                        backgroundColor: barColor,
                        backgroundImage:
                          "repeating-linear-gradient(-45deg, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.16) 6px, transparent 6px, transparent 14px)",
                      }}
                    />
                  </div>
                </div>
              );
            }
          )}

          {props.source && (
            <div
              style={{
                marginTop: 10,
                paddingTop: 10,
                paddingRight: 165,
                borderTop: "1.8px dashed #C7BEAD",
                fontSize: 17,
                fontWeight: 700,
                color: PALETTE.inkSoft,
                lineHeight: 1.3,
              }}
            >
              Nguồn: {props.source}
            </div>
          )}
        </div>
      );
    }

    // Tập 08: Iyengar & Lepper (2000) Jam Study — 24 jams (3% buy) vs 6 jams (30% buy = 10x!)
    if (variant === "jam_study_bars") {
      return (
        <div style={{ width: "100%", marginTop: 24, fontFamily: FONT_FAMILY }}>
          <div style={{ fontSize: 23, fontWeight: 800, color: th.secondary, marginBottom: 16 }}>
            THÍ NGHIỆM QUẦY MỨT — IYENGAR & LEPPER (2000)
          </div>

          {/* Bar 1: 24 flavors */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, fontWeight: 800, marginBottom: 8 }}>
              <span style={{ color: PALETTE.ink }}>Quầy 24 vị mứt (60% ghé thử) → Chốt mua</span>
              <span style={{ color: PALETTE.sketchRed }}>3%</span>
            </div>
            <div style={{ height: 34, backgroundColor: "#E4DDD0", border: `2.4px solid ${PALETTE.ink}`, borderRadius: 6, overflow: "hidden" }}>
              <div style={{ width: `${Math.max(4, 3 * 2.6 * barProg)}%`, height: "100%", backgroundColor: PALETTE.sketchRed }} />
            </div>
          </div>

          {/* Bar 2: 6 flavors */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, fontWeight: 800, marginBottom: 8 }}>
              <span style={{ color: PALETTE.ink }}>Quầy 6 vị mứt (40% ghé thử) → Chốt mua</span>
              <span style={{ color: PALETTE.teal }}>30% (GẤP 10×!)</span>
            </div>
            <div style={{ height: 34, backgroundColor: "#E4DDD0", border: `2.4px solid ${PALETTE.ink}`, borderRadius: 6, overflow: "hidden" }}>
              <div style={{ width: `${78 * barProg}%`, height: "100%", backgroundColor: PALETTE.teal }} />
            </div>
          </div>
        </div>
      );
    }

    // Tập 09: Ferster & Skinner (1957) Cumulative Record (Variable Ratio steep unbroken line vs Fixed Ratio staircase)
    if (variant === "skinner_vr_curve") {
      const drawLen = interpolate(frame, [8, 52], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return (
        <div style={{ width: "100%", marginTop: 20, fontFamily: FONT_FAMILY }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: th.secondary, marginBottom: 10 }}>
            BIỂU ĐỒ TẦN SUẤT MỔ NÚT — FERSTER & SKINNER (1957)
          </div>
          <svg width="840" height="205" viewBox="0 0 840 205" style={{ display: "block" }}>
            <rect x="0" y="0" width="840" height="205" rx="8" fill="#F4EEE1" stroke={PALETTE.ink} strokeWidth="2.4" />
            {/* Grid lines */}
            {[45, 95, 145].map((y) => (
              <line key={y} x1="56" y1={y} x2="810" y2={y} stroke="#D4CBB8" strokeDasharray="5 5" strokeWidth="1.5" />
            ))}
            {/* Axes */}
            <line x1="56" y1="172" x2="810" y2="172" stroke={PALETTE.ink} strokeWidth="2.8" />
            <line x1="56" y1="20" x2="56" y2="172" stroke={PALETTE.ink} strokeWidth="2.8" />

            {/* Fixed Ratio staircase (pauses after reward) */}
            <path
              d="M 56 172 L 170 156 L 240 156 L 340 132 L 420 132 L 520 110 L 605 110 L 710 92 L 790 92"
              fill="none"
              stroke={PALETTE.teal}
              strokeWidth="5"
              strokeDasharray="1000"
              strokeDashoffset={1000 * (1 - drawLen)}
            />
            {/* Variable Ratio steep relentless rocket curve */}
            <path
              d="M 56 172 L 180 135 L 310 98 L 450 62 L 600 34 L 785 22"
              fill="none"
              stroke={PALETTE.sketchRed}
              strokeWidth="6.5"
              strokeDasharray="1000"
              strokeDashoffset={1000 * (1 - drawLen)}
            />
            {/* Labels */}
            <rect x="448" y="22" width="352" height="32" rx="6" fill={PALETTE.sketchRed} />
            <text x="624" y="43" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="16" fontWeight="800">
              Thưởng bất định (VR): Mổ điên cuồng không nghỉ!
            </text>
            <rect x="488" y="122" width="312" height="30" rx="6" fill={PALETTE.teal} />
            <text x="644" y="142" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">
              Thưởng cố định (FR): Ăn xong là dừng
            </text>
            <text x="430" y="195" textAnchor="middle" fill={PALETTE.inkSoft} fontFamily={FONT_FAMILY} fontSize="15" fontWeight="700">
              Thời gian thí nghiệm (cắt thức ăn vẫn mổ tiếp &gt; 10.000 lần!)
            </text>
          </svg>
        </div>
      );
    }

    // Tập 10: Jordan, Monin, Dweck et al. (2011) Stanford Study — Estimated vs Actual Negative Emotions
    return (
      <div style={{ width: "100%", marginTop: 18, fontFamily: FONT_FAMILY }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: th.secondary, marginBottom: 14 }}>
          NGHIÊN CỨU ĐH STANFORD — JORDAN, MONIN, DWECK & CS. (2011)
        </div>

        {/* Pair 1: Cô đơn */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 800, marginBottom: 6 }}>
            <span style={{ color: PALETTE.ink }}>Cảm thấy cô đơn (Đoán vs Thực tế)</span>
            <span style={{ color: PALETTE.sketchRed }}>Đoán 38% · Thực tế 56%</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ height: 22, backgroundColor: "#E4DDD0", border: `2px solid ${PALETTE.ink}`, borderRadius: 5, overflow: "hidden" }}>
              <div style={{ width: `${38 * barProg}%`, height: "100%", backgroundColor: PALETTE.teal }} />
            </div>
            <div style={{ height: 22, backgroundColor: "#E4DDD0", border: `2px solid ${PALETTE.ink}`, borderRadius: 5, overflow: "hidden" }}>
              <div style={{ width: `${56 * barProg}%`, height: "100%", backgroundColor: PALETTE.sketchRed }} />
            </div>
          </div>
        </div>

        {/* Pair 2: Buồn bã / suy sụp */}
        <div style={{ marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 800, marginBottom: 6 }}>
            <span style={{ color: PALETTE.ink }}>Từng thấy suy sụp / chán nản (2 tuần qua)</span>
            <span style={{ color: PALETTE.sketchRed }}>Đoán 52% · Thực tế 78%</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ height: 22, backgroundColor: "#E4DDD0", border: `2px solid ${PALETTE.ink}`, borderRadius: 5, overflow: "hidden" }}>
              <div style={{ width: `${52 * barProg}%`, height: "100%", backgroundColor: PALETTE.teal }} />
            </div>
            <div style={{ height: 22, backgroundColor: "#E4DDD0", border: `2px solid ${PALETTE.ink}`, borderRadius: 5, overflow: "hidden" }}>
              <div style={{ width: `${78 * barProg}%`, height: "100%", backgroundColor: PALETTE.sketchRed }} />
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        position: "absolute",
        top: 188,
        left: 0,
        right: 0,
        bottom: 520,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <SectionHeadline headline={beat.headline} accentColor={PALETTE.sketchRed} />

      <div
        style={{
          marginTop: isCutaway ? 74 : 42,
          width: 960,
          transform: `translateY(${(1 - enter) * 24}px)`,
          opacity: enter,
        }}
      >
        <PaperNote
          topRuleColor={PALETTE.sketchRed}
          pinStyle="tape"
          rotateDeg={-0.6}
          style={{
            padding: "32px 42px 28px 42px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {props.photo && (
            <ArchivalPortrait
              src={props.photo}
              caption={props.photoCaption}
              objectPosition={props.photoPos || "center center"}
              width={isCutaway ? 400 : 320}
              height={isCutaway ? 320 : 260}
              rotateDeg={-1.4}
              pin="pin"
            />
          )}

          {renderChart()}

          {props.metricLabel && (
            <div
              style={{
                width: "100%",
                marginTop: 14,
                fontFamily: FONT_FAMILY,
                fontSize: 19,
                fontWeight: 600,
                color: PALETTE.inkSoft,
                lineHeight: 1.38,
              }}
            >
              {props.metricLabel}
            </div>
          )}
        </PaperNote>
      </div>

      {/* Cutaway corner PiP Bull OR Standard Bull below */}
      {isCutaway ? (
        <div style={{ position: "absolute", right: 54, bottom: -18, zIndex: 32 }}>
          <BullHost
            mood={beat.mood}
            pose={beat.pose}
            prop="none"
            outfit={outfit}
            lookAt={beat.lookAt}
            mouthOpen={mouthOpen}
            pip
          />
        </div>
      ) : (
        <div style={{ marginTop: 16 }}>
          <BullHost
            mood={beat.mood}
            pose={beat.pose}
            prop={beat.prop}
            outfit={outfit}
            lookAt={beat.lookAt}
            mouthOpen={mouthOpen}
            scale={0.95}
          />
        </div>
      )}
    </div>
  );
};
