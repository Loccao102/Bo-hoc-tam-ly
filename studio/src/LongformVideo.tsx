import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BullHost } from "./components/BullHost";
import { FontStyles, ScribbleDefs } from "./components/PaperElements";
import { LikeSubscribeCtaV6 } from "./v5/LikeSubscribeCtaV6";
import { FONT_FAMILY, PALETTE, THEMES } from "./theme";
import { ActiveEpisodeBundle, AlignedBeat, BullMood, BullPose, BullProp } from "./types";
import { LongformVideoV3 } from "./v3/StudioV3Videos";
import { PaperZineLongform16x9 } from "./v3/PaperZineLongform16x9";

type Chapter = {
  id: string;
  title: string;
  chapterNumber: number;
  startFrame: number;
  endFrame: number;
};

export type LongformBundle = ActiveEpisodeBundle & {
  chapters: Chapter[];
  meta: ActiveEpisodeBundle["meta"] & { coverKicker?: string; coverLine?: string };
};

const CARD = "#FCFBF7";
const EDGE = "#242320";
const MUTED = "#6D6A60";
const ACCENT = "#C7463D";
const TEAL = "#347A78";
const GOLD = "#D49A25";

const SmallLabel: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = MUTED }) => (
  <div style={{ fontFamily: FONT_FAMILY, fontSize: 20, fontWeight: 800, letterSpacing: 2, color }}>
    {children}
  </div>
);

const VisualPanel: React.FC<{ beat: AlignedBeat; localFrame: number; fps: number }> = ({ beat, localFrame, fps }) => {
  const props = beat.sceneProps || {};
  const kind = props.visualKind || "editorial";
  const enter = spring({ frame: localFrame, fps, config: { damping: 18, stiffness: 115 } });
  const visible = (i: number) => spring({ frame: localFrame - i * 8, fps, config: { damping: 16, stiffness: 120 } });
  const source = props.source || props.sourceTitle || "";
  const img = props.photo ? staticFile(props.photo) : null;
  const video = props.video ? staticFile(props.video) : null;

  if (video) {
    return (
      <div style={{ position: "relative", width: "100%", height: 500, overflow: "hidden", border: `3px solid ${EDGE}`, background: "#171615" }}>
        <OffthreadVideo
          src={video}
          startFrom={Math.round(Number(props.videoStartSec || 0) * fps)}
          endAt={props.videoEndSec ? Math.round(Number(props.videoEndSec) * fps) : undefined}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <div style={{ position: "absolute", inset: "auto 0 0", padding: "18px 24px", background: "rgba(22,21,19,.82)", color: "white", font: `600 18px ${FONT_FAMILY}` }}>
          {props.videoCaption || "Tư liệu video"} · {props.provenance || "Nguồn và quyền sử dụng xem trong hồ sơ tập"}
          {source ? ` · ${source}` : ""}
        </div>
      </div>
    );
  }

  if (img) {
    return (
      <div style={{ position: "relative", width: "100%", height: 500, overflow: "hidden", border: `3px solid ${EDGE}`, background: "#E5DED0" }}>
        <Img src={img} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.02 + 0.035 * enter})` }} />
        <div style={{ position: "absolute", inset: "auto 0 0", padding: "18px 24px", background: "rgba(22,21,19,.78)", color: "white", font: `600 18px ${FONT_FAMILY}` }}>
          {props.photoCaption || "Tư liệu minh họa"} {props.provenance ? ` · ${props.provenance}` : ""}
        </div>
      </div>
    );
  }

  if (kind === "calendar") {
    const dates = props.dates || ["THỨ HAI", "ĐẦU THÁNG", "NĂM MỚI", "SINH NHẬT"];
    return (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, alignItems: "stretch", width: "100%", height: 410 }}>
        {dates.map((date: string, i: number) => (
          <div key={date} style={{ transform: `translateY(${(1 - visible(i)) * 28}px) rotate(${i % 2 ? 1.2 : -1.2}deg)`, background: CARD, border: `3px solid ${EDGE}`, boxShadow: "6px 8px 0 rgba(36,35,32,.13)", padding: 22, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ display: "flex", gap: 7 }}>{Array.from({ length: 3 }).map((_, j) => <span key={j} style={{ width: 11, height: 11, borderRadius: 20, background: j === 0 ? ACCENT : "#D7D0C3" }} />)}</div>
            <div style={{ font: `800 28px ${FONT_FAMILY}`, color: EDGE, lineHeight: 1.15 }}>{date}</div>
            <div style={{ height: 7, background: i === 0 ? ACCENT : TEAL, width: `${52 + i * 8}%`, borderRadius: 5 }} />
          </div>
        ))}
      </div>
    );
  }

  if (kind === "comparison") {
    const columns = props.columns || [
      { title: "GÓC NHÌN BÊN TRONG", items: ["Kịch bản sắp tới", "Kế hoạch mình tin", "Trở ngại mình nhớ"] },
      { title: "GÓC NHÌN BÊN NGOÀI", items: ["Việc tương tự đã làm", "Thời gian thực tế", "Gián đoạn từng gặp"] },
    ];
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26, width: "100%", height: 450 }}>
        {columns.map((col: any, i: number) => (
          <div key={col.title} style={{ background: CARD, border: `3px solid ${EDGE}`, padding: 26, transform: `translateY(${(1 - visible(i)) * 22}px) rotate(${i ? 0.7 : -0.7}deg)`, boxShadow: "7px 9px 0 rgba(36,35,32,.12)" }}>
            <SmallLabel color={i ? TEAL : ACCENT}>{col.title}</SmallLabel>
            <div style={{ marginTop: 22, display: "grid", gap: 14 }}>
              {col.items.map((item: string, j: number) => <div key={item} style={{ display: "flex", alignItems: "center", gap: 14, font: `700 26px ${FONT_FAMILY}`, color: EDGE, opacity: visible(j) }}><span style={{ width: 15, height: 15, background: i ? TEAL : ACCENT, borderRadius: 20 }} />{item}</div>)}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (kind === "ifThen") {
    return (
      <div style={{ background: CARD, border: `3px solid ${EDGE}`, padding: 34, width: "100%", minHeight: 390, boxShadow: "7px 9px 0 rgba(36,35,32,.12)", transform: `translateY(${(1 - enter) * 22}px) rotate(-0.4deg)` }}>
        <SmallLabel color={TEAL}>KẾ HOẠCH NẾU–THÌ</SmallLabel>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 70px 1fr", alignItems: "center", gap: 18, marginTop: 35 }}>
          <div style={{ padding: 26, border: `2px dashed ${TEAL}`, borderRadius: 10, font: `700 29px ${FONT_FAMILY}`, color: EDGE, minHeight: 160, display: "grid", placeItems: "center", textAlign: "center" }}>{props.cue || "Khi đến thời điểm đã chọn"}</div>
          <div style={{ font: `800 52px ${FONT_FAMILY}`, color: ACCENT, textAlign: "center" }}>→</div>
          <div style={{ padding: 26, background: "#E6F0EC", border: `2px solid ${TEAL}`, borderRadius: 10, font: `700 29px ${FONT_FAMILY}`, color: EDGE, minHeight: 160, display: "grid", placeItems: "center", textAlign: "center" }}>{props.action || "Bắt đầu bước nhỏ đã định"}</div>
        </div>
      </div>
    );
  }

  if (kind === "progress") {
    const labels = props.steps || ["BẮT ĐẦU", "THỬ", "NHÌN LẠI", "ĐIỀU CHỈNH"];
    return (
      <div style={{ background: CARD, border: `3px solid ${EDGE}`, padding: "32px 38px", width: "100%", minHeight: 365, boxShadow: "7px 9px 0 rgba(36,35,32,.12)" }}>
        <SmallLabel color={TEAL}>THEO DÕI ĐỂ ĐIỀU CHỈNH</SmallLabel>
        <div style={{ display: "flex", alignItems: "center", marginTop: 64 }}>
          {labels.map((label: string, i: number) => <React.Fragment key={label}>
            <div style={{ minWidth: 140, textAlign: "center", transform: `translateY(${(1 - visible(i)) * 16}px)` }}>
              <div style={{ width: 54, height: 54, margin: "auto", borderRadius: 40, background: i < 2 ? TEAL : "#E7E0D4", border: `3px solid ${EDGE}`, color: "white", font: `800 25px ${FONT_FAMILY}`, display: "grid", placeItems: "center" }}>{i < 2 ? "✓" : i + 1}</div>
              <div style={{ marginTop: 15, font: `800 19px ${FONT_FAMILY}`, color: EDGE }}>{label}</div>
            </div>
            {i < labels.length - 1 && <div style={{ height: 4, flex: 1, background: i < 1 ? TEAL : "#D5CEBF", marginTop: -30 }} />}
          </React.Fragment>)}
        </div>
        <div style={{ marginTop: 36, textAlign: "center", color: MUTED, font: `600 18px ${FONT_FAMILY}` }}>Minh họa quy trình · không phải số liệu nghiên cứu</div>
      </div>
    );
  }

  if (kind === "summary") {
    const points = props.points || ["MỐC MỚI", "DỮ LIỆU CŨ", "DỰ BÁO THỰC", "TÍN HIỆU RÕ", "THEO DÕI"];
    return (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 13, width: "100%", minHeight: 320 }}>
        {points.map((point: string, i: number) => <div key={point} style={{ padding: 20, background: i % 2 ? "#E6F0EC" : CARD, border: `3px solid ${EDGE}`, boxShadow: "5px 6px 0 rgba(36,35,32,.10)", display: "flex", flexDirection: "column", justifyContent: "space-between", transform: `translateY(${(1 - visible(i)) * 24}px) rotate(${i % 2 ? 1 : -1}deg)` }}><SmallLabel color={i % 2 ? TEAL : ACCENT}>0{i + 1}</SmallLabel><div style={{ font: `800 23px ${FONT_FAMILY}`, color: EDGE, lineHeight: 1.2 }}>{point}</div></div>)}
      </div>
    );
  }

  const bullets: string[] = props.bullets || [];
  return (
    <div style={{ width: "100%", minHeight: 340, padding: 32, background: CARD, border: `3px solid ${EDGE}`, boxShadow: "7px 9px 0 rgba(36,35,32,.12)", transform: `translateY(${(1 - enter) * 18}px) rotate(-0.3deg)` }}>
      <SmallLabel color={props.register === "research" ? TEAL : ACCENT}>{props.visualLabel || (props.register === "research" ? "HỒ SƠ NGHIÊN CỨU" : "GHI CHÚ BÊN LỀ")}</SmallLabel>
      {props.quote && <div style={{ marginTop: 26, paddingLeft: 24, borderLeft: `8px solid ${ACCENT}`, color: EDGE, font: `700 33px ${FONT_FAMILY}`, lineHeight: 1.28 }}>{props.quote}</div>}
      {bullets.length > 0 && <div style={{ marginTop: 22, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>{bullets.slice(0, 4).map((item, i) => <div key={`${item}-${i}`} style={{ padding: 16, background: i % 2 ? "#F0E9DC" : "#E8F0EC", font: `700 23px ${FONT_FAMILY}`, color: EDGE, borderRadius: 8, opacity: visible(i) }}>{item}</div>)}</div>}
      {source && <div style={{ position: "absolute", bottom: 20, right: 24, font: `600 15px ${FONT_FAMILY}`, color: MUTED }}>{source}</div>}
    </div>
  );
};

const WideBeat: React.FC<{ beat: AlignedBeat; bundle: LongformBundle; index: number }> = ({ beat, bundle, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = THEMES[bundle.theme] || THEMES["mind-lab"];
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 100 } });
  const mood = (beat.mood || "curious") as BullMood;
  const pose = (beat.pose || "talk") as BullPose;
  const prop = (beat.prop || "none") as BullProp;
  const isResearch = beat.sceneProps?.register === "research";

  return (
    <AbsoluteFill style={{ backgroundColor: "#F2EBDD", backgroundImage: "repeating-linear-gradient(0deg, rgba(75,65,50,.025) 0px, rgba(75,65,50,.025) 1px, transparent 1px, transparent 7px)" }}>
      <div style={{ position: "absolute", inset: 34, border: "2px solid rgba(36,35,32,.18)", borderRadius: 16 }} />
      <div style={{ position: "absolute", left: 72, top: 58, display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 54, height: 54, borderRadius: "50%", display: "grid", placeItems: "center", color: "white", background: ACCENT, font: `900 27px ${FONT_FAMILY}` }}>B</div>
        <div><div style={{ color: EDGE, font: `800 22px ${FONT_FAMILY}`, letterSpacing: 1.5 }}>BÒ HỌC TÂM LÝ</div><div style={{ color: MUTED, font: `600 15px ${FONT_FAMILY}`, letterSpacing: 2 }}>PAPER ZINE · TÂM LÝ HỌC</div></div>
      </div>
      <div style={{ position: "absolute", right: 78, top: 66, color: theme.accent, font: `800 18px ${FONT_FAMILY}`, letterSpacing: 2 }}>{bundle.meta.episodeLabel} · {isResearch ? "HỒ SƠ NGHIÊN CỨU" : "CHUYỆN ĐỜI THƯỜNG"}</div>

      <div style={{ position: "absolute", left: 46, top: 188, bottom: 102, width: 468, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `translateY(${Math.sin(frame * 0.025) * 3}px)` }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 300, background: `radial-gradient(ellipse at 50% 75%, ${theme.accentSoft} 0%, transparent 72%)` }} />
        <BullHost mood={mood} pose={pose} prop={prop} outfit={bundle.outfit} lookAt={beat.lookAt || "right"} mouthOpen={bundle.mouthOpen[Math.min(bundle.mouthOpen.length - 1, bundle.beats[index]?.startFrame + frame)] || 0} scale={2.6} />
        <div style={{ position: "absolute", bottom: 0, left: 35, color: MUTED, font: `700 16px ${FONT_FAMILY}`, letterSpacing: 1.5 }}>NGƯỜI DẪN CHUYỆN · MINH HỌA</div>
      </div>

      <div style={{ position: "absolute", left: 536, right: 86, top: 156, bottom: 224, padding: "40px 48px 34px", background: CARD, border: `3px solid ${EDGE}`, borderRadius: 10, boxShadow: "12px 16px 0 rgba(36,35,32,.12)", transform: `translateY(${(1 - enter) * 18}px) rotate(${index % 2 ? 0.18 : -0.18}deg)`, overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 12, background: isResearch ? TEAL : ACCENT }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 24 }}>
          <div style={{ font: `700 19px ${FONT_FAMILY}`, color: MUTED }}>{beat.kicker || beat.sceneProps?.chapterTitle || bundle.meta.series}</div>
          {beat.stamp && <div style={{ border: `2px solid ${ACCENT}`, color: ACCENT, padding: "7px 13px", transform: "rotate(-4deg)", font: `900 15px ${FONT_FAMILY}`, letterSpacing: 1.4 }}>{beat.stamp}</div>}
        </div>
        <div style={{ marginTop: 18, marginBottom: 24, color: EDGE, font: `900 42px ${FONT_FAMILY}`, lineHeight: 1.12, maxWidth: 1220 }}>{beat.headline}</div>
        <VisualPanel beat={beat} localFrame={frame} fps={fps} />
        {beat.sceneProps?.source && <div style={{ position: "absolute", bottom: 17, right: 24, color: MUTED, font: `600 15px ${FONT_FAMILY}` }}>Nguồn: {beat.sceneProps.source}</div>}
      </div>

      <div style={{ position: "absolute", left: 558, right: 98, bottom: 64, height: 112, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 25px", color: EDGE, textAlign: "center", font: `700 30px ${FONT_FAMILY}`, lineHeight: 1.22 }}>
      <CaptionLine beat={beat} time={(beat.startFrame + frame) / fps} />
      </div>
    </AbsoluteFill>
  );
};

const CaptionLine: React.FC<{ beat: AlignedBeat; time: number }> = ({ beat, time }) => {
  const chunk = beat.chunks?.find((c) => time >= c.start && time <= c.end);
  if (!chunk) return null;
  return <span>{chunk.words.map((word, i) => {
    const active = time >= word.start && time <= word.end;
    return <span key={`${word.word}-${i}`} style={{ color: active ? ACCENT : EDGE, display: "inline-block", margin: "0 5px", transform: active ? "translateY(-2px)" : "none" }}>{word.word}</span>;
  })}</span>;
};

const ChapterHud: React.FC<{ bundle: LongformBundle }> = ({ bundle }) => {
  const frame = useCurrentFrame();
  const chapter = bundle.chapters.find((c) => frame >= c.startFrame && frame < c.endFrame) || bundle.chapters[0];
  const progress = frame / Math.max(1, bundle.totalFrames);
  const elapsed = frame / bundle.fps;
  const time = `${Math.floor(elapsed / 60).toString().padStart(2, "0")}:${Math.floor(elapsed % 60).toString().padStart(2, "0")}`;
  return (
    <>
      <div style={{ position: "absolute", left: 562, right: 100, top: 104, height: 8, background: "rgba(36,35,32,.12)", borderRadius: 8, zIndex: 25 }}><div style={{ height: "100%", width: `${progress * 100}%`, background: ACCENT, borderRadius: 8 }} /></div>
      <div style={{ position: "absolute", left: 566, top: 116, color: MUTED, font: `700 15px ${FONT_FAMILY}`, letterSpacing: 1.2 }}>{chapter ? `CHƯƠNG ${String(chapter.chapterNumber).padStart(2, "0")} · ${chapter.title}` : bundle.meta.title}</div>
      <div style={{ position: "absolute", right: 100, top: 116, color: MUTED, font: `700 15px ${FONT_FAMILY}`, fontVariantNumeric: "tabular-nums" }}>{time}</div>
    </>
  );
};

const LegacyLongformVideo: React.FC<{ bundle: LongformBundle; noMusic?: boolean }> = ({ bundle, noMusic = false }) => {
  const frame = useCurrentFrame();
  const audio = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;
  const current = bundle.beats.find((b) => frame >= b.startFrame && frame < b.startFrame + b.durationFrames) || bundle.beats[bundle.beats.length - 1];
  const theme = THEMES[bundle.theme] || THEMES["mind-lab"];
  return (
    <AbsoluteFill>
      <FontStyles /><ScribbleDefs />
      {audio && <Audio src={staticFile(audio)} />}
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 78% 6%, ${theme.blobTopRight} 0%, transparent 28%), radial-gradient(ellipse at 5% 95%, ${theme.blobBottomRight} 0%, transparent 26%)` }} />
      {bundle.beats.map((beat, idx) => <Sequence key={beat.id} from={beat.startFrame} durationInFrames={Math.max(1, beat.durationFrames)}>
        <WideBeat beat={beat} bundle={bundle as LongformBundle} index={idx} />
      </Sequence>)}
      <ChapterHud bundle={bundle as LongformBundle} />
      <div style={{ position: "absolute", left: 74, bottom: 58, color: MUTED, font: `700 14px ${FONT_FAMILY}`, letterSpacing: 1.4 }}>{bundle.meta.brand} · NGUỒN NGHIÊN CỨU HIỂN THỊ TRONG TẬP</div>
      <div style={{ position: "absolute", left: 538, right: 72, bottom: 34, height: 3, background: "rgba(36,35,32,.12)" }} />
      <div style={{ position: "absolute", left: 538, bottom: 29, width: `${Math.max(0, Math.min(100, (frame / Math.max(1, bundle.totalFrames)) * 100))}%`, maxWidth: "calc(100% - 610px)", height: 4, background: ACCENT }} />
      {current?.twistSilence && <AbsoluteFill style={{ background: "#1E1D1A", opacity: interpolate(frame - current.startFrame, [0, 8, current.durationFrames - 8, current.durationFrames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />}
    </AbsoluteFill>
  );
};

export const LongformVideo: React.FC<{ bundle: LongformBundle; noMusic?: boolean }> = (props) => {
  const b = props.bundle as ActiveEpisodeBundle;
  const brand = (b.meta?.brand || "Bò Học Tâm Lý").trim();
  const lang: "vi" | "en" = brand.toLowerCase().includes("mindbull") ? "en" : "vi";
  const cta = <LikeSubscribeCtaV6 channelName={brand} lang={lang} surface="light" compact={false} />;

  const hasDirectorFraming =
    Boolean(b.artStyle && b.artStyle !== "paper_zine") ||
    b.beats.some((bt) => Boolean(bt.layout && bt.layout !== "boxed_card"));
  if (hasDirectorFraming) {
    return (
      <AbsoluteFill>
        <PaperZineLongform16x9 bundle={b} noMusic={props.noMusic} />
        {cta}
      </AbsoluteFill>
    );
  }
  if (b.schemaVersion === "3.0") {
    const usesLegacyV3Cards =
      b.beats.filter((bt) => String(bt.scene || "").endsWith("V3")).length > b.beats.length / 2;
    if (usesLegacyV3Cards) {
      return (
        <AbsoluteFill>
          <LongformVideoV3 bundle={b} noMusic={props.noMusic} />
          {cta}
        </AbsoluteFill>
      );
    }
    return (
      <AbsoluteFill>
        <PaperZineLongform16x9 bundle={b} noMusic={props.noMusic} />
        {cta}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <LegacyLongformVideo {...props} />
      {cta}
    </AbsoluteFill>
  );
};

