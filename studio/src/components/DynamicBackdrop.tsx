import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY, PALETTE, THEMES } from "../theme";
import { ArtStyleId, BeatBgTone, HudStyleId, ThemeId } from "../types";

export interface SurfacePalette {
  isDark: boolean;
  bgHex: string;
  ink: string;
  inkSoft: string;
  accent: string;
  accent2: string;
  cardBg: string;
  border: string;
}

export const SurfaceContext = React.createContext<SurfacePalette | null>(null);

export function resolveSurfacePalette(
  artStyle: ArtStyleId = "paper_zine",
  bgTone: BeatBgTone = "default",
  chalkMode = false
): SurfacePalette {
  if (chalkMode) {
    return {
      isDark: true,
      bgHex: PALETTE.chalkBg,
      ink: "#F6F8FC",
      inkSoft: "#BCC3D0",
      accent: "#F2C864",
      accent2: "#E26658",
      cardBg: "#252830",
      border: "rgba(230,235,245,0.42)",
    };
  }

  // Explicit per-beat background override
  if (bgTone && bgTone !== "default") {
    const overrides: Record<Exclude<BeatBgTone, "default">, SurfacePalette> = {
      paper: {
        isDark: false,
        bgHex: "#F6F0E4",
        ink: "#1E1D1B",
        inkSoft: "#58534B",
        accent: "#D45243",
        accent2: "#2C7370",
        cardBg: "#FCFBF7",
        border: "#1E1D1B",
      },
      dark: {
        isDark: true,
        bgHex: "#15171C",
        ink: "#F5F6FA",
        inkSoft: "#AEB6C4",
        accent: "#F2C864",
        accent2: "#E85D4C",
        cardBg: "#20242C",
        border: "rgba(245,246,250,0.28)",
      },
      crimson: {
        isDark: true,
        bgHex: "#8C211C",
        ink: "#FFFDF7",
        inkSoft: "#F6D5CE",
        accent: "#F7C948",
        accent2: "#FFE7A0",
        cardBg: "#6F1814",
        border: "rgba(255,253,247,0.34)",
      },
      teal: {
        isDark: true,
        bgHex: "#14494A",
        ink: "#F7FBF9",
        inkSoft: "#BFE0DC",
        accent: "#F5BE4F",
        accent2: "#FF8474",
        cardBg: "#0F3839",
        border: "rgba(247,251,249,0.30)",
      },
      mustard: {
        isDark: false,
        bgHex: "#EAB43A",
        ink: "#1A1917",
        inkSoft: "#473B1A",
        accent: "#B82921",
        accent2: "#164A4B",
        cardBg: "#FFF9E8",
        border: "#1A1917",
      },
      navy: {
        isDark: true,
        bgHex: "#0E2238",
        ink: "#F2F7FD",
        inkSoft: "#9CC0DF",
        accent: "#4CD4E8",
        accent2: "#F6B93B",
        cardBg: "#14304E",
        border: "rgba(76,212,232,0.35)",
      },
      forest: {
        isDark: true,
        bgHex: "#173126",
        ink: "#F3FAF5",
        inkSoft: "#B3D1C0",
        accent: "#F0B941",
        accent2: "#E96E5B",
        cardBg: "#1F4233",
        border: "rgba(243,250,245,0.28)",
      },
    };
    return overrides[bgTone];
  }

  switch (artStyle) {
    case "noir_dossier":
      return {
        isDark: true,
        bgHex: "#17181C",
        ink: "#F4F2EC",
        inkSoft: "#B2AEA4",
        accent: "#E05246",
        accent2: "#EBB746",
        cardBg: "#22242A",
        border: "rgba(244,242,236,0.34)",
      };
    case "blueprint_lab":
      return {
        isDark: true,
        bgHex: "#0E2236",
        ink: "#F0F7FF",
        inkSoft: "#99BEDB",
        accent: "#4AD6E8",
        accent2: "#F5B841",
        cardBg: "#142E48",
        border: "rgba(74,214,232,0.42)",
      };
    case "vintage_newspaper":
      return {
        isDark: false,
        bgHex: "#EFE6D2",
        ink: "#1E1B16",
        inkSoft: "#595143",
        accent: "#A82A22",
        accent2: "#2B5668",
        cardBg: "#F8F2E3",
        border: "#25211B",
      };
    case "bold_poster":
      return {
        isDark: false,
        bgHex: "#F4E5C2",
        ink: "#171614",
        inkSoft: "#4B4437",
        accent: "#CE3327",
        accent2: "#175E5E",
        cardBg: "#FFFBF0",
        border: "#171614",
      };
    case "warm_cinema":
      return {
        isDark: true,
        bgHex: "#1B211F",
        ink: "#F5F0E6",
        inkSoft: "#B9C1BA",
        accent: "#E9B44C",
        accent2: "#D86853",
        cardBg: "#252E2B",
        border: "rgba(245,240,230,0.28)",
      };
    case "paper_zine":
    default:
      return {
        isDark: false,
        bgHex: PALETTE.paper,
        ink: PALETTE.ink,
        inkSoft: PALETTE.inkSoft,
        accent: PALETTE.coral,
        accent2: PALETTE.teal,
        cardBg: PALETTE.card,
        border: PALETTE.ink,
      };
  }
}

export const DynamicBackdrop: React.FC<{
  artStyle?: ArtStyleId;
  bgTone?: BeatBgTone;
  theme: ThemeId;
  chalkMode?: boolean;
}> = ({ artStyle = "paper_zine", bgTone = "default", theme, chalkMode = false }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const th = THEMES[theme] || THEMES["mind-lab"];
  const surf = resolveSurfacePalette(artStyle, bgTone, chalkMode);
  const drift = Math.sin(frame * 0.02) * 8;
  const isWide = width > height;

  if (chalkMode) {
    return (
      <div style={{ position: "absolute", inset: 0, backgroundColor: PALETTE.chalkBg, overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(circle at 50% 45%, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.34) 80%)",
          }}
        />
      </div>
    );
  }

  // Explicit bold per-beat color block (zero cluttered borders, crisp poster energy!)
  if (bgTone && bgTone !== "default") {
    return (
      <div style={{ position: "absolute", inset: 0, backgroundColor: surf.bgHex, overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: surf.isDark
              ? "radial-gradient(circle at 80% 18%, rgba(255,255,255,0.08) 0%, transparent 55%), radial-gradient(circle at 18% 85%, rgba(0,0,0,0.30) 0%, transparent 60%)"
              : "radial-gradient(circle at 82% 14%, rgba(255,255,255,0.35) 0%, transparent 48%)",
          }}
        />
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.14 }}>
          <circle cx={width * 0.88} cy={height * 0.14 + drift} r={isWide ? 240 : 180} fill="none" stroke={surf.ink} strokeWidth="2.5" strokeDasharray="10 12" />
          <circle cx={width * 0.10} cy={height * 0.86 - drift} r={isWide ? 190 : 150} fill="none" stroke={surf.accent} strokeWidth="3" />
        </svg>
      </div>
    );
  }

  // 1. BLUEPRINT LAB (Cognitive Tech / Algorithm / Neuroscience drafting board)
  if (artStyle === "blueprint_lab") {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#0E2236",
          backgroundImage:
            "linear-gradient(rgba(74,214,232,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(74,214,232,0.09) 1px, transparent 1px), linear-gradient(rgba(74,214,232,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(74,214,232,0.18) 1px, transparent 1px)",
          backgroundSize: "36px 36px, 36px 36px, 180px 180px, 180px 180px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(circle at 50% 42%, rgba(74,214,232,0.10) 0%, rgba(6,16,28,0.58) 85%)",
          }}
        />
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {/* Technical corner brackets instead of a closed paper border */}
          <g stroke="rgba(74,214,232,0.55)" strokeWidth="3" fill="none">
            <path d="M 30 72 L 30 30 L 72 30" />
            <path d={`M ${width - 72} 30 L ${width - 30} 30 L ${width - 30} 72`} />
            <path d={`M 30 ${height - 72} L 30 ${height - 30} L 72 ${height - 30}`} />
            <path d={`M ${width - 72} ${height - 30} L ${width - 30} ${height - 30} L ${width - 30} ${height - 72}`} />
          </g>
          {/* Animated subtle radar orbit */}
          <circle
            cx={width * 0.85}
            cy={height * 0.22 + drift * 0.6}
            r={isWide ? 160 : 120}
            fill="none"
            stroke="rgba(74,214,232,0.22)"
            strokeWidth="2"
            strokeDasharray="8 10"
          />
          <circle
            cx={width * 0.14}
            cy={height * 0.78 - drift * 0.6}
            r={isWide ? 120 : 95}
            fill="none"
            stroke="rgba(245,184,65,0.20)"
            strokeWidth="2"
            strokeDasharray="6 8"
          />
        </svg>
      </div>
    );
  }

  // 2. NOIR DOSSIER (Dark investigative psychology archive + tungsten desk spotlight)
  if (artStyle === "noir_dossier") {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#16171B",
          backgroundImage: "radial-gradient(rgba(255,255,255,0.04) 1.2px, transparent 1.2px)",
          backgroundSize: "34px 34px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at 50% 24%, rgba(235,183,70,0.14) 0%, rgba(22,23,27,0.2) 48%, rgba(8,9,11,0.72) 92%)",
          }}
        />
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <line x1="48" y1="98" x2={width - 48} y2="98" stroke="rgba(244,242,236,0.14)" strokeWidth="1.5" />
          <line x1="48" y1={height - 26} x2={width - 48} y2={height - 26} stroke="rgba(224,82,70,0.35)" strokeWidth="3" />
        </svg>
      </div>
    );
  }

  // 3. VINTAGE NEWSPAPER (Archival editorial broadsheet columns & masthead hairlines)
  if (artStyle === "vintage_newspaper") {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#EFE6D2",
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(60,48,32,0.03) 0px, rgba(60,48,32,0.03) 1px, transparent 1px, transparent 8px)",
          overflow: "hidden",
        }}
      >
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {/* Classic double masthead rules instead of boxed frame */}
          <line x1="42" y1="28" x2={width - 42} y2="28" stroke="#25211B" strokeWidth="5" />
          <line x1="42" y1="38" x2={width - 42} y2="38" stroke="#25211B" strokeWidth="1.6" />
          <line x1="42" y1="106" x2={width - 42} y2="106" stroke="#25211B" strokeWidth="2.2" />
          {/* Faint broadsheet column gutters */}
          <line x1={width / 3} y1="118" x2={width / 3} y2={height - 48} stroke="rgba(37,33,27,0.08)" strokeWidth="1.5" />
          <line x1={(width * 2) / 3} y1="118" x2={(width * 2) / 3} y2={height - 48} stroke="rgba(37,33,27,0.08)" strokeWidth="1.5" />
          <line x1="42" y1={height - 28} x2={width - 42} y2={height - 28} stroke="#25211B" strokeWidth="4" />
        </svg>
      </div>
    );
  }

  // 4. BOLD POSTER (Swiss / Risograph graphic poster with asymmetric color geometry)
  if (artStyle === "bold_poster") {
    return (
      <div style={{ position: "absolute", inset: 0, backgroundColor: "#F4E5C2", overflow: "hidden" }}>
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <polygon points={`0,0 ${width * 0.42},0 ${width * 0.24},${height} 0,${height}`} fill="#EAD3A1" opacity={0.75} />
          <circle cx={width * 0.86} cy={height * 0.16 + drift} r={isWide ? 210 : 165} fill="#CE3327" opacity={0.14} />
          <rect x={width * 0.72} y={height * 0.76 - drift} width={width * 0.34} height={height * 0.34} transform={`rotate(-12 ${width * 0.85} ${height * 0.88})`} fill="#175E5E" opacity={0.14} />
        </svg>
      </div>
    );
  }

  // 5. WARM CINEMA (Cozy twilight documentary + subtle film vignette)
  if (artStyle === "warm_cinema") {
    return (
      <div style={{ position: "absolute", inset: 0, backgroundColor: "#1B211F", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 25% 20%, rgba(233,180,76,0.14) 0%, transparent 52%), radial-gradient(circle at 80% 80%, rgba(216,104,83,0.12) 0%, transparent 56%)",
          }}
        />
      </div>
    );
  }

  // 6. PAPER ZINE (Default warm dot-grid notebook — backwards compatible!)
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: PALETTE.paper,
        backgroundImage: `radial-gradient(${PALETTE.paperDot} 1.6px, transparent 1.6px)`,
        backgroundSize: isWide ? "38px 38px" : "42px 42px",
        overflow: "hidden",
      }}
    >
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <path d={`M 0 0 L ${width * 0.28} 0 Q ${width * 0.16} ${height * 0.16} 0 ${height * 0.26} Z`} fill={th.blobTopLeft} opacity={0.85} />
        <circle cx={width * 0.92} cy={height * 0.15 + drift * 0.6} r={isWide ? 92 : 76} fill={th.blobTopRight} opacity={0.86} />
        <path d={`M ${width} ${height * 0.68} Q ${width * 0.84} ${height * 0.82} ${width * 0.72} ${height} L ${width} ${height} Z`} fill={th.blobBottomRight} opacity={0.85} />
        <path
          d={`M 22 22 Q ${width / 2} 18 ${width - 22} 22 Q ${width - 19} ${height / 2} ${width - 22} ${height - 22} Q ${width / 2} ${height - 18} 22 ${height - 22} Q 19 ${height / 2} 22 22 Z`}
          fill="none"
          stroke={PALETTE.ink}
          strokeWidth="2.8"
        />
      </svg>
    </div>
  );
};

export const DynamicHud: React.FC<{
  leftLabel: string;
  brand: string;
  hudStyle?: HudStyleId;
  artStyle?: ArtStyleId;
  bgTone?: BeatBgTone;
  chalkMode?: boolean;
}> = ({ leftLabel, brand, hudStyle = "standard", artStyle = "paper_zine", bgTone = "default", chalkMode = false }) => {
  const { width, height } = useVideoConfig();
  const isWide = width > height;
  const surf = resolveSurfacePalette(artStyle, bgTone, chalkMode);

  if (hudStyle === "none") {
    return null;
  }

  // Cinema letterbox bars + ultra-clean watermark tag
  if (hudStyle === "cinema") {
    const barH = isWide ? 42 : 52;
    return (
      <>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: barH, backgroundColor: "#0D0E11", zIndex: 32, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 48px", fontFamily: FONT_FAMILY }}>
          <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: "0.14em", color: "rgba(255,255,255,0.72)", textTransform: "uppercase" }}>
            {leftLabel || brand}
          </span>
          <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: "0.12em", color: "#F2C864", textTransform: "uppercase" }}>
            {brand}
          </span>
        </div>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: Math.round(barH * 0.55), backgroundColor: "#0D0E11", zIndex: 32 }} />
      </>
    );
  }

  // Minimal floating editorial header (NO pill boxes!)
  if (hudStyle === "minimal") {
    return (
      <div
        style={{
          position: "absolute",
          top: isWide ? 34 : 52,
          left: isWide ? 56 : 44,
          right: isWide ? 56 : 44,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 30,
          fontFamily: FONT_FAMILY,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: surf.accent }} />
          <span style={{ fontSize: isWide ? 18 : 20, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: surf.inkSoft }}>
            {leftLabel}
          </span>
        </div>
        <span style={{ fontSize: isWide ? 19 : 21, fontWeight: 800, letterSpacing: "0.04em", color: surf.ink, opacity: 0.85 }}>
          {brand}
        </span>
      </div>
    );
  }

  // Standard HUD (adapts automatically to dark/blueprint/noir/vintage surfaces!)
  const pillBg = surf.isDark ? "rgba(20, 24, 32, 0.78)" : PALETTE.card;
  const pillBorder = surf.isDark ? surf.border : PALETTE.ink;
  return (
    <div
      style={{
        position: "absolute",
        top: isWide ? 40 : 54,
        left: isWide ? 56 : 42,
        right: isWide ? 56 : 42,
        display: "flex",
        justifyContent: leftLabel ? "space-between" : "flex-end",
        alignItems: "center",
        gap: 16,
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
            maxWidth: isWide ? 1120 : 660,
            backgroundColor: pillBg,
            border: `2.4px solid ${pillBorder}`,
            borderRadius: artStyle === "blueprint_lab" ? 4 : 10,
            padding: isWide ? "8px 18px" : "8px 16px",
            boxShadow: surf.isDark ? "0 4px 14px rgba(0,0,0,0.35)" : "3px 4px 0 rgba(35,33,31,0.14)",
          }}
        >
          <span style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: surf.accent, display: "inline-block", flexShrink: 0 }} />
          <span style={{ fontSize: isWide ? 20 : 21, fontWeight: 800, color: surf.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {leftLabel}
          </span>
        </div>
      )}
      <div
        style={{
          backgroundColor: pillBg,
          border: `2.4px solid ${pillBorder}`,
          borderRadius: artStyle === "blueprint_lab" ? 4 : 10,
          padding: isWide ? "8px 22px" : "8px 18px",
          flexShrink: 0,
          boxShadow: surf.isDark ? "0 4px 14px rgba(0,0,0,0.35)" : "3px 4px 0 rgba(35,33,31,0.14)",
        }}
      >
        <span style={{ fontSize: isWide ? 21 : 22, fontWeight: 800, color: surf.ink }}>{brand}</span>
      </div>
    </div>
  );
};
