import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { V5_FONTS } from "./fontsV5";

const INK = "#1A1411";

const INTERNAL_ID_RE =
  /\b(?:VH|VL|VG|VS|VT|BHTL|MB|GH|GG|GB|LC|TD)-(?:SLEEP-)?[SL]?\d+(?:-S\d+)?\b/gi;
const PAREN_ID_RE =
  /\s*[\(\[]\s*(?:(?:VH|VL|VG|VS|VT|BHTL|MB|GH|GG|GB|LC|TD)-(?:SLEEP-)?[SL]?\d+(?:-S\d+)?)\s*[\)\]]/gi;
const STYLE_TAG_RE =
  /\s*[\(\[]\s*(?:Hoạt hình Chubby Ink|Chubby Ink Clean|Chubby Ink|Sleep Mode v\d+)\s*[\)\]]/gi;

/** Strip internal episode codes & jargon from any viewer-facing string. */
export function cleanViewerTitle(raw?: string | null): string {
  let s = String(raw || "").trim();
  if (!s) return "";
  s = s.replace(PAREN_ID_RE, "");
  s = s.replace(
    /^\s*(?:(?:VH|VL|VG|VS|VT|BHTL|MB|GH|GG|GB|LC|TD)-(?:SLEEP-)?[SL]?\d+(?:-S\d+)?)\s*[-–—:·•|]\s*/i,
    ""
  );
  s = s.replace(
    /\s*[-–—:·•|]\s*(?:(?:VH|VL|VG|VS|VT|BHTL|MB|GH|GG|GB|LC|TD)-(?:SLEEP-)?[SL]?\d+(?:-S\d+)?)\s*$/i,
    ""
  );
  s = s.replace(INTERNAL_ID_RE, "");
  s = s.replace(STYLE_TAG_RE, "");
  s = s.replace(/\bXEM TIẾP HỒ SƠ DÀI\b(?:\s*[·•\-–—]\s*\d+\s*PHÚT)?/gi, "CÙNG THẢO LUẬN");
  s = s.replace(/\bHỒ SƠ DÀI\b/gi, "TRỌN TẬP");
  s = s.replace(/\b(?:video|bản|tập)\s+dài\b/gi, "trọn tập");
  s = s.replace(/\bvideo\s+short\b/gi, "đoạn ngắn");
  s = s.replace(/\b(?:bản|tập)\s+full\b/gi, "trọn tập");
  s = s.replace(/\(\s*\)|\[\s*\]/g, "");
  s = s.replace(/\s*·\s*·\s*/g, " · ");
  s = s.replace(/\s{2,}/g, " ");
  return s.replace(/^[\s\-–—·•|:]+|[\s\-–—·•|:]+$/g, "");
}

/** Extract pure video title from a longLinkText string and truncate cleanly. */
export function cleanLinkTarget(raw?: string | null, maxLen = 52): string {
  let s = cleanViewerTitle(raw);
  s = s.replace(
    /^[▶►▸\s]*(?:xem\s+(?:chi\s+tiết\s+ở\s+tập|trọn\s+bộ|trọn\s+tập|tập\s+full|tiếp\s+trọn\s+bộ|tập\s+đầy\s+đủ)\s*[:\-–—]?\s*|nghe\s+(?:trọn\s+tập|tiếp\s+trọn\s+bộ)\s*[:\-–—]?\s*)/i,
    ""
  );
  s = s.replace(/\s*(?:ở|tại)\s+liên\s+kết(?:\s+bên\s+dưới)?\s*[!.]?\s*$/i, "");
  s = s.replace(/^[\s\-–—:·•|!.]+|[\s\-–—:·•|!.]+$/g, "");
  if (s.length > maxLen) {
    const cut = s.slice(0, maxLen);
    s = (cut.includes(" ") ? cut.slice(0, cut.lastIndexOf(" ")) : cut).trim() + "…";
  }
  return s;
}

export interface UnifiedBoOutroCardProps {
  channelName: string;
  handle?: string;
  lang?: "vi" | "en";
  variant?: "zine" | "candle";
  isLong: boolean;
  kicker?: string;
  promptTitle?: string;
  promptBody?: string;
  longTargetTitle?: string;
  accentColor?: string;
  /** Compact 4s end-overlay docked in clear sky/corner for non-Toon compositions. */
  compactOverlay?: boolean;
  /** Start frame offset inside the current sequence for staggered spring pop. */
  localStartFrame?: number;
}

/**
 * Thẻ Kết Tập Đồng Bộ (Unified Bò Học Outro Card).
 * - Zero overlap with characters/artwork:
 *   * Full 9:16: Upper sky zone (top: 420, bottom <= 850px), actors stand free in y: 940..1475.
 *   * Full 16:9: Right split column (right: 84, width: 860), actors stand free on left half.
 *   * Compact overlay 9:16: Top bar below header (top: 235).
 *   * Compact overlay 16:9: Top-right corner (top: 32, right: 48, width: 520).
 */
export const UnifiedBoOutroCard: React.FC<UnifiedBoOutroCardProps> = ({
  channelName,
  handle,
  lang = "vi",
  variant = "zine",
  isLong,
  kicker,
  promptTitle,
  promptBody,
  longTargetTitle,
  accentColor,
  compactOverlay = false,
  localStartFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localF = Math.max(0, frame - localStartFrame);

  const isCandle = variant === "candle";
  const accent = accentColor || (isCandle ? "#D4A853" : "#B91C1C");
  const enter = spring({ frame: localF, fps, config: { damping: 16, stiffness: 125 } });
  const heartBeat = 1 + Math.sin(localF * 0.28) * 0.06;

  const cleanChannel = cleanViewerTitle(channelName) || "Bò Học";
  const cleanKicker =
    cleanViewerTitle(kicker) ||
    (lang === "en" ? `JOIN ${cleanChannel.toUpperCase()}` : `CÙNG ${cleanChannel.toUpperCase()} THẢO LUẬN`);
  const cleanTitle = cleanViewerTitle(promptTitle);
  const cleanBody = cleanViewerTitle(promptBody);
  const targetClean = longTargetTitle ? cleanLinkTarget(longTargetTitle, isLong ? 58 : 48) : "";

  const actions =
    lang === "en"
      ? [
          { icon: "♥", label: "Like", bg: "#DC2626" },
          { icon: "💬", label: "Comment", bg: "#1D4ED8" },
          { icon: "★", label: "Subscribe", bg: "#B45309" },
        ]
      : [
          { icon: "♥", label: "Thả tim", bg: "#DC2626" },
          { icon: "💬", label: "Bình luận", bg: "#1D4ED8" },
          { icon: "★", label: "Đăng ký", bg: "#B45309" },
        ];

  const cardBg = isCandle ? "rgba(20, 16, 12, 0.94)" : "#FFFDF7";
  const cardBorder = isCandle
    ? "2px solid rgba(212, 168, 83, 0.55)"
    : `6px solid ${INK}`;
  const cardShadow = isCandle
    ? "0 20px 48px rgba(0, 0, 0, 0.62)"
    : "0 12px 0 rgba(26, 20, 17, 0.34)";
  const textMain = isCandle ? "#F3EAD8" : INK;
  const textMuted = isCandle ? "#E8C478" : accent;

  // Compact overlay mode (replaces LikeSubscribeCtaV6 body cleanly in bottom footer strip / top-right corner)
  if (compactOverlay) {
    const posStyle: React.CSSProperties = isLong
      ? { position: "absolute", top: 32, right: 48, width: 520, zIndex: 45 }
      : { position: "absolute", bottom: 30, left: 36, right: 36, zIndex: 45 };

    return (
      <div
        style={{
          ...posStyle,
          pointerEvents: "none",
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [isLong ? -14 : 16, 0])}px) scale(${interpolate(enter, [0, 1], [0.96, 1])})`,
          backgroundColor: cardBg,
          border: isCandle ? "2px solid rgba(212, 168, 83, 0.55)" : `4px solid ${INK}`,
          borderRadius: isCandle ? 18 : 20,
          padding: isLong ? "14px 20px" : "10px 18px",
          boxShadow: isCandle ? "0 14px 36px rgba(0,0,0,0.58)" : "0 8px 0 rgba(26,20,17,0.28)",
          display: "flex",
          flexDirection: "column",
          gap: isLong ? 10 : 7,
          fontFamily: V5_FONTS.sans,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <span
            style={{
              fontSize: isLong ? 14 : 15,
              fontWeight: 900,
              letterSpacing: 1.2,
              color: textMuted,
              textTransform: "uppercase",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {cleanChannel}
            {handle ? ` · ${handle}` : ""}
          </span>
          <span
            style={{
              fontSize: isLong ? 13 : 14,
              fontWeight: 700,
              color: isCandle ? "rgba(243,234,216,0.72)" : "rgba(26,20,17,0.65)",
              whiteSpace: "nowrap",
            }}
          >
            {lang === "en" ? "Support the channel" : "Ủng hộ kênh nhé"}
          </span>
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "space-between" }}>
          {actions.map((act, i) => {
            const p = spring({
              frame: Math.max(0, localF - i * 4),
              fps,
              config: { damping: 14, stiffness: 150 },
            });
            return (
              <div
                key={act.label}
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  padding: "8px 10px",
                  borderRadius: 99,
                  backgroundColor: isCandle ? "rgba(212, 168, 83, 0.16)" : act.bg,
                  border: isCandle ? "1.5px solid rgba(232, 196, 120, 0.65)" : `3px solid ${INK}`,
                  color: isCandle ? "#F3EAD8" : "#FFFFFF",
                  fontSize: isLong ? 15 : 18,
                  fontWeight: 900,
                  whiteSpace: "nowrap",
                  transform: `scale(${p * (i === 0 ? heartBeat : 1)})`,
                }}
              >
                <span>{act.icon}</span>
                <span>{act.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Full Outro Card Mode (for ToonEngine 9:16 & 16:9 and Story Endings)
  const containerStyle: React.CSSProperties = isLong
    ? {
        position: "absolute",
        top: 155,
        right: 84,
        width: 860,
        zIndex: 15,
      }
    : {
        position: "absolute",
        top: 420,
        left: 56,
        right: 56,
        maxHeight: 430,
        zIndex: 15,
      };

  const displayPrompt = cleanBody || cleanTitle || (
    lang === "en"
      ? "Thank you for watching! What part stayed with you most?"
      : "Cảm ơn bạn đã xem trọn tập! Chi tiết nào làm bạn nhớ nhất?"
  );

  return (
    <div
      style={{
        ...containerStyle,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px) scale(${interpolate(enter, [0, 1], [0.95, 1])})`,
        backgroundColor: cardBg,
        border: cardBorder,
        borderRadius: isCandle ? 26 : 32,
        padding: isLong ? "34px 40px" : "24px 30px",
        boxShadow: cardShadow,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: isLong ? 22 : 16,
        fontFamily: V5_FONTS.sans,
      }}
    >
      {/* Accent Kicker */}
      <div
        style={{
          fontSize: isLong ? 19 : 18,
          fontWeight: 900,
          letterSpacing: 1.8,
          color: textMuted,
          textTransform: "uppercase",
        }}
      >
        {cleanKicker}
      </div>

      {/* Optional Headline when BOTH title & body exist */}
      {cleanTitle && cleanBody && (
        <div
          style={{
            fontFamily: "Noto Serif, Georgia, serif",
            fontSize: isLong ? 34 : 30,
            fontWeight: 900,
            color: textMain,
            lineHeight: 1.2,
          }}
        >
          {cleanTitle}
        </div>
      )}

      {/* Main Prompt / Takeaway (max 3 clean lines) */}
      <div
        style={{
          fontFamily: "Noto Serif, Georgia, serif",
          fontSize: isLong ? (cleanTitle && cleanBody ? 26 : 38) : cleanTitle && cleanBody ? 26 : 32,
          fontWeight: 800,
          color: isCandle ? "rgba(243,234,216,0.92)" : textMain,
          lineHeight: 1.28,
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {displayPrompt}
      </div>

      {/* Signature 3-Action Row */}
      <div
        style={{
          display: "flex",
          gap: isLong ? 16 : 12,
          justifyContent: "center",
          width: "100%",
          marginTop: 2,
        }}
      >
        {actions.map((act, i) => {
          const p = spring({
            frame: Math.max(0, localF - 4 - i * 4),
            fps,
            config: { damping: 13, stiffness: 155 },
          });
          return (
            <div
              key={act.label}
              style={{
                flex: 1,
                maxWidth: isLong ? 240 : 280,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: isLong ? "13px 18px" : "11px 14px",
                borderRadius: 99,
                backgroundColor: isCandle ? "rgba(212, 168, 83, 0.16)" : act.bg,
                border: isCandle ? "2px solid rgba(232, 196, 120, 0.65)" : `4.5px solid ${INK}`,
                boxShadow: isCandle ? "none" : "0 6px 0 rgba(26,20,17,0.26)",
                color: isCandle ? "#F3EAD8" : "#FFFFFF",
                fontSize: isLong ? 22 : 21,
                fontWeight: 900,
                whiteSpace: "nowrap",
                transform: `scale(${p * (i === 0 ? heartBeat : 1)})`,
              }}
            >
              <span>{act.icon}</span>
              <span>{act.label}</span>
            </div>
          );
        })}
      </div>

      {/* Optional Unified Companion Link Banner (pure title only!) */}
      {targetClean && (
        <div
          style={{
            width: "100%",
            backgroundColor: isCandle ? "rgba(212, 168, 83, 0.22)" : "#FEF08A",
            color: isCandle ? "#FDE68A" : INK,
            border: isCandle ? "1.5px solid rgba(232, 196, 120, 0.72)" : `4px solid ${INK}`,
            borderRadius: 99,
            padding: isLong ? "12px 24px" : "11px 20px",
            fontSize: isLong ? 22 : 21,
            fontWeight: 900,
            boxShadow: isCandle ? "none" : "0 5px 0 rgba(26,20,17,0.24)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          ▶ {isCandle ? (lang === "en" ? "Full sleep story: " : "Nghe trọn tập: ") : (lang === "en" ? "Watch full episode: " : "Xem trọn tập: ")}
          {targetClean}
        </div>
      )}
    </div>
  );
};
