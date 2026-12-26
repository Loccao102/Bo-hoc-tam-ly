import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { V5_FONTS } from "../../v5/fontsV5";
import { KineticCaptionV5 } from "../../v5/KineticCaptionV5";
import { EditorialHeaderV6 } from "../../v5/EditorialHeaderV6";
import { LikeSubscribeCtaV6 } from "../../v5/LikeSubscribeCtaV6";
import { ParallaxArchive25D } from "../../v5/engines/history/ParallaxArchive25D";
import { ShowrunnerBeat, ShowrunnerBundle } from "../channelThemes";
import {
  BroadcastBreakingNews,
  BroadcastDramaQuote,
  BroadcastPlayerStatCard,
  BroadcastSocialBuzz,
} from "../SaBanMultiFrames";

const FONT_FAMILY = V5_FONTS.sans;

export interface SaBan90VideoProps {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
}

/* -------------------------------------------------------------------------- */
/* Broadcast Palette & Helpers                                                */
/* -------------------------------------------------------------------------- */

const BROADCAST = {
  turfDeep: "#042F2E",
  turfDark: "#022C22",
  turfMid: "#064E3B",
  turfLight: "#065F46",
  neon: "#84CC16",
  neonBright: "#A3E635",
  neonSoft: "#BEF264",
  white: "#F8FAFC",
  muted: "#A7F3D0",
  slate: "#94A3B8",
  crimson: "#EF4444",
  amber: "#F59E0B",
  hudBg: "rgba(2, 26, 20, 0.88)",
  hudBorder: "rgba(132, 204, 22, 0.42)",
};

const DEFAULT_TACTICAL_HIGHLIGHTS = [
  "Inverted Fullback",
  "Box Midfield",
  "half-space",
  "rest-defense",
  "pressing",
  "counter-press",
  "winger",
  "Pep Guardiola",
  "Man City",
  "Bayern",
  "John Stones",
  "Philipp Lahm",
  "Cancelo",
  "Rodri",
  "Ngoại hạng Anh",
  "xG",
  "trung lộ",
  "hậu vệ biên",
  "phản công",
  "kiểm soát bóng",
  "áp đảo quân số",
  "chồng cánh",
  "bó trong",
];

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mm = Math.floor(clamped / 60);
  const ss = clamped % 60;
  return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractHighlightTerms(beat: ShowrunnerBeat, bundle: ShowrunnerBundle): string[] {
  const rawBeat = beat as ShowrunnerBeat & { highlight_words?: string[] };
  const rawBundle = bundle as ShowrunnerBundle & { english_terms?: string[] };

  const terms = new Set<string>();
  if (Array.isArray(rawBeat.highlight_words)) {
    for (const w of rawBeat.highlight_words) {
      if (w && w.trim()) terms.add(w.trim());
    }
  }
  if (Array.isArray(rawBundle.english_terms)) {
    for (const w of rawBundle.english_terms) {
      if (w && w.trim()) terms.add(w.trim());
    }
  }
  for (const w of DEFAULT_TACTICAL_HIGHLIGHTS) {
    terms.add(w);
  }
  return Array.from(terms).sort((a, b) => b.length - a.length);
}

/* -------------------------------------------------------------------------- */
/* Stadium Floodlight & Turf Background                                       */
/* -------------------------------------------------------------------------- */

const StadiumBackdrop: React.FC<{ isLong: boolean }> = ({ isLong }) => {
  const frame = useCurrentFrame();
  const floodPulse = 0.85 + Math.sin(frame * 0.06) * 0.15;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {/* Deep stadium floodlight turf gradient */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(175deg, ${BROADCAST.turfDeep} 0%, ${BROADCAST.turfMid} 52%, ${BROADCAST.turfDark} 100%)`,
        }}
      />

      {/* Alternating mowed-grass turf stripes */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: isLong
            ? "repeating-linear-gradient(90deg, rgba(255,255,255,0.028) 0px, rgba(255,255,255,0.028) 96px, transparent 96px, transparent 192px)"
            : "repeating-linear-gradient(180deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 84px, transparent 84px, transparent 168px)",
        }}
      />

      {/* Top-left & top-right stadium floodlight radial glows */}
      <div
        style={{
          position: "absolute",
          top: -220,
          left: -180,
          width: isLong ? 860 : 680,
          height: isLong ? 860 : 680,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(240, 253, 244, 0.22) 0%, rgba(132, 204, 22, 0.13) 34%, transparent 72%)",
          opacity: floodPulse,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -220,
          right: -180,
          width: isLong ? 860 : 680,
          height: isLong ? 860 : 680,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(240, 253, 244, 0.20) 0%, rgba(132, 204, 22, 0.12) 34%, transparent 72%)",
          opacity: floodPulse,
        }}
      />

      {/* Subtle tactical studio grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(132, 204, 22, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(132, 204, 22, 0.05) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      {/* Edge broadcast vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 48%, transparent 52%, rgba(1, 18, 14, 0.62) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Minimal Cinema Broadcast Stamp (Zero Boxy AI-Slop Top Pill HUD)            */
/* -------------------------------------------------------------------------- */

const BroadcastScoreboardHUD: React.FC<{
  bundle: ShowrunnerBundle;
  activeBeatIndex: number;
  isLong: boolean;
}> = ({ bundle, activeBeatIndex, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const livePulse = 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.18));
  const elapsedSec = frame / Math.max(1, fps);
  const beatCount = Math.max(1, bundle.beats.length);

  return (
    <div
      style={{
        position: "absolute",
        top: isLong ? 20 : 32,
        left: isLong ? 42 : 34,
        right: isLong ? 42 : 34,
        zIndex: 40,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        fontFamily: V5_FONTS.mono,
        pointerEvents: "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: BROADCAST.neonBright,
            opacity: livePulse,
          }}
        />
        <span style={{ fontSize: isLong ? 16 : 20, fontWeight: 900, letterSpacing: 1.6, color: BROADCAST.white, textShadow: "0 2px 8px rgba(0,0,0,0.9)" }}>
          SA BÀN 90&apos; · {bundle.episodeId}
        </span>
      </div>
      <div style={{ fontSize: isLong ? 16 : 19, fontWeight: 900, color: BROADCAST.neonBright, letterSpacing: 1.0, textShadow: "0 2px 8px rgba(0,0,0,0.9)" }}>
        {String(activeBeatIndex + 1).padStart(2, "0")}/{String(beatCount).padStart(2, "0")} · {formatClock(elapsedSec)}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bespoke 11v11 Animated Tactical Pitch SVG + FIFA/Opta xG Card              */
/* -------------------------------------------------------------------------- */

interface PitchKeyframe {
  t: number; // 0..1 of beat duration
  x: number;
  y: number;
}

interface PitchPlayerData {
  number: number;
  label?: string;
  team: "home" | "away";
  x: number;
  y: number;
  endX?: number;
  endY?: number;
  keyframes?: PitchKeyframe[];
  isGhost?: boolean;
}

interface BallKeyframe {
  t: number; // 0..1 of beat duration
  x: number;
  y: number;
  loft?: number;
}

interface PitchArrowData {
  from: [number, number];
  to: [number, number];
  dashed?: boolean;
  label?: string;
}

function evalChoreography(
  p: PitchPlayerData,
  tNorm: number,
  fallbackProgress: number,
  frame: number = 0
): [number, number] {
  if (p.keyframes && p.keyframes.length >= 2) {
    const kfs = [...p.keyframes].sort((a, b) => a.t - b.t);
    if (tNorm <= kfs[0].t) return [kfs[0].x, kfs[0].y];
    if (tNorm >= kfs[kfs.length - 1].t) return [kfs[kfs.length - 1].x, kfs[kfs.length - 1].y];
    for (let i = 0; i < kfs.length - 1; i++) {
      const a = kfs[i];
      const b = kfs[i + 1];
      if (tNorm >= a.t && tNorm <= b.t) {
        const local = Math.max(0, Math.min(1, (tNorm - a.t) / Math.max(0.001, b.t - a.t)));
        // Smoothstep easing for natural athletic sprint/deceleration
        const eased = local * local * (3 - 2 * local);
        return [a.x + (b.x - a.x) * eased, a.y + (b.y - a.y) * eased];
      }
    }
  }
  const hasExplicitMove = p.endX !== undefined || p.endY !== undefined;
  const ex = p.endX ?? p.x;
  const ey = p.endY ?? p.y;
  const baseX = interpolate(fallbackProgress, [0, 1], [p.x, ex]);
  const baseY = interpolate(fallbackProgress, [0, 1], [p.y, ey]);
  if (hasExplicitMove) return [baseX, baseY];
  // Subtle athletic breathing/shifting so tactical tokens never look frozen
  const driftX = Math.sin(frame * 0.055 + p.number * 1.3) * 0.85;
  const driftY = Math.cos(frame * 0.048 + p.number * 0.9) * 0.85;
  return [baseX + driftX, baseY + driftY];
}

function evalBallPosition(
  ballPath: BallKeyframe[] | undefined,
  tNorm: number
): { x: number; y: number; loft: number } | null {
  if (!ballPath || ballPath.length < 2) return null;
  const kfs = [...ballPath].sort((a, b) => a.t - b.t);
  if (tNorm <= kfs[0].t) return { x: kfs[0].x, y: kfs[0].y, loft: 0 };
  if (tNorm >= kfs[kfs.length - 1].t) {
    const last = kfs[kfs.length - 1];
    return { x: last.x, y: last.y, loft: 0 };
  }
  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i];
    const b = kfs[i + 1];
    if (tNorm >= a.t && tNorm <= b.t) {
      const u = Math.max(0, Math.min(1, (tNorm - a.t) / Math.max(0.001, b.t - a.t)));
      const eased = u * u * (3 - 2 * u);
      const arc = Math.sin(u * Math.PI) * (b.loft ?? 0.6) * 14;
      return {
        x: a.x + (b.x - a.x) * eased,
        y: a.y + (b.y - a.y) * eased,
        loft: arc,
      };
    }
  }
  return null;
}

// Default full 11v11 formation morph: 4-3-3 -> 3-2-5 Box Midfield with Inverted Fullback
const DEFAULT_11V11_PLAYERS: PitchPlayerData[] = [
  // Home 11 (4-3-3 morphing into 3-2-5 Box Midfield)
  { number: 31, label: "GK", team: "home", x: 7, y: 50, endX: 10, endY: 50 },
  { number: 2, label: "RCB", team: "home", x: 24, y: 16, endX: 28, endY: 24 },
  { number: 3, label: "CB", team: "home", x: 22, y: 38, endX: 25, endY: 50 },
  { number: 6, label: "LCB", team: "home", x: 22, y: 64, endX: 28, endY: 76 },
  { number: 5, label: "INVERT", team: "home", x: 26, y: 84, endX: 46, endY: 61 },
  { number: 16, label: "RODRI", team: "home", x: 42, y: 48, endX: 46, endY: 39 },
  { number: 17, label: "KDB", team: "home", x: 56, y: 30, endX: 68, endY: 31 },
  { number: 8, label: "GUNDO", team: "home", x: 56, y: 68, endX: 68, endY: 67 },
  { number: 20, label: "RW", team: "home", x: 72, y: 14, endX: 78, endY: 12 },
  { number: 9, label: "ST", team: "home", x: 76, y: 50, endX: 84, endY: 50 },
  { number: 10, label: "LW", team: "home", x: 72, y: 86, endX: 78, endY: 88 },
  // Away 11 (4-4-2 / 4-3-3 compact mid-block)
  { number: 1, team: "away", x: 93, y: 50 },
  { number: 2, team: "away", x: 80, y: 18, endX: 82, endY: 20 },
  { number: 4, team: "away", x: 82, y: 39, endX: 84, endY: 41 },
  { number: 5, team: "away", x: 82, y: 61, endX: 84, endY: 59 },
  { number: 3, team: "away", x: 80, y: 82, endX: 82, endY: 80 },
  { number: 7, team: "away", x: 64, y: 20, endX: 66, endY: 26 },
  { number: 6, team: "away", x: 62, y: 42, endX: 63, endY: 44 },
  { number: 8, team: "away", x: 62, y: 58, endX: 63, endY: 56 },
  { number: 11, team: "away", x: 64, y: 80, endX: 66, endY: 74 },
  { number: 9, team: "away", x: 48, y: 42, endX: 50, endY: 44 },
  { number: 10, team: "away", x: 48, y: 58, endX: 50, endY: 56 },
];

const DEFAULT_11V11_ARROWS: PitchArrowData[] = [
  { from: [26, 84], to: [46, 61], dashed: false, label: "INVERTED RUN" },
  { from: [46, 61], to: [68, 67], dashed: true, label: "HALF-SPACE" },
  { from: [46, 39], to: [68, 31], dashed: true, label: "BOX OVERLOAD" },
];

// Ambient background teammates/opponents to complete 11v11 feel when a beat only lists key actors
const FILLER_HOME: PitchPlayerData[] = [
  { number: 31, label: "GK", team: "home", x: 7, y: 50, isGhost: true },
  { number: 2, team: "home", x: 25, y: 20, isGhost: true },
  { number: 3, team: "home", x: 23, y: 50, isGhost: true },
  { number: 6, team: "home", x: 25, y: 80, isGhost: true },
  { number: 20, team: "home", x: 76, y: 12, isGhost: true },
  { number: 10, team: "home", x: 76, y: 88, isGhost: true },
  { number: 9, team: "home", x: 83, y: 50, isGhost: true },
];

const FILLER_AWAY: PitchPlayerData[] = [
  { number: 1, team: "away", x: 93, y: 50, isGhost: true },
  { number: 2, team: "away", x: 82, y: 18, isGhost: true },
  { number: 4, team: "away", x: 84, y: 40, isGhost: true },
  { number: 5, team: "away", x: 84, y: 60, isGhost: true },
  { number: 3, team: "away", x: 82, y: 82, isGhost: true },
  { number: 7, team: "away", x: 68, y: 20, isGhost: true },
  { number: 11, team: "away", x: 68, y: 80, isGhost: true },
  { number: 9, team: "away", x: 52, y: 38, isGhost: true },
  { number: 10, team: "away", x: 52, y: 62, isGhost: true },
];

function hydrateTo11v11(provided?: PitchPlayerData[]): PitchPlayerData[] {
  if (!provided || provided.length === 0) return DEFAULT_11V11_PLAYERS;

  const result: PitchPlayerData[] = [...provided];
  const isNearExisting = (cand: PitchPlayerData) =>
    result.some(
      (p) =>
        p.team === cand.team &&
        (p.number === cand.number || Math.hypot(p.x - cand.x, p.y - cand.y) < 11)
    );

  let homeCount = result.filter((p) => p.team === "home").length;
  for (const cand of FILLER_HOME) {
    if (homeCount >= 11) break;
    if (!isNearExisting(cand)) {
      result.push(cand);
      homeCount++;
    }
  }

  let awayCount = result.filter((p) => p.team === "away").length;
  for (const cand of FILLER_AWAY) {
    if (awayCount >= 11) break;
    if (!isNearExisting(cand)) {
      result.push(cand);
      awayCount++;
    }
  }

  return result;
}

const BroadcastTacticalPitch: React.FC<{
  vp: Record<string, any>;
  beat: ShowrunnerBeat;
  isLong: boolean;
}> = ({ vp, beat, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const formation = String(vp.formation || "4-3-3 -> 3-2-5 BOX");
  const matchTitle = String(vp.matchTitle || beat.headline);
  const homeXg = typeof vp.homeXg === "number" ? vp.homeXg : 2.45;
  const awayXg = typeof vp.awayXg === "number" ? vp.awayXg : 0.62;
  const possessionHome = typeof vp.possessionHome === "number" ? vp.possessionHome : 65;
  const statNote = String(vp.statNote || beat.statCallout || "OPTA TACTICAL TRACKING");

  const players = hydrateTo11v11(Array.isArray(vp.players) ? vp.players : undefined);
  const arrows: PitchArrowData[] =
    Array.isArray(vp.arrows) && vp.arrows.length > 0 ? vp.arrows : DEFAULT_11V11_ARROWS;

  const beatFrames = Math.max(60, beat.durationFrames || 120);
  const tNorm = Math.max(0, Math.min(1, frame / beatFrames));
  const moveProgress = interpolate(frame, [4, Math.max(24, Math.round(beatFrames * 0.78))], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const arrowDraw = interpolate(frame, [10, Math.max(36, Math.round(beatFrames * 0.65))], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const ballPath: BallKeyframe[] | undefined =
    Array.isArray(vp.ballPath) && vp.ballPath.length >= 2
      ? vp.ballPath
      : arrows.length > 0
      ? [
          { t: 0.06, x: arrows[0].from[0], y: arrows[0].from[1], loft: 0.2 },
          { t: 0.45, x: arrows[0].to[0], y: arrows[0].to[1], loft: 0.55 },
          ...(arrows[1]
            ? [{ t: 0.86, x: arrows[1].to[0], y: arrows[1].to[1], loft: 0.7 }]
            : []),
        ]
      : undefined;
  const ballPos = evalBallPosition(ballPath, tNorm);
  const boxLinkNumbers: number[] = Array.isArray(vp.boxLinkNumbers) ? vp.boxLinkNumbers : [];
  const telestratorRingPct: number[] = Array.isArray(vp.telestratorNumbers) ? vp.telestratorNumbers : [];

  const dashScroll = -(frame * 1.6);
  const zonePulse = 0.55 + Math.sin(frame * 0.14) * 0.45;

  const pitchW = 960;
  const pitchH = 610;
  const padX = 36;
  const padY = 34;
  const innerW = pitchW - padX * 2;
  const innerH = pitchH - padY * 2;

  const toPx = (xPct: number, yPct: number): [number, number] => [
    padX + (xPct / 100) * innerW,
    padY + (yPct / 100) * innerH,
  ];

  // Detect active overload center from non-ghost moving home players or arrows
  const activeHome = players.filter((p) => p.team === "home" && !p.isGhost);
  const overloadCenterX =
    activeHome.length > 0
      ? activeHome.reduce((acc, p) => acc + (p.endX ?? p.x), 0) / activeHome.length
      : 56;
  const overloadCenterY =
    activeHome.length > 0
      ? activeHome.reduce((acc, p) => acc + (p.endY ?? p.y), 0) / activeHome.length
      : 50;
  const [ozX, ozY] = toPx(Math.min(76, Math.max(36, overloadCenterX)), Math.min(72, Math.max(28, overloadCenterY)));

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: isLong ? 14 : 16,
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Tactical Pitch Studio Frame */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          borderRadius: 20,
          background: "linear-gradient(180deg, rgba(2, 44, 34, 0.94) 0%, rgba(4, 47, 46, 0.96) 100%)",
          border: `2px solid ${BROADCAST.hudBorder}`,
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255,255,255,0.12)",
          padding: isLong ? "14px 18px 14px 18px" : "16px 16px 14px 16px",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Pitch Header Strip */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
            <div
              style={{
                padding: "4px 12px",
                backgroundColor: BROADCAST.neon,
                color: BROADCAST.turfDark,
                fontSize: 13,
                fontWeight: 900,
                fontStyle: "italic",
                letterSpacing: 1.2,
                transform: "skewX(-10deg)",
                borderRadius: 4,
                flexShrink: 0,
              }}
            >
              <span style={{ display: "inline-block", transform: "skewX(10deg)" }}>{formation}</span>
            </div>
            <div
              style={{
                fontSize: isLong ? 19 : 20,
                fontWeight: 800,
                color: BROADCAST.white,
                letterSpacing: 0.2,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {matchTitle}
            </div>
          </div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 800,
              color: BROADCAST.neonSoft,
              letterSpacing: 1.6,
              padding: "4px 10px",
              borderRadius: 6,
              border: "1px solid rgba(132, 204, 22, 0.4)",
              backgroundColor: "rgba(132, 204, 22, 0.12)",
              flexShrink: 0,
            }}
          >
            2D TACTICAL CAM
          </div>
        </div>

        {/* Full-Bleed Animated 2.5D MNF Pitch SVG */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            perspective: "1100px",
          }}
        >
          <svg
            viewBox={`0 0 ${pitchW} ${pitchH}`}
            preserveAspectRatio="xMidYMid meet"
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 12,
              transform: "rotateX(12deg) scale(1.03)",
              transformOrigin: "50% 60%",
              boxShadow: "0 28px 60px rgba(0,0,0,0.62)",
            }}
          >
            <defs>
              <linearGradient id="saban-turf-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#054635" />
                <stop offset="50%" stopColor="#065F46" />
                <stop offset="100%" stopColor="#043E2F" />
              </linearGradient>

              <radialGradient id="saban-overload-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={BROADCAST.neonBright} stopOpacity={0.34} />
                <stop offset="65%" stopColor={BROADCAST.neon} stopOpacity={0.12} />
                <stop offset="100%" stopColor={BROADCAST.neon} stopOpacity={0} />
              </radialGradient>

              <filter id="saban-neon-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <marker
                id="saban-arrow-head"
                viewBox="0 0 12 12"
                refX={9}
                refY={6}
                markerWidth={8}
                markerHeight={8}
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 11 6 L 0 11 z" fill={BROADCAST.neonBright} />
              </marker>
            </defs>

            {/* Turf Base */}
            <rect x={0} y={0} width={pitchW} height={pitchH} rx={12} fill="url(#saban-turf-grad)" />

            {/* Alternating Mowed-Grass Stripes (12 bands) */}
            {Array.from({ length: 12 }).map((_, i) =>
              i % 2 === 0 ? (
                <rect
                  key={`mow-${i}`}
                  x={padX + (innerW / 12) * i}
                  y={padY}
                  width={innerW / 12}
                  height={innerH}
                  fill="rgba(255, 255, 255, 0.042)"
                />
              ) : null
            )}

            {/* Shaded Half-Space Tactical Corridors (Top & Bottom Half-Spaces) */}
            <rect
              x={padX}
              y={padY + innerH * 0.18}
              width={innerW}
              height={innerH * 0.18}
              fill={BROADCAST.neon}
              fillOpacity={0.08}
            />
            <rect
              x={padX}
              y={padY + innerH * 0.64}
              width={innerW}
              height={innerH * 0.18}
              fill={BROADCAST.neon}
              fillOpacity={0.08}
            />
            {/* Dashed Half-Space Guide Lines */}
            {[0.18, 0.36, 0.64, 0.82].map((ratio, idx) => (
              <line
                key={`hs-${idx}`}
                x1={padX}
                y1={padY + innerH * ratio}
                x2={padX + innerW}
                y2={padY + innerH * ratio}
                stroke="rgba(163, 230, 53, 0.28)"
                strokeWidth={1.3}
                strokeDasharray="6 8"
              />
            ))}
            <text
              x={padX + innerW - 10}
              y={padY + innerH * 0.28}
              textAnchor="end"
              fill="rgba(190, 242, 100, 0.52)"
              fontSize={10}
              fontWeight={800}
              letterSpacing={1.4}
            >
              HALF-SPACE
            </text>
            <text
              x={padX + innerW - 10}
              y={padY + innerH * 0.74}
              textAnchor="end"
              fill="rgba(190, 242, 100, 0.52)"
              fontSize={10}
              fontWeight={800}
              letterSpacing={1.4}
            >
              HALF-SPACE
            </text>

            {/* Pulsing Tactical Overload Zone */}
            <g opacity={moveProgress}>
              <ellipse
                cx={ozX}
                cy={ozY}
                rx={122 + zonePulse * 14}
                ry={92 + zonePulse * 10}
                fill="url(#saban-overload-glow)"
              />
              <ellipse
                cx={ozX}
                cy={ozY}
                rx={106}
                ry={78}
                fill="none"
                stroke={BROADCAST.neonBright}
                strokeOpacity={0.35 + zonePulse * 0.35}
                strokeWidth={2}
                strokeDasharray="8 6"
                strokeDashoffset={dashScroll * 0.5}
              />
            </g>

            {/* Crisp White Pitch Geometry */}
            <g fill="none" stroke="rgba(255, 255, 255, 0.88)" strokeWidth={2.5}>
              {/* Touchline & Goal lines */}
              <rect x={padX} y={padY} width={innerW} height={innerH} />
              {/* Halfway line */}
              <line x1={pitchW / 2} y1={padY} x2={pitchW / 2} y2={padY + innerH} />
              {/* Center circle & kick-off spot */}
              <circle cx={pitchW / 2} cy={pitchH / 2} r={74} />
              <circle cx={pitchW / 2} cy={pitchH / 2} r={4.5} fill="#FFFFFF" />

              {/* Left 18-yard box, 6-yard box, penalty spot & arc */}
              <rect x={padX} y={pitchH / 2 - 144} width={138} height={288} />
              <rect x={padX} y={pitchH / 2 - 64} width={48} height={128} />
              <circle cx={padX + 94} cy={pitchH / 2} r={3.5} fill="#FFFFFF" />
              <path
                d={`M ${padX + 138} ${pitchH / 2 - 52} A 68 68 0 0 1 ${padX + 138} ${pitchH / 2 + 52}`}
              />
              {/* Left Goal Net */}
              <rect
                x={padX - 14}
                y={pitchH / 2 - 36}
                width={14}
                height={72}
                stroke="rgba(255,255,255,0.55)"
                strokeWidth={2}
              />

              {/* Right 18-yard box, 6-yard box, penalty spot & arc */}
              <rect x={pitchW - padX - 138} y={pitchH / 2 - 144} width={138} height={288} />
              <rect x={pitchW - padX - 48} y={pitchH / 2 - 64} width={48} height={128} />
              <circle cx={pitchW - padX - 94} cy={pitchH / 2} r={3.5} fill="#FFFFFF" />
              <path
                d={`M ${pitchW - padX - 138} ${pitchH / 2 - 52} A 68 68 0 0 0 ${pitchW - padX - 138} ${pitchH / 2 + 52}`}
              />
              {/* Right Goal Net */}
              <rect
                x={pitchW - padX}
                y={pitchH / 2 - 36}
                width={14}
                height={72}
                stroke="rgba(255,255,255,0.55)"
                strokeWidth={2}
              />

              {/* Corner Arcs */}
              <path d={`M ${padX} ${padY + 14} A 14 14 0 0 0 ${padX + 14} ${padY}`} />
              <path d={`M ${pitchW - padX - 14} ${padY} A 14 14 0 0 0 ${pitchW - padX} ${padY + 14}`} />
              <path d={`M ${padX} ${padY + innerH - 14} A 14 14 0 0 1 ${padX + 14} ${padY + innerH}`} />
              <path
                d={`M ${pitchW - padX - 14} ${padY + innerH} A 14 14 0 0 1 ${pitchW - padX} ${padY + innerH - 14}`}
              />
            </g>

            {/* Ghost Start Positions & Movement Trails for Morphing Players */}
            {players.map((p, idx) => {
              if (p.isGhost || (p.endX === undefined && p.endY === undefined)) return null;
              const [sx, sy] = toPx(p.x, p.y);
              const [ex, ey] = toPx(p.endX ?? p.x, p.endY ?? p.y);
              if (Math.hypot(ex - sx, ey - sy) < 12) return null;
              const curX = interpolate(moveProgress, [0, 1], [sx, ex]);
              const curY = interpolate(moveProgress, [0, 1], [sy, ey]);
              const isHome = p.team === "home";

              return (
                <g key={`trail-${idx}`} opacity={0.65 * moveProgress}>
                  <circle
                    cx={sx}
                    cy={sy}
                    r={11}
                    fill="none"
                    stroke={isHome ? BROADCAST.neonBright : BROADCAST.crimson}
                    strokeWidth={1.6}
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={sx}
                    y1={sy}
                    x2={curX}
                    y2={curY}
                    stroke={isHome ? BROADCAST.neonBright : "rgba(239, 68, 68, 0.75)"}
                    strokeWidth={2.5}
                    strokeDasharray="5 5"
                  />
                </g>
              );
            })}

            {/* Glowing Animated Dashed Passing Lanes */}
            {arrows.map((arr, idx) => {
              const [x1, y1] = toPx(arr.from[0], arr.from[1]);
              const [x2, y2] = toPx(arr.to[0], arr.to[1]);
              const curX2 = interpolate(arrowDraw, [0, 1], [x1, x2]);
              const curY2 = interpolate(arrowDraw, [0, 1], [y1, y2]);
              const mx = (x1 + x2) / 2;
              const my = (y1 + y2) / 2 - 24;

              return (
                <g key={`lane-${idx}`}>
                  {/* Soft Neon Glow Halo */}
                  <line
                    x1={x1}
                    y1={y1}
                    x2={curX2}
                    y2={curY2}
                    stroke={BROADCAST.neonBright}
                    strokeWidth={8}
                    strokeOpacity={0.22}
                    strokeLinecap="round"
                  />
                  {/* Crisp Animated Dashed Passing Lane */}
                  <line
                    x1={x1}
                    y1={y1}
                    x2={curX2}
                    y2={curY2}
                    stroke={BROADCAST.neonBright}
                    strokeWidth={3.8}
                    strokeLinecap="round"
                    strokeDasharray={arr.dashed ? "10 8" : "14 6"}
                    strokeDashoffset={dashScroll}
                    filter="url(#saban-neon-glow)"
                    markerEnd={arrowDraw > 0.85 ? "url(#saban-arrow-head)" : undefined}
                  />
                  {arr.label && arrowDraw > 0.55 && (
                    <g
                      transform={`translate(${mx}, ${my})`}
                      opacity={interpolate(arrowDraw, [0.55, 1], [0, 1], { extrapolateRight: "clamp" })}
                    >
                      <rect
                        x={-54}
                        y={-13}
                        width={108}
                        height={22}
                        rx={4}
                        fill={BROADCAST.turfDark}
                        stroke={BROADCAST.neonBright}
                        strokeWidth={1.4}
                      />
                      <text
                        x={0}
                        y={2}
                        textAnchor="middle"
                        fill={BROADCAST.neonBright}
                        fontSize={10.5}
                        fontWeight={900}
                        letterSpacing={0.9}
                      >
                        {arr.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Animated Box Midfield Telestrator Polygon Linking 4 Midfielders */}
            {boxLinkNumbers.length >= 3 && (() => {
              const boxPts = boxLinkNumbers
                .map((num) => {
                  const pl = players.find((q) => q.team === "home" && q.number === num);
                  if (!pl) return null;
                  const [cx, cy] = evalChoreography(pl, tNorm, moveProgress, frame);
                  return toPx(cx, cy);
                })
                .filter((v): v is [number, number] => Boolean(v));
              if (boxPts.length < 3) return null;
              const polyStr = boxPts.map((pt) => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(" ");
              return (
                <g opacity={interpolate(arrowDraw, [0, 0.35], [0, 1], { extrapolateRight: "clamp" })}>
                  <polygon points={polyStr} fill="rgba(250, 204, 21, 0.14)" stroke="#FACC15" strokeWidth={3} strokeDasharray="10 6" strokeDashoffset={dashScroll} />
                </g>
              );
            })()}

            {/* 11v11 Animated Multi-Phase Player Tokens */}
            {players.map((p, idx) => {
              const [curX, curY] = evalChoreography(p, tNorm, moveProgress, frame);
              const [px, py] = toPx(curX, curY);
              const isHome = p.team === "home";
              const isMover = !p.isGhost && (Boolean(p.keyframes) || p.endX !== undefined || p.endY !== undefined);
              const hasTelestrator = isHome && telestratorRingPct.includes(p.number);
              const r = p.isGhost ? 13 : 19;

              return (
                <g
                  key={`tok-${p.team}-${p.number}-${idx}`}
                  transform={`translate(${px}, ${py})`}
                  opacity={p.isGhost ? 0.42 : 1}
                >
                  {/* Animated Sky Sports Telestrator Hand-Drawn Halo */}
                  {(isMover && isHome) || hasTelestrator ? (
                    <circle
                      cx={0}
                      cy={0}
                      r={(hasTelestrator ? 28 : 23) + zonePulse * 4}
                      fill={hasTelestrator ? "rgba(250, 204, 21, 0.14)" : "none"}
                      stroke={hasTelestrator ? "#FACC15" : BROADCAST.neonBright}
                      strokeOpacity={0.55 + zonePulse * 0.4}
                      strokeWidth={hasTelestrator ? 3 : 2}
                      strokeDasharray={hasTelestrator ? "none" : "6 4"}
                    />
                  ) : null}

                  {/* Drop Shadow */}
                  <circle cx={0} cy={4} r={r} fill="rgba(0,0,0,0.45)" />

                  {/* Jersey Token */}
                  <circle
                    cx={0}
                    cy={0}
                    r={r}
                    fill={isHome ? BROADCAST.neon : "#F8FAFC"}
                    stroke={isHome ? "#022C22" : BROADCAST.crimson}
                    strokeWidth={p.isGhost ? 2 : 3.2}
                  />

                  {/* Jersey Number */}
                  <text
                    x={0}
                    y={p.isGhost ? 4 : 5.5}
                    textAnchor="middle"
                    fill={isHome ? "#022C22" : "#0F172A"}
                    fontSize={p.isGhost ? 10 : 14.5}
                    fontWeight={900}
                  >
                    {p.number}
                  </text>

                  {/* Broadcast Role Tag */}
                  {p.label && !p.isGhost && (
                    <g transform="translate(0, 29)">
                      <rect
                        x={-Math.max(24, p.label.length * 4.5 + 8)}
                        y={-9}
                        width={Math.max(48, p.label.length * 9 + 16)}
                        height={17}
                        rx={4}
                        fill="rgba(2, 26, 20, 0.9)"
                        stroke={isHome ? "rgba(132, 204, 22, 0.55)" : "rgba(239, 68, 68, 0.55)"}
                        strokeWidth={1}
                      />
                      <text
                        x={0}
                        y={3}
                        textAnchor="middle"
                        fill={isHome ? BROADCAST.white : "#FECACA"}
                        fontSize={10}
                        fontWeight={800}
                        letterSpacing={0.8}
                      >
                        {p.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Live Animated Soccer Ball & Trail Across the Pitch */}
            {ballPos && (() => {
              const [bx, by] = toPx(ballPos.x, ballPos.y);
              const spinDeg = frame * 11;
              return (
                <g>
                  {/* Ball trail along path up to current tNorm */}
                  {ballPath && ballPath.length >= 2 && (
                    <polyline
                      points={ballPath
                        .filter((k) => k.t <= tNorm + 0.01)
                        .map((k) => toPx(k.x, k.y).map((v) => v.toFixed(1)).join(","))
                        .concat(`${bx.toFixed(1)},${by.toFixed(1)}`)
                        .join(" ")}
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.55)"
                      strokeWidth={3}
                      strokeDasharray="6 6"
                    />
                  )}
                  {/* Ground shadow */}
                  <ellipse cx={bx} cy={by + 7} rx={11} ry={5} fill="rgba(0,0,0,0.52)" />
                  {/* Classic patterned soccer ball elevated by loft arc */}
                  <g transform={`translate(${bx}, ${by - ballPos.loft}) rotate(${spinDeg})`}>
                    <circle cx={0} cy={0} r={10.5} fill="#FFFFFF" stroke="#0F172A" strokeWidth={2.2} />
                    <polygon points="0,-5 4.8,-1.5 3,4.2 -3,4.2 -4.8,-1.5" fill="#0F172A" />
                    <circle cx={0} cy={0} r={14} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={1.5} />
                  </g>
                </g>
              );
            })()}
          </svg>
        </div>
      </div>

      {/* FIFA / Opta Broadcast xG & Possession Stat Card */}
      <div
        style={{
          padding: isLong ? "14px 20px" : "16px 20px",
          borderRadius: 16,
          backgroundColor: BROADCAST.hudBg,
          border: `1.5px solid ${BROADCAST.hudBorder}`,
          boxShadow: "0 12px 30px rgba(0,0,0,0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
        }}
      >
        {/* Big Tabular xG Comparison */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              padding: "4px 9px",
              borderRadius: 6,
              backgroundColor: "rgba(132, 204, 22, 0.16)",
              border: `1px solid ${BROADCAST.neon}`,
              color: BROADCAST.neonBright,
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: 1.4,
            }}
          >
            xG
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, fontVariantNumeric: "tabular-nums" }}>
            <span style={{ fontSize: isLong ? 28 : 30, fontWeight: 900, color: BROADCAST.neonBright }}>
              {(homeXg * moveProgress).toFixed(2)}
            </span>
            <span style={{ fontSize: 13, fontWeight: 800, color: BROADCAST.slate }}>VS</span>
            <span style={{ fontSize: isLong ? 24 : 26, fontWeight: 800, color: BROADCAST.white }}>
              {(awayXg * moveProgress).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Glowing Neon Possession Progress Bar */}
        <div style={{ flex: 1, maxWidth: 340 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: 1.1,
              marginBottom: 6,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <span style={{ color: BROADCAST.neonBright }}>POSSESSION {Math.round(possessionHome * moveProgress)}%</span>
            <span style={{ color: BROADCAST.slate }}>{100 - possessionHome}%</span>
          </div>
          <div
            style={{
              height: 10,
              borderRadius: 999,
              backgroundColor: "rgba(255,255,255,0.14)",
              overflow: "hidden",
              display: "flex",
              padding: 1,
            }}
          >
            <div
              style={{
                width: `${possessionHome * moveProgress}%`,
                height: "100%",
                borderRadius: 999,
                background: `linear-gradient(90deg, ${BROADCAST.neon} 0%, ${BROADCAST.neonBright} 100%)`,
                boxShadow: `0 0 14px ${BROADCAST.neon}`,
              }}
            />
          </div>
        </div>

        {/* Stat Tag */}
        {!isLong ? null : (
          <div
            style={{
              fontSize: 13,
              fontWeight: 800,
              color: BROADCAST.neonSoft,
              letterSpacing: 0.8,
              textAlign: "right",
              maxWidth: 220,
            }}
          >
            {statNote}
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bespoke Opta / FIFA Stat Comparison Card (for BarChart beats)              */
/* -------------------------------------------------------------------------- */

const BroadcastStatComparisonCard: React.FC<{
  vp: Record<string, any>;
  beat: ShowrunnerBeat;
  isLong: boolean;
}> = ({ vp, beat, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(vp.title || beat.headline);
  const subtitle = String(vp.subtitle || "OPTA SPORTS · MATCHDAY DATA");
  const bars: Array<{
    label: string;
    value: number;
    displayValue?: string;
    highlight?: boolean;
    isDanger?: boolean;
  }> =
    Array.isArray(vp.bars) && vp.bars.length > 0
      ? vp.bars
      : [
          { label: "Man City (3-2-5)", value: 78.6, displayValue: "78.6 xG", highlight: true },
          { label: "Brighton", value: 73.3, displayValue: "73.3 xG" },
          { label: "Liverpool", value: 72.6, displayValue: "72.6 xG" },
          { label: "Arsenal", value: 71.9, displayValue: "71.9 xG" },
        ];

  const maxVal = Math.max(...bars.map((b) => Math.abs(b.value)), 1);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: 22,
        backgroundColor: BROADCAST.hudBg,
        border: `2px solid ${BROADCAST.hudBorder}`,
        boxShadow: "0 22px 52px rgba(0,0,0,0.52)",
        padding: isLong ? "28px 32px" : "28px 24px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        fontFamily: FONT_FAMILY,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle diagonal stadium accent stripe */}
      <div
        style={{
          position: "absolute",
          top: -60,
          right: -60,
          width: 220,
          height: 220,
          background: `radial-gradient(circle, rgba(132,204,22,0.18) 0%, transparent 70%)`,
          pointerEvents: "none",
        }}
      />

      {/* Header */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <span
            style={{
              padding: "4px 10px",
              borderRadius: 4,
              backgroundColor: BROADCAST.neon,
              color: BROADCAST.turfDark,
              fontSize: 12,
              fontWeight: 900,
              fontStyle: "italic",
              letterSpacing: 1.4,
            }}
          >
            OPTA METRICS
          </span>
          <span style={{ fontSize: 12, fontWeight: 800, color: BROADCAST.muted, letterSpacing: 1.5 }}>
            {subtitle}
          </span>
        </div>
        <div
          style={{
            fontSize: isLong ? 28 : 29,
            fontWeight: 900,
            fontStyle: "italic",
            color: BROADCAST.white,
            lineHeight: 1.18,
            textTransform: "uppercase",
          }}
        >
          {title}
        </div>
      </div>

      {/* Glowing FIFA/Opta Horizontal Progress Bars */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: isLong ? 20 : 22, marginTop: 18 }}>
        {bars.map((bar, idx) => {
          const anim = spring({
            frame: Math.max(0, frame - 6 - idx * 6),
            fps,
            config: { damping: 16, stiffness: 82 },
          });
          const pct = Math.max(8, (Math.abs(bar.value) / maxVal) * 100);
          const barColor = bar.highlight
            ? BROADCAST.neonBright
            : bar.isDanger
            ? BROADCAST.crimson
            : "#E2E8F0";

          return (
            <div key={idx} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 6,
                      backgroundColor: bar.highlight ? BROADCAST.neon : "rgba(255,255,255,0.1)",
                      color: bar.highlight ? BROADCAST.turfDark : BROADCAST.white,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 13,
                      fontWeight: 900,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {idx + 1}
                  </span>
                  <span
                    style={{
                      fontSize: isLong ? 20 : 22,
                      fontWeight: bar.highlight ? 900 : 700,
                      color: bar.highlight ? BROADCAST.neonSoft : BROADCAST.white,
                    }}
                  >
                    {bar.label}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: isLong ? 28 : 30,
                    fontWeight: 900,
                    color: barColor,
                    fontVariantNumeric: "tabular-nums",
                    textShadow: bar.highlight ? `0 0 16px rgba(132,204,22,0.55)` : "none",
                  }}
                >
                  {bar.displayValue || `${(bar.value * anim).toFixed(1)}${vp.unit || ""}`}
                </span>
              </div>

              <div
                style={{
                  height: isLong ? 16 : 18,
                  borderRadius: 999,
                  backgroundColor: "rgba(255,255,255,0.1)",
                  overflow: "hidden",
                  border: bar.highlight ? `1px solid rgba(163,230,53,0.45)` : "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <div
                  style={{
                    width: `${pct * anim}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: bar.highlight
                      ? `linear-gradient(90deg, ${BROADCAST.neon} 0%, ${BROADCAST.neonBright} 100%)`
                      : bar.isDanger
                      ? `linear-gradient(90deg, #B91C1C 0%, ${BROADCAST.crimson} 100%)`
                      : "linear-gradient(90deg, rgba(226,232,240,0.45) 0%, rgba(248,250,252,0.85) 100%)",
                    boxShadow: bar.highlight ? `0 0 18px ${BROADCAST.neon}` : "none",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Broadcast Stat Strip */}
      {beat.statCallout && (
        <div
          style={{
            marginTop: 18,
            padding: "12px 16px",
            borderRadius: 12,
            backgroundColor: "rgba(132, 204, 22, 0.14)",
            borderLeft: `5px solid ${BROADCAST.neonBright}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: isLong ? 18 : 20, fontWeight: 900, fontStyle: "italic", color: BROADCAST.neonBright }}>
            {beat.statCallout}
          </span>
          <span style={{ fontSize: 12, fontWeight: 800, color: BROADCAST.muted, letterSpacing: 1.4 }}>
            VERIFIED DATA
          </span>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bespoke Broadcast Telemetry Line Chart (for LineChart beats)               */
/* -------------------------------------------------------------------------- */

const BroadcastTelemetryChart: React.FC<{
  vp: Record<string, any>;
  beat: ShowrunnerBeat;
  isLong: boolean;
}> = ({ vp, beat, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(vp.title || beat.headline);
  const subtitle = String(vp.subtitle || "TACTICAL EVOLUTION TELEMETRY");
  const points: Array<{ label: string; value: number; callout?: string }> =
    Array.isArray(vp.points) && vp.points.length > 1
      ? vp.points
      : [
          { label: "18/19", value: 47.2 },
          { label: "19/20", value: 49.5 },
          { label: "20/21", value: 51.0, callout: "CANCELO" },
          { label: "21/22", value: 52.8 },
          { label: "22/23", value: 54.1, callout: "STONES · ĂN BA" },
        ];

  const drawProgress = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 18, stiffness: 55 },
  });

  const w = 860;
  const h = 420;
  const padL = 62;
  const padR = 46;
  const padT = 56;
  const padB = 58;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  const vals = points.map((p) => p.value);
  const minV = Math.floor(Math.min(...vals) - 2);
  const maxV = Math.ceil(Math.max(...vals) + 2);
  const span = Math.max(1, maxV - minV);

  const coords = points.map((pt, i) => ({
    ...pt,
    cx: padL + (i / Math.max(1, points.length - 1)) * innerW,
    cy: padT + innerH - ((pt.value - minV) / span) * innerH,
  }));

  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.cx} ${c.cy}`).join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].cx} ${padT + innerH} L ${coords[0].cx} ${padT + innerH} Z`;
  const totalLen = 1200;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: 22,
        backgroundColor: BROADCAST.hudBg,
        border: `2px solid ${BROADCAST.hudBorder}`,
        boxShadow: "0 22px 52px rgba(0,0,0,0.52)",
        padding: isLong ? "24px 28px" : "24px 20px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        fontFamily: FONT_FAMILY,
      }}
    >
      <div>
        <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 1.8, color: BROADCAST.neonBright }}>
          {subtitle}
        </div>
        <div
          style={{
            fontSize: isLong ? 26 : 26,
            fontWeight: 900,
            fontStyle: "italic",
            color: BROADCAST.white,
            marginTop: 4,
            textTransform: "uppercase",
          }}
        >
          {title}
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: "100%" }}>
          <defs>
            <linearGradient id="saban-area-fill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={BROADCAST.neonBright} stopOpacity={0.36} />
              <stop offset="100%" stopColor={BROADCAST.neon} stopOpacity={0.02} />
            </linearGradient>
          </defs>

          {/* Horizontal grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
            const gy = padT + t * innerH;
            const labelVal = (maxV - t * span).toFixed(0);
            return (
              <g key={i}>
                <line
                  x1={padL}
                  y1={gy}
                  x2={w - padR}
                  y2={gy}
                  stroke="rgba(255,255,255,0.12)"
                  strokeDasharray="4 6"
                />
                <text x={padL - 12} y={gy + 4} textAnchor="end" fill={BROADCAST.muted} fontSize={13} fontWeight={700}>
                  {labelVal}
                </text>
              </g>
            );
          })}

          {/* Area Gradient */}
          <path d={areaPath} fill="url(#saban-area-fill)" opacity={drawProgress} />

          {/* Glowing Telemetry Line */}
          <path
            d={linePath}
            fill="none"
            stroke={BROADCAST.neonBright}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={totalLen}
            strokeDashoffset={totalLen * (1 - drawProgress)}
          />

          {/* Data Nodes & Callouts */}
          {coords.map((c, idx) => {
            const nodeIn = spring({
              frame: Math.max(0, frame - 10 - idx * 6),
              fps,
              config: { damping: 14, stiffness: 120 },
            });
            const isLast = idx === coords.length - 1;
            return (
              <g key={idx} opacity={nodeIn}>
                <circle
                  cx={c.cx}
                  cy={c.cy}
                  r={isLast ? 11 : 7.5}
                  fill={BROADCAST.turfDark}
                  stroke={BROADCAST.neonBright}
                  strokeWidth={3.5}
                />
                <text
                  x={c.cx}
                  y={c.cy - 18}
                  textAnchor="middle"
                  fill={isLast ? BROADCAST.neonBright : BROADCAST.white}
                  fontSize={isLast ? 20 : 16}
                  fontWeight={900}
                >
                  {c.value}
                </text>
                {c.callout && (
                  <g transform={`translate(${c.cx}, ${c.cy - 46})`}>
                    <rect
                      x={-Math.max(54, c.callout.length * 4.8 + 14)}
                      y={-13}
                      width={Math.max(108, c.callout.length * 9.6 + 28)}
                      height={24}
                      rx={5}
                      fill={BROADCAST.neon}
                    />
                    <text
                      x={0}
                      y={3}
                      textAnchor="middle"
                      fill={BROADCAST.turfDark}
                      fontSize={12}
                      fontWeight={900}
                    >
                      {c.callout}
                    </text>
                  </g>
                )}
                <text
                  x={c.cx}
                  y={padT + innerH + 28}
                  textAnchor="middle"
                  fill={BROADCAST.muted}
                  fontSize={15}
                  fontWeight={800}
                >
                  {c.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bespoke Matchup Head-to-Head Card (for SplitCompare beats)                 */
/* -------------------------------------------------------------------------- */

const BroadcastSplitMatchup: React.FC<{
  vp: Record<string, any>;
  beat: ShowrunnerBeat;
  isLong: boolean;
}> = ({ vp, beat, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftIn = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const rightIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 90 } });

  const left = vp.left || {
    title: "TRUYỀN THỐNG",
    badge: "OVERLAPPING FB",
    value: "BÁM BIÊN",
    bullets: ["Dâng cao sát đường biên dọc", "Chồng biên tạt bóng", "Hở khoảng trống sau lưng"],
  };
  const right = vp.right || {
    title: "INVERTED FULLBACK",
    badge: "PEP GUARDIOLA",
    value: "BÓ TRUNG LỘ",
    bullets: ["Đá cặp cùng tiền vệ trụ", "Tạo Box Midfield 4 người", "Khóa phản công trực diện"],
    isWinner: true,
  };

  const renderPanel = (side: any, anim: number, isRight: boolean) => {
    const winner = Boolean(side.isWinner);
    const accent = winner ? BROADCAST.neonBright : BROADCAST.crimson;
    return (
      <div
        style={{
          flex: 1,
          borderRadius: 18,
          padding: isLong ? "24px 24px" : "24px 24px",
          background: winner
            ? "linear-gradient(135deg, rgba(132, 204, 22, 0.20) 0%, rgba(2, 34, 26, 0.96) 65%)"
            : "linear-gradient(135deg, rgba(239, 68, 68, 0.16) 0%, rgba(15, 23, 42, 0.92) 65%)",
          border: `2px solid ${winner ? BROADCAST.neonBright : "rgba(239, 68, 68, 0.45)"}`,
          borderLeft: `6px solid ${accent}`,
          boxShadow: winner ? "0 0 32px rgba(132, 204, 22, 0.18)" : "none",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 16,
          transform: `translateY(${interpolate(anim, [0, 1], [22, 0])}px)`,
          opacity: anim,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
          <div>
            <div
              style={{
                display: "inline-block",
                padding: "4px 12px",
                borderRadius: 4,
                backgroundColor: winner ? BROADCAST.neon : "rgba(239, 68, 68, 0.22)",
                color: winner ? BROADCAST.turfDark : "#FCA5A5",
                fontSize: 13,
                fontWeight: 900,
                fontStyle: "italic",
                letterSpacing: 1.4,
              }}
            >
              {side.badge || (isRight ? "ƯU THẾ" : "RỦI RO")}
            </div>
            <div
              style={{
                fontSize: isLong ? 26 : 30,
                fontWeight: 900,
                fontStyle: "italic",
                color: BROADCAST.white,
                marginTop: 8,
                lineHeight: 1.12,
              }}
            >
              {side.title}
            </div>
          </div>
          {side.value && (
            <div
              style={{
                fontSize: isLong ? 34 : 38,
                fontWeight: 900,
                color: accent,
                lineHeight: 1.05,
                textAlign: "right",
                flexShrink: 0,
              }}
            >
              {side.value}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {(side.bullets || []).map((b: string, i: number) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 14px",
                borderRadius: 10,
                backgroundColor: "rgba(255,255,255,0.05)",
                fontSize: isLong ? 17 : 21,
                fontWeight: 700,
                color: BROADCAST.white,
                lineHeight: 1.32,
              }}
            >
              <span style={{ color: accent, fontWeight: 900, flexShrink: 0 }}>{winner ? "▶" : "✕"}</span>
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
        borderRadius: 22,
        backgroundColor: BROADCAST.hudBg,
        border: `2px solid ${BROADCAST.hudBorder}`,
        padding: isLong ? "24px 26px" : "24px 20px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 18,
        fontFamily: FONT_FAMILY,
        position: "relative",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div
          style={{
            fontSize: 15,
            fontWeight: 900,
            fontStyle: "italic",
            letterSpacing: 2,
            color: BROADCAST.neonBright,
          }}
        >
          {vp.title || beat.headline}
        </div>
        <div style={{ fontSize: 12, fontWeight: 800, color: BROADCAST.muted, letterSpacing: 1.4 }}>
          TACTICAL CONTRAST
        </div>
      </div>

      {/* Stacked vertically on 9:16 Shorts so ZERO empty tall columns can ever appear */}
      <div style={{ flex: 1, display: "flex", flexDirection: isLong ? "row" : "column", gap: isLong ? 22 : 18, position: "relative" }}>
        {renderPanel(left, leftIn, false)}
        {renderPanel(right, rightIn, true)}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bespoke UEFA / Tactical Report Briefing Card (for NewspaperZoom beats)     */
/* -------------------------------------------------------------------------- */

const BroadcastTacticalBriefing: React.FC<{
  vp: Record<string, any>;
  beat: ShowrunnerBeat;
  isLong: boolean;
}> = ({ vp, beat, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const highlightSweep = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 18, stiffness: 60 },
  });

  const masthead = String(vp.masthead || "UEFA TECHNICAL REPORT · TACTICAL BRIEFING");
  const date = String(vp.date || "MATCHDAY DOSSIER");
  const headline = String(vp.headline || beat.headline);
  const excerptBefore = String(vp.excerptBefore || "");
  const highlightedText = String(vp.highlightedText || beat.statCallout || beat.narration || "");
  const excerptAfter = String(vp.excerptAfter || "");

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: 22,
        background: "linear-gradient(155deg, rgba(2, 36, 28, 0.96) 0%, rgba(4, 24, 20, 0.98) 100%)",
        border: `2px solid ${BROADCAST.hudBorder}`,
        boxShadow: "0 22px 52px rgba(0,0,0,0.55)",
        padding: isLong ? "30px 34px" : "28px 24px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        fontFamily: FONT_FAMILY,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Top Technical Header */}
      <div
        style={{
          borderBottom: `2px solid ${BROADCAST.neon}`,
          paddingBottom: 14,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 2, color: BROADCAST.neonBright }}>
          {masthead}
        </div>
        <div
          style={{
            padding: "4px 10px",
            borderRadius: 4,
            backgroundColor: "rgba(132, 204, 22, 0.16)",
            color: BROADCAST.neonSoft,
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 1.2,
          }}
        >
          {date}
        </div>
      </div>

      {/* Main Dossier Body */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>
        <div
          style={{
            fontSize: isLong ? 30 : 32,
            fontWeight: 900,
            fontStyle: "italic",
            color: BROADCAST.white,
            lineHeight: 1.22,
          }}
        >
          {headline}
        </div>

        <div
          style={{
            fontSize: isLong ? 22 : 24,
            fontWeight: 600,
            color: "#D1FAE5",
            lineHeight: 1.55,
          }}
        >
          <span>{excerptBefore}</span>
          <span
            style={{
              background: `linear-gradient(90deg, rgba(132, 204, 22, 0.92) ${Math.round(highlightSweep * 100)}%, rgba(132, 204, 22, 0.14) ${Math.round(highlightSweep * 100)}%)`,
              color: highlightSweep > 0.35 ? BROADCAST.turfDark : BROADCAST.white,
              fontWeight: 900,
              padding: "2px 8px",
              borderRadius: 6,
              boxDecorationBreak: "clone",
            }}
          >
            {highlightedText}
          </span>
          <span>{excerptAfter}</span>
        </div>
      </div>

      {/* Footer Keypoints */}
      {beat.keypoints && beat.keypoints.length > 0 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            paddingTop: 14,
            borderTop: "1px solid rgba(255,255,255,0.14)",
          }}
        >
          {beat.keypoints.slice(0, 2).map((kp, i) => (
            <div key={i} style={{ fontSize: 16, fontWeight: 700, color: BROADCAST.muted, display: "flex", gap: 8 }}>
              <span style={{ color: BROADCAST.neonBright }}>▸</span>
              <span>{kp}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bespoke Stadium Matchday Photo / Outro CTA Card (for KenBurnsPhoto beats)  */
/* -------------------------------------------------------------------------- */

const BroadcastMatchdayCard: React.FC<{
  vp: Record<string, any>;
  beat: ShowrunnerBeat;
  isLong: boolean;
}> = ({ vp, beat, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = interpolate(frame, [0, 120], [1.01, 1.1], { extrapolateRight: "clamp" });
  const pop = spring({ frame, fps, config: { damping: 15, stiffness: 100 } });

  const rawSrc = typeof vp.src === "string" ? vp.src : "";
  const resolvedSrc = rawSrc
    ? rawSrc.startsWith("http://") || rawSrc.startsWith("https://") || rawSrc.startsWith("data:")
      ? rawSrc
      : staticFile(rawSrc.replace(/^\/+/, ""))
    : null;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: 22,
        border: `2px solid ${BROADCAST.hudBorder}`,
        overflow: "hidden",
        position: "relative",
        background: "radial-gradient(circle at 50% 35%, #065F46 0%, #022C22 85%)",
        boxShadow: "0 22px 52px rgba(0,0,0,0.55)",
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
            transform: `scale(${scale})`,
          }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 36,
            gap: 22,
            transform: `scale(${pop})`,
          }}
        >
          {/* Ambient Mini Tactical Pitch Emblem */}
          <svg width={180} height={116} viewBox="0 0 180 116" style={{ opacity: 0.9 }}>
            <rect x={4} y={4} width={172} height={108} rx={10} fill="rgba(6,78,59,0.7)" stroke={BROADCAST.neonBright} strokeWidth={2.5} />
            <line x1={90} y1={4} x2={90} y2={112} stroke="rgba(255,255,255,0.6)" strokeWidth={2} />
            <circle cx={90} cy={58} r={22} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={2} />
            <circle cx={62} cy={40} r={7} fill={BROADCAST.neonBright} />
            <circle cx={62} cy={76} r={7} fill={BROADCAST.neonBright} />
            <circle cx={116} cy={40} r={7} fill={BROADCAST.neonBright} />
            <circle cx={116} cy={76} r={7} fill={BROADCAST.neonBright} />
            <line x1={62} y1={40} x2={116} y2={40} stroke={BROADCAST.neonBright} strokeWidth={2} strokeDasharray="4 4" />
            <line x1={62} y1={76} x2={116} y2={76} stroke={BROADCAST.neonBright} strokeWidth={2} strokeDasharray="4 4" />
          </svg>

          <div
            style={{
              fontSize: isLong ? 36 : 38,
              fontWeight: 900,
              fontStyle: "italic",
              color: BROADCAST.white,
              textAlign: "center",
              lineHeight: 1.2,
              maxWidth: 680,
            }}
          >
            {vp.caption || beat.headline}
          </div>

          {beat.statCallout && (
            <div
              style={{
                padding: "10px 24px",
                backgroundColor: BROADCAST.neonBright,
                color: BROADCAST.turfDark,
                fontSize: 18,
                fontWeight: 900,
                fontStyle: "italic",
                letterSpacing: 1.2,
                transform: "skewX(-10deg)",
                borderRadius: 6,
                boxShadow: `0 0 28px rgba(132, 204, 22, 0.5)`,
              }}
            >
              <span style={{ display: "inline-block", transform: "skewX(10deg)" }}>{beat.statCallout}</span>
            </div>
          )}

          {vp.credit && (
            <div style={{ fontSize: 14, fontWeight: 800, color: BROADCAST.muted, letterSpacing: 2 }}>
              {vp.credit}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* High-Impact Kinetic Sports Captions with Neon Lime Highlight Blocks        */
/* -------------------------------------------------------------------------- */

const KineticSportsCaptions: React.FC<{
  beat: ShowrunnerBeat;
  bundle: ShowrunnerBundle;
  isLong: boolean;
}> = ({ beat, isLong }) => {
  return (
    <KineticCaptionV5
      text={beat.narration || beat.headline}
      wordTimings={beat.wordTimings}
      highlightWords={(beat as any).highlight_words || []}
      durationFrames={beat.durationFrames}
      accentColor={
        beat.visual_module === "BreakingNews"
          ? "#F87171"
          : beat.visual_module === "DramaQuote"
          ? "#FBBF24"
          : "#A3E635"
      }
      textColor="#FAF6EE"
      compact={!isLong}
    />
  );
};

/* -------------------------------------------------------------------------- */
/* Beat Visual Stage Dispatcher                                               */
/* -------------------------------------------------------------------------- */

const renderSportVisual = (beat: ShowrunnerBeat, isLong: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  switch (beat.visual_module) {
    case "BreakingNews":
      return <BroadcastBreakingNews vp={vp} beat={beat} isLong={isLong} />;
    case "DramaQuote":
      return <BroadcastDramaQuote vp={vp} beat={beat} isLong={isLong} />;
    case "PlayerStatCard":
      return <BroadcastPlayerStatCard vp={vp} beat={beat} isLong={isLong} />;
    case "SocialBuzz":
      return <BroadcastSocialBuzz vp={vp} beat={beat} isLong={isLong} />;
    case "TacticalPitch":
      return <BroadcastTacticalPitch vp={vp} beat={beat} isLong={isLong} />;
    case "BarChart":
      return <BroadcastStatComparisonCard vp={vp} beat={beat} isLong={isLong} />;
    case "LineChart":
      return <BroadcastTelemetryChart vp={vp} beat={beat} isLong={isLong} />;
    case "SplitCompare":
      return <BroadcastSplitMatchup vp={vp} beat={beat} isLong={isLong} />;
    case "NewspaperZoom":
      return <BroadcastTacticalBriefing vp={vp} beat={beat} isLong={isLong} />;
    case "ParallaxArchive25D":
    case "KenBurnsPhoto":
      return (
        <ParallaxArchive25D
          src={beat.asset_path || (typeof vp.src === "string" ? vp.src : undefined)}
          cutoutSrc={beat.cutout_path || (typeof vp.cutoutSrc === "string" ? vp.cutoutSrc : undefined)}
          depthText={vp.depthText}
          annotations={vp.annotations}
          headline={beat.headline}
          caption={vp.caption}
          credit={beat.source_credit || vp.credit}
          stylePreset="dark_intel"
          compact={!isLong}
        />
      );
    default:
      return <BroadcastMatchdayCard vp={vp} beat={beat} isLong={isLong} />;
  }
};

const SaBanBeatStage: React.FC<{
  beat: ShowrunnerBeat;
  bundle: ShowrunnerBundle;
  isLong: boolean;
}> = ({ beat, bundle, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 95 } });

  if (isLong) {
    return (
      <AbsoluteFill
        style={{
          padding: "88px 44px 36px 44px",
          display: "flex",
          flexDirection: "row",
          gap: 32,
          fontFamily: FONT_FAMILY,
        }}
      >
        {/* Left 60%: Bespoke Broadcast Visual */}
        <div
          style={{
            flex: "0 0 60%",
            height: "100%",
            transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
            opacity: enter,
          }}
        >
          {renderSportVisual(beat, true)}
        </div>

        {/* Right 40%: Skewed Sports Headline + Keypoints + Kinetic Captions */}
        <div
          style={{
            flex: 1,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 18,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div
              style={{
                alignSelf: "flex-start",
                padding: "5px 14px",
                backgroundColor: BROADCAST.neon,
                color: BROADCAST.turfDark,
                fontSize: 13,
                fontWeight: 900,
                fontStyle: "italic",
                letterSpacing: 1.6,
                transform: "skewX(-10deg)",
                borderRadius: 4,
              }}
            >
              <span style={{ display: "inline-block", transform: "skewX(10deg)" }}>
                {beat.kicker || "PHÂN TÍCH CHIẾN THUẬT"}
              </span>
            </div>

            <div
              style={{
                fontSize: 44,
                fontWeight: 900,
                fontStyle: "italic",
                lineHeight: 1.12,
                color: BROADCAST.white,
                textTransform: "uppercase",
                letterSpacing: -0.5,
              }}
            >
              {beat.headline}
            </div>

            {beat.statCallout && (
              <div
                style={{
                  padding: "12px 18px",
                  borderRadius: 12,
                  backgroundColor: "rgba(132, 204, 22, 0.16)",
                  borderLeft: `5px solid ${BROADCAST.neonBright}`,
                  fontSize: 22,
                  fontWeight: 900,
                  fontStyle: "italic",
                  color: BROADCAST.neonBright,
                }}
              >
                {beat.statCallout}
              </div>
            )}

            {beat.keypoints && beat.keypoints.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
                {beat.keypoints.map((kp, i) => {
                  const kpAnim = spring({
                    frame: Math.max(0, frame - 8 - i * 6),
                    fps,
                    config: { damping: 16, stiffness: 100 },
                  });
                  return (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 12,
                        padding: "12px 16px",
                        borderRadius: 12,
                        backgroundColor: "rgba(2, 34, 26, 0.72)",
                        border: "1px solid rgba(132, 204, 22, 0.25)",
                        transform: `translateX(${interpolate(kpAnim, [0, 1], [24, 0])}px)`,
                        opacity: kpAnim,
                      }}
                    >
                      <span style={{ color: BROADCAST.neonBright, fontWeight: 900, fontSize: 18 }}>▸</span>
                      <span style={{ fontSize: 19, fontWeight: 700, color: BROADCAST.white, lineHeight: 1.35 }}>
                        {kp}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <KineticSportsCaptions beat={beat} bundle={bundle} isLong={true} />
        </div>
      </AbsoluteFill>
    );
  }

  const formatChip =
    beat.visual_module === "BreakingNews"
      ? { bg: BROADCAST.crimson, fg: "#FFFFFF" }
      : beat.visual_module === "DramaQuote"
      ? { bg: BROADCAST.amber, fg: "#0A0A0A" }
      : beat.visual_module === "PlayerStatCard"
      ? { bg: "#38BDF8", fg: "#041216" }
      : { bg: BROADCAST.neonBright, fg: "#022C22" };

  /* 9:16 Vertical Short Layout (1080x1920) — Bold Mobile-First Broadcast */
  return (
    <AbsoluteFill
      style={{
        backgroundColor: BROADCAST.turfDeep,
        padding: "88px 28px 168px 28px",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Bold Mobile-Readable Sports Headline Block */}
      <div
        style={{
          transform: `translateY(${interpolate(enter, [0, 1], [-12, 0])}px)`,
          opacity: enter,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          padding: "0 6px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <span
            style={{
              fontFamily: V5_FONTS.mono,
              fontSize: 21,
              fontWeight: 900,
              letterSpacing: 1.2,
              backgroundColor: formatChip.bg,
              color: formatChip.fg,
              padding: "6px 16px",
              borderRadius: 6,
              textTransform: "uppercase",
            }}
          >
            {(beat.kicker || "SA BÀN 90'").split("·")[0].trim()}
          </span>
          {beat.statCallout && (
            <span
              style={{
                color: BROADCAST.neonBright,
                fontFamily: V5_FONTS.mono,
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: 0.6,
              }}
            >
              {beat.statCallout}
            </span>
          )}
        </div>

        <div
          style={{
            fontFamily: V5_FONTS.serifEditorial,
            fontSize: 56,
            fontWeight: 800,
            lineHeight: 1.08,
            color: BROADCAST.white,
            letterSpacing: -0.5,
            textShadow: "0 4px 18px rgba(0,0,0,0.65)",
          }}
        >
          {beat.headline}
        </div>
      </div>

      {/* Main Tactical Studio Visual Stage */}
      <div
        style={{
          flex: 1,
          minHeight: 760,
          transform: `scale(${interpolate(enter, [0, 1], [0.98, 1])})`,
          opacity: enter,
        }}
      >
        {renderSportVisual(beat, false)}
      </div>

      {/* Big High-Contrast Mobile Subtitles */}
      <KineticSportsCaptions beat={beat} bundle={bundle} isLong={false} />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* SaBan90Video Root Composition                                              */
/* -------------------------------------------------------------------------- */

export const SaBan90Video: React.FC<SaBan90VideoProps> = ({
  bundle,
  mode,
  noMusic = false,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  const isLong = mode ? mode === "long16x9" : width > height;
  const progressPct = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames)) * 100));

  const activeBeatIndex = Math.max(
    0,
    bundle.beats.findIndex(
      (b) => frame >= b.startFrame && frame < b.startFrame + b.durationFrames
    )
  );

  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BROADCAST.turfDeep,
        color: BROADCAST.white,
        fontFamily: FONT_FAMILY,
        overflow: "hidden",
      }}
    >
      <StadiumBackdrop isLong={isLong} />

      <BroadcastScoreboardHUD
        bundle={bundle}
        activeBeatIndex={activeBeatIndex}
        isLong={isLong}
      />

      <TransitionSeries>
        {bundle.beats.map((beat, idx) => (
          <React.Fragment key={beat.id}>
            <TransitionSeries.Sequence durationInFrames={beat.durationFrames + (idx < bundle.beats.length - 1 ? 4 : 0)}>
              <SaBanBeatStage beat={beat} bundle={bundle} isLong={isLong} />
            </TransitionSeries.Sequence>
            {idx < bundle.beats.length - 1 && (
              <TransitionSeries.Transition
                presentation={fade()}
                timing={linearTiming({ durationInFrames: 4 })}
              />
            )}
          </React.Fragment>
        ))}
      </TransitionSeries>

      {/* Bottom Broadcast Neon Progress Bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 8,
          backgroundColor: "rgba(255, 255, 255, 0.12)",
          zIndex: 50,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${BROADCAST.neon} 0%, ${BROADCAST.neonBright} 100%)`,
            boxShadow: `0 0 14px ${BROADCAST.neonBright}`,
          }}
        />
      </div>

      <LikeSubscribeCtaV6
        channelName="Sa Bàn 90 Phút"
        lang="vi"
        surface="dark"
        compact={!isLong}
      />

      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
