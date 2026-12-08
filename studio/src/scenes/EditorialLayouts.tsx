import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { resolveSurfacePalette } from "../components/DynamicBackdrop";
import { ArchivalPortrait } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE } from "../theme";
import { ActiveEpisodeBundle, AlignedBeat, ArtStyleId, BeatBgTone, BullPlacementId } from "../types";

interface LayoutProps {
  beat: AlignedBeat;
  bundle: ActiveEpisodeBundle;
  mouthOpen: number;
}

const CornerReactionBull: React.FC<{
  beat: AlignedBeat;
  bundle: ActiveEpisodeBundle;
  mouthOpen: number;
  placement: BullPlacementId;
  isWide: boolean;
}> = ({ beat, bundle, mouthOpen, placement, isWide }) => {
  if (placement === "none") return null;
  const isLeft = placement === "left";
  return (
    <div
      style={{
        position: "absolute",
        top: isWide ? undefined : 154,
        bottom: isWide ? 182 : undefined,
        right: isLeft ? undefined : isWide ? 54 : 34,
        left: isLeft ? (isWide ? 54 : 34) : undefined,
        zIndex: 18,
      }}
    >
      <BullHost
        mood={beat.mood}
        pose={beat.pose}
        prop={beat.prop}
        outfit={bundle.outfit}
        lookAt={isLeft ? "right" : "left"}
        mouthOpen={mouthOpen}
        pip
        scale={isWide ? 1.18 : 0.96}
      />
    </div>
  );
};

/**
 * 1. FULL BLEED PHOTO (Cinematic Documentary Frame — 100% viewport archival photo + Ken Burns + Editorial Overlay)
 * ZERO white paper box! Ideal for real-world hooks, historical context, dramatic reveals.
 */
export const FullBleedPhotoLayout: React.FC<LayoutProps> = ({ beat, bundle, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isWide = width > height;
  const props = beat.sceneProps || {};
  const photo = props.photo || props.portrait || bundle.meta.coverPhoto;
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 150 } });
  const prog = frame / Math.max(1, beat.durationFrames);
  const kbScale = 1.04 + 0.08 * prog;
  const kbX = interpolate(prog, [0, 1], [-12, 12]);
  const bullPos: BullPlacementId = beat.bull || "none";
  const accent = props.tone === "teal" ? "#4AD6E8" : props.tone === "gold" ? "#F5BE4F" : "#EF5B4C";

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", backgroundColor: "#111317" }}>
      {photo && (
        <Img
          src={staticFile(photo)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: props.photoPos || "center 32%",
            transform: `scale(${kbScale}) translateX(${kbX}px)`,
            filter: props.sepia ? "sepia(0.32) contrast(1.08)" : "contrast(1.06) brightness(0.84)",
          }}
        />
      )}

      {/* Cinematic top & bottom gradient scrims for razor-sharp typography */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isWide
            ? "linear-gradient(180deg, rgba(10,12,16,0.72) 0%, rgba(10,12,16,0.22) 34%, rgba(10,12,16,0.55) 66%, rgba(10,12,16,0.92) 100%)"
            : "linear-gradient(180deg, rgba(10,12,16,0.78) 0%, rgba(10,12,16,0.18) 32%, rgba(10,12,16,0.58) 62%, rgba(10,12,16,0.94) 100%)",
        }}
      />

      {/* Editorial floating typography block */}
      <div
        style={{
          position: "absolute",
          left: isWide ? 84 : 52,
          right: isWide ? (bullPos === "none" ? 180 : 320) : 52,
          bottom: isWide ? 196 : 550,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 16,
          fontFamily: FONT_FAMILY,
          transform: `translateY(${(1 - enter) * 28}px)`,
          opacity: enter,
          zIndex: 10,
        }}
      >
        {beat.kicker && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              backgroundColor: accent,
              color: "#111317",
              padding: "7px 18px",
              borderRadius: 5,
              fontSize: isWide ? 20 : 21,
              fontWeight: 900,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            {beat.kicker}
          </div>
        )}

        <div
          style={{
            fontSize: isWide ? (beat.headline.length > 42 ? 54 : 66) : beat.headline.length > 36 ? 48 : 58,
            fontWeight: 900,
            lineHeight: 1.12,
            color: "#FFFFFF",
            textShadow: "0 6px 26px rgba(0,0,0,0.65)",
            maxWidth: isWide ? 1320 : 960,
          }}
        >
          {beat.headline}
        </div>

        {(props.heroStat || props.subLabel || props.quote) && (
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 18,
              padding: "14px 22px",
              backgroundColor: "rgba(14,17,22,0.72)",
              borderLeft: `6px solid ${accent}`,
              borderRadius: "0 8px 8px 0",
              maxWidth: isWide ? 1120 : 920,
            }}
          >
            {props.heroStat && (
              <span style={{ fontSize: isWide ? 54 : 46, fontWeight: 900, color: accent, lineHeight: 1, whiteSpace: "nowrap", flexShrink: 0 }}>
                {props.heroStat}
              </span>
            )}
            <span style={{ fontSize: isWide ? 26 : 25, fontWeight: 700, color: "#F2F4F8", lineHeight: 1.32 }}>
              {props.subLabel || props.heroLabel || props.quote}
            </span>
          </div>
        )}

        {(props.photoCaption || props.source) && (
          <div style={{ fontSize: isWide ? 17 : 18, fontWeight: 600, color: "rgba(235,240,248,0.78)" }}>
            {props.photoCaption || props.source}
          </div>
        )}
      </div>

      <CornerReactionBull beat={beat} bundle={bundle} mouthOpen={mouthOpen} placement={bullPos} isWide={isWide} />
    </div>
  );
};

/**
 * 2. KINETIC TYPE (Full-Screen Poster Typography — Oversized Ghost Stat + Staggered Animated Headline + Highlights)
 * ZERO boxes! Maximum punch for surprising numbers, manifesto lines, or chapter hooks.
 */
export const KineticTypeLayout: React.FC<LayoutProps> = ({ beat, bundle, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isWide = width > height;
  const props = beat.sceneProps || {};
  const surf = resolveSurfacePalette(bundle.artStyle as ArtStyleId, beat.bg as BeatBgTone, false);
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 165 } });
  const barW = interpolate(frame, [8, 28], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const ghostText = String(props.ghostText || props.heroStat || props.statNumber || props.yearBadge || "");
  const bullets: string[] = Array.isArray(props.bullets) ? props.bullets : [];
  const bullPos: BullPlacementId = beat.bull || "none";

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", fontFamily: FONT_FAMILY }}>
      {/* Giant background ghost number/year watermark */}
      {ghostText && (
        <div
          style={{
            position: "absolute",
            right: isWide ? 40 : -30,
            top: isWide ? 110 : 210,
            fontSize: isWide ? 360 : 290,
            fontWeight: 900,
            lineHeight: 0.9,
            color: surf.isDark ? "rgba(255,255,255,0.065)" : "rgba(30,29,27,0.065)",
            letterSpacing: "-0.04em",
            pointerEvents: "none",
            transform: `translateX(${(1 - enter) * 45}px)`,
          }}
        >
          {ghostText}
        </div>
      )}

      <div
        style={{
          position: "absolute",
          top: isWide ? 148 : 230,
          left: isWide ? 110 : 62,
          right: isWide ? (bullPos === "none" ? 120 : 420) : 62,
          bottom: isWide ? 185 : 550,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          gap: isWide ? 24 : 26,
        }}
      >
        {beat.kicker && (
          <div
            style={{
              fontSize: isWide ? 22 : 23,
              fontWeight: 900,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: surf.accent,
              opacity: enter,
              transform: `translateY(${(1 - enter) * -14}px)`,
            }}
          >
            — {beat.kicker}
          </div>
        )}

        {props.heroStat && (
          <div
            style={{
              fontSize: isWide ? 132 : 128,
              fontWeight: 900,
              lineHeight: 0.95,
              color: surf.accent,
              letterSpacing: "-0.03em",
              transform: `scale(${0.86 + 0.14 * enter})`,
              transformOrigin: "left center",
              opacity: enter,
            }}
          >
            {props.heroStat}
          </div>
        )}

        <div
          style={{
            fontSize: isWide
              ? beat.headline.length > 40 ? 58 : 74
              : beat.headline.length > 36 ? 52 : 64,
            fontWeight: 900,
            lineHeight: 1.12,
            color: surf.ink,
            transform: `translateY(${(1 - enter) * 26}px)`,
            opacity: enter,
          }}
        >
          {beat.headline}
        </div>

        {/* Animated kinetic accent bar */}
        <div style={{ width: isWide ? 420 : 340, height: 10, backgroundColor: surf.isDark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.12)", borderRadius: 6, overflow: "hidden" }}>
          <div style={{ width: `${barW}%`, height: "100%", backgroundColor: surf.accent }} />
        </div>

        {(props.subLabel || props.callout || props.quote) && (
          <div
            style={{
              fontSize: isWide ? 30 : 29,
              fontWeight: 700,
              lineHeight: 1.38,
              color: surf.inkSoft,
              maxWidth: isWide ? 1180 : 940,
            }}
          >
            {props.subLabel || props.callout || props.quote}
          </div>
        )}

        {bullets.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 4 }}>
            {bullets.slice(0, 3).map((b, idx) => {
              const sp = spring({ frame: Math.max(0, frame - 10 - idx * 8), fps, config: { damping: 16, stiffness: 165 } });
              return (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 14,
                    fontSize: isWide ? 25 : 24,
                    fontWeight: 700,
                    color: surf.ink,
                    lineHeight: 1.32,
                    opacity: sp,
                    transform: `translateX(${(1 - sp) * 24}px)`,
                  }}
                >
                  <span style={{ color: surf.accent, fontWeight: 900 }}>▸</span>
                  <span>{b}</span>
                </div>
              );
            })}
          </div>
        )}

        {props.source && (
          <div style={{ fontSize: 18, fontWeight: 700, color: surf.inkSoft, opacity: 0.85, marginTop: 8 }}>
            {bundle.lang === "en" ? "Source: " : "Nguồn: "}{props.source}
          </div>
        )}
      </div>

      <CornerReactionBull beat={beat} bundle={bundle} mouthOpen={mouthOpen} placement={bullPos} isWide={isWide} />
    </div>
  );
};

/**
 * 3. SPLIT SCREEN (True Full-Bleed 50/50 Split — Photo|Editorial OR Side A vs Side B Color Blocks)
 * Left/Right on 16:9, Top/Bottom on 9:16. ZERO white card borders!
 */
export const SplitScreenLayout: React.FC<LayoutProps> = ({ beat, bundle, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isWide = width > height;
  const props = beat.sceneProps || {};
  const surf = resolveSurfacePalette(bundle.artStyle as ArtStyleId, beat.bg as BeatBgTone, false);
  const slide = spring({ frame, fps, config: { damping: 16, stiffness: 150 } });
  const prog = frame / Math.max(1, beat.durationFrames);
  const photo = props.photo || props.portrait;
  const bullPos: BullPlacementId = beat.bull || "none";

  // Mode A: 50% Full-Bleed Archival Photo + 50% Bold Editorial Color Block
  if (photo && !props.leftTitle) {
    return (
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: isWide ? "row" : "column", overflow: "hidden", fontFamily: FONT_FAMILY }}>
        {/* Half 1: Full-Bleed Photo */}
        <div style={{ position: "relative", flex: 1, overflow: "hidden", backgroundColor: "#111" }}>
          <Img
            src={staticFile(photo)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: props.photoPos || "center 28%",
              transform: `scale(${1.04 + 0.07 * prog})`,
            }}
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0.08) 45%, rgba(0,0,0,0.68) 100%)" }} />
          {props.photoCaption && (
            <div style={{ position: "absolute", left: 32, right: 32, bottom: 26, color: "#FFF", fontSize: 18, fontWeight: 700, textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>
              {props.photoCaption}
            </div>
          )}
        </div>

        {/* Half 2: Full-Bleed Solid Editorial Block */}
        <div
          style={{
            position: "relative",
            flex: 1,
            backgroundColor: surf.bgHex,
            padding: isWide ? "130px 76px 190px 68px" : "44px 54px 550px 54px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 20,
            borderLeft: isWide ? `5px solid ${surf.accent}` : undefined,
            borderTop: !isWide ? `5px solid ${surf.accent}` : undefined,
            transform: `translate${isWide ? "X" : "Y"}(${(1 - slide) * 40}px)`,
            opacity: slide,
          }}
        >
          {beat.kicker && (
            <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.10em", color: surf.accent, textTransform: "uppercase" }}>
              {beat.kicker}
            </div>
          )}
          <div style={{ fontSize: isWide ? 48 : 44, fontWeight: 900, lineHeight: 1.14, color: surf.ink }}>
            {beat.headline}
          </div>
          {props.heroStat && (
            <div style={{ fontSize: isWide ? 72 : 68, fontWeight: 900, color: surf.accent, lineHeight: 1 }}>
              {props.heroStat}
            </div>
          )}
          {(props.subLabel || props.quote || props.callout) && (
            <div style={{ fontSize: isWide ? 25 : 24, fontWeight: 700, lineHeight: 1.38, color: surf.inkSoft }}>
              {props.subLabel || props.quote || props.callout}
            </div>
          )}
          {props.source && (
            <div style={{ fontSize: 17, fontWeight: 700, color: surf.inkSoft, opacity: 0.8 }}>
              {bundle.lang === "en" ? "Source: " : "Nguồn: "}{props.source}
            </div>
          )}
        </div>

        <CornerReactionBull beat={beat} bundle={bundle} mouthOpen={mouthOpen} placement={bullPos} isWide={isWide} />
      </div>
    );
  }

  // Mode B: Full-Bleed Two-Tone Clash (Side A vs Side B — Myth vs Truth / Past vs Now)
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: isWide ? "row" : "column", overflow: "hidden", fontFamily: FONT_FAMILY }}>
      {/* Side A */}
      <div
        style={{
          flex: 1,
          backgroundColor: "#7E1F1B",
          padding: isWide ? "180px 68px 200px 80px" : "210px 54px 48px 54px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          gap: 16,
          transform: `translate${isWide ? "X" : "Y"}(${(1 - slide) * -32}px)`,
          opacity: slide,
        }}
      >
        <div style={{ backgroundColor: "rgba(0,0,0,0.32)", color: "#FFD5CE", padding: "6px 18px", borderRadius: 6, fontSize: 19, fontWeight: 800, letterSpacing: "0.08em" }}>
          {props.leftWeight || props.leftBadge || "✕ LẦM TƯỞNG"}
        </div>
        <div style={{ fontSize: isWide ? 48 : 44, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.15 }}>
          {props.leftTitle || props.leftLabel || ""}
        </div>
        {props.leftSub && (
          <div style={{ fontSize: isWide ? 25 : 24, fontWeight: 600, color: "#F8D7D2", lineHeight: 1.35, maxWidth: 640 }}>
            {props.leftSub}
          </div>
        )}
      </div>

      {/* Side B */}
      <div
        style={{
          flex: 1,
          backgroundColor: "#14494A",
          padding: isWide ? "180px 80px 200px 68px" : "48px 54px 550px 54px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          gap: 16,
          transform: `translate${isWide ? "X" : "Y"}(${(1 - slide) * 32}px)`,
          opacity: slide,
        }}
      >
        <div style={{ backgroundColor: "#F5BE4F", color: "#142626", padding: "6px 18px", borderRadius: 6, fontSize: 19, fontWeight: 900, letterSpacing: "0.08em" }}>
          ✓ {props.rightBadge || props.rightWeight || "SỰ THẬT KHOA HỌC"}
        </div>
        <div style={{ fontSize: isWide ? 48 : 44, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.15 }}>
          {props.rightTitle || props.rightLabel || ""}
        </div>
        {props.rightSub && (
          <div style={{ fontSize: isWide ? 25 : 24, fontWeight: 600, color: "#CBE8E4", lineHeight: 1.35, maxWidth: 640 }}>
            {props.rightSub}
          </div>
        )}
      </div>

      {/* Top Centered Headline Ribbon */}
      <div
        style={{
          position: "absolute",
          top: isWide ? 106 : 128,
          left: 48,
          right: 48,
          display: "flex",
          justifyContent: "center",
          zIndex: 14,
        }}
      >
        <div
          style={{
            backgroundColor: "#141518",
            color: "#FFFFFF",
            border: "3px solid #F5BE4F",
            padding: "12px 28px",
            borderRadius: 10,
            fontSize: isWide ? 32 : 29,
            fontWeight: 900,
            textAlign: "center",
            boxShadow: "0 10px 26px rgba(0,0,0,0.38)",
          }}
        >
          {beat.headline}
        </div>
      </div>

      {/* Center VS Medallion */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: isWide ? "50%" : "44%",
          transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * slide})`,
          width: 82,
          height: 82,
          borderRadius: "50%",
          backgroundColor: "#F5BE4F",
          border: "4px solid #141518",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 28,
          fontWeight: 900,
          color: "#141518",
          boxShadow: "0 8px 22px rgba(0,0,0,0.4)",
          zIndex: 16,
        }}
      >
        VS
      </div>

      <CornerReactionBull beat={beat} bundle={bundle} mouthOpen={mouthOpen} placement={bullPos} isWide={isWide} />
    </div>
  );
};

/**
 * 4. HERO HOST (Full-Screen Expressive Professor Bull Camera Cutaway + Floating Callout + Swinging Polaroid)
 * Breaks the monotonous "small bull at bottom" framing!
 */
export const HeroHostLayout: React.FC<LayoutProps> = ({ beat, bundle, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isWide = width > height;
  const props = beat.sceneProps || {};
  const surf = resolveSurfacePalette(bundle.artStyle as ArtStyleId, beat.bg as BeatBgTone, false);
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 155 } });
  const sway = Math.sin(frame * 0.08) * 1.6;
  const isBullLeft = beat.bull === "left";

  return (
    <div
      style={{
        position: "absolute",
        inset: isWide ? "112px 76px 175px" : "150px 52px 545px",
        display: "flex",
        flexDirection: isWide ? (isBullLeft ? "row" : "row-reverse") : "column",
        alignItems: "center",
        justifyContent: "center",
        gap: isWide ? 72 : 34,
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Giant Hero Professor Bull with spotlight aura */}
      <div
        style={{
          position: "relative",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${0.86 + 0.14 * enter})`,
          opacity: enter,
        }}
      >
        <div
          style={{
            position: "absolute",
            width: isWide ? 470 : 420,
            height: isWide ? 470 : 420,
            borderRadius: "50%",
            background: surf.isDark
              ? `radial-gradient(circle, ${surf.accent}33 0%, transparent 70%)`
              : `radial-gradient(circle, ${surf.accent}24 0%, transparent 70%)`,
          }}
        />
        <BullHost
          mood={beat.mood}
          pose={beat.pose}
          prop={beat.prop}
          outfit={bundle.outfit}
          lookAt={isWide ? (isBullLeft ? "right" : "left") : "audience"}
          mouthOpen={mouthOpen}
          closeup={beat.shot === "closeup"}
          scale={isWide ? 1.85 : 1.75}
        />
      </div>

      {/* Unboxed Floating Editorial Statement + Optional Swinging Archival Polaroid */}
      <div
        style={{
          flex: 1,
          maxWidth: isWide ? 980 : 940,
          display: "flex",
          flexDirection: "column",
          alignItems: isWide ? "flex-start" : "center",
          textAlign: isWide ? "left" : "center",
          gap: 18,
          transform: `translateY(${(1 - enter) * 20}px)`,
          opacity: enter,
        }}
      >
        {beat.kicker && (
          <div
            style={{
              display: "inline-block",
              backgroundColor: surf.accent,
              color: surf.isDark ? "#12151A" : "#FFFFFF",
              padding: "6px 18px",
              borderRadius: 6,
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: "0.08em",
            }}
          >
            {beat.kicker}
          </div>
        )}
        <div
          style={{
            fontSize: isWide ? 58 : 48,
            fontWeight: 900,
            lineHeight: 1.14,
            color: surf.ink,
          }}
        >
          {beat.headline}
        </div>
        {(props.subLabel || props.callout) && (
          <div style={{ fontSize: isWide ? 27 : 25, fontWeight: 700, lineHeight: 1.38, color: surf.inkSoft }}>
            {props.subLabel || props.callout}
          </div>
        )}
        {props.photo && (
          <div style={{ marginTop: 8, transform: `rotate(${-2.2 + sway}deg)` }}>
            <ArchivalPortrait
              src={props.photo}
              caption={props.photoCaption}
              width={isWide ? 360 : 340}
              height={isWide ? 245 : 235}
              rotateDeg={0}
              pin="tape"
            />
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * 5. FLOATING CANVAS (Open-Canvas Unboxed Bars / Quote / Steps directly on the episode's Art World!)
 * Strips away the heavy white bordered box so Blueprint Lab / Noir Dossier / Bold Poster breathe natively!
 */
export const FloatingCanvasLayout: React.FC<LayoutProps> = ({ beat, bundle, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isWide = width > height;
  const props = beat.sceneProps || {};
  const surf = resolveSurfacePalette(bundle.artStyle as ArtStyleId, beat.bg as BeatBgTone, false);
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
  const barProg = interpolate(frame, [8, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bars: Array<{ label: string; value: number; valueText?: string; tone?: string }> = Array.isArray(props.bars) ? props.bars : [];
  const nodes: Array<{ label: string; sub?: string; tone?: string }> = Array.isArray(props.nodes) ? props.nodes : [];
  const bullPos: BullPlacementId = beat.bull || "pip";

  return (
    <div
      style={{
        position: "absolute",
        inset: isWide ? "118px 86px 185px" : "155px 52px 555px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: isWide ? 24 : 20,
        fontFamily: FONT_FAMILY,
        opacity: enter,
      }}
    >
      {/* Header strip with bold editorial rule */}
      <div style={{ borderBottom: `3px solid ${surf.accent}`, paddingBottom: 14, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18 }}>
        <div style={{ flex: 1 }}>
          {beat.kicker && (
            <div style={{ fontSize: 19, fontWeight: 900, letterSpacing: "0.10em", color: surf.accent, marginBottom: 8 }}>
              {beat.kicker}
            </div>
          )}
          <div style={{ fontSize: isWide ? 48 : 40, fontWeight: 900, lineHeight: 1.14, color: surf.ink }}>
            {beat.headline}
          </div>
        </div>
        {!isWide && bullPos !== "none" && !props.photo && (
          <div style={{ flexShrink: 0 }}>
            <BullHost mood={beat.mood} pose={beat.pose} prop={beat.prop} outfit={bundle.outfit} lookAt="left" mouthOpen={mouthOpen} pip scale={0.86} />
          </div>
        )}
      </div>

      {/* Content row: Optional floating photo (+ inline Bull on 9:16!) + Open-canvas Bars / Quote / Steps */}
      <div style={{ display: "flex", flexDirection: isWide ? "row" : "column", alignItems: "center", gap: isWide ? 48 : 22, flex: 1 }}>
        {props.photo && (
          <div style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 28 }}>
            <ArchivalPortrait
              src={props.photo}
              caption={props.photoCaption}
              width={isWide ? 360 : 300}
              height={isWide ? 400 : 230}
              rotateDeg={-1.5}
              pin="pin"
            />
            {!isWide && bullPos !== "none" && (
              <BullHost mood={beat.mood} pose={beat.pose} prop={beat.prop} outfit={bundle.outfit} lookAt="left" mouthOpen={mouthOpen} pip scale={0.96} />
            )}
          </div>
        )}

        <div style={{ flex: 1, width: "100%", display: "flex", flexDirection: "column", gap: 18 }}>
          {props.heroStat && (
            <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
              <span style={{ fontSize: isWide ? 76 : 68, fontWeight: 900, color: surf.accent, lineHeight: 1 }}>
                {props.heroStat}
              </span>
              {props.heroLabel && (
                <span style={{ fontSize: isWide ? 24 : 22, fontWeight: 700, color: surf.ink, lineHeight: 1.32 }}>
                  {props.heroLabel}
                </span>
              )}
            </div>
          )}

          {props.quote && (
            <div style={{ borderLeft: `6px solid ${surf.accent}`, paddingLeft: 26 }}>
              <div style={{ fontSize: isWide ? 36 : 32, fontWeight: 800, color: surf.ink, lineHeight: 1.35 }}>
                “{props.quote}”
              </div>
              {props.author && (
                <div style={{ fontSize: 21, fontWeight: 800, color: surf.accent, marginTop: 14 }}>
                  — {props.author} {props.journal ? `· ${props.journal}` : ""}
                </div>
              )}
            </div>
          )}

          {bars.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {bars.map((b, idx) => {
                const maxV = Number(props.maxValue || 100);
                const pct = Math.max(6, Math.min(100, (Number(b.value || 0) / maxV) * 100));
                const col = b.tone === "red" || b.tone === "coral" ? "#E55347" : b.tone === "gold" ? "#F0B840" : surf.accent;
                return (
                  <div key={idx}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: isWide ? 23 : 21, fontWeight: 800, marginBottom: 8 }}>
                      <span style={{ color: surf.ink }}>{b.label}</span>
                      <span style={{ color: col }}>{b.valueText || `${b.value}%`}</span>
                    </div>
                    <div style={{ height: isWide ? 32 : 28, backgroundColor: surf.isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.10)", borderRadius: 6, overflow: "hidden" }}>
                      <div style={{ width: `${pct * barProg}%`, height: "100%", backgroundColor: col, borderRadius: 6 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {nodes.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {nodes.map((nd, idx) => {
                const sp = spring({ frame: Math.max(0, frame - idx * 8), fps, config: { damping: 16, stiffness: 165 } });
                return (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 18,
                      paddingBottom: 14,
                      borderBottom: `1.5px dashed ${surf.border}`,
                      opacity: sp,
                      transform: `translateX(${(1 - sp) * 20}px)`,
                    }}
                  >
                    <div style={{ fontSize: 32, fontWeight: 900, color: surf.accent, lineHeight: 1, minWidth: 48 }}>
                      0{idx + 1}
                    </div>
                    <div>
                      <div style={{ fontSize: isWide ? 27 : 25, fontWeight: 800, color: surf.ink, lineHeight: 1.22 }}>{nd.label}</div>
                      {nd.sub && <div style={{ fontSize: isWide ? 20 : 19, fontWeight: 600, color: surf.inkSoft, marginTop: 4 }}>{nd.sub}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {props.source && (
            <div style={{ fontSize: 17, fontWeight: 700, color: surf.inkSoft }}>
              {bundle.lang === "en" ? "Source: " : "Nguồn: "}{props.source}
            </div>
          )}
        </div>

        {isWide && bullPos !== "none" && (
          <div style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <BullHost
              mood={beat.mood}
              pose={beat.pose}
              prop={beat.prop}
              outfit={bundle.outfit}
              lookAt="left"
              mouthOpen={mouthOpen}
              pip
              scale={1.24}
            />
          </div>
        )}
      </div>
    </div>
  );
};
