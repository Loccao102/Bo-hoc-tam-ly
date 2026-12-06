import React from "react";
import {
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT_FAMILY, PALETTE } from "../theme";
import { AlignedBeat } from "../types";
import { V3_COLORS } from "./EditorialChrome";

interface SceneProps {
  beat: AlignedBeat;
  isPortrait: boolean;
}

const ProvenancePill: React.FC<{ label?: string; source?: string; dark?: boolean }> = ({
  label,
  source,
  dark = false,
}) => {
  if (!label && !source) return null;
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        marginTop: 14,
        padding: "8px 14px",
        borderRadius: 8,
        background: dark ? "rgba(255,255,255,0.08)" : "rgba(27,26,24,0.06)",
        fontFamily: FONT_FAMILY,
        fontSize: 16,
        fontWeight: 700,
        color: dark ? "#D5D2C8" : V3_COLORS.inkMuted,
      }}
    >
      {label && (
        <span style={{ color: dark ? V3_COLORS.highlight : V3_COLORS.teal }}>
          ● {label}
        </span>
      )}
      {source && <span>Nguồn: {source}</span>}
    </div>
  );
};

/* ============================================================================
 * 1. CHAPTER COVER V3 — Full-bleed editorial zine chapter card
 * ==========================================================================*/
export const ChapterCoverV3: React.FC<SceneProps> = ({ beat, isPortrait }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = beat.sceneProps || {};
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const num = String(p.chapterNumber ?? 1).padStart(2, "0");
  const photo = p.photo ? staticFile(p.photo) : null;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: V3_COLORS.paperCard,
        border: `4px solid ${V3_COLORS.ink}`,
        borderRadius: 18,
        boxShadow: "14px 18px 0 rgba(27,26,24,0.14)",
        overflow: "hidden",
        display: "flex",
        flexDirection: isPortrait ? "column" : "row",
        alignItems: "center",
        padding: isPortrait ? "44px 36px" : "56px 72px",
        gap: isPortrait ? 32 : 54,
        transform: `translateY(${(1 - enter) * 28}px)`,
      }}
    >
      {/* Giant watermark numeral */}
      <div
        style={{
          position: "absolute",
          right: isPortrait ? 20 : 48,
          top: isPortrait ? -10 : -28,
          fontFamily: FONT_FAMILY,
          fontSize: isPortrait ? 210 : 320,
          fontWeight: 900,
          color: "rgba(27,26,24,0.055)",
          lineHeight: 1,
          pointerEvents: "none",
        }}
      >
        {num}
      </div>

      <div style={{ flex: 1.2, zIndex: 2 }}>
        <div
          style={{
            display: "inline-block",
            padding: "8px 18px",
            borderRadius: 8,
            background: V3_COLORS.red,
            color: "#FFF",
            fontFamily: FONT_FAMILY,
            fontSize: isPortrait ? 22 : 24,
            fontWeight: 900,
            letterSpacing: 2.2,
          }}
        >
          CHƯƠNG {num} · {p.chapterTag || "THÍ NGHIỆM KINH ĐIỂN"}
        </div>
        <div
          style={{
            marginTop: 22,
            fontFamily: FONT_FAMILY,
            fontSize: isPortrait ? 58 : 74,
            fontWeight: 900,
            color: V3_COLORS.ink,
            lineHeight: 1.08,
          }}
        >
          {beat.headline}
        </div>
        {p.subtitle && (
          <div
            style={{
              marginTop: 20,
              fontFamily: FONT_FAMILY,
              fontSize: isPortrait ? 28 : 30,
              fontWeight: 600,
              color: V3_COLORS.inkMuted,
              lineHeight: 1.35,
            }}
          >
            {p.subtitle}
          </div>
        )}
      </div>

      {photo && (
        <div
          style={{
            flex: 0.9,
            width: isPortrait ? "100%" : undefined,
            position: "relative",
            background: "#FFF",
            padding: "16px 16px 44px",
            border: `3.5px solid ${V3_COLORS.ink}`,
            boxShadow: "10px 12px 0 rgba(27,26,24,0.16)",
            transform: `rotate(${isPortrait ? -1.5 : 2.2}deg) scale(${0.94 + 0.06 * enter})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -14,
              left: "50%",
              width: 110,
              height: 28,
              transform: "translateX(-50%) rotate(-3deg)",
              background: PALETTE.tape,
            }}
          />
          <Img
            src={photo}
            style={{
              width: "100%",
              height: isPortrait ? 400 : 410,
              objectFit: "contain",
              background: "#F5F2EA",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 10,
              left: 16,
              right: 16,
              textAlign: "center",
              fontFamily: FONT_FAMILY,
              fontSize: 18,
              fontWeight: 800,
              color: V3_COLORS.ink,
            }}
          >
            {p.photoCaption || p.source || "Tư liệu thí nghiệm"}
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. EXPERIMENT STAGE V3 — Animated Psychology Experiment Visualizers (JSON!)
 *    Presets: asch_conformity | dial_escalation | network_echo | loop_cycle
 * ==========================================================================*/
export const ExperimentStageV3: React.FC<SceneProps> = ({ beat, isPortrait }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = beat.sceneProps || {};
  const preset = p.preset || "asch_conformity";
  const phase = p.phase || "pressure";
  const prog = interpolate(frame, [0, Math.max(24, beat.durationFrames * 0.72)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (preset === "asch_conformity") {
    const isSetup = phase === "setup";
    const isAlly = phase === "ally_break";
    const activeConfederates = isSetup
      ? 0
      : Math.min(7, Math.floor(prog * 8.2));
    const pressurePct = isSetup
      ? 8
      : isAlly
      ? Math.round(interpolate(prog, [0, 0.4, 0.85], [96, 96, 15], { extrapolateRight: "clamp" }))
      : Math.round(interpolate(prog, [0, 0.85], [12, 96], { extrapolateRight: "clamp" }));

    const lineDraw = spring({ frame, fps, config: { damping: 16, stiffness: 100 } });

    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: V3_COLORS.paperCard,
          border: `4px solid ${V3_COLORS.ink}`,
          borderRadius: 18,
          boxShadow: "12px 16px 0 rgba(27,26,24,0.13)",
          padding: isPortrait ? "26px 26px 22px" : "30px 42px 24px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Top Experiment Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: isPortrait ? 22 : 24,
              fontWeight: 900,
              color: V3_COLORS.teal,
              letterSpacing: 1.5,
            }}
          >
            {p.stageTitle || "MÔ PHỎNG THÍ NGHIỆM ĐƯỜNG KẺ · ASCH (1951)"}
          </div>
          <div
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              background: isAlly ? V3_COLORS.teal : V3_COLORS.red,
              color: "#FFF",
              fontFamily: FONT_FAMILY,
              fontSize: isPortrait ? 18 : 20,
              fontWeight: 900,
            }}
          >
            {isSetup ? "LƯỢT TỰ TRẢ LỜI" : isAlly ? "CÓ 1 ĐỒNG MINH PHẢN BIỆN" : `ÁP LỰC NHÓM: ${pressurePct}%`}
          </div>
        </div>

        {/* Main Interactive Stage */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: isPortrait ? "column" : "row",
            alignItems: "center",
            justifyContent: "space-around",
            gap: isPortrait ? 22 : 36,
            marginTop: 14,
          }}
        >
          {/* Left/Top: Animated Asch Line Cards */}
          <div
            style={{
              display: "flex",
              gap: isPortrait ? 18 : 24,
              alignItems: "center",
              justifyContent: "center",
              width: isPortrait ? "100%" : "46%",
            }}
          >
            {/* Reference Card X */}
            <div
              style={{
                flex: 0.75,
                height: isPortrait ? 310 : 340,
                background: "#FFFFFF",
                border: `4px solid ${V3_COLORS.ink}`,
                borderRadius: 12,
                boxShadow: "6px 8px 0 rgba(27,26,24,0.12)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
                paddingBottom: 22,
                position: "relative",
              }}
            >
              <div style={{ position: "absolute", top: 14, fontFamily: FONT_FAMILY, fontSize: 18, fontWeight: 900, color: V3_COLORS.inkMuted }}>
                VẠCH CHUẨN
              </div>
              <div
                style={{
                  width: 14,
                  height: `${150 * lineDraw}px`,
                  background: V3_COLORS.ink,
                  borderRadius: 4,
                }}
              />
              <div style={{ marginTop: 14, fontFamily: FONT_FAMILY, fontSize: 28, fontWeight: 900, color: V3_COLORS.ink }}>
                X
              </div>
            </div>

            {/* Comparison Card A, B, C */}
            <div
              style={{
                flex: 1.45,
                height: isPortrait ? 310 : 340,
                background: "#FFFFFF",
                border: `4px solid ${V3_COLORS.ink}`,
                borderRadius: 12,
                boxShadow: "6px 8px 0 rgba(27,26,24,0.12)",
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-evenly",
                paddingBottom: 22,
                position: "relative",
              }}
            >
              <div style={{ position: "absolute", top: 14, fontFamily: FONT_FAMILY, fontSize: 18, fontWeight: 900, color: V3_COLORS.inkMuted }}>
                CHỌN VẠCH BẰNG X
              </div>
              {[
                { label: "A", h: 106, isCrowdWrong: !isSetup && !isAlly, isTrue: false },
                { label: "B", h: 192, isCrowdWrong: false, isTrue: false },
                { label: "C", h: 150, isCrowdWrong: false, isTrue: true },
              ].map((bar) => {
                const col = bar.isCrowdWrong
                  ? V3_COLORS.red
                  : bar.isTrue
                  ? V3_COLORS.teal
                  : V3_COLORS.ink;
                return (
                  <div key={bar.label} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    {bar.isTrue && (
                      <div
                        style={{
                          marginBottom: 8,
                          padding: "3px 10px",
                          borderRadius: 6,
                          background: V3_COLORS.teal,
                          color: "#FFF",
                          fontFamily: FONT_FAMILY,
                          fontSize: 15,
                          fontWeight: 900,
                        }}
                      >
                        ĐÚNG
                      </div>
                    )}
                    {bar.isCrowdWrong && activeConfederates >= 3 && (
                      <div
                        style={{
                          marginBottom: 8,
                          padding: "3px 10px",
                          borderRadius: 6,
                          background: V3_COLORS.red,
                          color: "#FFF",
                          fontFamily: FONT_FAMILY,
                          fontSize: 15,
                          fontWeight: 900,
                        }}
                      >
                        ĐÁM ĐÔNG CHỌN!
                      </div>
                    )}
                    <div
                      style={{
                        width: 16,
                        height: `${bar.h * lineDraw}px`,
                        background: col,
                        borderRadius: 4,
                      }}
                    />
                    <div style={{ marginTop: 14, fontFamily: FONT_FAMILY, fontSize: 28, fontWeight: 900, color: col }}>
                      {bar.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right/Bottom: 7 Confederates + 1 Lone Subject Pressure Board */}
          <div
            style={{
              width: isPortrait ? "100%" : "50%",
              background: "#F3ECE0",
              border: `3px solid ${V3_COLORS.ink}`,
              borderRadius: 14,
              padding: isPortrait ? "20px 18px" : "24px 26px",
            }}
          >
            <div style={{ fontFamily: FONT_FAMILY, fontSize: 20, fontWeight: 900, color: V3_COLORS.ink, marginBottom: 16 }}>
              {isSetup
                ? "TRẢ LỜI MỘT MÌNH: TỶ LỆ SAI < 1%"
                : isAlly
                ? "CHỈ CẦN 1 NGƯỜI DÁM NÓI THẬT → SỨC ÉP VỠ TAN"
                : "7 DIỄN VIÊN ĐỒNG THANH ĐỌC SAI ĐÁP ÁN"}
            </div>

            {/* 8 Seats Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
              {Array.from({ length: 8 }).map((_, idx) => {
                const isSubject = idx === 7;
                const isRebel = isAlly && idx === 3;
                const lit = !isSubject && idx < activeConfederates;
                const bg = isSubject
                  ? "#FFF9E6"
                  : isRebel
                  ? "#D8F0EC"
                  : lit
                  ? "#FCE0DC"
                  : "#FCFBF7";
                const border = isSubject
                  ? V3_COLORS.gold
                  : isRebel
                  ? V3_COLORS.teal
                  : lit
                  ? V3_COLORS.red
                  : "#C7BFB0";
                const choiceText = isSubject
                  ? isSetup
                    ? "C ✓"
                    : isAlly
                    ? "C ✓"
                    : prog > 0.65
                    ? "A?!"
                    : "C...?"
                  : isRebel
                  ? "C!"
                  : lit
                  ? "A!"
                  : "···";
                return (
                  <div
                    key={idx}
                    style={{
                      padding: "10px 8px",
                      borderRadius: 10,
                      background: bg,
                      border: `3px solid ${border}`,
                      textAlign: "center",
                      transform: lit || isSubject || isRebel ? "scale(1.03)" : "scale(0.97)",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: FONT_FAMILY,
                        fontSize: 13,
                        fontWeight: 800,
                        color: V3_COLORS.inkMuted,
                      }}
                    >
                      {isSubject ? "BẠN (#8)" : isRebel ? "ĐỒNG MINH" : `NGƯỜI #${idx + 1}`}
                    </div>
                    <div
                      style={{
                        marginTop: 4,
                        fontFamily: FONT_FAMILY,
                        fontSize: 28,
                        fontWeight: 900,
                        color: isRebel
                          ? V3_COLORS.teal
                          : isSubject
                          ? V3_COLORS.ink
                          : lit
                          ? V3_COLORS.red
                          : "#A59E90",
                      }}
                    >
                      {choiceText}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Animated Pressure / Error Meter */}
            <div style={{ marginTop: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_FAMILY, fontSize: 18, fontWeight: 900, marginBottom: 6 }}>
                <span style={{ color: V3_COLORS.ink }}>
                  {isAlly ? "TỶ LỆ HÙA THEO ĐÁP ÁN SAI" : "MỨC ÁP LỰC ĐỒNG THUẬN"}
                </span>
                <span style={{ color: isAlly ? V3_COLORS.teal : V3_COLORS.red }}>
                  {isAlly ? "36.8% → 5.5% (-85%)" : `${pressurePct}%`}
                </span>
              </div>
              <div style={{ height: 22, background: "#E2DACB", border: `2.5px solid ${V3_COLORS.ink}`, borderRadius: 999, overflow: "hidden" }}>
                <div
                  style={{
                    width: `${pressurePct}%`,
                    height: "100%",
                    background: isAlly ? V3_COLORS.teal : V3_COLORS.red,
                    borderRadius: 999,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <ProvenancePill
          label={p.provenance || "Mô phỏng cơ chế thí nghiệm · không phải footage gốc"}
          source={p.source || "Asch, S. E. (1956), Psychological Monographs, 70(9)"}
        />
      </div>
    );
  }

  // Fallback generic loop_cycle / dial / network visualizer driven purely by JSON
  const nodes: string[] = p.nodes || ["TÍN HIỆU", "ÁP LỰC", "NGHI NGỜ", "ĐỒNG THUẬN"];
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: V3_COLORS.paperCard,
        border: `4px solid ${V3_COLORS.ink}`,
        borderRadius: 18,
        padding: 36,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ fontFamily: FONT_FAMILY, fontSize: 24, fontWeight: 900, color: V3_COLORS.teal }}>
        {p.stageTitle || "CƠ CHẾ TÂM LÝ"}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: isPortrait ? "1fr 1fr" : `repeat(${Math.min(4, nodes.length)}, 1fr)`, gap: 18 }}>
        {nodes.map((nd, i) => {
          const active = Math.floor(prog * nodes.length) >= i;
          return (
            <div
              key={nd}
              style={{
                padding: 24,
                borderRadius: 14,
                background: active ? "#FFF6DC" : "#F3ECE0",
                border: `3.5px solid ${active ? V3_COLORS.red : V3_COLORS.ink}`,
                textAlign: "center",
              }}
            >
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 20, fontWeight: 900, color: V3_COLORS.red }}>0{i + 1}</div>
              <div style={{ marginTop: 10, fontFamily: FONT_FAMILY, fontSize: 28, fontWeight: 900, color: V3_COLORS.ink }}>{nd}</div>
            </div>
          );
        })}
      </div>
      <ProvenancePill label={p.provenance || "Sơ đồ mô phỏng"} source={p.source} />
    </div>
  );
};

/* ============================================================================
 * 3. METRIC CHART V3 — Massive Mobile-Legible Animated Data Charts (JSON!)
 * ==========================================================================*/
export const MetricChartV3: React.FC<SceneProps> = ({ beat, isPortrait }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = beat.sceneProps || {};
  const barProg = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 18, stiffness: 80 } });
  const bars: { label: string; value: number; valueText: string; sub?: string; tone?: string }[] =
    p.bars || [
      { label: "Trả lời một mình", value: 1, valueText: "< 1%", tone: "teal" },
      { label: "Hùa sai ít nhất 1 lần", value: 75, valueText: "75%", tone: "red" },
    ];
  const maxVal = Number(p.maxValue || 100);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: V3_COLORS.paperCard,
        border: `4px solid ${V3_COLORS.ink}`,
        borderRadius: 18,
        boxShadow: "12px 16px 0 rgba(27,26,24,0.13)",
        padding: isPortrait ? "30px 28px 24px" : "36px 48px 26px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: isPortrait ? 22 : 24, fontWeight: 900, color: V3_COLORS.teal, letterSpacing: 1.4 }}>
            {p.title || "SỐ LIỆU THÍ NGHIỆM"}
          </div>
          {p.sampleBadge && (
            <div style={{ padding: "6px 14px", borderRadius: 8, background: V3_COLORS.ink, color: "#FFF", fontFamily: FONT_FAMILY, fontSize: 18, fontWeight: 800 }}>
              {p.sampleBadge}
            </div>
          )}
        </div>
        {p.heroStat && (
          <div style={{ marginTop: 14, display: "flex", alignItems: "baseline", gap: 18 }}>
            <span style={{ fontFamily: FONT_FAMILY, fontSize: isPortrait ? 110 : 122, fontWeight: 900, color: V3_COLORS.red, lineHeight: 0.95 }}>
              {p.heroStat}
            </span>
            <span style={{ fontFamily: FONT_FAMILY, fontSize: isPortrait ? 28 : 32, fontWeight: 800, color: V3_COLORS.ink, lineHeight: 1.2 }}>
              {p.heroLabel || ""}
            </span>
          </div>
        )}
      </div>

      {/* Big readable bars */}
      <div style={{ display: "flex", flexDirection: "column", gap: isPortrait ? 26 : 24, margin: "18px 0" }}>
        {bars.map((b, i) => {
          const fillCol =
            b.tone === "red"
              ? V3_COLORS.red
              : b.tone === "gold"
              ? V3_COLORS.gold
              : V3_COLORS.teal;
          const pct = Math.max(4, Math.min(100, (b.value / maxVal) * 100));
          return (
            <div key={`${b.label}-${i}`}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 16, marginBottom: 10 }}>
                <span style={{ fontFamily: FONT_FAMILY, fontSize: isPortrait ? 30 : 32, fontWeight: 800, color: V3_COLORS.ink }}>
                  {b.label}
                </span>
                <span style={{ fontFamily: FONT_FAMILY, fontSize: isPortrait ? 40 : 44, fontWeight: 900, color: fillCol }}>
                  {b.valueText}
                </span>
              </div>
              <div
                style={{
                  height: isPortrait ? 48 : 50,
                  background: "#E7DFD1",
                  border: `3px solid ${V3_COLORS.ink}`,
                  borderRadius: 10,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${pct * barProg}%`,
                    height: "100%",
                    background: fillCol,
                  }}
                />
              </div>
              {b.sub && (
                <div style={{ marginTop: 6, fontFamily: FONT_FAMILY, fontSize: 20, fontWeight: 600, color: V3_COLORS.inkMuted }}>
                  {b.sub}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ProvenancePill
        label={p.provenance || "Số liệu trích trực tiếp từ nghiên cứu gốc"}
        source={p.source}
      />
    </div>
  );
};

/* ============================================================================
 * 4. PAPER HIGHLIGHT V3 — Academic Excerpt + Sweeping Yellow Highlighter Ink
 * ==========================================================================*/
export const PaperHighlightV3: React.FC<SceneProps> = ({ beat, isPortrait }) => {
  const frame = useCurrentFrame();
  const p = beat.sceneProps || {};
  const prog = interpolate(frame, [8, Math.max(24, beat.durationFrames * 0.7)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const excerpt: string = p.excerpt || beat.say;
  const highlights: string[] = p.highlights || [];
  const photo = p.photo ? staticFile(p.photo) : null;

  const renderHighlighted = () => {
    if (!highlights.length) return excerpt;
    let segments: { text: string; hi: boolean; order: number }[] = [
      { text: excerpt, hi: false, order: -1 },
    ];
    highlights.forEach((phrase, hIdx) => {
      const next: typeof segments = [];
      for (const seg of segments) {
        if (seg.hi || !phrase) {
          next.push(seg);
          continue;
        }
        const parts = seg.text.split(phrase);
        parts.forEach((pt, pi) => {
          if (pt) next.push({ text: pt, hi: false, order: -1 });
          if (pi < parts.length - 1) next.push({ text: phrase, hi: true, order: hIdx });
        });
      }
      segments = next;
    });

    return segments.map((s, idx) => {
      if (!s.hi) return <span key={idx}>{s.text}</span>;
      const startP = (s.order / Math.max(1, highlights.length)) * 0.7;
      const sweep = interpolate(prog, [startP, startP + 0.3], [0, 100], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return (
        <span
          key={idx}
          style={{
            backgroundImage: `linear-gradient(120deg, ${V3_COLORS.highlight} 0%, ${V3_COLORS.highlight} 100%)`,
            backgroundRepeat: "no-repeat",
            backgroundSize: `${sweep}% 88%`,
            backgroundPosition: "0 85%",
            padding: "0 6px",
            borderRadius: 4,
            fontWeight: 900,
          }}
        >
          {s.text}
        </span>
      );
    });
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#FFFDF7",
        border: `4px solid ${V3_COLORS.ink}`,
        borderRadius: 16,
        boxShadow: "12px 16px 0 rgba(27,26,24,0.14)",
        padding: isPortrait ? "30px 28px 22px" : "36px 48px 24px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Journal Masthead */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `3px solid ${V3_COLORS.ink}`,
          paddingBottom: 14,
        }}
      >
        <div style={{ fontFamily: FONT_FAMILY, fontSize: isPortrait ? 20 : 22, fontWeight: 900, letterSpacing: 1.5, color: V3_COLORS.ink }}>
          {p.journal || "HỒ SƠ CÔNG TRÌNH KHOA HỌC"}
        </div>
        <div style={{ padding: "5px 14px", background: V3_COLORS.ink, color: "#FFF", fontFamily: FONT_FAMILY, fontSize: 19, fontWeight: 900 }}>
          {p.year || "1956"}
        </div>
      </div>

      {/* Main Content (Photo + Large Readable Excerpt) */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: isPortrait ? "column" : "row",
          alignItems: "center",
          gap: isPortrait ? 24 : 40,
          margin: "22px 0",
        }}
      >
        {photo && (
          <div
            style={{
              width: isPortrait ? "72%" : 390,
              flexShrink: 0,
              background: "#FFF",
              padding: "12px 12px 34px",
              border: `3px solid ${V3_COLORS.ink}`,
              boxShadow: "7px 9px 0 rgba(27,26,24,0.14)",
              transform: "rotate(-1.8deg)",
              position: "relative",
            }}
          >
            <Img
              src={photo}
              style={{
                width: "100%",
                height: isPortrait ? 290 : 320,
                objectFit: p.objectFit || "contain",
                background: "#F5F2EA",
              }}
            />
            <div style={{ position: "absolute", bottom: 8, left: 10, right: 10, textAlign: "center", fontFamily: FONT_FAMILY, fontSize: 16, fontWeight: 800, color: V3_COLORS.inkMuted }}>
              {p.photoCaption || p.author || ""}
            </div>
          </div>
        )}

        <div
          style={{
            flex: 1,
            fontFamily: FONT_FAMILY,
            fontSize: isPortrait ? 34 : 36,
            fontWeight: 700,
            color: V3_COLORS.ink,
            lineHeight: 1.44,
          }}
        >
          “{renderHighlighted()}”
          {p.author && (
            <div style={{ marginTop: 18, fontSize: 22, fontWeight: 800, color: V3_COLORS.teal }}>
              — {p.author}
            </div>
          )}
        </div>
      </div>

      <ProvenancePill label={p.provenance || "Trích lược bài báo gốc"} source={p.source} />
    </div>
  );
};

/* ============================================================================
 * 5. ARCHIVAL EVIDENCE V3 — Full-canvas archival photo/video + provenance bar
 * ==========================================================================*/
export const ArchivalEvidenceV3: React.FC<SceneProps> = ({ beat, isPortrait }) => {
  const frame = useCurrentFrame();
  const p = beat.sceneProps || {};
  const zoom = interpolate(frame, [0, Math.max(30, beat.durationFrames)], [1.0, 1.07], {
    extrapolateRight: "clamp",
  });
  const video = p.video ? staticFile(p.video) : null;
  const photo = p.photo ? staticFile(p.photo) : null;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: "#1B1A18",
        border: `4px solid ${V3_COLORS.ink}`,
        borderRadius: 18,
        overflow: "hidden",
        boxShadow: "12px 16px 0 rgba(27,26,24,0.18)",
      }}
    >
      {video ? (
        <OffthreadVideo
          src={video}
          startFrom={Math.round(Number(p.videoStartSec || 0) * 30)}
          endAt={p.videoEndSec ? Math.round(Number(p.videoEndSec) * 30) : undefined}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : photo ? (
        <Img
          src={photo}
          style={{
            width: "100%",
            height: "100%",
            objectFit: p.objectFit || "cover",
            objectPosition: p.photoPos || "center",
            transform: `scale(${zoom})`,
          }}
        />
      ) : null}

      {/* Top-left Provenance Badge */}
      <div
        style={{
          position: "absolute",
          top: 22,
          left: 24,
          padding: "8px 16px",
          borderRadius: 8,
          background: "rgba(22,24,29,0.88)",
          border: `2px solid ${V3_COLORS.highlight}`,
          color: V3_COLORS.highlight,
          fontFamily: FONT_FAMILY,
          fontSize: 18,
          fontWeight: 900,
          letterSpacing: 1.4,
        }}
      >
        {p.provenance || "TƯ LIỆU LƯU TRỮ"}
      </div>

      {/* Bottom caption bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: isPortrait ? "24px 26px" : "24px 36px",
          background: "linear-gradient(to top, rgba(16,18,22,0.94) 55%, transparent)",
          color: "#FFF",
          fontFamily: FONT_FAMILY,
        }}
      >
        <div style={{ fontSize: isPortrait ? 30 : 32, fontWeight: 900, lineHeight: 1.2 }}>
          {p.photoCaption || p.videoCaption || beat.headline}
        </div>
        {(p.credit || p.source) && (
          <div style={{ marginTop: 6, fontSize: 18, color: "#D2CEC4", fontWeight: 600 }}>
            {p.credit || p.source}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. SUMMARY BOARD V3 & SPLIT COMPARE V3 & EDITORIAL CARD V3
 * ==========================================================================*/
export const SummaryBoardV3: React.FC<SceneProps> = ({ beat, isPortrait }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = beat.sceneProps || {};
  const items: { num?: string; heading: string; detail: string; tone?: string }[] =
    p.items || [
      { num: "01", heading: "NHẬN DIỆN", detail: "Đám đông đồng thuận không đồng nghĩa sự thật." },
      { num: "02", heading: "PHÁ VỠ", detail: "Chỉ cần 1 tiếng nói độc lập, áp lực sụp đổ 85%." },
      { num: "03", heading: "GIỮ VỮNG", detail: "Viết ra nhận định của bạn trước khi nghe số đông." },
    ];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: V3_COLORS.paperCard,
        border: `4px solid ${V3_COLORS.ink}`,
        borderRadius: 18,
        boxShadow: "12px 16px 0 rgba(27,26,24,0.13)",
        padding: isPortrait ? "30px 26px" : "36px 46px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ fontFamily: FONT_FAMILY, fontSize: isPortrait ? 24 : 26, fontWeight: 900, color: V3_COLORS.red, letterSpacing: 1.6 }}>
        {p.title || "BÀI HỌC CỐT LÕI"}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: isPortrait ? "1fr" : `repeat(${Math.min(3, items.length)}, 1fr)`,
          gap: 20,
          margin: "18px 0",
          flex: 1,
          alignItems: "stretch",
        }}
      >
        {items.map((it, i) => {
          const pop = spring({ frame: Math.max(0, frame - i * 8), fps, config: { damping: 16, stiffness: 120 } });
          const accent = it.tone === "red" ? V3_COLORS.red : it.tone === "gold" ? V3_COLORS.gold : V3_COLORS.teal;
          return (
            <div
              key={`${it.heading}-${i}`}
              style={{
                background: i % 2 === 0 ? "#FFF9EB" : "#EDF5F3",
                border: `3.5px solid ${V3_COLORS.ink}`,
                borderRadius: 14,
                padding: isPortrait ? "20px 22px" : "26px 24px",
                transform: `translateY(${(1 - pop) * 26}px)`,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 900, color: accent }}>
                {it.num || `0${i + 1}`} · {it.heading}
              </div>
              <div style={{ marginTop: 10, fontFamily: FONT_FAMILY, fontSize: isPortrait ? 26 : 25, fontWeight: 700, color: V3_COLORS.ink, lineHeight: 1.32 }}>
                {it.detail}
              </div>
            </div>
          );
        })}
      </div>
      <ProvenancePill label={p.provenance} source={p.source} />
    </div>
  );
};

export const EditorialCardV3: React.FC<SceneProps> = ({ beat, isPortrait }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = beat.sceneProps || {};
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 115 } });
  const dark = beat.shot === "focus_quote" || Boolean(beat.twistSilence);
  const bullets: string[] = p.bullets || [];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: dark ? V3_COLORS.darkCard : V3_COLORS.paperCard,
        border: `4px solid ${dark ? "rgba(255,255,255,0.2)" : V3_COLORS.ink}`,
        borderRadius: 18,
        boxShadow: dark ? "0 18px 40px rgba(0,0,0,0.4)" : "12px 16px 0 rgba(27,26,24,0.13)",
        padding: isPortrait ? "34px 28px" : "44px 56px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        transform: `translateY(${(1 - enter) * 20}px)`,
      }}
    >
      <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 900, color: dark ? V3_COLORS.highlight : V3_COLORS.red, letterSpacing: 1.8 }}>
        {beat.kicker || "ĐIỂM NHẤN TÂM LÝ"}
      </div>
      <div
        style={{
          marginTop: 18,
          fontFamily: FONT_FAMILY,
          fontSize: isPortrait ? 48 : 58,
          fontWeight: 900,
          color: dark ? V3_COLORS.darkText : V3_COLORS.ink,
          lineHeight: 1.14,
        }}
      >
        {p.quote || beat.headline}
      </div>
      {bullets.length > 0 && (
        <div style={{ marginTop: 28, display: "grid", gap: 14 }}>
          {bullets.map((b, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "14px 18px",
                borderRadius: 12,
                background: dark ? "rgba(255,255,255,0.07)" : "#F2EAE0",
                fontFamily: FONT_FAMILY,
                fontSize: isPortrait ? 26 : 27,
                fontWeight: 700,
                color: dark ? "#EFECE2" : V3_COLORS.ink,
              }}
            >
              <span style={{ width: 14, height: 14, borderRadius: 20, background: V3_COLORS.red, flexShrink: 0 }} />
              {b}
            </div>
          ))}
        </div>
      )}
      <ProvenancePill label={p.provenance} source={p.source} dark={dark} />
    </div>
  );
};

export const DispatchSceneV3: React.FC<SceneProps> = ({ beat, isPortrait }) => {
  switch (beat.scene) {
    case "ChapterCoverV3":
      return <ChapterCoverV3 beat={beat} isPortrait={isPortrait} />;
    case "ExperimentStageV3":
      return <ExperimentStageV3 beat={beat} isPortrait={isPortrait} />;
    case "MetricChartV3":
      return <MetricChartV3 beat={beat} isPortrait={isPortrait} />;
    case "PaperHighlightV3":
      return <PaperHighlightV3 beat={beat} isPortrait={isPortrait} />;
    case "ArchivalEvidenceV3":
      return <ArchivalEvidenceV3 beat={beat} isPortrait={isPortrait} />;
    case "SummaryBoardV3":
      return <SummaryBoardV3 beat={beat} isPortrait={isPortrait} />;
    default:
      return <EditorialCardV3 beat={beat} isPortrait={isPortrait} />;
  }
};
