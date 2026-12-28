import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ActiveEpisodeBundle } from "../types";
import { BaoMascot, normalizeBaoMood } from "./BaoMascot";
import { BAO_FONT, BAO_PALETTE, cleanDisplayText, LocCaoFontStyles } from "./baoTheme";
import { LocCaoBackdrop } from "./LocCaoVideo";
import { cleanViewerTitle } from "../v5/UnifiedBoOutroCard";

export interface LocCaoCoverProps {
  bundle: ActiveEpisodeBundle;
}

/**
 * Clean editorial 9:16 magazine cover (1080x1920) for Loc Cao Season 3:
 * - Masthead: LOC CAO · MÙA 3
 * - Bold readable Vietnamese typography with crisp diacritics
 * - Giant expressive Bao + real archival photo accent
 */
export const LocCaoCover: React.FC<LocCaoCoverProps> = ({ bundle }) => {
  const m = bundle.meta;

  // Resolve cover photo: explicit meta.coverPhoto or fallback to first beat with an archival photo
  const fallbackPhotoBeat = (bundle.beats || []).find((b) => b.sceneProps?.photo);
  const photoRel = m.coverPhoto || fallbackPhotoBeat?.sceneProps?.photo || "";
  const photoSrc = photoRel ? staticFile(photoRel) : null;

  const headline = cleanDisplayText(cleanViewerTitle(m.coverTitle || m.title || "Loc Cao · Mùa 3"));
  const highlight = cleanDisplayText(cleanViewerTitle(m.coverHighlight || ""));
  const kicker = cleanDisplayText(cleanViewerTitle(m.coverKicker || "TÔI LÀ BAO · AI THỰC CHIẾN"));
  const subtitle = cleanDisplayText(cleanViewerTitle(m.coverSub || m.subtitle || ""));
  const epLabel = cleanDisplayText(cleanViewerTitle(m.episodeLabel)) || "MÙA 3";
  const photoCaption = cleanDisplayText(
    m.coverPhotoCaption || fallbackPhotoBeat?.sceneProps?.photoCaption || "TƯ LIỆU THỰC TẾ"
  );
  const stamp = cleanDisplayText(m.coverStamp || "");

  return (
    <AbsoluteFill style={{ backgroundColor: BAO_PALETTE.bg, fontFamily: BAO_FONT, color: BAO_PALETTE.ink }}>
      <LocCaoFontStyles />
      <LocCaoBackdrop />

      {/* Top Editorial Magazine Masthead */}
      <div
        style={{
          position: "absolute",
          top: 64,
          left: 48,
          right: 48,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingBottom: 20,
          borderBottom: `2px solid ${BAO_PALETTE.borderStrong}`,
          zIndex: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              padding: "10px 22px",
              borderRadius: 10,
              backgroundColor: BAO_PALETTE.amber,
              color: BAO_PALETTE.inkDark,
              fontSize: 27,
              fontWeight: 900,
              letterSpacing: "0.06em",
            }}
          >
            LOC CAO · MÙA 3
          </div>
          <div
            style={{
              padding: "9px 16px",
              borderRadius: 10,
              backgroundColor: BAO_PALETTE.surfaceGlass,
              border: `1.5px solid ${BAO_PALETTE.borderStrong}`,
              color: BAO_PALETTE.inkSecondary,
              fontSize: 22,
              fontWeight: 800,
            }}
          >
            {epLabel}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "9px 18px",
            borderRadius: 999,
            backgroundColor: BAO_PALETTE.cyanSoft,
            border: `1.5px solid ${BAO_PALETTE.cyan}`,
            color: BAO_PALETTE.cyan,
            fontSize: 20,
            fontWeight: 900,
            letterSpacing: "0.06em",
          }}
        >
          <span style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: BAO_PALETTE.cyan }} />
          TÔI LÀ BAO
        </div>
      </div>

      {/* Main Bold Editorial Title Block */}
      <div
        style={{
          position: "absolute",
          top: 176,
          left: 52,
          right: 52,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 18,
          zIndex: 18,
        }}
      >
        <div
          style={{
            fontSize: 23,
            fontWeight: 900,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: BAO_PALETTE.cyan,
          }}
        >
          — {kicker}
        </div>

        {highlight && (
          <div
            style={{
              display: "inline-block",
              padding: "10px 26px",
              borderRadius: 14,
              backgroundColor: BAO_PALETTE.amber,
              color: BAO_PALETTE.inkDark,
              fontSize: 56,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.015em",
              transform: "rotate(-1deg)",
              boxShadow: "0 14px 36px rgba(245,166,35,0.28)",
            }}
          >
            {highlight}
          </div>
        )}

        <div
          style={{
            fontSize: headline.length > 38 ? 60 : highlight ? 64 : 74,
            fontWeight: 900,
            lineHeight: 1.1,
            color: BAO_PALETTE.ink,
            letterSpacing: "-0.02em",
            textShadow: "0 8px 28px rgba(0,0,0,0.45)",
          }}
        >
          {headline}
        </div>

        {subtitle && (
          <div
            style={{
              marginTop: 4,
              padding: "14px 22px",
              borderRadius: 14,
              backgroundColor: BAO_PALETTE.bgElevated,
              borderLeft: `6px solid ${BAO_PALETTE.emerald}`,
              borderTop: `1px solid ${BAO_PALETTE.border}`,
              borderRight: `1px solid ${BAO_PALETTE.border}`,
              borderBottom: `1px solid ${BAO_PALETTE.border}`,
              fontSize: 27,
              fontWeight: 700,
              color: BAO_PALETTE.inkSecondary,
              lineHeight: 1.32,
              maxWidth: 940,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>

      {/* Centerpiece Stage: Archival Photo Accent + Giant Expressive Bao */}
      {photoSrc ? (
        <>
          {/* Sleek Angled Documentary Photo Card (Right-Center) */}
          <div
            style={{
              position: "absolute",
              top: 760,
              right: 48,
              width: 530,
              borderRadius: 24,
              backgroundColor: BAO_PALETTE.bgElevated,
              border: `3px solid ${BAO_PALETTE.amber}`,
              boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
              overflow: "hidden",
              transform: "rotate(2.2deg)",
              zIndex: 10,
            }}
          >
            <div style={{ position: "relative", width: "100%", height: 420, overflow: "hidden" }}>
              <Img
                src={photoSrc}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 25%" }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(180deg, transparent 58%, rgba(8,11,16,0.85) 100%)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 14,
                  left: 14,
                  padding: "6px 14px",
                  borderRadius: 8,
                  backgroundColor: "rgba(13,17,23,0.86)",
                  border: `1px solid ${BAO_PALETTE.cyan}`,
                  color: BAO_PALETTE.cyan,
                  fontSize: 16,
                  fontWeight: 900,
                  letterSpacing: "0.06em",
                }}
              >
                TƯ LIỆU THẬT
              </div>
            </div>
            <div
              style={{
                padding: "16px 20px",
                fontSize: 21,
                fontWeight: 800,
                color: BAO_PALETTE.ink,
                backgroundColor: BAO_PALETTE.surface,
              }}
            >
              {photoCaption}
            </div>
          </div>

          {/* Orbital Glow + Giant Expressive Bao (Bottom-Left Hero) */}
          <div
            style={{
              position: "absolute",
              left: 4,
              bottom: 145,
              zIndex: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="620"
              height="620"
              viewBox="-310 -310 620 620"
              style={{ position: "absolute", pointerEvents: "none" }}
            >
              <circle cx="0" cy="10" r="230" fill={BAO_PALETTE.amberSoft} opacity="0.65" />
              <circle
                cx="0"
                cy="10"
                r="268"
                fill="none"
                stroke={BAO_PALETTE.cyan}
                strokeWidth="3"
                strokeDasharray="16 14"
                opacity="0.45"
              />
            </svg>
            <div style={{ position: "relative", zIndex: 2 }}>
              <BaoMascot
                mood={normalizeBaoMood(m.coverMood || "confident")}
                pose="point_up"
                prop="laptop"
                lookAt="right"
                mouthOpen={0.34}
                scale={1.96}
                staticFrame={12}
              />
            </div>
          </div>
        </>
      ) : (
        /* Centered Giant Bao when no cover photo is provided */
        <div
          style={{
            position: "absolute",
            top: 830,
            left: 0,
            right: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 14,
          }}
        >
          <svg
            width="760"
            height="760"
            viewBox="-380 -380 760 760"
            style={{ position: "absolute", pointerEvents: "none" }}
          >
            <circle cx="0" cy="0" r="280" fill={BAO_PALETTE.amberSoft} opacity="0.55" />
            <circle
              cx="0"
              cy="0"
              r="328"
              fill="none"
              stroke={BAO_PALETTE.cyan}
              strokeWidth="3.2"
              strokeDasharray="18 14"
              opacity="0.5"
            />
          </svg>
          <div style={{ position: "relative", zIndex: 2 }}>
            <BaoMascot
              mood={normalizeBaoMood(m.coverMood || "confident")}
              pose="present"
              prop="lightbulb"
              lookAt="audience"
              mouthOpen={0.32}
              scale={2.12}
              staticFrame={12}
            />
          </div>
        </div>
      )}

      {/* Optional Bold Cover Stamp */}
      {stamp && (
        <div
          style={{
            position: "absolute",
            right: 52,
            bottom: 162,
            zIndex: 24,
            padding: "14px 26px",
            borderRadius: 14,
            backgroundColor: BAO_PALETTE.bg,
            border: `4px solid ${BAO_PALETTE.emerald}`,
            color: BAO_PALETTE.emeraldBright,
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            transform: "rotate(-5deg)",
            boxShadow: "0 14px 36px rgba(0,0,0,0.5)",
          }}
        >
          {stamp}
        </div>
      )}

      {/* Clean Editorial Footer Strip */}
      <div
        style={{
          position: "absolute",
          left: 48,
          right: 48,
          bottom: 44,
          paddingTop: 16,
          borderTop: `1.5px solid ${BAO_PALETTE.borderStrong}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 19,
          fontWeight: 800,
          color: BAO_PALETTE.inkMuted,
          letterSpacing: "0.06em",
          zIndex: 20,
        }}
      >
        <span>LOC CAO · MÙA 3 · CHUYỆN CỦA BAO</span>
        <span style={{ color: BAO_PALETTE.amber }}>DỮ LIỆU &amp; TƯ LIỆU KIỂM CHỨNG</span>
      </div>
    </AbsoluteFill>
  );
};
