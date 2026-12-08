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
import { BullHost } from "../components/BullHost";
import { DynamicBackdrop, DynamicHud, resolveSurfacePalette, SurfaceContext } from "../components/DynamicBackdrop";
import {
  ArchivalPortrait,
  FontStyles,
  PaperNote,
  RubberStamp,
  ScribbleDefs,
} from "../components/PaperElements";
import { MiniInkIcon } from "../scenes/ComicStrip";
import {
  FloatingCanvasLayout,
  FullBleedPhotoLayout,
  HeroHostLayout,
  KineticTypeLayout,
  SplitScreenLayout,
} from "../scenes/EditorialLayouts";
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
  isDarkSurface?: boolean;
}> = ({ chunks, currentTimeSec, totalSec, mouthVal, theme, chalkMode, isDarkSurface = false }) => {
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
      <div style={{ width: 520, height: 6, borderRadius: 4, backgroundColor: (chalkMode || isDarkSurface) ? "rgba(255,255,255,0.20)" : "rgba(35,33,31,0.12)", overflow: "hidden" }}>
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
  const surf = resolveSurfacePalette(bundle.artStyle || "paper_zine", beat.bg || "default", Boolean(beat.twistSilence));
  const headingColor = surf.ink;
  const props = beat.sceneProps || {};
  const enter = beatIndex === 0 ? 1 : spring({ frame, fps, config: { damping: 16, stiffness: 165 } });
  const barProg = interpolate(frame, [10, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slashProg = interpolate(frame, [14, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hlReveal = interpolate(frame, [14, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Subtle camera motion + kinetic scene transitions (whip / zoom / wipe / bloom / fade)
  const prog = frame / Math.max(1, beat.durationFrames);
  const camParts: string[] = [];
  let opacity = beatIndex === 0 ? 1 : interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  let clipPath: string | undefined = undefined;

  if (beatIndex > 0) {
    const tr = (beat as { trans?: string }).trans || "fade";
    if (tr === "whip") {
      const p = spring({ frame, fps, config: { damping: 18, stiffness: 210 } });
      const dir = beatIndex % 2 === 0 ? 1 : -1;
      camParts.push(`translateX(${(1 - p) * dir * 130}px)`);
    } else if (tr === "zoom") {
      const p = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });
      camParts.push(`scale(${0.92 + 0.08 * p})`);
    } else if (tr === "wipe") {
      const pct = interpolate(frame, [0, 11], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      clipPath = `inset(0 ${100 - pct}% 0 0)`;
      opacity = 1;
    } else if (tr === "bloom") {
      const p = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
      camParts.push(`scale(${0.95 + 0.05 * p})`);
      opacity = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
    }
  }

  if (beat.camera === "push_in" || beat.camera === "focus_close") {
    camParts.push(`scale(${1 + 0.022 * prog})`);
  } else if (beat.camera === "pan_slow") {
    camParts.push(`translateX(${interpolate(prog, [0, 1], [-8, 8])}px)`);
  } else if (beat.camera === "shake" && frame < 10) {
    camParts.push(`translateX(${Math.sin(frame * 2.4) * (10 - frame) * 0.9}px)`);
  }
  const camTransform = camParts.length > 0 ? camParts.join(" ") : "none";
  const stampDelay = Math.max(18, Math.floor(beat.durationFrames * 0.42));

  const renderSceneBody = () => {
    // 0. DIRECTOR-DRIVEN NON-BOXED FRAMINGS (Script chooses frame composition per beat!)
    if (!beat.twistSilence) {
      if (beat.layout === "full_bleed_photo") {
        return <FullBleedPhotoLayout beat={beat} bundle={bundle} mouthOpen={mouthOpen} />;
      }
      if (beat.layout === "kinetic_type") {
        return <KineticTypeLayout beat={beat} bundle={bundle} mouthOpen={mouthOpen} />;
      }
      if (beat.layout === "split_screen") {
        return <SplitScreenLayout beat={beat} bundle={bundle} mouthOpen={mouthOpen} />;
      }
      if (beat.layout === "hero_host") {
        return <HeroHostLayout beat={beat} bundle={bundle} mouthOpen={mouthOpen} />;
      }
      if (beat.layout === "floating") {
        return <FloatingCanvasLayout beat={beat} bundle={bundle} mouthOpen={mouthOpen} />;
      }
    }

    // 1. TWIST MOMENT (Chalkboard Silence with Rising Spotlight + Tension Bar + Chalk Headline OR Sunburst Reveal)
    if (beat.scene === "TwistMoment") {
      if (beat.twistSilence) {
        const chalkPop = spring({ frame, fps, config: { damping: 15, stiffness: 170 } });
        const twProg = Math.max(0, Math.min(1, frame / Math.max(1, beat.durationFrames - 1)));
        const glowAlpha = 0.05 + 0.16 * Math.pow(twProg, 1.8);
        const sparkFlash = interpolate(frame, [beat.durationFrames - 6, beat.durationFrames - 1], [0, 0.26], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div style={{ position: "absolute", inset: "110px 100px 150px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22, transform: `scale(${0.96 + 0.055 * twProg})` }}>
            <div style={{ position: "absolute", width: 860, height: 680, borderRadius: "50%", background: `radial-gradient(circle, rgba(242,200,100,${glowAlpha + sparkFlash}) 0%, rgba(242,200,100,0) 68%)`, pointerEvents: "none" }} />
            {beat.kicker && (
              <div style={{ border: "2.6px dashed rgba(242,200,100,0.85)", borderRadius: 999, padding: "7px 26px", fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 800, letterSpacing: 1.8, color: "#F2C864", opacity: chalkPop, zIndex: 2 }}>
                {beat.kicker}
              </div>
            )}
            {beat.headline && (
              <div style={{ maxWidth: 1280, textAlign: "center", fontFamily: FONT_FAMILY, fontSize: beat.headline.length > 44 ? 46 : 54, fontWeight: 800, lineHeight: 1.18, color: "#F6F8FC", textShadow: `0 4px 24px rgba(242,200,100,${0.18 + 0.35 * twProg})`, opacity: chalkPop, transform: `scale(${0.95 + 0.05 * chalkPop})`, zIndex: 2 }}>
                {beat.headline}
              </div>
            )}
            <div style={{ width: 320, height: 6, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.14)", overflow: "hidden", zIndex: 2 }}>
              <div style={{ width: `${Math.round(twProg * 100)}%`, height: "100%", backgroundColor: "#F2C864", borderRadius: 999 }} />
            </div>
            <div style={{ display: "flex", gap: 48, zIndex: 2 }}>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    backgroundColor: "#F2C864",
                    opacity: 0.3 + 0.7 * Math.max(0, Math.sin(frame * 0.24 - i * 0.9)),
                    transform: `scale(${1 + 0.22 * twProg})`,
                  }}
                />
              ))}
            </div>
            <div style={{ zIndex: 2 }}>
              <BullHost mood="thinking" pose="think_chin" prop="none" outfit={bundle.outfit} lookAt="audience" mouthOpen={0} chalkMode scale={1.34} />
            </div>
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
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 42, fontWeight: 800, color: headingColor, marginBottom: 20, textAlign: "center" }}>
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
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 42, fontWeight: 800, color: headingColor, marginBottom: 22, textAlign: "center" }}>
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
                    <span style={{ fontSize: 58, fontWeight: 800, color: PALETTE.sketchRed, lineHeight: 1, whiteSpace: "nowrap", flexShrink: 0 }}>{props.heroStat}</span>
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
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 42, fontWeight: 800, color: headingColor, marginBottom: 24, textAlign: "center" }}>
            {beat.headline}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 46, width: "100%", flex: 1 }}>
            {(props.portrait || props.photo) && (
              <div style={{ flexShrink: 0, transform: `translateY(${(1 - enter) * 16}px)`, opacity: enter }}>
                <ArchivalPortrait src={props.portrait || props.photo} caption={props.portraitCaption || props.photoCaption} objectPosition={props.portraitPos || "center 18%"} width={340} height={440} rotateDeg={-2.0} pin="tape" />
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
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 42, fontWeight: 800, color: headingColor, marginBottom: 28, textAlign: "center" }}>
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

    // 7. KINETIC STAT HERO (16:9 Giant Animated Radial Ring + Count-up Stat + Key Bullets!)
    if (beat.scene === "KineticStatHero") {
      const targetNum = Number(props.statNumber ?? 0);
      const isNumeric = !Number.isNaN(targetNum) && props.statNumber !== undefined && props.statNumber !== "";
      const countProg = interpolate(frame, [6, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const eased = 1 - Math.pow(1 - countProg, 3);
      const displayVal = isNumeric
        ? `${props.statPrefix || ""}${Math.round(targetNum * eased).toLocaleString(bundle.lang === "en" ? "en-US" : "vi-VN")}${props.statSuffix || ""}`
        : String(props.heroStat || props.statText || "100%");
      const ringPct = Math.max(8, Math.min(100, Number(props.ringPct ?? (isNumeric && targetNum <= 100 ? targetNum : 78))));
      const ringColor =
        props.tone === "teal" ? PALETTE.teal : props.tone === "gold" ? "#D8931E" : props.tone === "sage" ? PALETTE.sage : PALETTE.sketchRed;
      const r = 128;
      const circ = 2 * Math.PI * r;
      const dashOffset = circ * (1 - (ringPct / 100) * eased);
      const bullets: string[] = Array.isArray(props.bullets) ? props.bullets : [];

      return (
        <div style={{ position: "absolute", inset: "106px 70px 175px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 42, fontWeight: 800, color: headingColor, marginBottom: 20, textAlign: "center" }}>
            {beat.headline}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 44, width: "100%", flex: 1 }}>
            <div style={{ flex: 1, maxWidth: 1280, transform: `translateY(${(1 - enter) * 18}px)`, opacity: enter }}>
              <PaperNote topRuleColor={ringColor} pinStyle="tape" rotateDeg={-0.4} style={{ padding: "34px 44px", display: "flex", alignItems: "center", gap: 46 }}>
                <div style={{ position: "relative", width: 310, height: 310, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="310" height="310" viewBox="0 0 310 310" style={{ position: "absolute", inset: 0 }}>
                    <circle cx="155" cy="155" r="144" fill="none" stroke="rgba(35,33,31,0.16)" strokeWidth="2.4" strokeDasharray="6 10" transform={`rotate(${frame * 0.4} 155 155)`} />
                    <circle cx="155" cy="155" r={r} fill="#FAF5EA" stroke="#E4DDD0" strokeWidth="22" />
                    <circle cx="155" cy="155" r={r} fill="none" stroke={ringColor} strokeWidth="22" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={dashOffset} transform="rotate(-90 155 155)" />
                    <circle cx="155" cy="155" r={r + 11} fill="none" stroke={PALETTE.ink} strokeWidth="2.8" />
                    <circle cx="155" cy="155" r={r - 11} fill="none" stroke={PALETTE.ink} strokeWidth="2.2" />
                  </svg>
                  <div style={{ position: "relative", zIndex: 2, textAlign: "center", fontFamily: FONT_FAMILY, padding: "0 18px" }}>
                    <div style={{ fontSize: displayVal.length > 5 ? 60 : 76, fontWeight: 800, color: ringColor, lineHeight: 1 }}>{displayVal}</div>
                    {props.statUnit && <div style={{ fontSize: 19, fontWeight: 800, color: PALETTE.ink, marginTop: 8, lineHeight: 1.2 }}>{props.statUnit}</div>}
                  </div>
                </div>
                <div style={{ flex: 1, fontFamily: FONT_FAMILY }}>
                  {props.badge && (
                    <div style={{ display: "inline-block", backgroundColor: ringColor, color: "#FFF", padding: "6px 18px", borderRadius: 6, fontSize: 18, fontWeight: 800, marginBottom: 16 }}>
                      {props.badge}
                    </div>
                  )}
                  {props.subLabel && <div style={{ fontSize: 29, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.32, marginBottom: 18 }}>{props.subLabel}</div>}
                  {bullets.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {bullets.slice(0, 3).map((b, idx) => {
                        const s = spring({ frame: Math.max(0, frame - 12 - idx * 8), fps, config: { damping: 16, stiffness: 160 } });
                        return (
                          <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: 12, fontSize: 21, fontWeight: 700, color: PALETTE.inkSoft, lineHeight: 1.34, opacity: s, transform: `translateX(${(1 - s) * 18}px)` }}>
                            <span style={{ color: ringColor, fontWeight: 900 }}>▸</span>
                            <span>{b}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {props.source && (
                    <div style={{ marginTop: 18, paddingTop: 12, borderTop: "1.8px dashed #C7BEAD", fontSize: 17, fontWeight: 700, color: PALETTE.inkSoft }}>
                      {bundle.lang === "en" ? "Source: " : "Nguồn: "}{props.source}
                    </div>
                  )}
                </div>
              </PaperNote>
            </div>
            <div style={{ flexShrink: 0 }}>
              <BullHost mood={beat.mood} pose={beat.pose} prop={beat.prop} outfit={bundle.outfit} lookAt="left" mouthOpen={mouthOpen} scale={1.24} />
            </div>
          </div>
        </div>
      );
    }

    // 8. COMIC STRIP (16:9 3-Panel Horizontal Animated Editorial Storyboard!)
    if (beat.scene === "ComicStrip") {
      const panels: Array<{ tag?: string; title: string; caption?: string; icon?: string; tone?: string }> =
        Array.isArray(props.panels) ? props.panels : [];
      const toneMap: Record<string, { bg: string; tagBg: string }> = {
        red: { bg: "#FFF5F3", tagBg: PALETTE.coral },
        teal: { bg: "#F1F8F6", tagBg: PALETTE.teal },
        gold: { bg: "#FFFBF0", tagBg: "#D8931E" },
        sage: { bg: "#F1F8F3", tagBg: PALETTE.sage },
      };
      return (
        <div style={{ position: "absolute", inset: "106px 66px 175px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 42, fontWeight: 800, color: headingColor, marginBottom: 22, textAlign: "center" }}>
            {beat.headline}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 36, width: "100%", flex: 1 }}>
            <div style={{ flex: 1, maxWidth: 1320, display: "grid", gridTemplateColumns: `repeat(${Math.min(3, Math.max(2, panels.length))}, 1fr)`, gap: 22 }}>
              {panels.slice(0, 3).map((panel, idx) => {
                const s = spring({ frame: Math.max(0, frame - idx * 14), fps, config: { damping: 15, stiffness: 165 } });
                const tm = toneMap[panel.tone || (idx === 0 ? "teal" : idx === 1 ? "gold" : "red")] || toneMap.teal;
                return (
                  <div key={idx} style={{ transform: `translateY(${(1 - s) * 26}px) rotate(${idx % 2 === 0 ? -0.7 : 0.7}deg)`, opacity: s }}>
                    <PaperNote topRuleColor={tm.tagBg} pinStyle="tape" style={{ padding: "24px 24px 26px", backgroundColor: tm.bg, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", fontFamily: FONT_FAMILY }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", marginBottom: 14 }}>
                        <span style={{ backgroundColor: tm.tagBg, color: "#FFF", fontSize: 15, fontWeight: 800, padding: "4px 12px", borderRadius: 5 }}>
                          {panel.tag || `KHUNG 0${idx + 1}`}
                        </span>
                        <span style={{ fontSize: 17, fontWeight: 800, color: PALETTE.inkSoft }}>#{idx + 1}</span>
                      </div>
                      <MiniInkIcon icon={panel.icon} color={tm.tagBg} frame={frame + idx * 12} />
                      <div style={{ fontSize: 25, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.24, marginTop: 14 }}>{panel.title}</div>
                      {panel.caption && <div style={{ fontSize: 19, fontWeight: 600, color: PALETTE.inkSoft, lineHeight: 1.36, marginTop: 10 }}>{panel.caption}</div>}
                    </PaperNote>
                  </div>
                );
              })}
            </div>
            <div style={{ flexShrink: 0 }}>
              <BullHost mood={beat.mood} pose={beat.pose} prop={beat.prop} outfit={bundle.outfit} lookAt="left" mouthOpen={mouthOpen} scale={1.22} />
            </div>
          </div>
        </div>
      );
    }

    // 9. EVIDENCE BOARD (16:9 Detective Corkboard with 2 Archival Photos + Red Yarn + Sticky Clues!)
    if (beat.scene === "EvidenceBoard") {
      const yarnProg = interpolate(frame, [10, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const clues: Array<{ title: string; detail?: string }> = Array.isArray(props.clues) ? props.clues : [];
      const lensX = Math.sin(frame * 0.08) * 14;
      const lensY = Math.cos(frame * 0.06) * 8;

      return (
        <div style={{ position: "absolute", inset: "104px 66px 175px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 40, fontWeight: 800, color: headingColor, marginBottom: 16, textAlign: "center" }}>
            {beat.headline}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 36, width: "100%", flex: 1 }}>
            <div style={{ flex: 1, maxWidth: 1320, backgroundColor: "#E8DAC2", border: `3.4px solid ${PALETTE.ink}`, borderRadius: 12, boxShadow: "9px 11px 0 rgba(35,33,31,0.18)", padding: "20px 28px 22px", position: "relative", overflow: "hidden", opacity: enter }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, fontFamily: FONT_FAMILY }}>
                <span style={{ backgroundColor: PALETTE.ink, color: "#FAF5EA", padding: "5px 15px", borderRadius: 5, fontSize: 17, fontWeight: 800 }}>
                  {props.boardTag || "HỒ SƠ BẰNG CHỨNG"}
                </span>
                {props.yearBadge && (
                  <span style={{ backgroundColor: PALETTE.coral, color: "#FFF", padding: "5px 15px", borderRadius: 5, fontSize: 17, fontWeight: 800 }}>
                    {props.yearBadge}
                  </span>
                )}
              </div>

              <div style={{ position: "relative", display: "flex", justifyContent: "center", alignItems: "flex-start", gap: 44, marginBottom: 16 }}>
                <svg width="100%" height="260" viewBox="0 0 1160 260" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5 }}>
                  <path d="M 330 34 Q 580 120 830 34" fill="none" stroke={PALETTE.coral} strokeWidth="5.5" strokeDasharray="700" strokeDashoffset={700 * (1 - yarnProg)} strokeLinecap="round" />
                  <circle cx="330" cy="34" r="9" fill={PALETTE.coral} stroke={PALETTE.ink} strokeWidth="2.4" />
                  <circle cx="830" cy="34" r="9" fill={PALETTE.coral} stroke={PALETTE.ink} strokeWidth="2.4" />
                  <g transform={`translate(${580 + lensX}, ${126 + lensY})`}>
                    <circle cx="0" cy="0" r="30" fill="rgba(255,253,245,0.45)" stroke={PALETTE.ink} strokeWidth="4.2" />
                    <line x1="22" y1="22" x2="46" y2="46" stroke={PALETTE.ink} strokeWidth="7" strokeLinecap="round" />
                  </g>
                </svg>

                {props.photo && (
                  <div style={{ zIndex: 2 }}>
                    <ArchivalPortrait src={props.photo} caption={props.photoCaption} width={350} height={240} rotateDeg={-1.8} pin="pin" />
                  </div>
                )}
                {props.photo2 && (
                  <div style={{ zIndex: 2 }}>
                    <ArchivalPortrait src={props.photo2} caption={props.photo2Caption} width={350} height={240} rotateDeg={1.6} pin="pin" />
                  </div>
                )}
              </div>

              {clues.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(3, clues.length)}, 1fr)`, gap: 18 }}>
                  {clues.slice(0, 3).map((c, idx) => (
                    <div key={idx} style={{ backgroundColor: "#FFF7CC", border: `2.4px solid ${PALETTE.ink}`, borderRadius: 6, padding: "12px 16px", boxShadow: "3px 4px 0 rgba(35,33,31,0.14)", fontFamily: FONT_FAMILY, transform: `rotate(${idx % 2 === 0 ? -0.6 : 0.6}deg)` }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: PALETTE.coral, marginBottom: 4 }}>MANH MỐI #{idx + 1}</div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.2 }}>{c.title}</div>
                      {c.detail && <div style={{ fontSize: 16, fontWeight: 600, color: PALETTE.inkSoft, marginTop: 4, lineHeight: 1.3 }}>{c.detail}</div>}
                    </div>
                  ))}
                </div>
              )}

              {props.source && (
                <div style={{ marginTop: 10, textAlign: "right", fontFamily: FONT_FAMILY, fontSize: 15, fontWeight: 700, color: PALETTE.inkSoft }}>
                  {props.source}
                </div>
              )}
            </div>
            <div style={{ flexShrink: 0 }}>
              <BullHost mood={beat.mood} pose={beat.pose} prop={beat.prop} outfit={bundle.outfit} lookAt="left" mouthOpen={mouthOpen} scale={1.18} />
            </div>
          </div>
        </div>
      );
    }

    // 10. SCALE BALANCE (16:9 Animated Physics Seesaw OR Semicircular Pressure Gauge!)
    if (beat.scene === "ScaleBalance") {
      const mode = props.mode || "seesaw";
      return (
        <div style={{ position: "absolute", inset: "106px 68px 175px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 42, fontWeight: 800, color: headingColor, marginBottom: 20, textAlign: "center" }}>
            {beat.headline}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 40, width: "100%", flex: 1 }}>
            <div style={{ flex: 1, maxWidth: 1260, opacity: enter }}>
              {mode === "gauge" ? (
                <PaperNote topRuleColor={PALETTE.teal} pinStyle="tape" style={{ padding: "26px 40px 30px", textAlign: "center", fontFamily: FONT_FAMILY }}>
                  {(() => {
                    const targetPct = Math.max(0, Math.min(100, Number(props.gaugePct ?? 78)));
                    const sweep = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 12, stiffness: 95 } });
                    const jitter = Math.sin(frame * 0.25) * 1.4;
                    const angleDeg = -90 + (targetPct / 100) * 180 * sweep + (frame > 25 ? jitter : 0);
                    return (
                      <>
                        <svg width="640" height="310" viewBox="0 0 640 310" style={{ display: "block", margin: "0 auto" }}>
                          <path d="M 90 265 A 230 230 0 0 1 245 48" fill="none" stroke={PALETTE.sage} strokeWidth="36" strokeLinecap="round" />
                          <path d="M 260 44 A 230 230 0 0 1 380 44" fill="none" stroke={PALETTE.mustard} strokeWidth="36" />
                          <path d="M 395 48 A 230 230 0 0 1 550 265" fill="none" stroke={PALETTE.coral} strokeWidth="36" strokeLinecap="round" />
                          <path d="M 72 265 A 248 248 0 0 1 568 265" fill="none" stroke={PALETTE.ink} strokeWidth="3" />
                          <g transform={`translate(320, 265) rotate(${angleDeg})`}>
                            <polygon points="-10,0 10,0 3,-190 -3,-190" fill={PALETTE.ink} />
                            <circle cx="0" cy="0" r="22" fill={PALETTE.mustard} stroke={PALETTE.ink} strokeWidth="4.5" />
                          </g>
                        </svg>
                        <div style={{ display: "flex", justifyContent: "space-between", maxWidth: 660, margin: "-6px auto 16px", fontSize: 18, fontWeight: 800 }}>
                          <span style={{ color: PALETTE.sage }}>{props.leftLabel || "THẤP"}</span>
                          <span style={{ color: PALETTE.coral }}>{props.rightLabel || "QUÁ TẢI"}</span>
                        </div>
                        {props.gaugeLabel && (
                          <div style={{ display: "inline-block", backgroundColor: PALETTE.coral, color: "#FFF", padding: "8px 24px", borderRadius: 8, fontSize: 24, fontWeight: 800, marginBottom: 12 }}>
                            {props.gaugeLabel}
                          </div>
                        )}
                        {props.callout && <div style={{ fontSize: 22, fontWeight: 700, color: PALETTE.ink, lineHeight: 1.36, maxWidth: 940, margin: "0 auto" }}>{props.callout}</div>}
                      </>
                    );
                  })()}
                </PaperNote>
              ) : (
                <PaperNote topRuleColor={PALETTE.mustard} pinStyle="tape" style={{ padding: "26px 38px 30px", fontFamily: FONT_FAMILY }}>
                  {(() => {
                    const heavy = props.heavySide === "left" ? -1 : props.heavySide === "balanced" ? 0 : 1;
                    const tiltSpring = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 10, stiffness: 88 } });
                    const wobble = Math.sin(frame * 0.14) * 1.1;
                    const angle = heavy * 9.5 * tiltSpring + (frame > 22 ? wobble : 0);
                    return (
                      <>
                        <svg width="960" height="310" viewBox="0 0 960 310" style={{ display: "block", margin: "0 auto", overflow: "visible" }}>
                          <polygon points="480,185 436,274 524,274" fill={PALETTE.mustard} stroke={PALETTE.ink} strokeWidth="4" />
                          <line x1="360" y1="274" x2="600" y2="274" stroke={PALETTE.ink} strokeWidth="5" strokeLinecap="round" />
                          <g transform={`translate(480, 185) rotate(${angle})`}>
                            <rect x="-350" y="-9" width="700" height="18" rx="9" fill={PALETTE.ink} />
                            <circle cx="0" cy="0" r="15" fill="#FFFDF8" stroke={PALETTE.ink} strokeWidth="4" />
                            <g transform="translate(-265, -148)">
                              <rect x="-150" y="0" width="300" height="132" rx="10" fill="#FFF5F3" stroke={PALETTE.ink} strokeWidth="3.2" />
                              <rect x="-150" y="0" width="300" height="34" rx="8" fill={PALETTE.coral} />
                              <text x="0" y="23" textAnchor="middle" fill="#FFF" fontSize="16" fontWeight="800" fontFamily={FONT_FAMILY}>{props.leftWeight || "BÊN TRÁI"}</text>
                              <text x="0" y="74" textAnchor="middle" fill={PALETTE.ink} fontSize="24" fontWeight="800" fontFamily={FONT_FAMILY}>{props.leftLabel || ""}</text>
                              <text x="0" y="108" textAnchor="middle" fill={PALETTE.inkSoft} fontSize="17" fontWeight="700" fontFamily={FONT_FAMILY}>{props.leftSub || ""}</text>
                            </g>
                            <g transform="translate(265, -148)">
                              <rect x="-150" y="0" width="300" height="132" rx="10" fill="#F1F8F6" stroke={PALETTE.ink} strokeWidth="3.2" />
                              <rect x="-150" y="0" width="300" height="34" rx="8" fill={PALETTE.teal} />
                              <text x="0" y="23" textAnchor="middle" fill="#FFF" fontSize="16" fontWeight="800" fontFamily={FONT_FAMILY}>{props.rightWeight || "BÊN PHẢI"}</text>
                              <text x="0" y="74" textAnchor="middle" fill={PALETTE.ink} fontSize="24" fontWeight="800" fontFamily={FONT_FAMILY}>{props.rightLabel || ""}</text>
                              <text x="0" y="108" textAnchor="middle" fill={PALETTE.inkSoft} fontSize="17" fontWeight="700" fontFamily={FONT_FAMILY}>{props.rightSub || ""}</text>
                            </g>
                          </g>
                        </svg>
                        {props.callout && (
                          <div style={{ marginTop: 10, padding: "14px 24px", backgroundColor: "#FAF4E6", border: `2.4px dashed ${PALETTE.ink}`, borderRadius: 8, textAlign: "center", fontSize: 22, fontWeight: 800, color: PALETTE.ink }}>
                            {props.callout}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </PaperNote>
              )}
            </div>
            <div style={{ flexShrink: 0 }}>
              <BullHost mood={beat.mood} pose={beat.pose} prop={beat.prop} outfit={bundle.outfit} lookAt="left" mouthOpen={mouthOpen} scale={1.22} />
            </div>
          </div>
        </div>
      );
    }

    // 11. CYCLE LOOP (16:9 Circular Animated Feedback Loop with Orbiting Ink Bead!)
    if (beat.scene === "CycleLoop") {
      const steps: Array<{ label: string; sub?: string; tone?: string }> = Array.isArray(props.steps)
        ? props.steps
        : Array.isArray(props.nodes)
          ? props.nodes
          : [];
      const count = Math.min(4, Math.max(3, steps.length));
      const orbitDeg = (frame * 3.2) % 360;
      const orbitRad = ((orbitDeg - 90) * Math.PI) / 180;
      const cx = 480;
      const cy = 285;
      const ringR = 175;
      const beadX = cx + Math.cos(orbitRad) * ringR;
      const beadY = cy + Math.sin(orbitRad) * ringR;
      const positions =
        count === 3
          ? [
              { x: 480, y: 72 },
              { x: 755, y: 415 },
              { x: 205, y: 415 },
            ]
          : [
              { x: 480, y: 66 },
              { x: 785, y: 285 },
              { x: 480, y: 500 },
              { x: 175, y: 285 },
            ];
      const stepTone = (t?: string) => (t === "red" ? PALETTE.coral : t === "gold" ? "#D8931E" : t === "sage" ? PALETTE.sage : PALETTE.teal);

      return (
        <div style={{ position: "absolute", inset: "104px 68px 175px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 42, fontWeight: 800, color: headingColor, marginBottom: 12, textAlign: "center" }}>
            {beat.headline}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 40, width: "100%", flex: 1 }}>
            <div style={{ position: "relative", width: 960, height: 575, flexShrink: 0, opacity: enter }}>
              <svg width="960" height="575" viewBox="0 0 960 575" style={{ position: "absolute", inset: 0 }}>
                <circle cx={cx} cy={cy} r={ringR} fill="none" stroke={PALETTE.coral} strokeWidth="5" strokeDasharray="14 10" transform={`rotate(${frame * 0.45} ${cx} ${cy})`} />
                <circle cx={beadX} cy={beadY} r="12" fill={PALETTE.coral} stroke={PALETTE.ink} strokeWidth="3" />
                <circle cx={cx} cy={cy} r="94" fill="#FFFDF8" stroke={PALETTE.ink} strokeWidth="3.5" />
                <circle cx={cx} cy={cy} r="84" fill="#FFF5F3" />
              </svg>
              <div style={{ position: "absolute", left: cx - 80, top: cy - 42, width: 160, textAlign: "center", fontFamily: FONT_FAMILY }}>
                <div style={{ fontSize: 21, fontWeight: 900, color: PALETTE.coral, lineHeight: 1.15 }}>{props.centerLabel || "VÒNG LẶP"}</div>
                {props.centerSub && <div style={{ fontSize: 14, fontWeight: 700, color: PALETTE.inkSoft, marginTop: 4 }}>{props.centerSub}</div>}
              </div>
              {steps.slice(0, count).map((st, idx) => {
                const pos = positions[idx];
                const s = spring({ frame: Math.max(0, frame - idx * 10), fps, config: { damping: 15, stiffness: 165 } });
                const col = stepTone(st.tone);
                return (
                  <div key={idx} style={{ position: "absolute", left: pos.x - 165, top: pos.y - 58, width: 330, transform: `scale(${0.86 + 0.14 * s})`, opacity: s }}>
                    <PaperNote topRuleColor={col} pinStyle="none" style={{ padding: "14px 18px", textAlign: "center", fontFamily: FONT_FAMILY }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: col, marginBottom: 4 }}>BƯỚC 0{idx + 1}</div>
                      <div style={{ fontSize: 21, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.2 }}>{st.label}</div>
                      {st.sub && <div style={{ fontSize: 15, fontWeight: 600, color: PALETTE.inkSoft, marginTop: 4, lineHeight: 1.28 }}>{st.sub}</div>}
                    </PaperNote>
                  </div>
                );
              })}
            </div>
            <div style={{ flexShrink: 0 }}>
              <BullHost mood={beat.mood} pose={beat.pose} prop={beat.prop} outfit={bundle.outfit} lookAt="left" mouthOpen={mouthOpen} scale={1.24} />
            </div>
          </div>
        </div>
      );
    }

    // 12. TIMELINE JOURNEY (16:9 Animated Historical Milestones with Archival Thumbnails!)
    if (beat.scene === "TimelineJourney") {
      const steps: Array<{ year: string; title: string; detail?: string; photo?: string }> = Array.isArray(props.steps) ? props.steps : [];
      return (
        <div style={{ position: "absolute", inset: "106px 70px 175px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 42, fontWeight: 800, color: headingColor, marginBottom: 20, textAlign: "center" }}>
            {beat.headline}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 44, width: "100%", flex: 1 }}>
            <div style={{ flex: 1, maxWidth: 1180, display: "flex", flexDirection: "column", gap: 18, position: "relative", paddingLeft: 42 }}>
              <div style={{ position: "absolute", left: 16, top: 24, bottom: 24, width: 5, backgroundColor: PALETTE.teal, borderRadius: 4, transform: `scaleY(${barProg})`, transformOrigin: "top" }} />
              {steps.slice(0, 4).map((st, idx) => {
                const s = spring({ frame: Math.max(0, frame - idx * 10), fps, config: { damping: 16, stiffness: 165 } });
                return (
                  <div key={idx} style={{ position: "relative", transform: `translateX(${(1 - s) * 24}px)`, opacity: s }}>
                    <div style={{ position: "absolute", left: -35, top: 28, width: 22, height: 22, borderRadius: "50%", backgroundColor: idx === steps.length - 1 ? PALETTE.coral : PALETTE.mustard, border: `3px solid ${PALETTE.ink}` }} />
                    <PaperNote pinStyle="none" style={{ padding: "18px 26px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, fontFamily: FONT_FAMILY }}>
                      <div>
                        <span style={{ display: "inline-block", backgroundColor: PALETTE.teal, color: "#FFF", padding: "3px 12px", borderRadius: 5, fontSize: 15, fontWeight: 800, marginBottom: 6 }}>
                          {st.year}
                        </span>
                        <div style={{ fontSize: 25, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.22 }}>{st.title}</div>
                        {st.detail && <div style={{ fontSize: 18, fontWeight: 600, color: PALETTE.inkSoft, marginTop: 4 }}>{st.detail}</div>}
                      </div>
                      {st.photo && (
                        <div style={{ flexShrink: 0, padding: 4, backgroundColor: "#FFFDF8", border: `2.4px solid ${PALETTE.ink}`, borderRadius: 6, boxShadow: "3px 4px 0 rgba(35,33,31,0.16)", transform: `rotate(${idx % 2 === 0 ? 1.5 : -1.5}deg)` }}>
                          <Img src={staticFile(st.photo)} style={{ width: 124, height: 82, objectFit: "cover", objectPosition: "center 22%", display: "block", borderRadius: 3 }} />
                        </div>
                      )}
                    </PaperNote>
                  </div>
                );
              })}
            </div>
            <div style={{ flexShrink: 0 }}>
              <BullHost mood={beat.mood} pose={beat.pose} prop={beat.prop} outfit={bundle.outfit} lookAt="left" mouthOpen={mouthOpen} scale={1.24} />
            </div>
          </div>
        </div>
      );
    }

    // 13. OUTRO CTA (16:9 Celebratory Closing Question + Subscribe/Comment Prompt!)
    if ((beat.scene as string) === "OutroCard" || (beat.scene as string) === "OutroCta") {
      return (
        <div style={{ position: "absolute", inset: "118px 90px 175px", display: "flex", alignItems: "center", justifyContent: "center", gap: 64 }}>
          <div style={{ flex: 1, maxWidth: 980, transform: `scale(${0.94 + 0.06 * enter})`, opacity: enter }}>
            <PaperNote topRuleColor={PALETTE.mustard} pinStyle="tape" rotateDeg={-0.6} style={{ padding: "48px 54px", textAlign: "center", fontFamily: FONT_FAMILY }}>
              {beat.kicker && (
                <div style={{ display: "inline-block", backgroundColor: PALETTE.mustard, color: PALETTE.ink, padding: "7px 20px", borderRadius: 999, fontSize: 20, fontWeight: 800, marginBottom: 20 }}>
                  {beat.kicker}
                </div>
              )}
              <div style={{ fontSize: beat.headline.length > 44 ? 46 : 54, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.18 }}>
                {beat.headline}
              </div>
              {props.ctaText && (
                <div style={{ marginTop: 26, display: "inline-block", backgroundColor: PALETTE.coral, color: "#FFF", padding: "12px 28px", borderRadius: 10, fontSize: 22, fontWeight: 800, border: `2.4px solid ${PALETTE.ink}` }}>
                  {props.ctaText}
                </div>
              )}
            </PaperNote>
          </div>
          <div style={{ flexShrink: 0 }}>
            <BullHost mood={beat.mood} pose={beat.pose} prop={beat.prop || "coffee"} outfit={bundle.outfit} lookAt="left" mouthOpen={mouthOpen} scale={1.38} />
          </div>
        </div>
      );
    }

    // 14. CONCEPT DIAGRAM (Default: Numbered Tilted Paper Notes + Standing 1C Bull!)
    const isPositive = props.variant === "positive";
    const nodes: Array<{ label: string; sub: string; tone?: string }> = props.nodes || [];
    const cdHeadingColor = surf.isDark ? (isPositive ? "#6EE7B7" : surf.accent) : (isPositive ? PALETTE.sage : PALETTE.coral);
    return (
      <div style={{ position: "absolute", inset: "108px 72px 175px", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: FONT_FAMILY, fontSize: 42, fontWeight: 800, color: cdHeadingColor, marginBottom: 24, textAlign: "center" }}>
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
    <AbsoluteFill style={{ opacity, transform: camTransform, clipPath }}>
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
  const activeArtStyle = bundle.artStyle || "paper_zine";
  const activeBg = currentBeat?.bg || "default";
  const activeHud =
    currentBeat?.hud && currentBeat.hud !== "default"
      ? currentBeat.hud
      : bundle.hudStyle || "standard";
  const activeSurf = resolveSurfacePalette(activeArtStyle, activeBg, isChalk);

  return (
    <SurfaceContext.Provider value={activeSurf}>
      <AbsoluteFill>
        <FontStyles />
        <ScribbleDefs />
        {audioSrc && <Audio src={staticFile(audioSrc)} />}

        <DynamicBackdrop
          artStyle={activeArtStyle}
          bgTone={activeBg}
          theme={bundle.theme}
          chalkMode={isChalk}
        />

        {bundle.beats.map((beat, idx) => (
          <Sequence key={beat.id} from={beat.startFrame} durationInFrames={Math.max(1, beat.durationFrames)}>
            <Scene16x9 beat={beat} bundle={bundle} beatIndex={idx} mouthOpen={mouthVal} />
          </Sequence>
        ))}

        <DynamicHud
          leftLabel={leftHud}
          brand={bundle.meta.brand}
          hudStyle={activeHud}
          artStyle={activeArtStyle}
          bgTone={activeBg}
          chalkMode={isChalk}
        />

        <BottomCaptions16x9
          chunks={currentBeat?.chunksLong || currentBeat?.chunks || []}
          currentTimeSec={currentTimeSec}
          totalSec={bundle.totalSec}
          mouthVal={mouthVal}
          theme={bundle.theme}
          chalkMode={isChalk}
          isDarkSurface={activeSurf.isDark}
        />
      </AbsoluteFill>
    </SurfaceContext.Provider>
  );
};
