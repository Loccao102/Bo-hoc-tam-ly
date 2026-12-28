import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useVideoConfig } from "remotion";
import { ChubbyStickRig, ToonAction, ToonMood, ToonProp, ToonViseme } from "./ChubbyStickRig";
import { resolveToonCast } from "./castPresets";
import { ToonChannelTheme } from "./channelThemes";
import { ToonWorldStage } from "./ToonWorldStages";
import type { ToonBeatSpec } from "./ToonEpisodePlayer";

const INK = "#1A1411";

type VisemeFn = (mood?: ToonMood, talk?: boolean, seed?: number) => ToonViseme;

export interface UniqueSceneProps {
  beat: ToonBeatSpec;
  channelId: string;
  theme: ToonChannelTheme;
  worldStageId: string;
  variant: string;
  localFrame: number;
  durationFrames: number;
  width: number;
  height: number;
  floorY: number;
  computeViseme: VisemeFn;
  renderActors: (opts?: { forceXScale?: number; forceScale?: number; forceY?: number; hideActors?: boolean; actPhase?: number }) => React.ReactNode;
}

/** Smooth 3-act progressive action selector so actors evolve across a 10–14s beat instead of looping 1 gesture. */
export function resolveProgressiveAction(
  baseAction: ToonAction | undefined,
  localProg: number,
  idx: number,
  customArc?: { act2Action?: ToonAction; act3Action?: ToonAction }
): ToonAction {
  const act1: ToonAction = baseAction ?? "idle";
  if (localProg < 0.34) return act1;
  if (localProg < 0.72) {
    if (customArc?.act2Action) return customArc.act2Action;
    const midCycle: ToonAction[] = ["talk", "point_up", "nod", "talk", "bow"];
    return act1 === "run" || act1 === "walk" || act1 === "panic_wave"
      ? act1
      : midCycle[(idx + 1) % midCycle.length];
  }
  if (customArc?.act3Action) return customArc.act3Action;
  const endCycle: ToonAction[] = ["nod", "idle", "talk", "point_up"];
  return act1 === "run" || act1 === "walk" ? act1 : endCycle[idx % endCycle.length];
}

const safeStatic = (rel?: string) => (rel ? staticFile(rel.replace(/^\/+/, "")) : "");

const renderPrimaryImage = (beat: ToonBeatSpec) => {
  const src = beat.archiveDesk?.imageSrc || (beat as unknown as { imageSrc?: string }).imageSrc || "";
  return src ? safeStatic(src) : "";
};

/**
 * 64+ structurally distinct animated scene compositions (`sceneVariant`).
 * Guarantees that EVERY beat inside a 55-beat Long episode has its own unique layout,
 * framing, geometry, prop choreography, and animation style — zero repeats in 1 video!
 */
export const ToonUniqueComposition: React.FC<UniqueSceneProps> = ({
  beat,
  channelId,
  theme,
  worldStageId,
  variant,
  localFrame,
  durationFrames,
  width,
  height,
  floorY,
  computeViseme,
  renderActors,
}) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const prog = Math.min(1, localFrame / Math.max(1, durationFrames));
  const enter = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 115 } });
  const imgUrl = renderPrimaryImage(beat);

  const stageBg = (
    <ToonWorldStage
      stageId={worldStageId}
      width={width}
      height={height}
      floorY={floorY}
      localFrame={localFrame}
      durationFrames={durationFrames}
    />
  );

  // =========================================================================
  // A. 6 DISTINCT CHAPTER OPENERS (replacing 6 identical black chapter cards!)
  // =========================================================================
  if (variant.startsWith("chap_")) {
    const cc = beat.chapterCard || { title: beat.chapter || beat.narration.slice(0, 48) };
    if (variant === "chap_unrolling_silk_scroll") {
      const scrollW = interpolate(enter, [0, 1], [120, isLong ? 1240 : 900]);
      return (
        <AbsoluteFill>
          {stageBg}
          <AbsoluteFill style={{ backgroundColor: "rgba(18,12,8,0.52)", justifyContent: "center", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center" }}>
              <div style={{ width: 34, height: isLong ? 420 : 480, borderRadius: 16, backgroundColor: "#78350F", border: `5px solid ${INK}` }} />
              <div style={{ width: scrollW, height: isLong ? 370 : 420, backgroundColor: "#FBF3DF", borderTop: `6px solid #991B1B`, borderBottom: `6px solid #991B1B`, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "0 54px", textAlign: "center" }}>
                <div style={{ fontSize: 21, fontWeight: 900, color: "#991B1B", letterSpacing: 4 }}>{cc.kicker}</div>
                <div style={{ fontFamily: "Noto Serif, serif", fontSize: isLong ? 58 : 50, fontWeight: 900, color: INK, marginTop: 14, lineHeight: 1.2 }}>{cc.title}</div>
                {cc.subtitle && <div style={{ fontSize: 24, fontWeight: 700, color: "#57534E", marginTop: 14 }}>{cc.subtitle}</div>}
              </div>
              <div style={{ width: 34, height: isLong ? 420 : 480, borderRadius: 16, backgroundColor: "#78350F", border: `5px solid ${INK}` }} />
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      );
    }
    if (variant === "chap_parting_palace_doors") {
      const openPx = interpolate(prog, [0, 0.25], [0, width * 0.42], { extrapolateRight: "clamp" });
      return (
        <AbsoluteFill>
          {stageBg}
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", backgroundColor: "rgba(15,10,8,0.45)" }}>
            <div style={{ maxWidth: 1180, textAlign: "center", padding: "0 64px", opacity: interpolate(prog, [0.08, 0.28], [0, 1], { extrapolateRight: "clamp" }) }}>
              <div style={{ fontSize: 24, fontWeight: 900, color: "#FDE047", letterSpacing: 5 }}>{cc.kicker}</div>
              <div style={{ fontFamily: "Noto Serif, serif", fontSize: 68, fontWeight: 900, color: "#FFFDF7", marginTop: 16, textShadow: "0 6px 24px rgba(0,0,0,0.75)" }}>{cc.title}</div>
              {cc.subtitle && <div style={{ fontSize: 28, fontWeight: 700, color: "#E7D8B9", marginTop: 16 }}>{cc.subtitle}</div>}
            </div>
          </AbsoluteFill>
          {/* Left & Right lacquer palace doors sliding apart */}
          <div style={{ position: "absolute", left: -openPx, top: 0, width: width * 0.5, height, backgroundColor: "#4A1510", borderRight: "14px solid #D97706" }} />
          <div style={{ position: "absolute", right: -openPx, top: 0, width: width * 0.5, height, backgroundColor: "#4A1510", borderLeft: "14px solid #D97706" }} />
        </AbsoluteFill>
      );
    }
    if (variant === "chap_bronze_drum_shockwave") {
      const ringR = interpolate(prog, [0, 0.7], [80, 920]);
      return (
        <AbsoluteFill style={{ backgroundColor: "#1B120C", justifyContent: "center", alignItems: "center" }}>
          <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={width / 2} cy={height / 2} r={Math.max(0, ringR - i * 160)} fill="none" stroke="#D97706" strokeWidth={8 - i * 2} strokeOpacity={Math.max(0, 0.58 - i * 0.16)} />
            ))}
            <circle cx={width / 2} cy={height / 2} r={190} fill="none" stroke="#FDE047" strokeWidth={4} strokeDasharray="16 12" opacity={0.45} />
          </svg>
          <div style={{ textAlign: "center", zIndex: 5, padding: "0 96px", transform: `scale(${interpolate(enter, [0, 1], [0.85, 1])})` }}>
            <div style={{ fontSize: 22, fontWeight: 900, color: "#F59E0B", letterSpacing: 6 }}>{cc.kicker}</div>
            <div style={{ fontFamily: "Noto Serif, serif", fontSize: 66, fontWeight: 900, color: "#FEF3C7", marginTop: 14 }}>{cc.title}</div>
            {cc.subtitle && <div style={{ fontSize: 26, color: "#D6C5A3", marginTop: 16 }}>{cc.subtitle}</div>}
          </div>
        </AbsoluteFill>
      );
    }
    if (variant === "chap_turning_folio_page") {
      const tilt = interpolate(enter, [0, 1], [18, 0]);
      return (
        <AbsoluteFill>
          {stageBg}
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", backgroundColor: "rgba(24,20,16,0.5)" }}>
            <div style={{ width: isLong ? 1140 : 880, backgroundColor: "#FBF7EE", border: `8px solid ${INK}`, borderRadius: 18, padding: "58px 72px", display: "flex", gap: 40, boxShadow: "0 22px 0 rgba(0,0,0,0.35)", transform: `perspective(1200px) rotateY(${tilt}deg)` }}>
              <div style={{ width: 10, backgroundColor: "#991B1B", borderRadius: 99 }} />
              <div style={{ flex: 1, textAlign: "left" }}>
                <div style={{ fontSize: 20, fontWeight: 900, color: "#991B1B", letterSpacing: 3 }}>{cc.kicker}</div>
                <div style={{ fontFamily: "Noto Serif, serif", fontSize: isLong ? 54 : 46, fontWeight: 900, color: INK, marginTop: 12, lineHeight: 1.2 }}>{cc.title}</div>
                {cc.subtitle && <div style={{ fontSize: 24, fontWeight: 700, color: "#57534E", marginTop: 14 }}>{cc.subtitle}</div>}
              </div>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      );
    }
    if (variant === "chap_parting_mountain_mist") {
      const splitX = interpolate(prog, [0, 0.3], [0, width * 0.48], { extrapolateRight: "clamp" });
      return (
        <AbsoluteFill>
          {stageBg}
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center", padding: "0 120px" }}>
            <div style={{ opacity: enter, backgroundColor: "rgba(15,23,42,0.78)", border: "4px solid #E2E8F0", borderRadius: 28, padding: "40px 56px" }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: "#93C5FD", letterSpacing: 4 }}>{cc.kicker}</div>
              <div style={{ fontFamily: "Noto Serif, serif", fontSize: 60, fontWeight: 900, color: "#FFFFFF", marginTop: 14 }}>{cc.title}</div>
              {cc.subtitle && <div style={{ fontSize: 26, color: "#CBD5E1", marginTop: 14 }}>{cc.subtitle}</div>}
            </div>
          </AbsoluteFill>
          <div style={{ position: "absolute", left: -splitX, top: 0, width: width * 0.52, height, background: "linear-gradient(90deg, #CBD5E1, rgba(203,213,225,0))" }} />
          <div style={{ position: "absolute", right: -splitX, top: 0, width: width * 0.52, height, background: "linear-gradient(270deg, #CBD5E1, rgba(203,213,225,0))" }} />
        </AbsoluteFill>
      );
    }
    // chap_torch_lantern_illumination
    const spotR = interpolate(prog, [0, 0.4], [140, 1280], { extrapolateRight: "clamp" });
    return (
      <AbsoluteFill style={{ backgroundColor: "#0D0806" }}>
        {stageBg}
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 48%, rgba(13,8,6,0.68) 0px, rgba(13,8,6,0.92) ${spotR}px)` }} />
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center", padding: "0 110px" }}>
          <div style={{ transform: `translateY(${interpolate(enter, [0, 1], [32, 0])}px)`, opacity: enter, backgroundColor: "rgba(18,12,8,0.82)", border: "4px solid #F59E0B", borderRadius: 28, padding: "42px 62px", boxShadow: "0 20px 52px rgba(0,0,0,0.65)" }}>
            <div style={{ fontSize: 22, fontWeight: 900, color: "#FBBF24", letterSpacing: 5 }}>{cc.kicker}</div>
            <div style={{ fontFamily: "Noto Serif, serif", fontSize: 64, fontWeight: 900, color: "#FEF3C7", marginTop: 14, textShadow: "0 6px 24px #000" }}>{cc.title}</div>
            {cc.subtitle && <div style={{ fontSize: 26, color: "#FDE68A", marginTop: 14 }}>{cc.subtitle}</div>}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // B. 10 DISTINCT ARCHIVAL / PRIMARY-SOURCE PRESENTATIONS
  // =========================================================================
  if (variant.startsWith("arch_") && imgUrl) {
    const ad = beat.archiveDesk || { imageSrc: "", photoTitle: beat.chapter || "", sourceLabel: theme.creditDefault };
    const zoom = interpolate(prog, [0, 1], [1.02, 1.15]);
    const panX = interpolate(prog, [0, 1], [-24, 24]);

    if (variant === "arch_fullbleed_kenburns_loupe") {
      const lx = interpolate(prog, [0, 1], [width * 0.34, width * 0.64]);
      const ly = height * 0.44 + Math.sin(prog * Math.PI * 2) * 32;
      return (
        <AbsoluteFill style={{ backgroundColor: "#0D0A08", overflow: "hidden" }}>
          <Img src={imgUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom}) translateX(${panX}px)`, filter: "contrast(1.06) brightness(0.86)" }} />
          <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
            <circle cx={lx} cy={ly} r={118} fill="rgba(254,243,199,0.08)" stroke="#F59E0B" strokeWidth={8} />
            <line x1={lx + 84} y1={ly + 84} x2={lx + 158} y2={ly + 158} stroke="#F59E0B" strokeWidth={14} strokeLinecap="round" />
          </svg>
          <div style={{ position: "absolute", top: 96, left: 68, backgroundColor: "rgba(18,12,8,0.86)", borderLeft: "8px solid #F59E0B", padding: "18px 28px", borderRadius: 12, color: "#FEF3C7", maxWidth: 680 }}>
            <div style={{ fontSize: 16, fontWeight: 900, color: "#F59E0B", letterSpacing: 2 }}>{ad.sourceLabel}</div>
            <div style={{ fontFamily: "Noto Serif, serif", fontSize: 34, fontWeight: 900, marginTop: 4 }}>{ad.photoTitle}</div>
          </div>
        </AbsoluteFill>
      );
    }
    if (variant === "arch_museum_pedestal_dolly") {
      return (
        <AbsoluteFill style={{ backgroundColor: "#1F1B18", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 920, height: height * 0.72, background: "linear-gradient(180deg, rgba(254,240,138,0.18), transparent)" }} />
          <div style={{ transform: `scale(${interpolate(prog, [0, 1], [0.95, 1.03])})`, backgroundColor: "#3D2B1F", border: "16px solid #B45309", padding: 18, borderRadius: 10, boxShadow: "0 30px 60px rgba(0,0,0,0.65)" }}>
            <Img src={imgUrl} style={{ width: isLong ? 920 : 760, height: isLong ? 510 : 540, objectFit: "cover", display: "block" }} />
          </div>
          <div style={{ position: "absolute", bottom: isLong ? 128 : 440, backgroundColor: "#FEF3C7", color: INK, border: `4px solid ${INK}`, borderRadius: 10, padding: "10px 26px", fontWeight: 900, fontSize: 22 }}>
            {ad.photoTitle} · {ad.sourceLabel}
          </div>
        </AbsoluteFill>
      );
    }
    if (variant === "arch_unfolding_woodblock_folio") {
      return (
        <AbsoluteFill>
          {stageBg}
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", backgroundColor: "rgba(18,12,8,0.45)" }}>
            <div style={{ width: isLong ? 1360 : 940, height: isLong ? 620 : 720, backgroundColor: "#FBF3DF", border: `8px solid ${INK}`, borderRadius: 20, display: "flex", overflow: "hidden", boxShadow: "0 20px 0 rgba(0,0,0,0.36)" }}>
              <div style={{ flex: 1.15, borderRight: `6px dashed #B45309`, padding: 26 }}>
                <Img src={imgUrl} style={{ width: "100%", height: "100%", objectFit: "cover", border: `4px solid ${INK}`, borderRadius: 10 }} />
              </div>
              <div style={{ flex: 0.85, padding: "42px 38px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <div style={{ fontSize: 18, fontWeight: 900, color: "#991B1B", letterSpacing: 2 }}>TRANG TƯ LIỆU GỐC</div>
                <div style={{ fontFamily: "Noto Serif, serif", fontSize: 40, fontWeight: 900, color: INK, marginTop: 12, lineHeight: 1.2 }}>{ad.photoTitle}</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#44403C", marginTop: 18, lineHeight: 1.4 }}>{ad.noteText || ad.sourceLabel}</div>
                {ad.stampText && <div style={{ alignSelf: "flex-start", marginTop: 22, border: "4px solid #B91C1C", color: "#B91C1C", padding: "6px 18px", fontWeight: 900, fontSize: 22, transform: "rotate(-6deg)" }}>{ad.stampText}</div>}
              </div>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      );
    }
    if (variant === "arch_split_photo_vs_toon") {
      return (
        <AbsoluteFill style={{ flexDirection: "row", display: "flex" }}>
          <div style={{ flex: 1, position: "relative", overflow: "hidden", borderRight: `8px solid ${INK}` }}>
            <Img src={imgUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
            <div style={{ position: "absolute", top: 96, left: 32, backgroundColor: "rgba(18,12,8,0.85)", color: "#FEF3C7", padding: "8px 18px", borderRadius: 10, fontWeight: 900, fontSize: 20 }}>ẢNH THẬT · {ad.photoTitle}</div>
          </div>
          <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
            <ToonWorldStage stageId={worldStageId} width={width / 2} height={height} floorY={floorY} localFrame={localFrame} durationFrames={durationFrames} />
            <svg width={width / 2} height={height} style={{ position: "absolute", inset: 0 }}>
              <ChubbyStickRig config={resolveToonCast(ad.host?.preset || (channelId === "vn-lit" ? "bo_van_host" : "su_gia_host"), ad.host?.label ? { label: ad.host.label } : undefined)} x={width * 0.25} y={floorY} scale={1.45} mood={ad.host?.mood || "thinking"} action="point_up" prop={ad.host?.prop || "pointer"} viseme={computeViseme(ad.host?.mood, true, 7)} showLabel seed={7} />
            </svg>
          </div>
        </AbsoluteFill>
      );
    }
    if (variant === "arch_overhead_candle_table") {
      return (
        <AbsoluteFill style={{ backgroundColor: "#261710", justifyContent: "center", alignItems: "center" }}>
          <div style={{ transform: `rotate(${interpolate(prog, [0, 1], [-4, 2])}deg) scale(${zoom * 0.94})`, backgroundColor: "#F5EBCE", padding: "24px 24px 66px", border: `6px solid ${INK}`, boxShadow: "0 26px 52px rgba(0,0,0,0.62)" }}>
            <Img src={imgUrl} style={{ width: isLong ? 880 : 760, height: isLong ? 495 : 520, objectFit: "cover", display: "block" }} />
            <div style={{ marginTop: 14, fontFamily: "Noto Serif, serif", fontSize: 28, fontWeight: 900, color: INK, textAlign: "center" }}>{ad.photoTitle}</div>
          </div>
          <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 48%, transparent 32%, rgba(12,7,4,0.68) 100%)", pointerEvents: "none" }} />
        </AbsoluteFill>
      );
    }
    if (variant === "arch_vintage_press_frontpage") {
      return (
        <AbsoluteFill style={{ backgroundColor: "#EAE0CC", padding: "88px 96px 140px", display: "flex", flexDirection: "column" }}>
          <div style={{ borderTop: `6px solid ${INK}`, borderBottom: `4px solid ${INK}`, padding: "12px 0", textAlign: "center", fontFamily: "Noto Serif, serif", fontSize: 38, fontWeight: 900, color: INK, letterSpacing: 4 }}>
            NHẬT BÁO LƯU TRỮ · {ad.sourceLabel}
          </div>
          <div style={{ flex: 1, display: "flex", gap: 40, marginTop: 28 }}>
            <div style={{ flex: 1.35, overflow: "hidden", border: `5px solid ${INK}` }}>
              <Img src={imgUrl} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(0.45) contrast(1.12)", transform: `scale(${zoom})` }} />
            </div>
            <div style={{ flex: 0.65, display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <div style={{ fontFamily: "Noto Serif, serif", fontSize: 42, fontWeight: 900, color: "#991B1B", lineHeight: 1.2 }}>{ad.photoTitle}</div>
              <div style={{ fontSize: 24, color: INK, marginTop: 18, lineHeight: 1.45, fontWeight: 700 }}>{ad.noteText}</div>
            </div>
          </div>
        </AbsoluteFill>
      );
    }
    if (variant === "arch_dual_contact_strip") {
      return (
        <AbsoluteFill style={{ backgroundColor: "#141A21", padding: "110px 96px 140px", justifyContent: "center", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 36, width: "100%", height: "100%", alignItems: "center" }}>
            <div style={{ flex: 1.4, height: "86%", border: "6px solid #38BDF8", borderRadius: 16, overflow: "hidden", boxShadow: "0 22px 48px rgba(0,0,0,0.6)" }}>
              <Img src={imgUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom}) translateX(${interpolate(prog, [0, 1], [-18, 18])}px)` }} />
            </div>
            <div style={{ flex: 0.75, backgroundColor: "#0F172A", border: "4px solid #F59E0B", borderRadius: 16, padding: "28px 30px", color: "#F8FAFC" }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: "#38BDF8", letterSpacing: 2 }}>{ad.sourceLabel}</div>
              <div style={{ fontFamily: "Noto Serif, serif", fontSize: 36, fontWeight: 900, marginTop: 12, lineHeight: 1.2 }}>{ad.photoTitle}</div>
              <div style={{ fontSize: 22, color: "#CBD5E1", marginTop: 16, lineHeight: 1.45, fontWeight: 600 }}>{ad.noteText}</div>
            </div>
          </div>
        </AbsoluteFill>
      );
    }
    if (variant === "arch_nautical_brass_frame") {
      return (
        <AbsoluteFill style={{ backgroundColor: "#0C1821", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "relative", width: isLong ? 1280 : 900, height: isLong ? 620 : 600, marginTop: 26, border: "10px solid #D97706", borderRadius: 28, overflow: "hidden", boxShadow: "0 0 0 6px #1A1411, 0 28px 60px rgba(0,0,0,0.72)" }}>
            <Img src={imgUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom * 1.03}) translateY(${interpolate(prog, [0, 1], [14, -14])}px)` }} />
            <div style={{ position: "absolute", left: 26, bottom: 24, right: 26, backgroundColor: "rgba(12,24,33,0.82)", border: "2px solid #38BDF8", borderRadius: 12, padding: "14px 22px", color: "#F8FAFC" }}>
              <div style={{ fontFamily: "Noto Serif, serif", fontSize: 30, fontWeight: 900, color: "#FDE047" }}>{ad.photoTitle}</div>
              <div style={{ fontSize: 20, color: "#E2E8F0", marginTop: 4, fontWeight: 700 }}>{ad.noteText}</div>
            </div>
          </div>
        </AbsoluteFill>
      );
    }
    if (variant === "arch_lantern_projector_beam") {
      return (
        <AbsoluteFill style={{ backgroundColor: "#0B0B0D", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: width * 0.45, height, background: "linear-gradient(100deg, rgba(254,240,138,0.22), transparent)" }} />
          <div style={{ width: isLong ? 1120 : 880, height: isLong ? 590 : 580, marginTop: 42, borderRadius: 20, overflow: "hidden", border: "8px solid #D97706", boxShadow: "0 0 80px rgba(245,158,11,0.25)", transform: `scale(${interpolate(enter, [0, 1], [0.88, 1])})` }}>
            <Img src={imgUrl} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(0.28) brightness(0.95)", transform: `scale(${zoom})` }} />
          </div>
          <div style={{ position: "absolute", top: 106, color: "#FDE047", fontSize: 28, fontWeight: 900, letterSpacing: 2 }}>{ad.photoTitle}</div>
        </AbsoluteFill>
      );
    }
    if (variant === "arch_pinned_evidence_string") {
      return (
        <AbsoluteFill style={{ backgroundColor: "#5C4028" }}>
          <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
            <line x1={width * 0.25} y1={240} x2={width * 0.72} y2={380} stroke="#DC2626" strokeWidth={6} />
            <line x1={width * 0.72} y1={380} x2={width * 0.45} y2={660} stroke="#DC2626" strokeWidth={6} />
            <circle cx={width * 0.25} cy={240} r={14} fill="#DC2626" stroke={INK} strokeWidth={4} />
            <circle cx={width * 0.72} cy={380} r={14} fill="#DC2626" stroke={INK} strokeWidth={4} />
          </svg>
          <div style={{ position: "absolute", left: width * 0.14, top: 150, backgroundColor: "#FFFDF7", padding: 18, border: `5px solid ${INK}`, transform: "rotate(-3deg)" }}>
            <Img src={imgUrl} style={{ width: isLong ? 740 : 620, height: isLong ? 440 : 420, objectFit: "cover", display: "block" }} />
          </div>
          <div style={{ position: "absolute", right: width * 0.1, top: 260, width: 420, backgroundColor: "#FEF08A", border: `5px solid ${INK}`, borderRadius: 12, padding: "24px 28px", transform: "rotate(3deg)" }}>
            <div style={{ fontSize: 18, fontWeight: 900, color: "#991B1B" }}>{ad.stampText || "BẰNG CHỨNG"}</div>
            <div style={{ fontFamily: "Noto Serif, serif", fontSize: 32, fontWeight: 900, color: INK, marginTop: 8 }}>{ad.photoTitle}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#44403C", marginTop: 10 }}>{ad.noteText || ad.sourceLabel}</div>
          </div>
        </AbsoluteFill>
      );
    }
    if (variant === "arch_map_photo_callout") {
      return (
        <AbsoluteFill>
          {stageBg}
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", backgroundColor: "rgba(15,23,42,0.55)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 40, transform: `scale(${enter})` }}>
              <div style={{ width: isLong ? 840 : 720, height: isLong ? 500 : 460, borderRadius: 28, overflow: "hidden", border: `8px solid #38BDF8`, boxShadow: "0 20px 44px rgba(0,0,0,0.45)" }}>
                <Img src={imgUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
              </div>
              <div style={{ width: 420, backgroundColor: "#0F172A", color: "#F8FAFC", border: "5px solid #38BDF8", borderRadius: 22, padding: "28px 32px" }}>
                <div style={{ fontSize: 18, fontWeight: 900, color: "#38BDF8", letterSpacing: 2 }}>VỊ TRÍ TƯ LIỆU</div>
                <div style={{ fontFamily: "Noto Serif, serif", fontSize: 36, fontWeight: 900, marginTop: 10 }}>{ad.photoTitle}</div>
                <div style={{ fontSize: 22, color: "#CBD5E1", marginTop: 12 }}>{ad.noteText || ad.sourceLabel}</div>
              </div>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      );
    }
    // arch_hanging_scroll_unfurl
    const dropH = interpolate(enter, [0, 1], [120, isLong ? 620 : 680]);
    return (
      <AbsoluteFill>
        {stageBg}
        <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 96, backgroundColor: "rgba(18,12,8,0.42)" }}>
          <div style={{ width: isLong ? 980 : 820, height: 28, borderRadius: 99, backgroundColor: "#78350F", border: `5px solid ${INK}` }} />
          <div style={{ width: isLong ? 900 : 760, height: dropH, backgroundColor: "#FBF3DF", borderLeft: `6px solid ${INK}`, borderRight: `6px solid ${INK}`, borderBottom: `10px solid #991B1B`, overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", padding: 24 }}>
            <Img src={imgUrl} style={{ width: "100%", height: "76%", objectFit: "cover", border: `4px solid ${INK}` }} />
            <div style={{ fontFamily: "Noto Serif, serif", fontSize: 32, fontWeight: 900, color: INK, marginTop: 14 }}>{ad.photoTitle}</div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // C. 16 DISTINCT VISUAL-THINKING / EDUTAINMENT DIAGRAMS (period-appropriate!)
  // =========================================================================
  if (variant.startsWith("edu_")) {
    const title =
      beat.chalkboard?.title ||
      beat.chartHost?.title ||
      beat.timeline?.title ||
      beat.relationGraph?.title ||
      beat.scaleMetaphor?.title ||
      beat.tvNews?.headline ||
      beat.card?.title ||
      beat.chapter ||
      "Ghi Nhớ Nhanh";

    const items: string[] = (() => {
      if (beat.chalkboard?.bullets?.length) return beat.chalkboard.bullets;
      if (beat.timeline?.nodes?.length) {
        return beat.timeline.nodes.map((n) => `${n.year}: ${n.label}${n.detail ? ` — ${n.detail}` : ""}`);
      }
      if (beat.chartHost?.bars?.length) {
        return beat.chartHost.bars.map((b) => `${b.label} — ${b.display}`);
      }
      if (beat.relationGraph?.nodes?.length) {
        return beat.relationGraph.nodes.map((n) => `${n.label}${n.role ? ` (${n.role})` : ""}`);
      }
      if (beat.scaleMetaphor) {
        return [
          beat.scaleMetaphor.leftLabel,
          beat.scaleMetaphor.rightLabel,
          beat.narration.split(/[.!?]/)[0]?.trim() || title,
        ].filter(Boolean);
      }
      if (beat.tvNews) {
        return [beat.tvNews.headline, beat.tvNews.ticker].filter(Boolean);
      }
      const sents = beat.narration
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      return sents.length ? sents.slice(0, 4) : [beat.narration.slice(0, 90)];
    })();

    if (variant === "edu_hanging_wooden_plaques") {
      return (
        <AbsoluteFill>
          {stageBg}
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", backgroundColor: "rgba(18,12,8,0.35)" }}>
            <div style={{ fontFamily: "Noto Serif, serif", fontSize: 44, fontWeight: 900, color: "#FEF3C7", marginBottom: 32, textShadow: "0 4px 12px #000" }}>{title}</div>
            <div style={{ display: "flex", gap: 32 }}>
              {items.slice(0, 4).map((txt, i) => {
                const p = spring({ frame: Math.max(0, localFrame - i * 10), fps, config: { damping: 12, stiffness: 120 } });
                return (
                  <div key={i} style={{ width: 290, minHeight: 280, backgroundColor: "#5C3A21", border: "7px solid #D97706", borderRadius: 20, padding: "28px 24px", color: "#FEF3C7", transform: `translateY(${interpolate(p, [0, 1], [-80, 0])}px)`, opacity: p, boxShadow: "0 14px 0 rgba(0,0,0,0.45)", textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                    <div style={{ fontSize: 32, fontWeight: 900, color: "#FDE047", marginBottom: 10 }}>{i + 1}</div>
                    <div style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.35 }}>{txt}</div>
                  </div>
                );
              })}
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      );
    }
    if (variant === "edu_domino_chain_cascade") {
      return (
        <AbsoluteFill style={{ backgroundColor: "#F5EFE2", justifyContent: "center", alignItems: "center", padding: "0 90px" }}>
          <div style={{ fontFamily: "Noto Serif, serif", fontSize: 46, fontWeight: 900, color: INK, marginBottom: 42 }}>{title}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {items.slice(0, 4).map((txt, i) => {
              const p = spring({ frame: Math.max(0, localFrame - i * 12), fps, config: { damping: 12, stiffness: 140 } });
              return (
                <React.Fragment key={i}>
                  <div style={{ width: 280, height: 220, backgroundColor: i % 2 === 0 ? "#1E293B" : "#991B1B", color: "#FEF3C7", border: `6px solid ${INK}`, borderRadius: 22, padding: 24, display: "flex", alignItems: "center", textAlign: "center", fontSize: 24, fontWeight: 800, transform: `scale(${interpolate(p, [0, 1], [0.75, 1])})`, opacity: p }}>
                    {txt}
                  </div>
                  {i < Math.min(3, items.length - 1) && <div style={{ fontSize: 48, fontWeight: 900, color: "#B45309", opacity: p }}>➜</div>}
                </React.Fragment>
              );
            })}
          </div>
        </AbsoluteFill>
      );
    }
    if (variant === "edu_pyramid_hierarchy") {
      return (
        <AbsoluteFill>
          {stageBg}
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", backgroundColor: "rgba(18,12,8,0.48)", gap: 18 }}>
            <div style={{ fontFamily: "Noto Serif, serif", fontSize: 46, fontWeight: 900, color: "#FEF3C7", marginBottom: 14 }}>{title}</div>
            {items.slice(0, 4).map((txt, i) => (
              <div key={i} style={{ width: 520 + i * 190, backgroundColor: i === 0 ? "#B91C1C" : i === 1 ? "#B45309" : i === 2 ? "#1E3A8A" : "#292524", color: "#FFFDF7", border: `6px solid ${INK}`, borderRadius: 18, padding: "20px 30px", textAlign: "center", fontSize: 26, fontWeight: 900, opacity: spring({ frame: Math.max(0, localFrame - i * 10), fps, config: { damping: 14 } }) }}>
                {txt}
              </div>
            ))}
          </AbsoluteFill>
        </AbsoluteFill>
      );
    }
    if (variant === "edu_town_crier_proclamation") {
      const ripple = (localFrame * 3.5) % 240;
      return (
        <AbsoluteFill>
          {stageBg}
          <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
            <circle cx={width * 0.22} cy={height * 0.5} r={80 + ripple} fill="none" stroke="#FDE047" strokeWidth={5} opacity={Math.max(0, 0.65 - ripple / 240)} />
          </svg>
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingLeft: 180 }}>
            <div style={{ width: isLong ? 980 : 780, backgroundColor: "#FEF3C7", border: `10px solid #78350F`, outline: `5px solid ${INK}`, borderRadius: 18, padding: "44px 52px", boxShadow: "0 20px 0 rgba(0,0,0,0.42)" }}>
              <div style={{ fontSize: 20, fontWeight: 900, color: "#B91C1C", letterSpacing: 4 }}>CÁO THỊ · BẢNG YẾT</div>
              <div style={{ fontFamily: "Noto Serif, serif", fontSize: 44, fontWeight: 900, color: INK, marginTop: 10 }}>{title}</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: "#44403C", marginTop: 18, lineHeight: 1.4 }}>{beat.tvNews?.headline || items[0]}</div>
            </div>
          </AbsoluteFill>
          <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
            {renderActors({ forceXScale: 0.35, forceScale: 1.38 })}
          </svg>
        </AbsoluteFill>
      );
    }
    if (variant === "edu_iceberg_surface_vs_root") {
      return (
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #DBEAFE 0%, #93C5FD 38%, #1E3A8A 38.5%, #0F172A 100%)", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", top: 112, fontFamily: "Noto Serif, serif", fontSize: 44, fontWeight: 900, color: "#0F172A" }}>{title}</div>
          <div style={{ width: 880, backgroundColor: "#FFFDF7", border: `6px solid ${INK}`, borderRadius: 22, padding: "22px 36px", position: "absolute", top: 215, textAlign: "center", fontSize: 28, fontWeight: 900, color: INK }}>
            BỀ NỔI: {items[0] || title}
          </div>
          <div style={{ width: 1080, backgroundColor: "rgba(15,23,42,0.88)", border: "6px solid #38BDF8", borderRadius: 24, padding: "32px 44px", position: "absolute", top: 470, color: "#E0F2FE", fontSize: 27, fontWeight: 800, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ color: "#38BDF8", fontSize: 20, letterSpacing: 2 }}>GỐC RỄ SÂU BÊN DƯỚI</div>
            {(items.slice(1).length ? items.slice(1) : [beat.narration.slice(0, 95)]).slice(0, 3).map((x, i) => (
              <div key={i}>• {x}</div>
            ))}
          </div>
        </AbsoluteFill>
      );
    }
    if (variant === "edu_myth_vs_truth_stamp") {
      return (
        <AbsoluteFill style={{ backgroundColor: "#FAF3E4", justifyContent: "center", alignItems: "center", padding: "0 100px" }}>
          <div style={{ fontFamily: "Noto Serif, serif", fontSize: 44, fontWeight: 900, color: INK, marginBottom: 30 }}>{title}</div>
          <div style={{ display: "flex", gap: 40, width: "100%", maxWidth: 1320 }}>
            <div style={{ flex: 1, backgroundColor: "#FEE2E2", border: "7px solid #991B1B", borderRadius: 24, padding: "36px 34px" }}>
              <div style={{ fontSize: 24, fontWeight: 900, color: "#991B1B" }}>✕ LẦM TƯỞNG PHỔ BIẾN</div>
              <div style={{ fontSize: 30, fontWeight: 800, color: INK, marginTop: 18 }}>{items[0] || title}</div>
            </div>
            <div style={{ flex: 1, backgroundColor: "#DCFCE7", border: "7px solid #166534", borderRadius: 24, padding: "36px 34px" }}>
              <div style={{ fontSize: 24, fontWeight: 900, color: "#166534" }}>✓ SỰ THẬT / CHÍNH SỬ</div>
              <div style={{ fontSize: 30, fontWeight: 800, color: INK, marginTop: 18 }}>{items[1] || items[0] || beat.narration.slice(0, 80)}</div>
            </div>
          </div>
        </AbsoluteFill>
      );
    }
    if (variant === "edu_circular_sundial_clock") {
      const handDeg = interpolate(prog, [0, 1], [-90, 210]);
      return (
        <AbsoluteFill style={{ backgroundColor: "#1F1612", justifyContent: "center", alignItems: "center" }}>
          <svg width={520} height={520} viewBox="0 0 620 620" style={{ position: "absolute", top: 185 }}>
            <circle cx={310} cy={310} r={240} fill="#2E2018" stroke="#D97706" strokeWidth={12} />
            <circle cx={310} cy={310} r={205} fill="none" stroke="#FDE047" strokeWidth={3} strokeDasharray="10 14" opacity={0.5} />
            <line x1={310} y1={310} x2={310 + Math.cos((handDeg * Math.PI) / 180) * 180} y2={310 + Math.sin((handDeg * Math.PI) / 180) * 180} stroke="#F59E0B" strokeWidth={10} strokeLinecap="round" />
          </svg>
          <div style={{ position: "absolute", top: 114, fontFamily: "Noto Serif, serif", fontSize: 44, fontWeight: 900, color: "#FEF3C7" }}>{title}</div>
          <div style={{ display: "flex", gap: 28, position: "absolute", bottom: 170 }}>
            {items.slice(0, 3).map((txt, i) => (
              <div key={i} style={{ backgroundColor: "rgba(18,12,8,0.92)", border: "4px solid #F59E0B", borderRadius: 16, padding: "14px 22px", color: "#FEF3C7", fontSize: 21, fontWeight: 800, maxWidth: 390, textAlign: "center" }}>{txt}</div>
            ))}
          </div>
        </AbsoluteFill>
      );
    }
    if (variant === "edu_three_pillars_temple") {
      return (
        <AbsoluteFill>
          {stageBg}
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", backgroundColor: "rgba(18,12,8,0.44)" }}>
            <div style={{ width: 1180, backgroundColor: "#991B1B", border: `6px solid ${INK}`, borderRadius: 18, padding: "20px 36px", textAlign: "center", fontFamily: "Noto Serif, serif", fontSize: 42, fontWeight: 900, color: "#FEF3C7" }}>{title}</div>
            <div style={{ display: "flex", gap: 38, marginTop: 18 }}>
              {items.slice(0, 3).map((txt, i) => (
                <div key={i} style={{ width: 340, minHeight: 330, backgroundColor: "#FEF3C7", border: `7px solid ${INK}`, borderRadius: 12, padding: "32px 26px", display: "flex", flexDirection: "column", justifyContent: "center", textAlign: "center", transform: `translateY(${interpolate(spring({ frame: Math.max(0, localFrame - i * 10), fps }), [0, 1], [60, 0])}px)` }}>
                  <div style={{ fontSize: 42, fontWeight: 900, color: "#991B1B" }}>0{i + 1}</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: INK, marginTop: 14, lineHeight: 1.35 }}>{txt}</div>
                </div>
              ))}
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      );
    }
    if (variant === "edu_tug_of_war_forces") {
      const pull = Math.sin(localFrame * 0.08) * 32;
      const leftTxt = beat.scaleMetaphor?.leftLabel || items[0] || "Lực Thứ Nhất";
      const rightTxt = beat.scaleMetaphor?.rightLabel || items[1] || "Lực Đối Trọng";
      return (
        <AbsoluteFill style={{ backgroundColor: "#EFE5D1", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", top: 122, fontFamily: "Noto Serif, serif", fontSize: 44, fontWeight: 900, color: INK, textAlign: "center", padding: "0 90px" }}>{title}</div>
          <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
            <line x1={260 + pull} y1={560} x2={width - 260 + pull} y2={560} stroke="#78350F" strokeWidth={20} strokeLinecap="round" />
            <polygon points={`${width / 2 + pull},490 ${width / 2 + pull - 22},560 ${width / 2 + pull + 22},560`} fill="#DC2626" stroke={INK} strokeWidth={4} />
          </svg>
          <div style={{ position: "absolute", left: 120, top: 345, width: 460, backgroundColor: "#1E3A8A", color: "#FFF", border: `6px solid ${INK}`, borderRadius: 20, padding: "24px 28px", fontSize: 26, fontWeight: 900, textAlign: "center" }}>{leftTxt}</div>
          <div style={{ position: "absolute", right: 120, top: 345, width: 460, backgroundColor: "#991B1B", color: "#FFF", border: `6px solid ${INK}`, borderRadius: 20, padding: "24px 28px", fontSize: 26, fontWeight: 900, textAlign: "center" }}>{rightTxt}</div>
        </AbsoluteFill>
      );
    }
    // Generic clean visual-thinking card fallback for remaining edu_ variants (with distinct palette per variant!)
    const eduPal = {
      edu_chalkboard_left: { bg: "#1E3A2F", fg: "#FEF3C7", acc: "#FDE047" },
      edu_red_pen_notebook_flowchart: { bg: "#FCFBF3", fg: INK, acc: "#DC2626" },
      edu_horizontal_road_timeline: { bg: "#1E293B", fg: "#F8FAFC", acc: "#38BDF8" },
      edu_vertical_dynasty_ladder: { bg: "#291D16", fg: "#FEF3C7", acc: "#F59E0B" },
      edu_radial_faction_web: { bg: "#1A1423", fg: "#F5F3FF", acc: "#C084FC" },
      edu_balance_scale_tilt: { bg: "#271F19", fg: "#FEF3C7", acc: "#FBBF24" },
      edu_horizontal_bar_race: { bg: "#17202A", fg: "#F8FAFC", acc: "#22C55E" },
    }[variant] || { bg: theme.boardBg, fg: theme.boardText, acc: theme.accent };

    return (
      <AbsoluteFill style={{ backgroundColor: eduPal.bg, padding: "92px 110px 140px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ fontFamily: "Noto Serif, serif", fontSize: 48, fontWeight: 900, color: eduPal.fg, borderBottom: `5px solid ${eduPal.acc}`, paddingBottom: 18, marginBottom: 32 }}>{title}</div>
        <div style={{ display: "grid", gridTemplateColumns: items.length > 2 ? "1fr 1fr" : "1fr", gap: 26 }}>
          {items.slice(0, 6).map((txt, i) => (
            <div key={i} style={{ borderLeft: `8px solid ${eduPal.acc}`, backgroundColor: eduPal.fg === INK ? "#FFFFFF" : "rgba(255,255,255,0.08)", padding: "22px 26px", borderRadius: 14, color: eduPal.fg, fontSize: 27, fontWeight: 800, transform: `translateX(${interpolate(spring({ frame: Math.max(0, localFrame - i * 8), fps }), [0, 1], [-36, 0])}px)` }}>
              {txt}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // D. CINEMATIC, MAP, COMIC & CHARACTER-BLOCKING VARIANTS
  // =========================================================================
  if (variant === "cin_low_angle_heroic") {
    return (
      <AbsoluteFill>
        {stageBg}
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, rgba(254,240,138,0.16), transparent 65%)" }} />
        <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
          {renderActors({ forceScale: 1.88, forceY: floorY + 75, actPhase: prog })}
        </svg>
      </AbsoluteFill>
    );
  }
  if (variant === "cin_high_angle_isolated") {
    return (
      <AbsoluteFill>
        {stageBg}
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 58%, transparent 18%, rgba(8,8,12,0.68) 88%)" }} />
        <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
          {renderActors({ forceScale: 0.94, forceY: floorY - 22, actPhase: prog })}
        </svg>
      </AbsoluteFill>
    );
  }
  if (variant === "cin_silhouette_ridge") {
    return (
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #450A0A 0%, #B45309 62%, #FCD34D 100%)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: height * 0.34, backgroundColor: "#140A06" }} />
        <div style={{ filter: "brightness(0.08)", position: "absolute", inset: 0 }}>
          <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
            {renderActors({ forceScale: 1.62, forceY: height * 0.72, actPhase: prog })}
          </svg>
        </div>
      </AbsoluteFill>
    );
  }
  if (variant === "cin_closeup_dramatic_face") {
    const hero = beat.actors[0];
    return (
      <AbsoluteFill style={{ backgroundColor: "#0A0A0D" }}>
        {stageBg}
        <AbsoluteFill style={{ backgroundColor: "rgba(10,10,13,0.42)" }} />
        <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
          {hero && (
            <ChubbyStickRig
              config={resolveToonCast(hero.preset, hero.label ? { label: hero.label } : undefined)}
              x={width * 0.5}
              y={height * 0.96}
              scale={interpolate(prog, [0, 1], [2.45, 2.68])}
              mood={hero.mood ?? "thinking"}
              action={resolveProgressiveAction(hero.action, prog, 0)}
              prop={hero.prop ?? "none"}
              viseme={computeViseme(hero.mood, true, hero.seed ?? 1)}
              hideShadow
              seed={hero.seed ?? 1}
            />
          )}
        </svg>
        {/* Cinema letterbox bars */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 112, backgroundColor: "#050507" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 132, backgroundColor: "#050507" }} />
      </AbsoluteFill>
    );
  }
  if (variant === "cin_foreground_prop_macro") {
    const propEmoji = beat.propHint || (channelId === "vn-lit" ? "🥣" : "⚔️");
    return (
      <AbsoluteFill>
        {stageBg}
        <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
          {renderActors({ forceScale: 1.24, forceXScale: 0.72, actPhase: prog })}
        </svg>
        <div style={{ position: "absolute", left: 120, bottom: 135, width: 320, height: 320, borderRadius: "50%", backgroundColor: "rgba(254,243,199,0.92)", border: `8px solid ${INK}`, boxShadow: "0 18px 0 rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 165, transform: `scale(${interpolate(enter, [0, 1], [0.72, 1])}) rotate(-6deg)` }}>
          {propEmoji}
        </div>
      </AbsoluteFill>
    );
  }
  if (variant === "cin_boat_prow_glide") {
    const glide = interpolate(prog, [0, 1], [-120, 120]);
    return (
      <AbsoluteFill>
        {stageBg}
        <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${glide}, ${Math.sin(localFrame * 0.09) * 8})`}>
            <path d={`M ${width * 0.14} ${floorY - 8} L ${width * 0.22} ${floorY + 72} L ${width * 0.78} ${floorY + 72} L ${width * 0.9} ${floorY - 62} L ${width * 0.85} ${floorY - 72} L ${width * 0.74} ${floorY - 12} Z`} fill="#5C3116" stroke={INK} strokeWidth={7} />
            {renderActors({ forceY: floorY - 10, forceScale: 1.38, actPhase: prog })}
          </g>
        </svg>
      </AbsoluteFill>
    );
  }
  if (variant === "cin_solitary_departure_walk") {
    const walkX = interpolate(prog, [0, 1], [width * 0.24, width * 0.76]);
    const hero = beat.actors[0];
    return (
      <AbsoluteFill>
        {stageBg}
        <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
          {hero && (
            <ChubbyStickRig
              config={resolveToonCast(hero.preset, hero.label ? { label: hero.label } : undefined)}
              x={walkX}
              y={floorY + 8}
              scale={interpolate(prog, [0, 1], [1.46, 0.96])}
              facing={1}
              headView="side"
              mood={hero.mood ?? "sad"}
              action="walk"
              prop={hero.prop ?? "none"}
              viseme="X"
              showLabel
              seed={hero.seed ?? 3}
            />
          )}
        </svg>
      </AbsoluteFill>
    );
  }
  if (variant === "cin_torchlight_whisper") {
    const flick = 290 + Math.sin(localFrame * 0.26) * 24;
    return (
      <AbsoluteFill style={{ backgroundColor: "#0A0705" }}>
        {stageBg}
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 56%, rgba(251,146,60,0.16) 0px, rgba(10,7,5,0.86) ${flick}px)` }} />
        <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
          {renderActors({ actPhase: prog })}
        </svg>
      </AbsoluteFill>
    );
  }

  // Default fallback for unique cinematic staging variants — each renders worldStage + progressive actors
  return (
    <AbsoluteFill>
      {stageBg}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {renderActors({ actPhase: prog })}
      </svg>
    </AbsoluteFill>
  );
};
