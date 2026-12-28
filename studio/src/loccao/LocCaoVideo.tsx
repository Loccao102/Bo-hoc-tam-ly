import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ActiveEpisodeBundle, AlignedBeat, CaptionChunk } from "../types";
import { BaoMascot } from "./BaoMascot";
import { BAO_FONT, BAO_PALETTE, BAO_SAFE_ZONES, cleanDisplayText, LocCaoFontStyles } from "./baoTheme";
import { LocCaoSceneRenderer } from "./LocCaoMotionScenes";
import { LikeSubscribeCtaV6 } from "../v5/LikeSubscribeCtaV6";

/**
 * Animated architectural drafting grid + subtle depth parallax + twist spotlight backdrop.
 */
export const LocCaoBackdrop: React.FC<{ twistMode?: boolean }> = ({ twistMode = false }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Gentle continuous parallax drift on architectural grid
  const gridShiftX = (frame * 0.35) % 48;
  const gridShiftY = (frame * 0.25) % 48;
  const arcDrift = Math.sin(frame * 0.022) * 14;
  const arcRot = (frame * 0.14) % 360;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: twistMode ? BAO_PALETTE.bgDeep : BAO_PALETTE.bg,
        overflow: "hidden",
      }}
    >
      {/* Subtle animated drafting grid */}
      <div
        style={{
          position: "absolute",
          inset: -48,
          backgroundImage: `linear-gradient(${BAO_PALETTE.gridLine} 1px, transparent 1px), linear-gradient(90deg, ${BAO_PALETTE.gridLine} 1px, transparent 1px), linear-gradient(${BAO_PALETTE.gridMajor} 1px, transparent 1px), linear-gradient(90deg, ${BAO_PALETTE.gridMajor} 1px, transparent 1px)`,
          backgroundSize: "48px 48px, 48px 48px, 240px 240px, 240px 240px",
          transform: `translate(${gridShiftX}px, ${gridShiftY}px)`,
          opacity: twistMode ? 0.35 : 0.9,
        }}
      />

      {/* Ambient editorial depth glows (restrained — zero neon slop) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: twistMode
            ? "radial-gradient(circle at 50% 42%, rgba(245,166,35,0.16) 0%, rgba(8,11,16,0.68) 60%, rgba(5,7,11,0.92) 100%)"
            : "radial-gradient(circle at 18% 16%, rgba(245,166,35,0.11) 0%, transparent 44%), radial-gradient(circle at 86% 78%, rgba(34,211,238,0.10) 0%, transparent 48%), radial-gradient(circle at 50% 50%, transparent 45%, rgba(6,9,14,0.65) 100%)",
        }}
      />

      {/* Subtle floating architectural drafting geometry */}
      <svg
        width={width}
        height={height}
        style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: twistMode ? 0.25 : 0.42 }}
      >
        <g transform={`translate(${width * 0.88}, ${height * 0.2 + arcDrift}) rotate(${arcRot})`}>
          <circle cx="0" cy="0" r="150" fill="none" stroke={BAO_PALETTE.cyan} strokeWidth="1.5" strokeDasharray="10 14" opacity="0.45" />
          <circle cx="0" cy="0" r="110" fill="none" stroke={BAO_PALETTE.amber} strokeWidth="1.2" opacity="0.35" />
        </g>
        <g transform={`translate(${width * 0.1}, ${height * 0.72 - arcDrift}) rotate(${-arcRot * 0.7})`}>
          <circle cx="0" cy="0" r="130" fill="none" stroke={BAO_PALETTE.amber} strokeWidth="1.5" strokeDasharray="8 12" opacity="0.35" />
        </g>
        {/* Crisp architectural edge ticks */}
        <g stroke={BAO_PALETTE.borderStrong} strokeWidth="2" fill="none">
          <path d="M 24 62 L 24 24 L 62 24" />
          <path d={`M ${width - 62} 24 L ${width - 24} 24 L ${width - 24} 62`} />
          <path d={`M 24 ${height - 62} L 24 ${height - 24} L 62 ${height - 24}`} />
          <path d={`M ${width - 62} ${height - 24} L ${width - 24} ${height - 24} L ${width - 24} ${height - 62}`} />
        </g>
      </svg>
    </div>
  );
};

/**
 * LOCKED Season 3 HUD:
 * - Top-Left pill: Episode Title (bundle.meta.hudTitle || bundle.meta.episodeLabel)
 * - Top-Right pill: Loc Cao (bold editorial brand badge)
 */
export const LocCaoHud: React.FC<{
  episodeTitle: string;
  brandLabel?: string;
}> = ({ episodeTitle, brandLabel = "Loc Cao" }) => {
  const frame = useCurrentFrame();
  const dotPulse = 0.72 + 0.28 * Math.sin(frame * 0.16);
  const leftText = cleanDisplayText(episodeTitle || "Mùa 3 · Loc Cao");
  const rightText = cleanDisplayText(brandLabel || "Loc Cao");

  return (
    <div
      style={{
        position: "absolute",
        top: BAO_SAFE_ZONES.hudTop,
        left: 40,
        right: 40,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 16,
        zIndex: 40,
        fontFamily: BAO_FONT,
      }}
    >
      {/* Top-Left Pill: Episode Title */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          maxWidth: 700,
          padding: "11px 22px",
          borderRadius: 999,
          backgroundColor: BAO_PALETTE.surfaceGlass,
          border: `1.8px solid ${BAO_PALETTE.borderStrong}`,
          boxShadow: "0 10px 28px rgba(0,0,0,0.38)",
        }}
      >
        <span
          style={{
            width: 11,
            height: 11,
            borderRadius: "50%",
            backgroundColor: BAO_PALETTE.amber,
            boxShadow: `0 0 12px ${BAO_PALETTE.amber}`,
            opacity: dotPulse,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontSize: 22,
            fontWeight: 800,
            color: BAO_PALETTE.ink,
            letterSpacing: "0.01em",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {leftText}
        </span>
      </div>

      {/* Top-Right Pill: Bold Loc Cao Brand Badge */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "11px 24px",
          borderRadius: 999,
          backgroundColor: BAO_PALETTE.amber,
          border: `2px solid ${BAO_PALETTE.amberBright}`,
          boxShadow: "0 10px 26px rgba(245,166,35,0.28)",
          flexShrink: 0,
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: 3,
            backgroundColor: BAO_PALETTE.inkDark,
            transform: "rotate(45deg)",
            display: "inline-block",
          }}
        />
        <span
          style={{
            fontSize: 24,
            fontWeight: 900,
            color: BAO_PALETTE.inkDark,
            letterSpacing: "0.02em",
          }}
        >
          {rightText}
        </span>
      </div>
    </div>
  );
};

/**
 * Crisp word-highlighted captions + live 24-bar audio equalizer + bottom progress bar.
 */
const LocCaoCaptionsAndMeter: React.FC<{
  chunks: CaptionChunk[];
  currentTimeSec: number;
  totalSec: number;
  mouthVal: number;
}> = ({ chunks, currentTimeSec, totalSec, mouthVal }) => {
  const frame = useCurrentFrame();

  // Locate active chunk (or gracefully hold last spoken chunk inside short pause)
  const activeChunk =
    chunks.find((c) => currentTimeSec >= c.start - 0.04 && currentTimeSec <= c.end + 0.16) ||
    chunks.find((c) => currentTimeSec < c.start && c.start - currentTimeSec < 0.25) ||
    null;

  const progressPct = Math.max(0, Math.min(100, (currentTimeSec / Math.max(0.1, totalSec)) * 100));

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 35, fontFamily: BAO_FONT }}>
      {/* Crisp Word-Highlighted Captions */}
      {activeChunk && activeChunk.words && activeChunk.words.length > 0 && (
        <div
          style={{
            position: "absolute",
            left: 42,
            right: 42,
            bottom: BAO_SAFE_ZONES.captionBottom,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "center",
              gap: "8px 11px",
              maxWidth: 970,
              padding: "18px 28px",
              borderRadius: 22,
              backgroundColor: "rgba(10, 14, 21, 0.90)",
              border: `2px solid ${BAO_PALETTE.borderStrong}`,
              boxShadow: "0 16px 40px rgba(0,0,0,0.52)",
              lineHeight: 1.24,
            }}
          >
            {activeChunk.words.map((w, idx) => {
              const wordText = cleanDisplayText(w.word);
              if (!wordText) return null;
              const isActive = currentTimeSec >= w.start - 0.03 && currentTimeSec <= w.end + 0.05;
              const isSpoken = currentTimeSec > w.end + 0.05;

              return (
                <span
                  key={`${w.start}-${idx}`}
                  style={{
                    fontSize: 42,
                    fontWeight: 900,
                    padding: isActive ? "2px 11px" : "2px 3px",
                    borderRadius: 10,
                    backgroundColor: isActive ? BAO_PALETTE.amber : "transparent",
                    color: isActive
                      ? BAO_PALETTE.inkDark
                      : isSpoken
                      ? BAO_PALETTE.ink
                      : "rgba(226, 234, 245, 0.62)",
                    transform: isActive ? "scale(1.06)" : "scale(1)",
                    display: "inline-block",
                    letterSpacing: "-0.01em",
                  }}
                >
                  {wordText}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Live 24-Bar Audio Equalizer */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: BAO_SAFE_ZONES.equalizerBottom,
          height: 46,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 7,
        }}
      >
        {Array.from({ length: 24 }).map((_, i) => {
          // Symmetric envelope stronger near center
          const centerDist = Math.abs(i - 11.5) / 11.5;
          const envelope = 1 - centerDist * 0.58;
          const wave = Math.abs(Math.sin(frame * 0.24 + i * 0.62) * Math.cos(frame * 0.11 - i * 0.28));
          const energy = Math.max(0.14, mouthVal * 1.15);
          const barH = Math.round(6 + envelope * (10 + wave * 34 * energy));
          const ratio = i / 23;
          const barColor =
            ratio < 0.45 ? BAO_PALETTE.amber : ratio < 0.72 ? BAO_PALETTE.cyan : BAO_PALETTE.emerald;

          return (
            <div
              key={i}
              style={{
                width: 8,
                height: Math.min(44, barH),
                borderRadius: 999,
                backgroundColor: barColor,
                opacity: 0.45 + 0.55 * envelope,
              }}
            />
          );
        })}
      </div>

      {/* Bottom Progress Bar */}
      <div
        style={{
          position: "absolute",
          left: 44,
          right: 44,
          bottom: BAO_SAFE_ZONES.progressBottom,
          height: 8,
          borderRadius: 999,
          backgroundColor: "rgba(255,255,255,0.12)",
          overflow: "visible",
        }}
      >
        <div
          style={{
            position: "relative",
            width: `${progressPct}%`,
            height: "100%",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${BAO_PALETTE.amber}, ${BAO_PALETTE.cyan})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              right: -6,
              top: "50%",
              transform: "translateY(-50%)",
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: BAO_PALETTE.ink,
              boxShadow: `0 0 12px ${BAO_PALETTE.cyan}`,
            }}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * Animated stamp pill when beat.stamp is set.
 */
const LocCaoStamp: React.FC<{ label: string; tone?: string; delayFrames: number }> = ({
  label,
  tone = "gold",
  delayFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < delayFrames) return null;
  const slam = spring({ frame: frame - delayFrames, fps, config: { damping: 11, stiffness: 240 } });
  const color =
    tone === "red" ? BAO_PALETTE.coral : tone === "teal" ? BAO_PALETTE.cyan : BAO_PALETTE.amberBright;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 356,
        left: 48,
        zIndex: 28,
        padding: "7px 18px",
        borderRadius: 10,
        backgroundColor: "rgba(10, 14, 21, 0.92)",
        border: `2.5px solid ${color}`,
        color,
        fontFamily: BAO_FONT,
        fontSize: 19,
        fontWeight: 900,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        transform: `rotate(-2deg) scale(${1.3 - 0.3 * slam})`,
        opacity: slam,
        boxShadow: "0 8px 22px rgba(0,0,0,0.45)",
      }}
    >
      {cleanDisplayText(label)}
    </div>
  );
};

/**
 * Single Beat wrapper handling smooth kinetic transitions & subtle camera physics.
 */
const LocCaoBeatSequence: React.FC<{
  beat: AlignedBeat;
  beatIndex: number;
  mouthOpen: number;
}> = ({ beat, beatIndex, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const prog = frame / Math.max(1, beat.durationFrames);
  const camParts: string[] = [];

  // Retention v4: 0-0.5s crisp tech hook punch + mid-beat re-frame on beats > 4.8s
  if (beatIndex === 0 && frame < 15) {
    const punch = interpolate(frame, [0, 15], [1.08, 1.0], { extrapolateRight: "clamp" });
    camParts.push(`scale(${punch.toFixed(4)})`);
  } else if (beat.durationFrames > 144 && prog > 0.48) {
    const reframe = interpolate(prog, [0.48, 0.56], [1.0, 1.036], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    camParts.push(`scale(${reframe.toFixed(4)})`);
  }

  if (beat.camera === "push_in") {
    camParts.push(`scale(${1 + 0.026 * prog})`);
  } else if (beat.camera === "focus_close") {
    camParts.push(`scale(${1.015 + 0.03 * prog})`);
  } else if (beat.camera === "pan_slow") {
    camParts.push(`translateX(${interpolate(prog, [0, 1], [-8, 8])}px)`);
  } else if (beat.camera === "shake" && frame < 12) {
    camParts.push(`translateX(${Math.sin(frame * 2.4) * (12 - frame) * 0.85}px)`);
  }

  // Zero-fade on beat 0 frame 0 for instant hook & crisp first frame!
  let opacity = 1;
  let clipPath: string | undefined;
  const showHookSweep = beatIndex === 0 && frame < 16;

  if (beatIndex > 0) {
    const tr = beat.trans || "zoom";
    const sp = spring({ frame, fps, config: { damping: 16, stiffness: 205 } });

    if (tr === "whip") {
      camParts.push(`translateX(${(1 - sp) * 90}px)`);
      opacity = interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });
    } else if (tr === "wipe") {
      const pct = interpolate(frame, [0, 10], [100, 0], { extrapolateRight: "clamp" });
      clipPath = `inset(0 ${pct}% 0 0)`;
    } else if (tr === "zoom" || tr === "bloom") {
      camParts.push(`scale(${0.94 + 0.06 * sp})`);
      opacity = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
    } else {
      camParts.push(`translateY(${(1 - sp) * 20}px)`);
      opacity = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
    }
  }

  const stampDelay = Math.max(18, Math.floor(beat.durationFrames * 0.4));

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: camParts.length ? camParts.join(" ") : "none",
        clipPath,
      }}
    >
      <LocCaoSceneRenderer beat={beat} mouthOpen={mouthOpen} isFirstBeat={beatIndex === 0} />
      {showHookSweep && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${interpolate(frame, [0, 16], [-6, 106])}%`,
            height: 6,
            background: "linear-gradient(90deg, transparent 0%, rgba(34,211,238,0.85) 35%, rgba(245,166,35,0.95) 65%, transparent 100%)",
            boxShadow: "0 0 26px rgba(34,211,238,0.65)",
            opacity: interpolate(frame, [0, 3, 13, 16], [0, 0.9, 0.7, 0]),
            pointerEvents: "none",
            zIndex: 35,
          }}
        />
      )}
      {beat.stamp && (
        <LocCaoStamp label={beat.stamp} tone={beat.stampTone} delayFrames={stampDelay} />
      )}
    </AbsoluteFill>
  );
};

export interface LocCaoVideoProps {
  bundle: ActiveEpisodeBundle;
  noMusic?: boolean;
}

/**
 * Main 9:16 Vertical (1080x1920, 30fps) Composition for Loc Cao Season 3 starring Bao.
 */
export const LocCaoVideo: React.FC<LocCaoVideoProps> = ({ bundle, noMusic = false }) => {
  const frame = useCurrentFrame();
  const fps = bundle.fps || 30;
  const currentTimeSec = frame / fps;
  const mouthArr = bundle.mouthOpen || [];
  const mouthVal = mouthArr.length > 0 ? mouthArr[Math.min(frame, mouthArr.length - 1)] || 0 : 0;

  const currentBeat =
    bundle.beats.find((b) => frame >= b.startFrame && frame < b.startFrame + b.durationFrames) ||
    bundle.beats[bundle.beats.length - 1];

  // Supports both `chunksShort` and standard `chunks` from AlignedBeat
  const rawChunks = ((currentBeat as any)?.chunksShort || currentBeat?.chunks || []) as CaptionChunk[];
  const isTwist = Boolean(currentBeat?.twistSilence || String(currentBeat?.scene) === "BaoTwistScene");
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;

  const hudLeftTitle = (
    bundle.meta?.hudTitle ||
    bundle.meta?.episodeLabel ||
    bundle.meta?.title ||
    "Loc Cao · Mùa 3"
  ).trim();
  const hudBrand = (bundle.meta?.brand || "Loc Cao").trim();

  return (
    <AbsoluteFill style={{ backgroundColor: BAO_PALETTE.bg, fontFamily: BAO_FONT }}>
      <LocCaoFontStyles />

      {audioSrc && <Audio src={staticFile(audioSrc)} />}

      <LocCaoBackdrop twistMode={isTwist} />

      {bundle.beats.map((beat, idx) => (
        <Sequence
          key={beat.id || idx}
          from={beat.startFrame}
          durationInFrames={Math.max(1, beat.durationFrames)}
        >
          <LocCaoBeatSequence beat={beat} beatIndex={idx} mouthOpen={mouthVal} />
        </Sequence>
      ))}

      {/* LOCKED Season 3 HUD: Top-Left = Episode Title, Top-Right = Loc Cao */}
      <LocCaoHud episodeTitle={hudLeftTitle} brandLabel={hudBrand} />

      {/* Word-highlighted Captions + Live 24-bar Audio Equalizer + Progress Bar */}
      <LocCaoCaptionsAndMeter
        chunks={rawChunks}
        currentTimeSec={currentTimeSec}
        totalSec={bundle.totalSec || Math.max(1, bundle.totalFrames / fps)}
        mouthVal={mouthVal}
      />

      <LikeSubscribeCtaV6 channelName={hudBrand} lang="vi" surface="dark" compact={true} />
    </AbsoluteFill>
  );
};

/**
 * Optional branded 9:16 Loc Cao Season 3 Outro (105 frames = 3.5s) — keeps Paper Zine cow completely out of Loc Cao.
 */
export const LocCaoOutro: React.FC<{ bundle?: ActiveEpisodeBundle }> = ({ bundle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });
  const nextTeaser = cleanDisplayText(bundle?.meta?.nextTeaser || "Theo dõi để xem thêm mẹo AI thực chiến mỗi tuần!");

  return (
    <AbsoluteFill style={{ backgroundColor: BAO_PALETTE.bg, fontFamily: BAO_FONT }}>
      <LocCaoFontStyles />
      <LocCaoBackdrop />
      <LocCaoHud
        episodeTitle={bundle?.meta?.hudTitle || bundle?.meta?.episodeLabel || "Loc Cao · Mùa 3"}
        brandLabel={bundle?.meta?.brand || "Loc Cao"}
      />

      <div
        style={{
          position: "absolute",
          inset: "180px 56px 220px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 32,
          textAlign: "center",
          transform: `scale(${0.92 + 0.08 * enter})`,
          opacity: enter,
        }}
      >
        <BaoMascot
          mood="excited"
          pose="cheer"
          prop="lightbulb"
          lookAt="audience"
          mouthOpen={0.35 + 0.2 * Math.abs(Math.sin(frame * 0.2))}
          scale={1.85}
        />

        <div
          style={{
            padding: "8px 22px",
            borderRadius: 999,
            backgroundColor: BAO_PALETTE.amber,
            color: BAO_PALETTE.inkDark,
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: "0.08em",
          }}
        >
          TÔI LÀ BAO · HẸN GẶP TẬP SAU
        </div>

        <div style={{ fontSize: 56, fontWeight: 900, color: BAO_PALETTE.ink, lineHeight: 1.15 }}>
          Đăng ký kênh <span style={{ color: BAO_PALETTE.amberBright }}>Loc Cao</span>
        </div>

        <div
          style={{
            padding: "18px 28px",
            borderRadius: 18,
            backgroundColor: BAO_PALETTE.bgElevated,
            border: `1.5px solid ${BAO_PALETTE.borderStrong}`,
            fontSize: 27,
            fontWeight: 700,
            color: BAO_PALETTE.inkSecondary,
            maxWidth: 860,
            lineHeight: 1.38,
          }}
        >
          {nextTeaser}
        </div>
      </div>
    </AbsoluteFill>
  );
};
