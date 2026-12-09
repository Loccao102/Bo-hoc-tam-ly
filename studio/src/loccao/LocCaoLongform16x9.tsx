import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ActiveEpisodeBundle, AlignedBeat, CaptionChunk } from "../types";
import { BaoMascot, normalizeBaoMood, normalizeBaoPose, normalizeBaoProp } from "./BaoMascot";
import { BAO_FONT, BAO_PALETTE, cleanDisplayText, LocCaoFontStyles } from "./baoTheme";
import { LocCaoBackdrop } from "./LocCaoVideo";

type ChapterMeta = {
  id: string;
  title: string;
  chapterNumber?: number;
  startFrame: number;
  endFrame: number;
};

export type LocCaoLongformBundle = ActiveEpisodeBundle & {
  chapters?: ChapterMeta[];
};

const renderTokenizedLine = (line: string) => {
  const parts = line.split(/(\[[^\]]+\])/g);
  return parts.map((part, i) => {
    if (part.startsWith("[") && part.endsWith("]")) {
      return (
        <span
          key={i}
          style={{
            display: "inline-block",
            padding: "1px 9px",
            margin: "0 2px",
            borderRadius: 7,
            backgroundColor: BAO_PALETTE.amberSoft,
            border: `1.5px solid ${BAO_PALETTE.amber}`,
            color: BAO_PALETTE.amberBright,
            fontWeight: 800,
          }}
        >
          {part}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
};

/**
 * Native 16:9 Widescreen Editorial Board (right column ~1330x725px) supporting ALL 10 Loc Cao scenes.
 */
const LocCaoWidescreenBoard: React.FC<{ beat: AlignedBeat }> = ({ beat }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};
  const scene = String(beat.scene || "BaoStoryStage").trim();

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 175 } });
  const kicker = cleanDisplayText(props.kicker || beat.kicker || "LOC CAO · THỰC CHIẾN AI");
  const title = cleanDisplayText(props.title || beat.headline || "");
  const photo = props.photo ? String(props.photo) : "";
  const source = cleanDisplayText(props.source || props.sourceFooter || props.photoCredit || "");

  // 1. PromptTerminalScene (Widescreen Terminal + Output Side-by-Side / Stacked)
  if (scene === "PromptTerminalScene") {
    const promptLines: string[] = Array.isArray(props.promptLines)
      ? props.promptLines.map((x: unknown) => cleanDisplayText(String(x)))
      : ["Vai trò: [Chuyên gia vận hành]", "Đầu vào: [Tài liệu đính kèm]", "Đầu ra: Bảng 3 cột + Email 5 dòng"];
    const outputLines: string[] = Array.isArray(props.outputLines)
      ? props.outputLines.map((x: unknown) => cleanDisplayText(String(x)))
      : ["✓ Kết quả chuẩn xác, copy-paste dùng ngay"];
    const toolBadge = cleanDisplayText(props.toolBadge || props.badge || "CHATGPT · CLAUDE · NOTEBOOKLM");
    const caretOn = Math.floor(frame / 10) % 2 === 0;

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 18, height: "100%", opacity: enter }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
          <span style={{ padding: "6px 16px", borderRadius: 8, backgroundColor: BAO_PALETTE.amber, color: BAO_PALETTE.inkDark, fontSize: 17, fontWeight: 900, letterSpacing: "0.08em" }}>
            {kicker}
          </span>
          <span style={{ padding: "6px 14px", borderRadius: 8, backgroundColor: BAO_PALETTE.cyanSoft, border: `1.5px solid ${BAO_PALETTE.cyan}`, color: BAO_PALETTE.cyan, fontSize: 16, fontWeight: 800 }}>
            {toolBadge}
          </span>
        </div>
        <div style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.15, color: BAO_PALETTE.ink }}>{title}</div>
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1.35fr 0.95fr", gap: 20, minHeight: 0 }}>
          {/* Terminal Box */}
          <div style={{ borderRadius: 20, backgroundColor: "#0A0F18", border: `2px solid ${BAO_PALETTE.borderStrong}`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "12px 20px", backgroundColor: "#121A27", borderBottom: `1.5px solid ${BAO_PALETTE.border}`, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: BAO_PALETTE.coral }} />
              <span style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: BAO_PALETTE.amber }} />
              <span style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: BAO_PALETTE.emerald }} />
              <span style={{ marginLeft: 8, fontSize: 15, fontWeight: 800, color: BAO_PALETTE.inkMuted }}>PROMPT_TEMPLATE.TXT</span>
            </div>
            <div style={{ padding: "20px 22px", display: "flex", flexDirection: "column", gap: 14 }}>
              {promptLines.slice(0, 5).map((ln, idx) => {
                const sp = spring({ frame: Math.max(0, frame - (6 + idx * 8)), fps, config: { damping: 16, stiffness: 180 } });
                return (
                  <div key={idx} style={{ display: "flex", gap: 12, opacity: sp, transform: `translateX(${(1 - sp) * 14}px)` }}>
                    <span style={{ fontSize: 18, fontWeight: 900, color: BAO_PALETTE.cyan }}>0{idx + 1}</span>
                    <div style={{ fontSize: 22, fontWeight: 700, color: BAO_PALETTE.ink, lineHeight: 1.38 }}>
                      {renderTokenizedLine(ln)}
                      {idx === Math.min(promptLines.length, 5) - 1 && caretOn && (
                        <span style={{ display: "inline-block", width: 10, height: 22, marginLeft: 6, verticalAlign: "middle", backgroundColor: BAO_PALETTE.cyan }} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {/* Output Preview */}
          <div style={{ borderRadius: 20, padding: "22px 24px", background: `linear-gradient(145deg, ${BAO_PALETTE.bgElevated}, rgba(16,185,129,0.14))`, border: `2px solid ${BAO_PALETTE.emerald}`, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ fontSize: 16, fontWeight: 900, color: BAO_PALETTE.emeraldBright, letterSpacing: "0.08em" }}>
                {cleanDisplayText(props.outputTitle || "ĐẦU RA AI CHUẨN DÙNG NGAY")}
              </div>
              {outputLines.slice(0, 4).map((ol, i) => (
                <div key={i} style={{ padding: "12px 14px", borderRadius: 12, backgroundColor: "rgba(10,15,24,0.65)", borderLeft: `4px solid ${BAO_PALETTE.emerald}`, fontSize: 21, fontWeight: 800, color: BAO_PALETTE.ink, lineHeight: 1.32 }}>
                  {ol}
                </div>
              ))}
            </div>
            {source && <div style={{ fontSize: 15, fontWeight: 700, color: BAO_PALETTE.inkMuted }}>{source}</div>}
          </div>
        </div>
      </div>
    );
  }

  // 2. DocXrayScene (Widescreen Red-Pen Audit)
  if (scene === "DocXrayScene") {
    const pairs: Array<{ bad: string; good: string; tag?: string }> = Array.isArray(props.auditPairs)
      ? props.auditPairs
      : [{ tag: "LỖI THƯỜNG GẶP", bad: "Câu mô tả chung chung thiếu số liệu", good: "Nêu rõ kết quả định lượng và công cụ đã làm" }];
    const scanMetric = cleanDisplayText(props.scanMetric || "7,4 GIÂY QUÉT MẮT");

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16, height: "100%", opacity: enter }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ padding: "6px 16px", borderRadius: 8, backgroundColor: BAO_PALETTE.coral, color: BAO_PALETTE.ink, fontSize: 17, fontWeight: 900, letterSpacing: "0.08em" }}>
            {kicker}
          </span>
          <span style={{ padding: "6px 14px", borderRadius: 8, backgroundColor: BAO_PALETTE.amberSoft, border: `1.5px solid ${BAO_PALETTE.amber}`, color: BAO_PALETTE.amberBright, fontSize: 16, fontWeight: 900 }}>
            {scanMetric}
          </span>
        </div>
        <div style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.15, color: BAO_PALETTE.ink }}>{title}</div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16 }}>
          {pairs.slice(0, 3).map((p, idx) => {
            const sp = spring({ frame: Math.max(0, frame - (6 + idx * 12)), fps, config: { damping: 15, stiffness: 175 } });
            return (
              <div key={idx} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, opacity: sp, transform: `translateY(${(1 - sp) * 18}px)` }}>
                <div style={{ padding: "18px 20px", borderRadius: 16, backgroundColor: BAO_PALETTE.coralSoft, borderLeft: `6px solid ${BAO_PALETTE.coral}`, display: "flex", flexDirection: "column", gap: 6 }}>
                  <span style={{ fontSize: 14, fontWeight: 900, color: BAO_PALETTE.coral }}>✕ TRÁNH · {cleanDisplayText(p.tag || `LỖI 0${idx + 1}`)}</span>
                  <span style={{ fontSize: 22, fontWeight: 700, color: "#FCA5A5", textDecoration: "line-through", lineHeight: 1.3 }}>{cleanDisplayText(p.bad)}</span>
                </div>
                <div style={{ padding: "18px 20px", borderRadius: 16, backgroundColor: BAO_PALETTE.emeraldSoft, borderLeft: `6px solid ${BAO_PALETTE.emerald}`, display: "flex", flexDirection: "column", gap: 6 }}>
                  <span style={{ fontSize: 14, fontWeight: 900, color: BAO_PALETTE.emeraldBright }}>✓ SỬA CHUẨN</span>
                  <span style={{ fontSize: 23, fontWeight: 800, color: BAO_PALETTE.ink, lineHeight: 1.3 }}>{cleanDisplayText(p.good)}</span>
                </div>
              </div>
            );
          })}
        </div>
        {source && <div style={{ fontSize: 16, fontWeight: 700, color: BAO_PALETTE.inkMuted }}>{source}</div>}
      </div>
    );
  }

  // 3. AppPipelineScene (Horizontal 3-4 Node Connected Pipeline in 16:9!)
  if (scene === "AppPipelineScene") {
    const nodes: Array<{ app: string; action: string; tag?: string; accent?: string }> = Array.isArray(props.nodes)
      ? props.nodes
      : [
          { app: "Google Meet", action: "Ghi âm 1 chạm", tag: "INPUT", accent: "amber" },
          { app: "Whisper", action: "Chuyển văn bản tiếng Việt", tag: "60S", accent: "cyan" },
          { app: "NotebookLM", action: "Trích bảng 3 cột", tag: "MIỄN PHÍ", accent: "emerald" },
          { app: "Gmail", action: "Gửi chốt việc 5 dòng", tag: "DONE", accent: "amber" },
        ];
    const badge = cleanDisplayText(props.totalTimeBadge || props.badge || "HỆ THỐNG TỰ ĐỘNG");
    const accentHex = (a?: string) =>
      a === "cyan" ? BAO_PALETTE.cyan : a === "emerald" ? BAO_PALETTE.emerald : a === "coral" ? BAO_PALETTE.coral : BAO_PALETTE.amber;

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20, height: "100%", opacity: enter }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ padding: "6px 16px", borderRadius: 8, backgroundColor: BAO_PALETTE.cyan, color: BAO_PALETTE.inkDark, fontSize: 17, fontWeight: 900, letterSpacing: "0.08em" }}>
            {kicker}
          </span>
          <span style={{ padding: "6px 14px", borderRadius: 8, backgroundColor: BAO_PALETTE.amber, color: BAO_PALETTE.inkDark, fontSize: 16, fontWeight: 900 }}>
            {badge}
          </span>
        </div>
        <div style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.15, color: BAO_PALETTE.ink }}>{title}</div>
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: `repeat(${Math.min(nodes.length, 4)}, 1fr)`, gap: 18, alignItems: "stretch" }}>
          {nodes.slice(0, 4).map((nd, idx) => {
            const sp = spring({ frame: Math.max(0, frame - (6 + idx * 10)), fps, config: { damping: 14, stiffness: 175 } });
            const color = accentHex(nd.accent || (idx === 1 ? "cyan" : idx === 2 ? "emerald" : "amber"));
            return (
              <div
                key={idx}
                style={{
                  borderRadius: 20,
                  padding: "22px 20px",
                  backgroundColor: BAO_PALETTE.bgElevated,
                  border: `2px solid ${color}`,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 14,
                  opacity: sp,
                  transform: `translateY(${(1 - sp) * 24}px)`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: color, color: BAO_PALETTE.inkDark, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 900 }}>
                    0{idx + 1}
                  </span>
                  {nd.tag && (
                    <span style={{ padding: "3px 9px", borderRadius: 6, border: `1px solid ${color}`, color, fontSize: 14, fontWeight: 900 }}>
                      {cleanDisplayText(nd.tag)}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 26, fontWeight: 900, color: BAO_PALETTE.ink, lineHeight: 1.2 }}>{cleanDisplayText(nd.app)}</div>
                <div style={{ fontSize: 20, fontWeight: 600, color: BAO_PALETTE.inkSecondary, lineHeight: 1.35, flex: 1 }}>{cleanDisplayText(nd.action)}</div>
              </div>
            );
          })}
        </div>
        {props.outputSummary && (
          <div style={{ padding: "16px 22px", borderRadius: 16, backgroundColor: BAO_PALETTE.emeraldSoft, border: `2px solid ${BAO_PALETTE.emerald}`, fontSize: 22, fontWeight: 800, color: BAO_PALETTE.ink }}>
            ✓ {cleanDisplayText(String(props.outputSummary))}
          </div>
        )}
      </div>
    );
  }

  // 4. SplitVsMotion / WorkflowTransformScene (Widescreen 2-Column Compare)
  if (scene === "SplitVsMotion" || scene === "WorkflowTransformScene") {
    const leftLabel = cleanDisplayText(props.leftLabel || props.beforeLabel || "CÁCH CŨ");
    const rightLabel = cleanDisplayText(props.rightLabel || props.afterLabel || "QUY TRÌNH MỚI");
    const leftItems: string[] = Array.isArray(props.leftItems || props.beforeItems)
      ? (props.leftItems || props.beforeItems).map((x: unknown) => cleanDisplayText(String(x)))
      : ["Làm thủ công tốn thời gian", "Dễ sót chi tiết quan trọng"];
    const rightItems: string[] = Array.isArray(props.rightItems || props.afterItems)
      ? (props.rightItems || props.afterItems).map((x: unknown) => cleanDisplayText(String(x)))
      : ["Hệ thống hóa gọn trong vài phút", "Rõ đầu việc, rõ kết quả"];
    const verdict = cleanDisplayText(props.verdict || props.resultTitle || "");

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 18, height: "100%", opacity: enter }}>
        <span style={{ alignSelf: "flex-start", padding: "6px 16px", borderRadius: 8, backgroundColor: BAO_PALETTE.amber, color: BAO_PALETTE.inkDark, fontSize: 17, fontWeight: 900, letterSpacing: "0.08em" }}>
          {kicker}
        </span>
        <div style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.15, color: BAO_PALETTE.ink }}>{title}</div>
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
          <div style={{ borderRadius: 20, padding: "24px 26px", backgroundColor: BAO_PALETTE.bgElevated, border: `2px solid ${BAO_PALETTE.coral}`, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: BAO_PALETTE.coral, letterSpacing: "0.06em" }}>✕ {leftLabel}</div>
            {leftItems.slice(0, 4).map((it, i) => (
              <div key={i} style={{ padding: "12px 16px", borderRadius: 12, backgroundColor: BAO_PALETTE.coralSoft, fontSize: 22, fontWeight: 700, color: "#FECACA", lineHeight: 1.32 }}>
                {it}
              </div>
            ))}
          </div>
          <div style={{ borderRadius: 20, padding: "24px 26px", backgroundColor: BAO_PALETTE.bgElevated, border: `2px solid ${BAO_PALETTE.emerald}`, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: BAO_PALETTE.emeraldBright, letterSpacing: "0.06em" }}>✓ {rightLabel}</div>
            {rightItems.slice(0, 4).map((it, i) => (
              <div key={i} style={{ padding: "12px 16px", borderRadius: 12, backgroundColor: BAO_PALETTE.emeraldSoft, fontSize: 22, fontWeight: 800, color: BAO_PALETTE.ink, lineHeight: 1.32 }}>
                {it}
              </div>
            ))}
          </div>
        </div>
        {verdict && (
          <div style={{ padding: "14px 22px", borderRadius: 14, backgroundColor: BAO_PALETTE.amberSoft, border: `1.8px solid ${BAO_PALETTE.amber}`, fontSize: 22, fontWeight: 900, color: BAO_PALETTE.amberBright }}>
            → {verdict}
          </div>
        )}
      </div>
    );
  }

  // 5. KineticStatMotion (Hero Metric + Bars in Widescreen)
  if (scene === "KineticStatMotion") {
    const statVal = cleanDisplayText(`${props.statPrefix || ""}${props.statValue ?? ""}${props.statUnit || ""}`);
    const statLabel = cleanDisplayText(props.statLabel || props.subLabel || "");
    const bars: Array<{ label: string; value: number; max?: number; accent?: string }> = Array.isArray(props.bars) ? props.bars : [];

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20, height: "100%", opacity: enter }}>
        <span style={{ alignSelf: "flex-start", padding: "6px 16px", borderRadius: 8, backgroundColor: BAO_PALETTE.cyan, color: BAO_PALETTE.inkDark, fontSize: 17, fontWeight: 900, letterSpacing: "0.08em" }}>
          {kicker}
        </span>
        <div style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.15, color: BAO_PALETTE.ink }}>{title}</div>
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: bars.length ? "0.95fr 1.25fr" : "1fr", gap: 24, alignItems: "center" }}>
          <div style={{ borderRadius: 24, padding: "32px 28px", background: `linear-gradient(145deg, ${BAO_PALETTE.bgElevated}, rgba(245,166,35,0.14))`, border: `2.5px solid ${BAO_PALETTE.amber}`, textAlign: "center", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 96, fontWeight: 900, color: BAO_PALETTE.amberBright, lineHeight: 1 }}>{statVal}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: BAO_PALETTE.ink, lineHeight: 1.32 }}>{statLabel}</div>
          </div>
          {bars.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {bars.slice(0, 4).map((b, i) => {
                const maxV = Number(b.max || 100);
                const pct = Math.min(100, Math.max(8, (Number(b.value) / Math.max(1, maxV)) * 100));
                const grow = spring({ frame: Math.max(0, frame - (8 + i * 10)), fps, config: { damping: 16, stiffness: 150 } });
                return (
                  <div key={i} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, fontWeight: 800, color: BAO_PALETTE.ink }}>
                      <span>{cleanDisplayText(b.label)}</span>
                      <span style={{ color: BAO_PALETTE.cyan }}>{b.value}</span>
                    </div>
                    <div style={{ height: 26, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                      <div style={{ width: `${pct * grow}%`, height: "100%", borderRadius: 999, background: i === 0 ? BAO_PALETTE.amber : BAO_PALETTE.cyan }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {source && <div style={{ fontSize: 16, fontWeight: 700, color: BAO_PALETTE.inkMuted }}>Nguồn: {source}</div>}
      </div>
    );
  }

  // 6. ActionChecklistMotion
  if (scene === "ActionChecklistMotion") {
    const items: Array<{ step?: string; title: string; detail?: string; badge?: string }> = Array.isArray(props.items) ? props.items : [];
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 18, height: "100%", opacity: enter }}>
        <span style={{ alignSelf: "flex-start", padding: "6px 16px", borderRadius: 8, backgroundColor: BAO_PALETTE.emerald, color: BAO_PALETTE.inkDark, fontSize: 17, fontWeight: 900, letterSpacing: "0.08em" }}>
          {kicker}
        </span>
        <div style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.15, color: BAO_PALETTE.ink }}>{title}</div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16 }}>
          {items.slice(0, 4).map((it, idx) => {
            const sp = spring({ frame: Math.max(0, frame - (6 + idx * 10)), fps, config: { damping: 15, stiffness: 175 } });
            const col = idx === 0 ? BAO_PALETTE.amber : idx === 1 ? BAO_PALETTE.cyan : BAO_PALETTE.emerald;
            return (
              <div key={idx} style={{ padding: "18px 22px", borderRadius: 18, backgroundColor: BAO_PALETTE.bgElevated, border: `1.5px solid ${BAO_PALETTE.borderStrong}`, borderLeft: `7px solid ${col}`, opacity: sp, transform: `translateX(${(1 - sp) * 20}px)` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 17, fontWeight: 900, color: col }}>{cleanDisplayText(it.step || `BƯỚC 0${idx + 1}`)}</span>
                  <span style={{ fontSize: 25, fontWeight: 900, color: BAO_PALETTE.ink }}>{cleanDisplayText(it.title)}</span>
                </div>
                {it.detail && <div style={{ marginTop: 6, fontSize: 20, fontWeight: 600, color: BAO_PALETTE.inkSecondary }}>{cleanDisplayText(it.detail)}</div>}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 7. Default Editorial / WikiEvidenceBoard / BaoStoryStage Widescreen Card
  const quote = cleanDisplayText(props.quote || props.subline || "");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, height: "100%", opacity: enter }}>
      <span style={{ alignSelf: "flex-start", padding: "6px 16px", borderRadius: 8, backgroundColor: BAO_PALETTE.amber, color: BAO_PALETTE.inkDark, fontSize: 17, fontWeight: 900, letterSpacing: "0.08em" }}>
        {kicker}
      </span>
      <div style={{ fontSize: 42, fontWeight: 900, lineHeight: 1.14, color: BAO_PALETTE.ink }}>{title}</div>
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: photo ? "1.05fr 1fr" : "1fr", gap: 24, alignItems: "center" }}>
        {photo && (
          <div style={{ position: "relative", height: 420, borderRadius: 22, overflow: "hidden", border: `2.5px solid ${BAO_PALETTE.borderStrong}`, boxShadow: "0 18px 40px rgba(0,0,0,0.45)" }}>
            <Img src={staticFile(photo)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.02 + 0.03 * enter})` }} />
            {props.photoCaption && (
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "12px 16px", backgroundColor: "rgba(8,11,16,0.84)", fontSize: 16, fontWeight: 700, color: BAO_PALETTE.inkSecondary }}>
                {cleanDisplayText(String(props.photoCaption))}
              </div>
            )}
          </div>
        )}
        <div style={{ padding: "28px 30px", borderRadius: 22, backgroundColor: BAO_PALETTE.bgElevated, border: `2px solid ${BAO_PALETTE.borderStrong}`, display: "flex", flexDirection: "column", gap: 16 }}>
          {props.sourceBadge && (
            <div style={{ fontSize: 16, fontWeight: 900, color: BAO_PALETTE.cyan, letterSpacing: "0.08em" }}>
              ✓ {cleanDisplayText(String(props.sourceBadge))}
            </div>
          )}
          <div style={{ fontSize: 27, fontWeight: 800, color: BAO_PALETTE.ink, lineHeight: 1.42 }}>
            {quote || title}
          </div>
          {source && <div style={{ fontSize: 16, fontWeight: 700, color: BAO_PALETTE.inkMuted }}>{source}</div>}
        </div>
      </div>
    </div>
  );
};

/**
 * Main 16:9 Widescreen Long-form Composition (1920x1080, 30fps) for Loc Cao (Topic & Industry Playbooks).
 */
export const LocCaoLongformVideo: React.FC<{ bundle: LocCaoLongformBundle; noMusic?: boolean }> = ({
  bundle,
  noMusic = false,
}) => {
  const frame = useCurrentFrame();
  const fps = bundle.fps || 30;
  const currentTimeSec = frame / fps;
  const mouthArr = bundle.mouthOpen || [];
  const mouthVal = mouthArr.length > 0 ? mouthArr[Math.min(frame, mouthArr.length - 1)] || 0 : 0;

  const currentBeat =
    bundle.beats.find((b) => frame >= b.startFrame && frame < b.startFrame + b.durationFrames) ||
    bundle.beats[bundle.beats.length - 1];

  const chapters = bundle.chapters || [];
  const activeChapter =
    chapters.find((c) => frame >= c.startFrame && frame < c.endFrame) || chapters[0] || null;

  const rawChunks = (currentBeat?.chunks || []) as CaptionChunk[];
  const activeChunk =
    rawChunks.find((c) => currentTimeSec >= c.start - 0.04 && currentTimeSec <= c.end + 0.16) || null;

  const isTwist = Boolean(currentBeat?.twistSilence || String(currentBeat?.scene) === "BaoTwistScene");
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;
  const totalSec = bundle.totalSec || Math.max(1, bundle.totalFrames / fps);
  const progressPct = Math.max(0, Math.min(100, (currentTimeSec / totalSec) * 100));

  return (
    <AbsoluteFill style={{ backgroundColor: BAO_PALETTE.bg, fontFamily: BAO_FONT }}>
      <LocCaoFontStyles />
      {audioSrc && <Audio src={staticFile(audioSrc)} />}
      <LocCaoBackdrop twistMode={isTwist} />

      {/* Top Widescreen HUD */}
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 48,
          right: 48,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 24,
          zIndex: 40,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 22px",
            borderRadius: 999,
            backgroundColor: BAO_PALETTE.surfaceGlass,
            border: `1.5px solid ${BAO_PALETTE.borderStrong}`,
            maxWidth: 740,
          }}
        >
          <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: BAO_PALETTE.amber }} />
          <span style={{ fontSize: 20, fontWeight: 800, color: BAO_PALETTE.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {cleanDisplayText(
              activeChapter
                ? `CHƯƠNG ${String(activeChapter.chapterNumber || 1).padStart(2, "0")} · ${activeChapter.title}`
                : bundle.meta?.hudTitle || bundle.meta?.title || "Loc Cao · Thực chiến AI"
            )}
          </span>
        </div>

        {chapters.length > 1 && (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {chapters.map((ch, idx) => {
              const isCur = activeChapter?.id === ch.id;
              return (
                <div
                  key={ch.id || idx}
                  style={{
                    width: isCur ? 44 : 18,
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: isCur ? BAO_PALETTE.amber : "rgba(255,255,255,0.2)",
                  }}
                />
              );
            })}
          </div>
        )}

        <div
          style={{
            padding: "10px 24px",
            borderRadius: 999,
            backgroundColor: BAO_PALETTE.amber,
            color: BAO_PALETTE.inkDark,
            fontSize: 22,
            fontWeight: 900,
          }}
        >
          {cleanDisplayText(bundle.meta?.brand || "Loc Cao")}
        </div>
      </div>

      {/* Main Content Stage */}
      {bundle.beats.map((beat, idx) => {
        const beatTwist = Boolean(beat.twistSilence || String(beat.scene) === "BaoTwistScene");
        return (
          <Sequence
            key={beat.id || idx}
            from={beat.startFrame}
            durationInFrames={Math.max(1, beat.durationFrames)}
          >
            {beatTwist ? (
              <AbsoluteFill
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 28,
                  padding: "0 160px",
                  textAlign: "center",
                }}
              >
                <BaoMascot mood="thinking" pose="think_chin" prop="none" lookAt="audience" mouthOpen={0} scale={1.35} />
                <div style={{ fontSize: 22, fontWeight: 900, color: BAO_PALETTE.amberBright, letterSpacing: "0.12em" }}>
                  {cleanDisplayText(beat.kicker || "CHUYỂN NHỊP THỰC CHIẾN")}
                </div>
                <div style={{ fontSize: 64, fontWeight: 900, color: BAO_PALETTE.ink, lineHeight: 1.15 }}>
                  {cleanDisplayText(beat.headline)}
                </div>
              </AbsoluteFill>
            ) : (
              <div
                style={{
                  position: "absolute",
                  top: 108,
                  bottom: 132,
                  left: 48,
                  right: 48,
                  display: "grid",
                  gridTemplateColumns: "430px 1fr",
                  gap: 36,
                  alignItems: "center",
                }}
              >
                {/* Left Presenter Column: Bao */}
                <div
                  style={{
                    height: "100%",
                    borderRadius: 28,
                    backgroundColor: "rgba(18,25,36,0.72)",
                    border: `2px solid ${BAO_PALETTE.borderStrong}`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 18,
                    padding: 24,
                  }}
                >
                  <BaoMascot
                    mood={normalizeBaoMood(beat.mood || "confident")}
                    pose={normalizeBaoPose(beat.pose || "present")}
                    prop={normalizeBaoProp(beat.prop || "laptop")}
                    lookAt="right"
                    mouthOpen={mouthVal}
                    scale={1.32}
                  />
                  <div style={{ padding: "8px 18px", borderRadius: 999, backgroundColor: BAO_PALETTE.cyanSoft, border: `1.5px solid ${BAO_PALETTE.cyan}`, color: BAO_PALETTE.cyan, fontSize: 17, fontWeight: 900 }}>
                    TÔI LÀ BAO · LOC CAO
                  </div>
                </div>

                {/* Right Native Widescreen Visual Board */}
                <div
                  style={{
                    height: "100%",
                    borderRadius: 28,
                    padding: "28px 32px",
                    backgroundColor: "rgba(14,19,28,0.82)",
                    border: `2px solid ${BAO_PALETTE.borderStrong}`,
                    boxShadow: "0 20px 50px rgba(0,0,0,0.48)",
                    overflow: "hidden",
                  }}
                >
                  <LocCaoWidescreenBoard beat={beat} />
                </div>
              </div>
            )}
          </Sequence>
        );
      })}

      {/* Bottom Widescreen Captions */}
      {activeChunk && activeChunk.words && activeChunk.words.length > 0 && (
        <div
          style={{
            position: "absolute",
            left: 120,
            right: 120,
            bottom: 34,
            display: "flex",
            justifyContent: "center",
            zIndex: 42,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "4px 10px",
              padding: "12px 26px",
              borderRadius: 18,
              backgroundColor: "rgba(8,11,16,0.90)",
              border: `1.8px solid ${BAO_PALETTE.borderStrong}`,
            }}
          >
            {activeChunk.words.map((w, idx) => {
              const wt = cleanDisplayText(w.word);
              if (!wt) return null;
              const isAct = currentTimeSec >= w.start - 0.03 && currentTimeSec <= w.end + 0.05;
              return (
                <span
                  key={`${w.start}-${idx}`}
                  style={{
                    fontSize: 34,
                    fontWeight: 900,
                    padding: isAct ? "1px 10px" : "1px 2px",
                    borderRadius: 8,
                    backgroundColor: isAct ? BAO_PALETTE.amber : "transparent",
                    color: isAct ? BAO_PALETTE.inkDark : BAO_PALETTE.ink,
                  }}
                >
                  {wt}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Progress Rail */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 8, backgroundColor: "rgba(255,255,255,0.12)", zIndex: 45 }}>
        <div style={{ width: `${progressPct}%`, height: "100%", background: `linear-gradient(90deg, ${BAO_PALETTE.amber}, ${BAO_PALETTE.cyan})` }} />
      </div>
    </AbsoluteFill>
  );
};

/**
 * 16:9 YouTube Thumbnail Cover (1920x1080) for Loc Cao Long-form.
 */
export const LocCaoLongformCover: React.FC<{ bundle: LocCaoLongformBundle }> = ({ bundle }) => {
  const m = bundle.meta;
  const fallbackPhotoBeat = (bundle.beats || []).find((b) => b.sceneProps?.photo);
  const photoRel = m.coverPhoto || fallbackPhotoBeat?.sceneProps?.photo || "";
  const headline = cleanDisplayText(m.coverTitle || m.title || "Loc Cao · Thực Chiến AI");
  const highlight = cleanDisplayText(m.coverHighlight || "THỰC CHIẾN AI 2027");
  const rawKicker = cleanDisplayText(m.coverKicker || "CHUYÊN ĐỀ NHÓM NGÀNH");
  const kicker = rawKicker.replace(/^LOC\s*CAO\s*[·\-–—:]\s*/i, "").trim() || rawKicker;
  const sub = cleanDisplayText(m.coverSub || m.subtitle || "");

  return (
    <AbsoluteFill style={{ backgroundColor: BAO_PALETTE.bg, fontFamily: BAO_FONT }}>
      <LocCaoFontStyles />
      <LocCaoBackdrop />
      <div style={{ position: "absolute", inset: "56px 68px", display: "grid", gridTemplateColumns: "1.18fr 0.82fr", gap: 40, alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ padding: "10px 22px", borderRadius: 10, backgroundColor: BAO_PALETTE.amber, color: BAO_PALETTE.inkDark, fontSize: 24, fontWeight: 900 }}>
              LOC CAO
            </span>
            <span style={{ fontSize: 22, fontWeight: 900, color: BAO_PALETTE.cyan, letterSpacing: "0.08em" }}>
              {kicker}
            </span>
          </div>
          {highlight && (
            <div style={{ padding: "12px 26px", borderRadius: 16, backgroundColor: BAO_PALETTE.amber, color: BAO_PALETTE.inkDark, fontSize: 54, fontWeight: 900, transform: "rotate(-1deg)" }}>
              {highlight}
            </div>
          )}
          <div style={{ fontSize: headline.length > 44 ? 62 : 74, fontWeight: 900, color: BAO_PALETTE.ink, lineHeight: 1.08 }}>
            {headline}
          </div>
          {sub && (
            <div style={{ fontSize: 26, fontWeight: 700, color: BAO_PALETTE.inkSecondary, lineHeight: 1.35 }}>
              {sub}
            </div>
          )}
        </div>

        <div style={{ position: "relative", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
          {photoRel && (
            <div style={{ width: 520, height: 300, borderRadius: 24, overflow: "hidden", border: `3px solid ${BAO_PALETTE.cyan}`, transform: "rotate(2deg)", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
              <Img src={staticFile(photoRel)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          )}
          <div style={{ zIndex: 5 }}>
            <BaoMascot mood={normalizeBaoMood(m.coverMood || "confident")} pose="point_up" prop="laptop" lookAt="audience" mouthOpen={0.2} scale={1.55} staticFrame={18} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * 16:9 YouTube End Screen Outro (1920x1080, 300 frames = 10.0s) for Loc Cao Long-form.
 */
export const LocCaoLongformOutro: React.FC<{ bundle?: LocCaoLongformBundle }> = ({ bundle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
  const teaser = cleanDisplayText(bundle?.meta?.nextTeaser || "Xem tiếp chuỗi video AI Thực chiến theo nhóm ngành bên dưới!");

  return (
    <AbsoluteFill style={{ backgroundColor: BAO_PALETTE.bg, fontFamily: BAO_FONT }}>
      <LocCaoFontStyles />
      <LocCaoBackdrop />
      <div style={{ position: "absolute", inset: "56px 76px", display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: enter }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, color: BAO_PALETTE.cyan, letterSpacing: "0.1em" }}>
              TÔI LÀ BAO · HẸN GẶP TẬP SAU
            </div>
            <div style={{ fontSize: 52, fontWeight: 900, color: BAO_PALETTE.ink, marginTop: 6 }}>
              Xem tiếp cùng <span style={{ color: BAO_PALETTE.amberBright }}>Loc Cao</span>
            </div>
          </div>
          <div style={{ padding: "14px 26px", borderRadius: 16, backgroundColor: BAO_PALETTE.bgElevated, border: `1.5px solid ${BAO_PALETTE.borderStrong}`, fontSize: 22, fontWeight: 700, color: BAO_PALETTE.inkSecondary, maxWidth: 680 }}>
            {teaser}
          </div>
        </div>

        {/* YouTube End Screen Safe Boxes: 2x 16:9 Video Cards + 1 Subscribe Circle */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 380px", gap: 36, alignItems: "center" }}>
          {["VIDEO GỢI Ý TIẾP THEO", "PLAYLIST THỰC CHIẾN AI"].map((lbl, i) => (
            <div
              key={i}
              style={{
                aspectRatio: "16 / 9",
                borderRadius: 22,
                border: `3px dashed ${i === 0 ? BAO_PALETTE.amber : BAO_PALETTE.cyan}`,
                backgroundColor: "rgba(18,25,36,0.55)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 900, color: i === 0 ? BAO_PALETTE.amberBright : BAO_PALETTE.cyan }}>{lbl}</span>
              <span style={{ fontSize: 17, fontWeight: 600, color: BAO_PALETTE.inkMuted }}>Khung gắn thẻ YouTube End Screen</span>
            </div>
          ))}

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <BaoMascot mood="excited" pose="cheer" prop="lightbulb" lookAt="audience" mouthOpen={0.3 + 0.15 * Math.abs(Math.sin(frame * 0.2))} scale={1.18} />
            <div style={{ width: 220, height: 220, borderRadius: "50%", border: `3px dashed ${BAO_PALETTE.amber}`, backgroundColor: "rgba(245,166,35,0.1)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 16 }}>
              <span style={{ fontSize: 24, fontWeight: 900, color: BAO_PALETTE.amberBright }}>ĐĂNG KÝ</span>
              <span style={{ fontSize: 18, fontWeight: 700, color: BAO_PALETTE.ink }}>Kênh Loc Cao</span>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
