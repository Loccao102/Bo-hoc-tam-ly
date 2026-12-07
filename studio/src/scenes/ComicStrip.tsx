import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { PaperNote, SectionHeadline } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE } from "../theme";
import { AlignedBeat, OutfitId, ThemeId } from "../types";

const PANEL_TONE: Record<string, { bg: string; tagBg: string; border: string }> = {
  red: { bg: "#FFF5F3", tagBg: PALETTE.coral, border: PALETTE.coral },
  teal: { bg: "#F1F8F6", tagBg: PALETTE.teal, border: PALETTE.teal },
  gold: { bg: "#FFFBF0", tagBg: "#D8931E", border: "#D8931E" },
  sage: { bg: "#F1F8F3", tagBg: PALETTE.sage, border: PALETTE.sage },
};

export const MiniInkIcon: React.FC<{ icon?: string; color: string; frame: number }> = ({ icon, color, frame }) => {
  const bob = Math.sin(frame * 0.16) * 2.5;
  return (
    <svg width="86" height="86" viewBox="0 0 86 86" style={{ flexShrink: 0, transform: `translateY(${bob}px)` }}>
      <circle cx="43" cy="43" r="38" fill="#FFFDF8" stroke={PALETTE.ink} strokeWidth="3.2" />
      <circle cx="43" cy="43" r="31" fill={color} opacity={0.14} />
      {icon === "phone" && (
        <g>
          <rect x="29" y="18" width="28" height="50" rx="5" fill="#2A2926" stroke={PALETTE.ink} strokeWidth="2.6" />
          <rect x="33" y="24" width="20" height="36" rx="2" fill="#DDF3FF" />
          <circle cx="43" cy="64" r="2.2" fill="#FFF" />
          <path d="M 37 36 L 49 36 M 37 44 L 46 44" stroke={color} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {icon === "heart" && (
        <path
          d="M 43 60 C 26 48 22 36 28 28 C 33 22 40 24 43 30 C 46 24 53 22 58 28 C 64 36 60 48 43 60 Z"
          fill={color}
          stroke={PALETTE.ink}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {icon === "clock" && (
        <g>
          <circle cx="43" cy="43" r="23" fill="#FFF" stroke={PALETTE.ink} strokeWidth="3.2" />
          <line x1="43" y1="43" x2="43" y2="28" stroke={PALETTE.ink} strokeWidth="3.4" strokeLinecap="round" />
          <line x1="43" y1="43" x2="56" y2="48" stroke={color} strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="43" cy="43" r="3" fill={PALETTE.ink} />
        </g>
      )}
      {icon === "fire" && (
        <path
          d="M 43 18 C 52 28 60 36 58 49 C 56 59 49 65 43 65 C 34 65 28 57 29 47 C 30 39 36 35 37 29 C 40 33 41 34 43 18 Z"
          fill={color}
          stroke={PALETTE.ink}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {icon === "flag" && (
        <g>
          <line x1="28" y1="20" x2="28" y2="66" stroke={PALETTE.ink} strokeWidth="4" strokeLinecap="round" />
          <path d="M 30 22 L 62 30 L 30 44 Z" fill={color} stroke={PALETTE.ink} strokeWidth="3" strokeLinejoin="round" />
        </g>
      )}
      {icon === "brain" && (
        <g>
          <path
            d="M 31 54 C 24 52 22 43 27 38 C 24 31 31 24 39 27 C 43 22 53 24 55 31 C 62 34 62 45 55 49 C 56 56 47 60 42 56 C 37 60 32 58 31 54 Z"
            fill={color}
            opacity={0.85}
            stroke={PALETTE.ink}
            strokeWidth="3"
          />
          <path d="M 43 27 L 43 56" stroke={PALETTE.ink} strokeWidth="2.4" strokeDasharray="4 4" />
        </g>
      )}
      {icon === "eye" && (
        <g>
          <path d="M 18 43 Q 43 20 68 43 Q 43 66 18 43 Z" fill="#FFF" stroke={PALETTE.ink} strokeWidth="3.2" />
          <circle cx="43" cy="43" r="10" fill={color} stroke={PALETTE.ink} strokeWidth="2.6" />
          <circle cx="43" cy="43" r="4" fill={PALETTE.ink} />
        </g>
      )}
      {icon === "chat" && (
        <g>
          <rect x="21" y="24" width="44" height="32" rx="8" fill={color} stroke={PALETTE.ink} strokeWidth="3" />
          <polygon points="30,56 38,56 26,66" fill={color} stroke={PALETTE.ink} strokeWidth="2.6" strokeLinejoin="round" />
          <line x1="30" y1="36" x2="56" y2="36" stroke="#FFF" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="30" y1="45" x2="48" y2="45" stroke="#FFF" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}
      {icon === "group" && (
        <g>
          <circle cx="32" cy="34" r="8" fill="#FFF" stroke={PALETTE.ink} strokeWidth="2.8" />
          <circle cx="54" cy="34" r="8" fill={color} stroke={PALETTE.ink} strokeWidth="2.8" />
          <path d="M 20 58 Q 32 45 44 58" fill="#FFF" stroke={PALETTE.ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M 42 58 Q 54 45 66 58" fill={color} stroke={PALETTE.ink} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {(!icon || !["phone", "heart", "clock", "fire", "flag", "brain", "eye", "chat", "group"].includes(icon)) && (
        <path
          d="M 46 18 L 28 46 L 42 46 L 38 68 L 58 38 L 44 38 Z"
          fill={color}
          stroke={PALETTE.ink}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export const ComicStrip: React.FC<{
  beat: AlignedBeat;
  theme: ThemeId;
  outfit: OutfitId;
  mouthOpen: number;
}> = ({ beat, outfit, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};
  const panels: Array<{
    tag?: string;
    title: string;
    caption?: string;
    icon?: string;
    tone?: string;
  }> = Array.isArray(props.panels) ? props.panels.slice(0, 3) : [];

  const stepDelay = Math.max(12, Math.min(28, Math.floor((beat.durationFrames * 0.55) / Math.max(1, panels.length))));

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
      <SectionHeadline headline={beat.headline} accentColor={PALETTE.coral} />

      <div
        style={{
          marginTop: 46,
          width: 940,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        {panels.map((p, idx) => {
          const delay = idx * stepDelay;
          const sp = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: { damping: 14, stiffness: 185 },
          });
          const tone = PANEL_TONE[p.tone || (idx === 2 ? "red" : idx === 1 ? "gold" : "teal")] || PANEL_TONE.teal;
          const fromX = idx % 2 === 0 ? -48 : 48;
          const rot = idx === 0 ? -1.0 : idx === 1 ? 0.9 : -0.6;
          return (
            <div
              key={idx}
              style={{
                opacity: sp,
                transform: `translateX(${(1 - sp) * fromX}px) scale(${0.94 + 0.06 * sp})`,
              }}
            >
              <PaperNote
                pinStyle={idx === 0 ? "tape" : "none"}
                topRuleColor={tone.border}
                rotateDeg={rot}
                style={{
                  backgroundColor: tone.bg,
                  padding: "22px 28px",
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  fontFamily: FONT_FAMILY,
                }}
              >
                <MiniInkIcon icon={p.icon} color={tone.tagBg} frame={frame + idx * 11} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <span
                      style={{
                        backgroundColor: tone.tagBg,
                        color: "#FFF",
                        fontSize: 16,
                        fontWeight: 800,
                        padding: "3px 12px",
                        borderRadius: 4,
                        letterSpacing: "0.04em",
                      }}
                    >
                      {p.tag || `CẢNH 0${idx + 1}`}
                    </span>
                  </div>
                  <div style={{ fontSize: 29, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.2 }}>
                    {p.title}
                  </div>
                  {p.caption && (
                    <div style={{ fontSize: 20, fontWeight: 600, color: PALETTE.inkSoft, marginTop: 6, lineHeight: 1.32 }}>
                      {p.caption}
                    </div>
                  )}
                </div>
              </PaperNote>
            </div>
          );
        })}
      </div>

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
    </div>
  );
};
