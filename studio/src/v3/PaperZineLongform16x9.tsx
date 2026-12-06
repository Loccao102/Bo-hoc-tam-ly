import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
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
} from "../components/PaperElements";
import { renderStoryWorldArtwork } from "../scenes/StoryWorld";
import { FONT_FAMILY, PALETTE, THEMES } from "../theme";
import { ActiveEpisodeBundle, AlignedBeat, CaptionChunk, ThemeId } from "../types";

const BADGE_BG: Record<string, string> = {
  gold: "#E8A625",
  coral: "#D6493A",
  muted: "#6E6A63",
  mint: "#2E7D4F",
};

const PaperCanvas16x9: React.FC<{ theme: ThemeId; chalkMode?: boolean }> = ({
  theme,
  chalkMode = false,
}) => {
  const th = THEMES[theme] || THEMES["mind-lab"];
  const frame = useCurrentFrame();
  const drift = Math.sin(frame * 0.02) * 5;

  if (chalkMode) {
    return (
      <div style={{ position: "absolute", inset: 0, backgroundColor: PALETTE.chalkBg, overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(circle at 50% 45%, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0.28) 78%)",
          }}
        />
        <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <path
            d="M 22 22 Q 960 18 1898 22 Q 1901 540 1898 1058 Q 960 1062 22 1058 Q 19 540 22 22 Z"
            fill="none"
            stroke="rgba(220,224,232,0.52)"
            strokeWidth="2.6"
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
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <path d="M 0 0 L 420 0 Q 250 195 0 320 Z" fill={th.blobTopLeft} opacity={0.86} />
        <circle cx={1775} cy={175 + drift * 0.6} r={92} fill={th.blobTopRight} opacity={0.88} />
        <path d="M 1920 700 Q 1655 865 1450 1080 L 1920 1080 Z" fill={th.blobBottomRight} opacity={0.86} />

        {/* Subtle editorial notebook margin doodles */}
        <g stroke="#B8AF9F" strokeWidth="2.2" fill="none" opacity={0.55}>
          <path d="M 110 240 L 128 240 M 119 231 L 119 249 M 113 234 L 125 246 M 125 234 L 113 246" />
          <circle cx="290" cy="162" r="8" strokeDasharray="3 3" />
          <path d="M 1825 390 Q 1833 380 1841 390 T 1857 390" />
          <path d="M 78 790 Q 86 782 94 790 T 110 790" />
          <circle cx="1802" cy="765" r="8" strokeDasharray="3 3" />
        </g>

        {/* Crisp hand-wobbled editorial ink outer frame (zero 2MP feTurbulence lag!) */}
        <path
          d="M 22 22 Q 960 18 1898 22 Q 1901 540 1898 1058 Q 960 1062 22 1058 Q 19 540 22 22 Z"
          fill="none"
          stroke={PALETTE.ink}
          strokeWidth="2.8"
        />
      </svg>
    </div>
  );
};

const TopHud16x9: React.FC<{ leftLabel: string; brand: string; chalkMode?: boolean }> = ({
  leftLabel,
  brand,
  chalkMode = false,
}) => (
  <div
    style={{
      position: "absolute",
      top: 40,
      left: 56,
      right: 56,
      display: "flex",
      justifyContent: leftLabel ? "space-between" : "flex-end",
      alignItems: "center",
      gap: 20,
      zIndex: 30,
      fontFamily: FONT_FAMILY,
    }}
  >
    {leftLabel && (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          maxWidth: 1120,
          backgroundColor: chalkMode ? "#2A2D33" : PALETTE.card,
          border: `2.4px solid ${chalkMode ? "rgba(220,224,232,0.45)" : PALETTE.ink}`,
          borderRadius: 10,
          padding: "8px 18px",
          boxShadow: chalkMode ? "0 3px 10px rgba(0,0,0,0.35)" : "3px 4px 0 rgba(35,33,31,0.14)",
        }}
      >
        <span style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: PALETTE.coral, display: "inline-block", flexShrink: 0 }} />
        <span
          style={{
            fontSize: 20,
            fontWeight: 800,
            color: chalkMode ? "#F2F4F8" : PALETTE.ink,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {leftLabel}
        </span>
      </div>
    )}

    <div
      style={{
        backgroundColor: chalkMode ? "#2A2D33" : PALETTE.card,
        border: `2.4px solid ${chalkMode ? "rgba(220,224,232,0.45)" : PALETTE.ink}`,
        borderRadius: 10,
        padding: "8px 22px",
        flexShrink: 0,
        boxShadow: chalkMode ? "0 3px 10px rgba(0,0,0,0.35)" : "3px 4px 0 rgba(35,33,31,0.14)",
      }}
    >
      <span style={{ fontSize: 21, fontWeight: 800, color: chalkMode ? "#F2F4F8" : PALETTE.ink }}>
        {brand}
      </span>
    </div>
  </div>
);

const BottomCaptions16x9: React.FC<{
  chunks: CaptionChunk[];
  currentTimeSec: number;
  totalSec: number;
  mouthVal: number;
  theme: ThemeId;
  chalkMode: boolean;
}> = ({ chunks, currentTimeSec, totalSec, mouthVal, theme, chalkMode }) => {
  const th = THEMES[theme] || THEMES["mind-lab"];
  const activeChunk =
    chunks.find((c) => currentTimeSec >= c.start - 0.08 && currentTimeSec <= c.end + 0.14) || null;
  const pct = Math.max(0, Math.min(100, (currentTimeSec / Math.max(1, totalSec)) * 100));

  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        bottom: 34,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        zIndex: 40,
      }}
    >
      {!chalkMode && activeChunk && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "8px 18px",
            marginBottom: 14,
            maxWidth: 1580,
          }}
        >
          {activeChunk.words.map((wt, i) => {
            const isActive = currentTimeSec >= wt.start - 0.04 && currentTimeSec <= wt.end + 0.08;
            return (
              <span
                key={`${wt.word}-${i}`}
                style={{
                  fontFamily: FONT_FAMILY,
                  fontSize: 42,
                  fontWeight: 800,
                  lineHeight: 1.16,
                  color: isActive ? PALETTE.goldPop : "#FFFFFF",
                  WebkitTextStroke: `8.5px ${PALETTE.ink}`,
                  paintOrder: "stroke fill",
                  textShadow: "0px 4px 0px rgba(35,33,31,0.34)",
                  transform: isActive ? "scale(1.07) translateY(-2px)" : "scale(1)",
                  display: "inline-block",
                }}
              >
                {wt.word}
              </span>
            );
          })}
        </div>
      )}

      {/* Authentic tap08 19-bar colorful equalizer */}
      <div style={{ display: "flex", alignItems: "center", gap: 5, height: 22, marginBottom: 10 }}>
        {Array.from({ length: 19 }).map((_, i) => {
          const dist = Math.abs(i - 9) / 9;
          const h = chalkMode
            ? 4
            : Math.max(4, (1 - dist * 0.65) * (6 + mouthVal * 16) * (0.7 + 0.3 * Math.sin(currentTimeSec * 14 + i)));
          const col = chalkMode ? "#6C7280" : i % 2 === 0 ? th.waveA : th.waveB;
          return <div key={i} style={{ width: 5, height: h, borderRadius: 3, backgroundColor: col }} />;
        })}
      </div>

      {/* Subtle hand-drawn progress line */}
      <div style={{ width: 520, height: 6, borderRadius: 4, backgroundColor: chalkMode ? "rgba(255,255,255,0.16)" : "rgba(35,33,31,0.12)", overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", backgroundColor: th.progress }} />
      </div>
    </div>
  );
};

const Scene16x9: React.FC<{
  beat: AlignedBeat;
  bundle: ActiveEpisodeBundle;
  beatIndex: number;
  mouthOpen: number;
}> = ({ beat, bundle, beatIndex, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const th = THEMES[bundle.theme] || THEMES["mind-lab"];
  const props = beat.sceneProps || {};
  const enter = beatIndex === 0 ? 1 : spring({ frame, fps, config: { damping: 16, stiffness: 165 } });
  const barProg = interpolate(frame, [10, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slashProg = interpolate(frame, [14, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hlReveal = interpolate(frame, [14, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Subtle camera motion
  const prog = frame / Math.max(1, beat.durationFrames);
  let camTransform = "none";
  if (beat.camera === "push_in" || beat.camera === "focus_close") {
    camTransform = `scale(${1 + 0.022 * prog})`;
  } else if (beat.camera === "pan_slow") {
    camTransform = `translateX(${interpolate(prog, [0, 1], [-8, 8])}px)`;
  } else if (beat.camera === "shake" && frame < 10) {
    camTransform = `translateX(${Math.sin(frame * 2.4) * (10 - frame) * 0.9}px)`;
  }
  const opacity = beatIndex === 0 ? 1 : interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  const stampDelay = Math.max(18, Math.floor(beat.durationFrames * 0.42));

  const renderSceneBody = () => {
    // 1. TWIST MOMENT (Chalkboard Silence OR Sunburst Reveal)
    if (beat.scene === "TwistMoment") {
      if (beat.twistSilence) {
        return (
          <div style={{ position: "absolute", inset: "110px 80px 150px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
            <div style={{ display: "flex", gap: 48 }}>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    backgroundColor: "#C5CBD6",
                    opacity: 0.3 + 0.7 * Math.max(0, Math.sin(frame * 0.22 - i * 0.9)),
                  }}
                />
              ))}
            </div>
            <BullHost mood="thinking" pose="think_chin" prop="none" outfit={bundle.outfit} lookAt="audience" mouthOpen={0} chalkMode scale={1.5} />
          </div>
        );
      }

      const pop = spring({ frame, fps, config: { damping: 13, stiffness: 185 } });
      return (
        <div style={{ position: "absolute", inset: "118px 96px 175px", display: "flex", alignItems: "center", justifyContent: "center", gap: 70 }}>
          <div style={{ flex: 1, maxWidth: 960, transform: `scale(${0.92 + 0.08 * pop})`, opacity: pop }}>
            <PaperNote topRuleColor={PALETTE.mustard} pinStyle="tape" rotateDeg={-0.8} style={{ padding: "42px 50px", textAlign: "left" }}>
              {beat.kicker && (
                <div style={{ display: "inline-block", border: `2.4px solid ${PALETTE.coral}`, borderRadius: 6, padding: "6px 16px", marginBottom: 18, fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 800, color: PALETTE.coral }}>
                  {beat.kicker}
                </div>
              )}
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 56, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.15 }}>
                {beat.headline}
              </div>
            </PaperNote>
          </div>
          <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", width: 520, height: 520 }}>
            <svg width="560" height="560" viewBox="-280 -280 560 560" style={{ position: "absolute", zIndex: 1, pointerEvents: "none" }}>
              {Array.from({ length: 12 }).map((_, i) => {
                const rad = (i * 30 * Math.PI) / 180;
                return <line key={i} x1={Math.cos(rad) * 140} y1={Math.sin(rad) * 140} x2={Math.cos(rad) * 255} y2={Math.sin(rad) * 255} stroke="#F2C864" strokeWidth="7" strokeLinecap="round" />;
              })}
            </svg>
            <div style={{ position: "relative", zIndex: 2, transform: `scale(${0.88 + 0.12 * pop})` }}>
              <BullHost mood={beat.mood} pose={beat.pose} prop={beat.prop || "lightbulb"} outfit={bundle.outfit} lookAt="left" mouthOpen={mouthOpen} scale={1.38} />
            </div>
          </div>
        </div>
      );
    }

    // 2. HOST STAGE (16:9 Editorial Paper Note + Giant Expressive 1C Bull!)
    if (beat.scene === "HostStage") {
      const isCloseup = beat.shot === "closeup";
      return (
        <div style={{ position: "absolute", inset: "118px 84px 175px", display: "flex", alignItems: "center", justifyContent: "center", gap: 68 }}>
          <div style={{ flex: 1, maxWidth: 1020, transform: `translateY(${(1 - enter) * -20}px)`, opacity: enter }}>
            <PaperNote topRuleColor={PALETTE.mustard} pinStyle="tape" rotateDeg={-0.8} style={{ padding: "46px 52px" }}>
              {beat.kicker && (
                <div style={{ display: "inline-block", border: `2.2px solid ${th.secondary}`, borderRadius: 6, padding: "6px 18px", marginBottom: 20, fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 800, color: th.secondary }}>
                  {beat.kicker}
                </div>
              )}
              <div style={{ fontFamily: FONT_FAMILY, fontSize: beat.headline.length > 42 ? 50 : 58, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.15 }}>
                {beat.headline}
              </div>
              <svg width="280" height="24" viewBox="0 0 280 24" style={{ marginTop: 18 }}>
                <path d="M 8 13 Q 78 5 148 13 T 272 11" fill="none" stroke={PALETTE.coral} strokeWidth="5.5" strokeLinecap="round" />
              </svg>
              {props.photo && (
                <div style={{ marginTop: 22 }}>
                  <ArchivalPortrait src={props.photo} caption={props.photoCaption} width={340} height={260} rotateDeg={-1.4} pin="pin" />
                </div>
              )}
            </PaperNote>
          </div>
          <div style={{ flexShrink: 0, transform: `scale(${0.92 + 0.08 * enter})`, opacity: enter }}>
            <BullHost
              mood={beat.mood}
              pose={beat.pose}
              prop={beat.prop}
              outfit={bundle.outfit}
              lookAt="left"
              mouthOpen={mouthOpen}
              closeup={isCloseup}
              scale={isCloseup ? 1.15 : 1.44}
            />
          </div>
        </div>
      );
    }

    // 3. STORY WORLD (16:9 Wide Hand-Inked Comic Board + Reacting 1C Bull!)
    if (beat.scene === "StoryWorld") {
      const world = props.world || "milgram_shock_room";
      return (
        <div style={{ position: "absolute", inset: "110px 64px 175px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 42, fontWeight: 800, color: PALETTE.ink, marginBottom: 20, textAlign: "center" }}>
            {beat.headline}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 40, width: "100%", flex: 1 }}>
            <div style={{ transform: `translateY(${(1 - enter) * 18}px)`, opacity: enter }}>
              <PaperNote kraft pinStyle="tape" rotateDeg={-0.6} style={{ padding: "24px 32px" }}>
                <div style={{ transform: "scale(1.24)", transformOrigin: "top left", width: 1091, height: 486 }}>
                  {renderStoryWorldArtwork(world, props, frame)}
                </div>
              </PaperNote>
            </div>
            <div style={{ flexShrink: 0, marginTop: 24 }}>
              <BullHost mood={beat.mood} pose={beat.pose} prop={beat.prop} outfit={bundle.outfit} lookAt="left" mouthOpen={mouthOpen} scale={1.32} />
            </div>
          </div>
        </div>
      );
    }

    // 4. DATA STORY (16:9 Archival Polaroid + Zero-Hardcode Paper Zine Bars + 1C Bull!)
    if (beat.scene === "DataStory") {
      const maxVal = Number(props.maxValue || 100);
      const toneColor = (t?: string) =>
        t === "red" || t === "coral" ? PALETTE.sketchRed : t === "gold" || t === "mustard" ? PALETTE.mustard : t === "sage" || t === "green" ? PALETTE.sage : PALETTE.teal;

      return (
        <div style={{ position: "absolute", inset: "108px 68px 175px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 42, fontWeight: 800, color: PALETTE.ink, marginBottom: 22, textAlign: "center" }}>
            {beat.headline}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 42, width: "100%", flex: 1 }}>
            {props.photo && (
              <div style={{ flexShrink: 0, transform: `translateY(${(1 - enter) * 16}px)`, opacity: enter }}>
                <ArchivalPortrait
                  src={props.photo}
                  caption={props.photoCaption}
                  objectPosition={props.photoPos || "center top"}
                  width={390}
                  height={480}
                  rotateDeg={-1.8}
                  pin="tape"
                />
              </div>
            )}

            <div style={{ flex: 1, maxWidth: props.photo ? 920 : 1140, transform: `translateY(${(1 - enter) * 18}px)`, opacity: enter }}>
              <PaperNote topRuleColor={PALETTE.sketchRed} pinStyle="tape" rotateDeg={0.5} style={{ padding: "32px 42px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, fontFamily: FONT_FAMILY }}>
                  <div style={{ fontSize: 23, fontWeight: 800, color: th.secondary }}>{props.chartTitle || props.title}</div>
                  {props.sampleBadge && (
                    <div style={{ padding: "5px 14px", backgroundColor: "#FAF0D7", border: `2px solid ${PALETTE.ink}`, borderRadius: 6, fontSize: 17, fontWeight: 800, color: PALETTE.ink }}>
                      {props.sampleBadge}
                    </div>
                  )}
                </div>

                {props.heroStat && (
                  <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginBottom: 20, padding: "14px 20px", backgroundColor: "#FAF4E6", border: `2.4px dashed ${PALETTE.sketchRed}`, borderRadius: 8, fontFamily: FONT_FAMILY }}>
                    <span style={{ fontSize: 58, fontWeight: 800, color: PALETTE.sketchRed, lineHeight: 1 }}>{props.heroStat}</span>
                    {props.heroLabel && <span style={{ fontSize: 23, fontWeight: 700, color: PALETTE.ink }}>{props.heroLabel}</span>}
                  </div>
                )}

                {Array.isArray(props.bars) &&
                  props.bars.map((b: { label: string; value: number; valueText?: string; tone?: string }, idx: number) => {
                    const col = toneColor(b.tone);
                    const pct = Math.max(5, Math.min(100, (Number(b.value || 0) / maxVal) * 100));
                    return (
                      <div key={idx} style={{ marginBottom: 18, fontFamily: FONT_FAMILY }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, fontWeight: 800, marginBottom: 7 }}>
                          <span style={{ color: PALETTE.ink }}>{b.label}</span>
                          <span style={{ color: col }}>{b.valueText || `${b.value}%`}</span>
                        </div>
                        <div style={{ height: 36, backgroundColor: "#E4DDD0", border: `2.6px solid ${PALETTE.ink}`, borderRadius: 7, overflow: "hidden" }}>
                          <div
                            style={{
                              width: `${pct * barProg}%`,
                              height: "100%",
                              backgroundColor: col,
                              backgroundImage:
                                "repeating-linear-gradient(-45deg, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.16) 6px, transparent 6px, transparent 14px)",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}

                {props.source && (
                  <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1.8px dashed #C7BEAD", fontFamily: FONT_FAMILY, fontSize: 18, fontWeight: 700, color: PALETTE.inkSoft }}>
                    {bundle.lang === "en" ? "Source: " : "Nguồn: "}{props.source}
                  </div>
                )}
              </PaperNote>
            </div>

            <div style={{ flexShrink: 0, alignSelf: "flex-end", marginBottom: 14 }}>
              <BullHost mood={beat.mood} pose={beat.pose} prop={beat.prop} outfit={bundle.outfit} lookAt="left" mouthOpen={mouthOpen} pip={Boolean(props.photo)} scale={1.25} />
            </div>
          </div>
        </div>
      );
    }

    // 5. QUOTE CARD (16:9 Archival Scientist Portrait + Animated Highlight Quote!)
    if (beat.scene === "QuoteCard") {
      const quote: string = props.quote || "";
      const hl: string = props.highlight || "";
      const renderQuote = () => {
        if (!hl || !quote.includes(hl)) return quote;
        const idx = quote.indexOf(hl);
        return (
          <>
            {quote.slice(0, idx)}
            <span
              style={{
                background: `linear-gradient(180deg, transparent 40%, rgba(244, 182, 58, ${0.46 * hlReveal}) 40%)`,
                borderBottom: `4px solid rgba(212, 82, 67, ${0.85 * hlReveal})`,
                padding: "0 5px",
              }}
            >
              {hl}
            </span>
            {quote.slice(idx + hl.length)}
          </>
        );
      };

      return (
        <div style={{ position: "absolute", inset: "110px 76px 175px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 42, fontWeight: 800, color: PALETTE.ink, marginBottom: 24, textAlign: "center" }}>
            {beat.headline}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 46, width: "100%", flex: 1 }}>
            {props.portrait && (
              <div style={{ flexShrink: 0, transform: `translateY(${(1 - enter) * 16}px)`, opacity: enter }}>
                <ArchivalPortrait src={props.portrait} caption={props.portraitCaption} objectPosition={props.portraitPos || "center 18%"} width={340} height={440} rotateDeg={-2.0} pin="tape" />
              </div>
            )}
            <div style={{ flex: 1, maxWidth: 960, transform: `translateY(${(1 - enter) * 18}px)`, opacity: enter }}>
              <PaperNote topRuleColor={th.secondary} pinStyle="pin" pinColor={th.secondary} rotateDeg={0.6} style={{ padding: "40px 48px", fontFamily: FONT_FAMILY }}>
                <div style={{ fontSize: 64, fontWeight: 800, color: PALETTE.coral, lineHeight: 0.6, marginBottom: 16 }}>“</div>
                <div style={{ fontSize: 35, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.38 }}>{renderQuote()}</div>
                <div style={{ marginTop: 26, paddingTop: 18, borderTop: "1.8px dashed #C7BEAD" }}>
                  <div style={{ fontSize: 23, fontWeight: 800, color: th.secondary }}>{props.author}</div>
                  <div style={{ fontSize: 19, fontWeight: 600, color: PALETTE.inkSoft, marginTop: 4 }}>{props.journal}</div>
                </div>
              </PaperNote>
            </div>
            <div style={{ flexShrink: 0, alignSelf: "flex-end" }}>
              <BullHost mood={beat.mood} pose={beat.pose} prop={beat.prop} outfit={bundle.outfit} lookAt="left" mouthOpen={mouthOpen} pip={Boolean(props.portrait)} scale={1.25} />
            </div>
          </div>
        </div>
      );
    }

    // 6. SPLIT COMPARE (16:9 Kraft Red-X vs Sage Truth + Standing 1C Bull!)
    if (beat.scene === "SplitCompare") {
      return (
        <div style={{ position: "absolute", inset: "110px 70px 175px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 42, fontWeight: 800, color: PALETTE.ink, marginBottom: 28, textAlign: "center" }}>
            {beat.headline}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 36, width: "100%", flex: 1 }}>
            <div style={{ flex: 1, maxWidth: 560, position: "relative", opacity: enter }}>
              <PaperNote kraft pinStyle="tape" rotateDeg={-1.1} style={{ minHeight: 310, padding: "44px 34px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: FONT_FAMILY }}>
                <div style={{ fontSize: 34, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.2 }}>{props.leftTitle}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: PALETTE.inkSoft, marginTop: 14, lineHeight: 1.38 }}>{props.leftSub}</div>
                {props.leftBad && (
                  <svg width="100%" height="100%" viewBox="0 0 420 220" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                    <line x1="56" y1="54" x2={56 + 308 * slashProg} y2={54 + 112 * slashProg} stroke={PALETTE.coral} strokeWidth="9" strokeLinecap="round" opacity={0.85} />
                    <line x1="364" y1="54" x2={364 - 308 * Math.max(0, (slashProg - 0.35) / 0.65)} y2={54 + 112 * Math.max(0, (slashProg - 0.35) / 0.65)} stroke={PALETTE.coral} strokeWidth="9" strokeLinecap="round" opacity={slashProg > 0.35 ? 0.85 : 0} />
                  </svg>
                )}
              </PaperNote>
            </div>
            <div style={{ flex: 1, maxWidth: 560, opacity: enter }}>
              <PaperNote topRuleColor={PALETTE.sage} pinStyle="pin" pinColor={PALETTE.sage} rotateDeg={1.0} style={{ minHeight: 310, padding: "36px 34px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: FONT_FAMILY }}>
                {props.rightBadge && (
                  <div style={{ backgroundColor: PALETTE.sage, color: "#FFF", fontSize: 18, fontWeight: 800, padding: "6px 18px", borderRadius: 6, marginBottom: 16 }}>
                    ✓ {props.rightBadge}
                  </div>
                )}
                <div style={{ fontSize: 34, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.2 }}>{props.rightTitle}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: PALETTE.teal, marginTop: 14, lineHeight: 1.38 }}>{props.rightSub}</div>
              </PaperNote>
            </div>
            <div style={{ flexShrink: 0 }}>
              <BullHost mood={beat.mood} pose={beat.pose} prop={beat.prop} outfit={bundle.outfit} lookAt="left" mouthOpen={mouthOpen} scale={1.26} />
            </div>
          </div>
        </div>
      );
    }

    // 7. CONCEPT DIAGRAM (Default: Numbered Tilted Paper Notes + Standing 1C Bull!)
    const isPositive = props.variant === "positive";
    const nodes: Array<{ label: string; sub: string; tone?: string }> = props.nodes || [];
    return (
      <div style={{ position: "absolute", inset: "108px 72px 175px", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: FONT_FAMILY, fontSize: 42, fontWeight: 800, color: isPositive ? PALETTE.sage : PALETTE.coral, marginBottom: 24, textAlign: "center" }}>
          {beat.headline}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 56, width: "100%", flex: 1 }}>
          <div style={{ flex: 1, maxWidth: 1060, display: "flex", flexDirection: "column", gap: 14 }}>
            {nodes.map((node, idx) => {
              const s = spring({ frame: Math.max(0, frame - idx * 8), fps, config: { damping: 16, stiffness: 170 } });
              const bg = BADGE_BG[node.tone || (isPositive ? "mint" : "coral")] || PALETTE.coral;
              return (
                <div key={idx} style={{ transform: `translateY(${(1 - s) * 16}px)`, opacity: s }}>
                  <PaperNote pinStyle="none" rotateDeg={idx % 2 === 0 ? -0.5 : 0.5} style={{ padding: "22px 30px", display: "flex", alignItems: "center", gap: 22 }}>
                    <div style={{ width: 48, height: 48, borderRadius: "50%", backgroundColor: bg, border: `2.4px solid ${PALETTE.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_FAMILY, fontSize: 23, fontWeight: 800, color: "#FFF", flexShrink: 0 }}>
                      {idx + 1}
                    </div>
                    <div style={{ fontFamily: FONT_FAMILY }}>
                      <div style={{ fontSize: 27, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.22 }}>{node.label}</div>
                      <div style={{ fontSize: 20, fontWeight: 600, color: PALETTE.inkSoft, marginTop: 4, lineHeight: 1.32 }}>{node.sub}</div>
                    </div>
                  </PaperNote>
                </div>
              );
            })}
          </div>
          <div style={{ flexShrink: 0 }}>
            <BullHost mood={beat.mood} pose={beat.pose} prop={beat.prop} outfit={bundle.outfit} lookAt="left" mouthOpen={mouthOpen} scale={1.34} />
          </div>
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ opacity, transform: camTransform }}>
      {renderSceneBody()}
      {beat.stamp && <RubberStamp label={beat.stamp} tone={beat.stampTone || "red"} delayFrames={stampDelay} />}
    </AbsoluteFill>
  );
};

export const PaperZineLongform16x9: React.FC<{
  bundle: ActiveEpisodeBundle;
  noMusic?: boolean;
}> = ({ bundle, noMusic = false }) => {
  const frame = useCurrentFrame();
  const currentTimeSec = frame / (bundle.fps || 30);
  const mouthVal = bundle.mouthOpen[Math.min(frame, bundle.mouthOpen.length - 1)] || 0;
  const currentBeat =
    bundle.beats.find((b) => frame >= b.startFrame && frame < b.startFrame + b.durationFrames) ||
    bundle.beats[bundle.beats.length - 1];
  const isChalk = Boolean(currentBeat?.twistSilence);
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;
  const leftHud = (bundle.meta.hudTitle || "").trim();

  return (
    <AbsoluteFill>
      <FontStyles />
      <ScribbleDefs />
      {audioSrc && <Audio src={staticFile(audioSrc)} />}

      <PaperCanvas16x9 theme={bundle.theme} chalkMode={isChalk} />
      <TopHud16x9 leftLabel={leftHud} brand={bundle.meta.brand} chalkMode={isChalk} />

      {bundle.beats.map((beat, idx) => (
        <Sequence key={beat.id} from={beat.startFrame} durationInFrames={Math.max(1, beat.durationFrames)}>
          <Scene16x9 beat={beat} bundle={bundle} beatIndex={idx} mouthOpen={mouthVal} />
        </Sequence>
      ))}

      <BottomCaptions16x9
        chunks={currentBeat?.chunksLong || currentBeat?.chunks || []}
        currentTimeSec={currentTimeSec}
        totalSec={bundle.totalSec}
        mouthVal={mouthVal}
        theme={bundle.theme}
        chalkMode={isChalk}
      />
    </AbsoluteFill>
  );
};
