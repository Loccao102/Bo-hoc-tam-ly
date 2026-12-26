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
import { FontStyles } from "../components/PaperElements";
import { FONT_FAMILY } from "../theme";
import { BarChart, LineChart, NewspaperZoom } from "./BusinessCharts";
import {
  COW_MOOD_MAP,
  ChannelTheme,
  CowMood,
  ShowrunnerBeat,
  ShowrunnerBundle,
  getChannelTheme,
} from "./channelThemes";
import { CostBreakdown } from "./CostBreakdown";
import { ExplodedLayer } from "./ExplodedLayer";
import { TacticalMap, VietnamMap } from "./TacticalMap";
import { TacticalPitch } from "./TacticalPitch";
import { AtlasAndAshV5 } from "../v5/channels/AtlasAndAshV5";
import { BoHocDiaLyV5 } from "../v5/channels/BoHocDiaLyV5";
import { BoHocLichSuV5 } from "../v5/channels/BoHocLichSuV5";
import { BoHocVanV5 } from "../v5/channels/BoHocVanV5";
import { ChronosAndCrownV5 } from "../v5/channels/ChronosAndCrownV5";
import { LikeSubscribeCtaV6 } from "../v5/LikeSubscribeCtaV6";
import { AtlasAndAshVideo } from "./channels/AtlasAndAshVideo";
import { BoBocGiaVideo } from "./channels/BoBocGiaVideo";
import { BoHocLichSuVideo } from "./channels/BoHocLichSuVideo";
import { LedgerAndLoreVideo } from "./channels/LedgerAndLoreVideo";
import { SaBan90Video } from "./channels/SaBan90Video";

export type UniversalShowrunnerVideoProps = {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
};

/* -------------------------------------------------------------------------- */
/* Built-in visual modules: KenBurnsPhoto & SplitCompare                      */
/* -------------------------------------------------------------------------- */

const KenBurnsPhotoModule: React.FC<{
  theme: ChannelTheme;
  src?: string;
  caption?: string;
  credit?: string;
  headline?: string;
  compact?: boolean;
}> = ({ theme, src, caption, credit, headline, compact = false }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 120], [1.02, 1.14], { extrapolateRight: "clamp" });
  const tx = interpolate(frame, [0, 120], [0, -18], { extrapolateRight: "clamp" });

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
        borderRadius: 24,
        border: `1.5px solid ${theme.border}`,
        overflow: "hidden",
        position: "relative",
        background: `radial-gradient(circle at 45% 40%, ${theme.bgSecondary} 0%, ${theme.bg} 85%)`,
        fontFamily: FONT_FAMILY,
      }}
    >
      {resolvedSrc ? (
        <Img
          src={resolvedSrc}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale}) translateX(${tx}px)`,
          }}
        />
      ) : (
        /* Editorial archival fallback frame when no external photo is attached */
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 40,
            transform: `scale(${scale})`,
            backgroundImage: `linear-gradient(${theme.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${theme.gridColor} 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
          }}
        >
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 24,
              border: `2px solid ${theme.accent}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: theme.accent,
              fontSize: 36,
              fontWeight: 800,
              marginBottom: 22,
              backgroundColor: "rgba(0,0,0,0.3)",
            }}
          >
            ◈
          </div>
          <div
            style={{
              fontSize: compact ? 28 : 34,
              fontWeight: 800,
              color: theme.text,
              textAlign: "center",
              maxWidth: 620,
              lineHeight: 1.25,
            }}
          >
            {headline || caption || theme.name}
          </div>
        </div>
      )}

      {/* Cinematic lower gradient & caption */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(0,0,0,0.05) 45%, rgba(0,0,0,0.82) 100%)",
          pointerEvents: "none",
        }}
      />
      {(caption || credit) && (
        <div
          style={{
            position: "absolute",
            left: 24,
            right: 24,
            bottom: 22,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: 16,
          }}
        >
          <div style={{ fontSize: compact ? 18 : 20, fontWeight: 700, color: "#FFFFFF" }}>
            {caption}
          </div>
          {credit && (
            <div style={{ fontSize: 12, fontWeight: 700, color: theme.accent, letterSpacing: 1.2, textTransform: "uppercase" }}>
              {credit}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface SplitSide {
  title: string;
  badge?: string;
  value?: string;
  bullets?: string[];
  isWinner?: boolean;
}

const SplitCompareModule: React.FC<{
  theme: ChannelTheme;
  title?: string;
  left?: SplitSide;
  right?: SplitSide;
  compact?: boolean;
}> = ({
  theme,
  title = "HEAD-TO-HEAD COMPARISON",
  left = {
    title: "LEGACY MODEL",
    badge: "OPTION A",
    value: "$890",
    bullets: ["High retail overhead", "Multi-tier distribution", "Slow iteration cycle"],
  },
  right = {
    title: "DISRUPTOR MODEL",
    badge: "OPTION B",
    value: "$199",
    bullets: ["Direct-to-factory BOM", "Vertical silicon stack", "4.5x cost efficiency"],
    isWinner: true,
  },
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftIn = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const rightIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 90 } });

  const renderCard = (side: SplitSide, anim: number, isRight: boolean) => {
    const accent = side.isWinner ? theme.accent : theme.danger;
    return (
      <div
        style={{
          flex: 1,
          padding: compact ? "22px 18px" : "28px 26px",
          borderRadius: 20,
          backgroundColor: theme.surface,
          border: `2px solid ${side.isWinner ? theme.accent : "rgba(255,255,255,0.12)"}`,
          transform: `translateY(${interpolate(anim, [0, 1], [28, 0])}px)`,
          opacity: anim,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 16,
        }}
      >
        <div>
          <div
            style={{
              display: "inline-block",
              padding: "4px 10px",
              borderRadius: 999,
              backgroundColor: side.isWinner ? `${theme.accent}22` : "rgba(255,255,255,0.08)",
              color: side.isWinner ? theme.accent : theme.textMuted,
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 1.4,
            }}
          >
            {side.badge || (isRight ? "SIDE B" : "SIDE A")}
          </div>
          <div style={{ fontSize: compact ? 22 : 26, fontWeight: 800, color: theme.text, marginTop: 10 }}>
            {side.title}
          </div>
          {side.value && (
            <div style={{ fontSize: compact ? 38 : 46, fontWeight: 800, color: accent, marginTop: 8 }}>
              {side.value}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {(side.bullets || []).map((b, i) => (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: compact ? 15 : 17, color: theme.textMuted, fontWeight: 600 }}>
              <span style={{ color: accent, fontWeight: 800 }}>{side.isWinner ? "✓" : "✕"}</span>
              <span>{b}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: compact ? "22px 18px" : "28px 30px",
        backgroundColor: theme.bg,
        borderRadius: 24,
        border: `1.5px solid ${theme.border}`,
        fontFamily: FONT_FAMILY,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.2, color: theme.accent, marginBottom: 16 }}>
        {title}
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: compact ? "column" : "row", gap: compact ? 16 : 22, position: "relative" }}>
        {renderCard(left, leftIn, false)}
        {/* Center VS pill */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: 52,
            height: 52,
            borderRadius: "50%",
            backgroundColor: theme.accent,
            color: "#0D1117",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 900,
            fontSize: 18,
            boxShadow: "0 10px 28px rgba(0,0,0,0.45)",
            zIndex: 4,
          }}
        >
          VS
        </div>
        {renderCard(right, rightIn, true)}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Visual Module Dispatcher (all 10 visual_module types)                      */
/* -------------------------------------------------------------------------- */

const renderVisualModule = (beat: ShowrunnerBeat, theme: ChannelTheme, compact: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;

  switch (beat.visual_module) {
    case "KenBurnsPhoto":
      return (
        <KenBurnsPhotoModule
          theme={theme}
          src={vp.src}
          caption={vp.caption || beat.headline}
          credit={vp.credit}
          headline={beat.headline}
          compact={compact}
        />
      );
    case "VietnamMap":
      return <VietnamMap theme={theme} compact={compact} {...vp} />;
    case "TacticalMap":
      return <TacticalMap theme={theme} variant="global" compact={compact} {...vp} />;
    case "TacticalPitch":
      return <TacticalPitch theme={theme} compact={compact} {...vp} />;
    case "BarChart":
      return <BarChart theme={theme} compact={compact} {...vp} />;
    case "LineChart":
      return <LineChart theme={theme} compact={compact} {...vp} />;
    case "ExplodedLayer":
      return <ExplodedLayer theme={theme} compact={compact} {...vp} />;
    case "CostBreakdown":
      return <CostBreakdown theme={theme} compact={compact} {...vp} />;
    case "NewspaperZoom":
      return <NewspaperZoom theme={theme} compact={compact} {...vp} />;
    case "SplitCompare":
      return <SplitCompareModule theme={theme} compact={compact} {...vp} />;
    default:
      return (
        <KenBurnsPhotoModule
          theme={theme}
          headline={beat.headline}
          caption={beat.narration}
          compact={compact}
        />
      );
  }
};

/* -------------------------------------------------------------------------- */
/* BullHost Mascot Overlay Badge (all 8 cow_mood values)                      */
/* -------------------------------------------------------------------------- */

const BullMoodBadge: React.FC<{
  cowMood: CowMood;
  theme: ChannelTheme;
  compact: boolean;
}> = ({ cowMood, theme, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mapping = COW_MOOD_MAP[cowMood] || COW_MOOD_MAP.explaining;
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const mouthOpen = 0.25 + Math.abs(Math.sin(frame * 0.28)) * 0.55;

  const badgeSize = compact ? 200 : 210;

  return (
    <div
      style={{
        position: "absolute",
        right: compact ? 28 : 42,
        bottom: compact ? 210 : 42,
        zIndex: 20,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `scale(${pop})`,
        transformOrigin: "bottom right",
      }}
    >
      <div
        style={{
          width: badgeSize,
          height: badgeSize,
          borderRadius: "50%",
          backgroundColor: theme.surface,
          border: `3.5px solid ${theme.accent}`,
          boxShadow: "0 16px 40px rgba(0, 0, 0, 0.5)",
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
          outfit={theme.defaultOutfit}
          lookAt={mapping.lookAt}
          mouthOpen={mouthOpen}
          chalkMode={false}
          scale={compact ? 0.62 : 0.65}
          closeup
          pip
        />
      </div>
      <div
        style={{
          marginTop: -16,
          padding: "5px 14px",
          borderRadius: 999,
          backgroundColor: theme.accent,
          color: "#0D1117",
          fontSize: 12,
          fontWeight: 900,
          letterSpacing: 1.4,
          boxShadow: "0 4px 12px rgba(0,0,0,0.35)",
          fontFamily: FONT_FAMILY,
        }}
      >
        {mapping.label}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat View: Short 9:16 & Long 16:9 (55% Visual | 45% Kinetic Keypoints)     */
/* -------------------------------------------------------------------------- */

const ShowrunnerBeatStage: React.FC<{
  beat: ShowrunnerBeat;
  theme: ChannelTheme;
  isLong: boolean;
  beatIndex: number;
  totalBeats: number;
}> = ({ beat, theme, isLong, beatIndex, totalBeats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 95 } });
  const keypoints = beat.keypoints && beat.keypoints.length > 0 ? beat.keypoints : [];

  if (isLong) {
    /* 1920x1080 Split Layout: Left 55% Visual | Right 45% Kinetic Keypoints */
    return (
      <AbsoluteFill
        style={{
          padding: "96px 52px 52px 52px",
          display: "flex",
          flexDirection: "row",
          gap: 36,
          fontFamily: FONT_FAMILY,
        }}
      >
        {/* Left 55%: Visual Module */}
        <div
          style={{
            flex: "0 0 55%",
            height: "100%",
            transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
            opacity: enter,
          }}
        >
          {renderVisualModule(beat, theme, false)}
        </div>

        {/* Right 45%: Kinetic Keypoints Panel */}
        <div
          style={{
            flex: 1,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "16px 12px",
            gap: 22,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span
              style={{
                padding: "6px 14px",
                borderRadius: 999,
                backgroundColor: `${theme.accent}22`,
                border: `1px solid ${theme.accent}`,
                color: theme.accent,
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: 1.8,
                textTransform: "uppercase",
              }}
            >
              {beat.kicker || `BEAT 0${beatIndex + 1} / 0${totalBeats}`}
            </span>
            <span style={{ fontSize: 13, fontWeight: 700, color: theme.textMuted, letterSpacing: 1.2 }}>
              {beat.visual_module}
            </span>
          </div>

          <div
            style={{
              fontSize: 48,
              fontWeight: 800,
              lineHeight: 1.15,
              color: theme.text,
              letterSpacing: -0.6,
              transform: `translateX(${interpolate(enter, [0, 1], [24, 0])}px)`,
              opacity: enter,
            }}
          >
            {beat.headline}
          </div>

          {beat.statCallout && (
            <div
              style={{
                padding: "14px 20px",
                borderRadius: 16,
                backgroundColor: `${theme.accent}18`,
                borderLeft: `5px solid ${theme.accent}`,
                fontSize: 28,
                fontWeight: 800,
                color: theme.accent,
              }}
            >
              {beat.statCallout}
            </div>
          )}

          {keypoints.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 4 }}>
              {keypoints.map((kp, i) => {
                const kpAnim = spring({
                  frame: Math.max(0, frame - 8 - i * 7),
                  fps,
                  config: { damping: 16, stiffness: 100 },
                });
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 14,
                      padding: "14px 18px",
                      borderRadius: 14,
                      backgroundColor: "rgba(255,255,255,0.04)",
                      border: `1px solid ${theme.border}`,
                      transform: `translateX(${interpolate(kpAnim, [0, 1], [32, 0])}px)`,
                      opacity: kpAnim,
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        backgroundColor: theme.accent,
                        color: "#0D1117",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 14,
                        fontWeight: 900,
                        flexShrink: 0,
                        marginTop: 2,
                      }}
                    >
                      {i + 1}
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 600, color: theme.text, lineHeight: 1.38 }}>
                      {kp}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {beat.narration && (
            <div
              style={{
                marginTop: "auto",
                padding: "16px 20px",
                borderRadius: 14,
                backgroundColor: "rgba(0,0,0,0.34)",
                border: "1px solid rgba(255,255,255,0.08)",
                fontSize: 20,
                fontWeight: 500,
                color: theme.textMuted,
                lineHeight: 1.45,
              }}
            >
              “{beat.narration}”
            </div>
          )}
        </div>

        {beat.cow_mood && <BullMoodBadge cowMood={beat.cow_mood} theme={theme} compact={false} />}
      </AbsoluteFill>
    );
  }

  /* 1080x1920 Vertical Short 9:16 Layout */
  return (
    <AbsoluteFill
      style={{
        padding: "120px 44px 110px 44px",
        display: "flex",
        flexDirection: "column",
        gap: 24,
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Top Headline Block */}
      <div style={{ transform: `translateY(${interpolate(enter, [0, 1], [-18, 0])}px)`, opacity: enter }}>
        <div
          style={{
            display: "inline-block",
            padding: "6px 14px",
            borderRadius: 999,
            backgroundColor: `${theme.accent}22`,
            border: `1px solid ${theme.accent}`,
            color: theme.accent,
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: 1.8,
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          {beat.kicker || theme.tagline}
        </div>
        <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.14, color: theme.text }}>
          {beat.headline}
        </div>
      </div>

      {/* Center Visual Module Stage */}
      <div
        style={{
          flex: 1,
          minHeight: 760,
          transform: `scale(${interpolate(enter, [0, 1], [0.96, 1])})`,
          opacity: enter,
        }}
      >
        {renderVisualModule(beat, theme, true)}
      </div>

      {/* Bottom Kinetic Keypoints / Subtitle Strip */}
      <div
        style={{
          padding: "22px 24px",
          borderRadius: 20,
          backgroundColor: "rgba(0, 0, 0, 0.42)",
          border: `1.5px solid ${theme.border}`,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {beat.statCallout && (
          <div style={{ fontSize: 28, fontWeight: 900, color: theme.accent }}>
            {beat.statCallout}
          </div>
        )}
        {beat.narration ? (
          <div style={{ fontSize: 26, fontWeight: 700, color: theme.text, lineHeight: 1.38 }}>
            {beat.narration}
          </div>
        ) : (
          keypoints.slice(0, 2).map((kp, i) => (
            <div key={i} style={{ fontSize: 24, fontWeight: 700, color: theme.text, lineHeight: 1.35 }}>
              • {kp}
            </div>
          ))
        )}
      </div>

      {beat.cow_mood && <BullMoodBadge cowMood={beat.cow_mood} theme={theme} compact={true} />}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* UniversalShowrunnerVideo Root Component                                    */
/* -------------------------------------------------------------------------- */

export const UniversalShowrunnerVideo: React.FC<UniversalShowrunnerVideoProps> = ({
  bundle,
  mode,
  noMusic = false,
}) => {
  const { width, height } = useVideoConfig();
  const isLongMode = mode ? mode === "long16x9" : width > height;
  const chTheme = getChannelTheme(bundle.channel);
  const ctaSurface: "light" | "dark" =
    bundle.channel === "vn-teardown" || bundle.channel === "vn-lit" ? "light" : "dark";
  const ctaOverlay = (
    <LikeSubscribeCtaV6
      channelName={chTheme.name}
      lang={chTheme.lang}
      surface={ctaSurface}
      compact={!isLongMode}
    />
  );

  /* Route to bespoke broadcast-grade channel compositions + Universal Like & Subscribe CTA */
  if (bundle.channel === "global-biz") {
    return (
      <AbsoluteFill>
        <LedgerAndLoreVideo bundle={bundle} mode={mode} noMusic={noMusic} />
        {ctaOverlay}
      </AbsoluteFill>
    );
  }
  if (bundle.channel === "global-geo") {
    return (
      <AbsoluteFill>
        <AtlasAndAshV5 bundle={bundle} mode={mode} noMusic={noMusic} />
        {ctaOverlay}
      </AbsoluteFill>
    );
  }
  if (bundle.channel === "vn-geo") {
    return (
      <AbsoluteFill>
        <BoHocDiaLyV5 bundle={bundle} mode={mode} noMusic={noMusic} />
        {ctaOverlay}
      </AbsoluteFill>
    );
  }
  if (bundle.channel === "vn-sport") {
    return (
      <AbsoluteFill>
        <SaBan90Video bundle={bundle} mode={mode} noMusic={noMusic} />
        {ctaOverlay}
      </AbsoluteFill>
    );
  }
  if (bundle.channel === "vn-history") {
    return (
      <AbsoluteFill>
        <BoHocLichSuV5 bundle={bundle} mode={mode} noMusic={noMusic} />
        {ctaOverlay}
      </AbsoluteFill>
    );
  }
  if (bundle.channel === "global-history") {
    return (
      <AbsoluteFill>
        <ChronosAndCrownV5 bundle={bundle} mode={mode} noMusic={noMusic} />
        {ctaOverlay}
      </AbsoluteFill>
    );
  }
  if (bundle.channel === "vn-teardown") {
    return (
      <AbsoluteFill>
        <BoBocGiaVideo bundle={bundle} mode={mode} noMusic={noMusic} />
        {ctaOverlay}
      </AbsoluteFill>
    );
  }
  if (bundle.channel === "vn-lit") {
    return (
      <AbsoluteFill>
        <BoHocVanV5 bundle={bundle} mode={mode} noMusic={noMusic} />
        {ctaOverlay}
      </AbsoluteFill>
    );
  }

  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const isLong = isLongMode;
  const theme = chTheme;
  const progressPct = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames)) * 100));

  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
        fontFamily: FONT_FAMILY,
        overflow: "hidden",
      }}
    >
      <FontStyles />

      {/* Channel background texture */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${theme.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${theme.gridColor} 1px, transparent 1px)`,
          backgroundSize: isLong ? "48px 48px" : "40px 40px",
          pointerEvents: "none",
        }}
      />

      {/* Top Channel HUD */}
      <div
        style={{
          position: "absolute",
          top: isLong ? 28 : 42,
          left: isLong ? 52 : 44,
          right: isLong ? 52 : 44,
          zIndex: 30,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: theme.accent,
              boxShadow: `0 0 12px ${theme.accent}`,
            }}
          />
          <span style={{ fontSize: 16, fontWeight: 900, letterSpacing: 2.2, color: theme.text }}>
            {theme.badgeText}
          </span>
          <span style={{ fontSize: 14, fontWeight: 600, color: theme.textMuted }}>
            · {bundle.episodeId}
          </span>
        </div>
        <div style={{ fontSize: 14, fontWeight: 700, color: theme.textMuted, letterSpacing: 1.2 }}>
          {bundle.title}
        </div>
      </div>

      {/* Beat Sequences */}
      {bundle.beats.map((beat, idx) => (
        <Sequence key={beat.id} from={beat.startFrame} durationInFrames={beat.durationFrames}>
          <ShowrunnerBeatStage
            beat={beat}
            theme={theme}
            isLong={isLong}
            beatIndex={idx}
            totalBeats={bundle.beats.length}
          />
        </Sequence>
      ))}

      {/* Bottom Progress Bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 8,
          backgroundColor: "rgba(255,255,255,0.1)",
          zIndex: 40,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: "100%",
            backgroundColor: theme.accent,
          }}
        />
      </div>

      {/* Optional Audio Track */}
      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Clean Default Props for Remotion Studio Previews                           */
/* -------------------------------------------------------------------------- */

export const DEFAULT_SHORT_BUNDLE: ShowrunnerBundle = {
  channel: "vn-teardown",
  episodeId: "TD-01",
  title: "Bóc Giá Đồng Hồ Thông Minh 18 Triệu",
  fps: 30,
  totalFrames: 360,
  beats: [
    {
      id: "b1",
      startFrame: 0,
      durationFrames: 120,
      visual_module: "ExplodedLayer",
      kicker: "PHẦN 01 · BÓC TÁCH LINH KIỆN",
      headline: "5 Lớp Vật Liệu Bên Trong Chiếc Đồng Hồ 18 Triệu",
      narration: "Mặt kính Sapphire, khung Titan cấp 5 và bo mạch 6 lớp — tổng giá linh kiện thực sự là bao nhiêu?",
      cow_mood: "detective",
      visualProps: {
        productName: "ULTRA TITANIUM WATCH",
        productSubtitle: "BÓC TÁCH 5 LỚP LINH KIỆN",
      },
    },
    {
      id: "b2",
      startFrame: 120,
      durationFrames: 120,
      visual_module: "CostBreakdown",
      kicker: "PHẦN 02 · GIÁ VỐN VS GIÁ BÁN",
      headline: "Giá Vốn 4.8 Triệu, Bán Ra 18 Triệu?",
      statCallout: "BIÊN LỢI NHUẬN GỘP 73%",
      narration: "Phần lớn số tiền bạn trả không nằm ở phần cứng, mà nằm ở biên lợi nhuận thương hiệu.",
      cow_mood: "calculating",
      visualProps: {
        title: "GIÁ VỐN (COGS) VS GIÁ BÁN LẺ",
        currency: "VND",
        retailPrice: 18000000,
        slices: [
          { label: "Linh kiện & Chipset", amount: 3100000, color: "#06B6D4" },
          { label: "Lắp ráp & Kiểm định", amount: 950000, color: "#38BDF8" },
          { label: "Hộp & Vận chuyển", amount: 750000, color: "#818CF8" },
          { label: "Thương hiệu & Bán lẻ", amount: 13200000, color: "#EF4444", isMarkup: true },
        ],
      },
    },
    {
      id: "b3",
      startFrame: 240,
      durationFrames: 120,
      visual_module: "TacticalPitch",
      kicker: "PHẦN 03 · SA BÀN 90'",
      headline: "Cấu Trúc 3-2-5 Phá Vỡ Low-Block",
      narration: "Chuyển sang Sa Bàn 90': cách kéo giãn trung vệ đối phương để mở khóa hành lang trong.",
      cow_mood: "strategist",
    },
  ],
};

export const DEFAULT_LONG_BUNDLE: ShowrunnerBundle = {
  channel: "global-biz",
  episodeId: "GB-01",
  title: "The $40B Semiconductor Collapse",
  fps: 30,
  totalFrames: 450,
  beats: [
    {
      id: "l1",
      startFrame: 0,
      durationFrames: 150,
      visual_module: "LineChart",
      kicker: "CHAPTER 01 · THE FALL",
      headline: "How an Icon Lost 82% of Its Valuation in 36 Months",
      statCallout: "-$97B MARKET CAP ERASED",
      keypoints: [
        "Missed the mobile & AI accelerator inflection point",
        "Foundry CapEx ballooned past $25B/year",
        "Gross margins compressed from 60% to 38%",
      ],
      narration: "Between 2021 and 2024, one strategic miscalculation erased nearly a hundred billion dollars.",
      cow_mood: "shocked",
    },
    {
      id: "l2",
      startFrame: 150,
      durationFrames: 150,
      visual_module: "NewspaperZoom",
      kicker: "CHAPTER 02 · SEC FILING",
      headline: "The Footnote Wall Street Ignored",
      keypoints: [
        "Buried inside Exhibit 99.1 of the annual 10-K",
        "Off-balance-sheet foundry commitments triggered debt covenants",
      ],
      narration: "The warning signs were never secret — they were printed in plain sight inside the 10-K.",
      cow_mood: "skeptical",
    },
    {
      id: "l3",
      startFrame: 300,
      durationFrames: 150,
      visual_module: "VietnamMap",
      kicker: "CHAPTER 03 · GEOGRAPHY & HISTORY",
      headline: "Strategic Corridors & Historical Chokepoints",
      keypoints: [
        "Animated MapZoom camera locks onto key theaters",
        "RouteArrow vectors trace troop or trade movements",
      ],
      narration: "Whether in supply chains or ancient campaigns, geography always dictates the outcome.",
      cow_mood: "explaining",
    },
  ],
};
