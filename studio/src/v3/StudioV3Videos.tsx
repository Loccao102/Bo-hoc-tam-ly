import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BullHost } from "../components/BullHost";
import { FontStyles, ScribbleDefs } from "../components/PaperElements";
import { FONT_FAMILY } from "../theme";
import {
  ActiveEpisodeBundle,
  AlignedBeat,
  BullMood,
  BullPose,
  BullProp,
} from "../types";
import { DispatchSceneV3 } from "./DocumentaryScenes";
import {
  BullPipBadgeV3,
  CaptionsV3,
  PaperCanvasV3,
  StampV3,
  V3_COLORS,
} from "./EditorialChrome";

/* ============================================================================
 * LONG-FORM 16:9 V3 — 5 Dynamic Shot Modes (Zero static box fatigue!)
 * ==========================================================================*/
const WideBeatV3: React.FC<{
  beat: AlignedBeat;
  bundle: ActiveEpisodeBundle;
  beatIdx: number;
}> = ({ beat, bundle, beatIdx }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absFrame = beat.startFrame + frame;
  const mouthOpen =
    bundle.mouthOpen[Math.min(bundle.mouthOpen.length - 1, absFrame)] || 0;
  const dark = beat.shot === "focus_quote" || Boolean(beat.twistSilence);
  const isChapterCover =
    beat.shot === "chapter_cover" || beat.scene === "ChapterCoverV3";
  const isFullscreenEvidence =
    beat.shot === "evidence_fullscreen" || isChapterCover || dark;
  const isResearch = beat.register === "research";

  const fade =
    beatIdx === 0
      ? 1
      : interpolate(frame, [0, 7], [0, 1], { extrapolateRight: "clamp" });
  const stampDelay = Math.max(16, Math.floor(beat.durationFrames * 0.42));

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <PaperCanvasV3 theme={bundle.theme} dark={dark} isPortrait={false} />

      {/* Top Editorial Bar */}
      <div
        style={{
          position: "absolute",
          top: 40,
          left: 58,
          right: 58,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              background: V3_COLORS.red,
              color: "#FFF",
              display: "grid",
              placeItems: "center",
              fontFamily: FONT_FAMILY,
              fontSize: 22,
              fontWeight: 900,
              border: `2.5px solid ${V3_COLORS.ink}`,
            }}
          >
            B
          </div>
          <div style={{ fontFamily: FONT_FAMILY }}>
            <div
              style={{
                fontSize: 20,
                fontWeight: 900,
                color: dark ? V3_COLORS.darkText : V3_COLORS.ink,
                letterSpacing: 1.4,
              }}
            >
              {bundle.meta.brand.toUpperCase()}
            </div>
          </div>
        </div>

        <div
          style={{
            padding: "6px 16px",
            borderRadius: 999,
            background: isResearch ? V3_COLORS.teal : V3_COLORS.red,
            color: "#FFF",
            fontFamily: FONT_FAMILY,
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: 1.4,
          }}
        >
          {bundle.meta.episodeLabel} ·{" "}
          {isResearch ? "HỒ SƠ NGHIÊN CỨU" : "CHUYỆN ĐỜI THƯỜNG"}
        </div>
      </div>

      {/* MAIN STAGE: Switches cleanly between Fullscreen Evidence & Host Editorial */}
      {isFullscreenEvidence ? (
        <>
          <div
            style={{
              position: "absolute",
              top: 108,
              left: 58,
              right: 58,
              bottom: 162,
            }}
          >
            <DispatchSceneV3 beat={beat} isPortrait={false} />
          </div>
          {!isChapterCover && !beat.twistSilence && (
            <div style={{ position: "absolute", left: 68, bottom: 26, zIndex: 35 }}>
              <BullPipBadgeV3
                mood={(beat.mood || "thinking") as BullMood}
                pose={(beat.pose || "talk") as BullPose}
                prop={(beat.prop || "none") as BullProp}
                outfit={bundle.outfit}
                lookAt="right"
                mouthOpen={mouthOpen}
                register={beat.register}
                size={156}
              />
            </div>
          )}
        </>
      ) : (
        <>
          {/* Left: Properly framed BullHost (ZERO clipping or overlap!) */}
          <div
            style={{
              position: "absolute",
              left: 48,
              top: 150,
              bottom: 165,
              width: 440,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-end",
              overflow: "visible",
            }}
          >
            <div style={{ transform: `translateY(${Math.sin(frame * 0.04) * 4}px)` }}>
              <BullHost
                mood={(beat.mood || "curious") as BullMood}
                pose={(beat.pose || "talk") as BullPose}
                prop={(beat.prop || "none") as BullProp}
                outfit={bundle.outfit}
                lookAt={beat.lookAt || "right"}
                mouthOpen={mouthOpen}
                scale={2.05}
              />
            </div>
          </div>

          {/* Right: Expansive Data/Documentary Stage */}
          <div
            style={{
              position: "absolute",
              left: 510,
              right: 58,
              top: 108,
              bottom: 162,
            }}
          >
            <DispatchSceneV3 beat={beat} isPortrait={false} />
          </div>
        </>
      )}

      {beat.stamp && (
        <StampV3
          label={beat.stamp}
          tone={beat.stampTone || "red"}
          delayFrames={stampDelay}
          isPortrait={false}
        />
      )}

      {/* Clean Editorial Captions */}
      {!beat.twistSilence && (
        <div
          style={{
            position: "absolute",
            left: isFullscreenEvidence && !isChapterCover ? 245 : 80,
            right: 80,
            bottom: 44,
            display: "flex",
            justifyContent: "center",
            zIndex: 30,
          }}
        >
          <CaptionsV3
            chunks={beat.chunksLong || beat.chunks}
            timeSec={absFrame / fps}
            dark={dark}
            isPortrait={false}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

export const LongformVideoV3: React.FC<{
  bundle: ActiveEpisodeBundle;
  noMusic?: boolean;
}> = ({ bundle, noMusic = false }) => {
  const frame = useCurrentFrame();
  const audio = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;
  const pct = Math.min(100, (frame / Math.max(1, bundle.totalFrames)) * 100);

  return (
    <AbsoluteFill>
      <FontStyles />
      <ScribbleDefs />
      {audio && <Audio src={staticFile(audio)} />}
      {bundle.beats.map((beat, idx) => (
        <Sequence
          key={beat.id}
          from={beat.startFrame}
          durationInFrames={Math.max(1, beat.durationFrames)}
        >
          <WideBeatV3 beat={beat} bundle={bundle} beatIdx={idx} />
        </Sequence>
      ))}
      {/* Subtle bottom progress bar */}
      <div
        style={{
          position: "absolute",
          left: 58,
          right: 58,
          bottom: 16,
          height: 6,
          borderRadius: 99,
          background: "rgba(27,26,24,0.14)",
          overflow: "hidden",
          zIndex: 50,
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            background: V3_COLORS.red,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * VERTICAL 9:16 SHORTS V3 — Zero Dead Whitespace · Full-Canvas Storytelling
 * ==========================================================================*/
const PortraitBeatV3: React.FC<{
  beat: AlignedBeat;
  bundle: ActiveEpisodeBundle;
  beatIdx: number;
}> = ({ beat, bundle, beatIdx }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absFrame = beat.startFrame + frame;
  const mouthOpen =
    bundle.mouthOpen[Math.min(bundle.mouthOpen.length - 1, absFrame)] || 0;
  const dark = beat.shot === "focus_quote" || Boolean(beat.twistSilence);
  const stampDelay = Math.max(14, Math.floor(beat.durationFrames * 0.4));
  const fade =
    beatIdx === 0
      ? 1
      : interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <PaperCanvasV3 theme={bundle.theme} dark={dark} isPortrait />

      {/* Top Safe-Zone Header (y = 84) */}
      <div
        style={{
          position: "absolute",
          top: 84,
          left: 42,
          right: 42,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 25,
        }}
      >
        <div
          style={{
            padding: "8px 18px",
            borderRadius: 999,
            background: dark ? "rgba(255,255,255,0.12)" : V3_COLORS.paperCard,
            border: `2.5px solid ${dark ? "rgba(255,255,255,0.25)" : V3_COLORS.ink}`,
            fontFamily: FONT_FAMILY,
            fontSize: 20,
            fontWeight: 900,
            color: dark ? "#FFF" : V3_COLORS.ink,
          }}
        >
          ● {bundle.meta.brand.toUpperCase()}
        </div>
        <div
          style={{
            padding: "8px 16px",
            borderRadius: 999,
            background:
              beat.register === "research" ? V3_COLORS.teal : V3_COLORS.red,
            color: "#FFF",
            fontFamily: FONT_FAMILY,
            fontSize: 18,
            fontWeight: 900,
          }}
        >
          {beat.register === "research" ? "NGHIÊN CỨU" : "TÂM LÝ HỌC"}
        </div>
      </div>

      {/* Punchy Top Headline (NEVER auto-truncated prose!) */}
      {beat.scene !== "ChapterCoverV3" && !beat.twistSilence && (
        <div
          style={{
            position: "absolute",
            top: 158,
            left: 44,
            right: 44,
            textAlign: "center",
            fontFamily: FONT_FAMILY,
            fontSize: 44,
            fontWeight: 900,
            color: dark ? V3_COLORS.darkText : V3_COLORS.ink,
            lineHeight: 1.14,
            zIndex: 20,
          }}
        >
          {beat.headline}
        </div>
      )}

      {/* MASSIVE Visual Canvas (fills center — ZERO 60% dead whitespace, clean gap above PiP!) */}
      <div
        style={{
          position: "absolute",
          top: beat.scene === "ChapterCoverV3" ? 170 : 276,
          left: 36,
          right: 36,
          bottom: 560,
        }}
      >
        <DispatchSceneV3 beat={beat} isPortrait />
      </div>

      {beat.stamp && (
        <StampV3
          label={beat.stamp}
          tone={beat.stampTone || "red"}
          delayFrames={stampDelay}
          isPortrait
        />
      )}

      {/* BullHost PiP tucked cleanly below the visual canvas right side (ZERO overlap!) */}
      {!beat.twistSilence && (
        <div style={{ position: "absolute", right: 42, bottom: 376, zIndex: 35 }}>
          <BullPipBadgeV3
            mood={(beat.mood || "curious") as BullMood}
            pose={(beat.pose || "talk") as BullPose}
            prop={(beat.prop || "none") as BullProp}
            outfit={bundle.outfit}
            lookAt="left"
            mouthOpen={mouthOpen}
            register={beat.register}
            size={168}
          />
        </div>
      )}

      {/* Clean Kinetic Captions inside 9:16 Safe Zone (above TikTok/Shorts bottom UI) */}
      {!beat.twistSilence && (
        <div
          style={{
            position: "absolute",
            left: 34,
            right: 34,
            bottom: 215,
            display: "flex",
            justifyContent: "center",
            zIndex: 40,
          }}
        >
          <CaptionsV3
            chunks={beat.chunks}
            timeSec={absFrame / fps}
            dark={dark}
            isPortrait
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

export const PortraitVideoV3: React.FC<{
  bundle: ActiveEpisodeBundle;
  noMusic?: boolean;
}> = ({ bundle, noMusic = false }) => {
  const frame = useCurrentFrame();
  const audio = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;
  const pct = Math.min(100, (frame / Math.max(1, bundle.totalFrames)) * 100);

  return (
    <AbsoluteFill>
      <FontStyles />
      <ScribbleDefs />
      {audio && <Audio src={staticFile(audio)} />}
      {bundle.beats.map((beat, idx) => (
        <Sequence
          key={beat.id}
          from={beat.startFrame}
          durationInFrames={Math.max(1, beat.durationFrames)}
        >
          <PortraitBeatV3 beat={beat} bundle={bundle} beatIdx={idx} />
        </Sequence>
      ))}
      <div
        style={{
          position: "absolute",
          left: 42,
          right: 42,
          bottom: 162,
          height: 7,
          borderRadius: 99,
          background: "rgba(27,26,24,0.16)",
          overflow: "hidden",
          zIndex: 50,
        }}
      >
        <div style={{ width: `${pct}%`, height: "100%", background: V3_COLORS.red }} />
      </div>
    </AbsoluteFill>
  );
};
