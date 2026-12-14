import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { V5_FONTS } from "./fontsV5";

export interface WordTiming {
  word: string;
  startFrame: number;
  endFrame: number;
}

export interface KineticCaptionV5Props {
  text: string;
  wordTimings?: WordTiming[];
  highlightWords?: string[];
  durationFrames: number;
  accentColor: string;
  bgColor?: string;
  borderColor?: string;
  textColor?: string;
  compact?: boolean;
  lightSurface?: boolean;
}

interface PhraseGroup {
  words: string[];
  startIdx: number;
  endIdx: number;
  weight: number;
}

function buildReadablePhrases(words: string[], maxWords: number): PhraseGroup[] {
  const groups: PhraseGroup[] = [];
  let cur: string[] = [];
  let startIdx = 0;

  const flush = (endIdx: number) => {
    if (cur.length === 0) return;
    const weight = cur.reduce((acc, w) => acc + Math.max(2, w.length * 0.7) + (/[.!?,;:]$/.test(w) ? 3 : 0), 0);
    groups.push({ words: cur, startIdx, endIdx, weight });
    cur = [];
  };

  for (let i = 0; i < words.length; i++) {
    if (cur.length === 0) startIdx = i;
    const w = words[i];
    cur.push(w);
    const endsMajor = /[.!?]$/.test(w);
    const endsMinor = /[,;:—–]$/.test(w);
    if (endsMajor || (endsMinor && cur.length >= Math.max(4, maxWords - 3)) || cur.length >= maxWords) {
      flush(i);
    }
  }
  flush(words.length - 1);

  // Merge tiny orphan 1-2 word trailing phrases into previous phrase for calm reading
  if (groups.length > 1 && groups[groups.length - 1].words.length <= 2) {
    const last = groups.pop()!;
    const prev = groups[groups.length - 1];
    prev.words = [...prev.words, ...last.words];
    prev.endIdx = last.endIdx;
    prev.weight += last.weight;
  }

  return groups;
}

/**
 * Calm Gradual-Reveal Cinema Subtitles (v7 — Zero Jitter, Zero Word-Sliding).
 * Displays stable 2-line natural semantic phrases that stay completely still while spoken,
 * gently fading in and smoothly revealing words left-to-right for effortless documentary reading.
 */
export const KineticCaptionV5: React.FC<KineticCaptionV5Props> = ({
  text,
  wordTimings,
  highlightWords = [],
  durationFrames,
  accentColor = "#F3C35A",
  textColor = "#FAF6EE",
  compact = false,
  lightSurface = false,
}) => {
  const frame = useCurrentFrame();
  const cleanText = (text || "").replace(/<\/?en>/gi, "").trim();
  if (!cleanText) return null;

  const words = cleanText.split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  // Mobile-first Shorts pacing: 3–5 big punchy words per phrase for effortless 1-glance reading
  const phrases = buildReadablePhrases(words, compact ? 5 : 9);
  if (phrases.length === 0) return null;

  // Map each phrase to a calm, stable [startFrame, endFrame] span
  const totalDur = Math.max(15, durationFrames);
  let activePhraseIdx = 0;
  let phraseStartF = 0;
  let phraseEndF = totalDur;

  if (wordTimings && wordTimings.length >= words.length * 0.7) {
    const spans = phrases.map((ph, idx) => {
      const sW = wordTimings[Math.min(wordTimings.length - 1, ph.startIdx)];
      const eW = wordTimings[Math.min(wordTimings.length - 1, ph.endIdx)];
      const sf = idx === 0 ? 0 : Math.max(0, (sW?.startFrame ?? 0) - 2);
      const ef = idx === phrases.length - 1 ? totalDur : Math.max(sf + 12, (eW?.endFrame ?? totalDur) + 3);
      return { sf, ef };
    });
    for (let i = 0; i < spans.length; i++) {
      if (frame >= spans[i].sf && (i === spans.length - 1 || frame < spans[i + 1].sf)) {
        activePhraseIdx = i;
        phraseStartF = spans[i].sf;
        phraseEndF = spans[i].ef;
        break;
      }
    }
  } else {
    const totalWeight = phrases.reduce((a, p) => a + p.weight, 0) || 1;
    let cursor = 0;
    for (let i = 0; i < phrases.length; i++) {
      const dur = i === phrases.length - 1 ? totalDur - cursor : Math.max(18, Math.round((phrases[i].weight / totalWeight) * totalDur));
      const end = Math.min(totalDur, cursor + dur);
      if (frame >= cursor && (i === phrases.length - 1 || frame < end)) {
        activePhraseIdx = i;
        phraseStartF = cursor;
        phraseEndF = end;
        break;
      }
      cursor = end;
    }
  }

  const phrase = phrases[activePhraseIdx];
  const localFrame = Math.max(0, frame - phraseStartF);
  const phraseDur = Math.max(10, phraseEndF - phraseStartF);

  // Soft fade-in per stable phrase (never abrupt jump!)
  const phraseOpacity = interpolate(localFrame, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const phraseY = interpolate(localFrame, [0, 7], [6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Gentle left-to-right gradual reveal progress across the still phrase
  const revealCursor = interpolate(localFrame, [2, Math.max(6, phraseDur - 6)], [0, phrase.words.length], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const hlSet = new Set(highlightWords.map((w) => w.toLowerCase().trim()));

  return (
    <div
      style={{
        width: "100%",
        padding: compact ? "14px 24px" : "10px 18px",
        borderRadius: compact ? 18 : 12,
        backgroundColor: lightSurface ? "rgba(255, 252, 245, 0.90)" : "rgba(8, 10, 14, 0.78)",
        border: lightSurface ? "2.5px solid rgba(30, 29, 27, 0.16)" : "1.5px solid rgba(255, 255, 255, 0.12)",
        fontFamily: V5_FONTS.sans,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: compact ? "6px 12px" : "6px 10px",
        minHeight: compact ? 116 : 70,
        opacity: phraseOpacity,
        transform: `translateY(${phraseY}px)`,
        boxShadow: lightSurface ? "0 8px 24px rgba(30,29,27,0.12)" : "0 10px 28px rgba(0,0,0,0.65)",
      }}
    >
      {phrase.words.map((w, localIdx) => {
        const cleanWord = w.replace(/[.,!?;:"'()—–]/g, "").toLowerCase();
        const isHL = hlSet.has(cleanWord) || /^\d+[\d.,/%]*$/.test(cleanWord);
        // Smooth crisp word reveal (0.58 -> 1.0 so upcoming words stay clearly legible)
        const wordReveal = interpolate(revealCursor, [localIdx - 0.3, localIdx + 0.7], [0.58, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        return (
          <span
            key={`${activePhraseIdx}-${localIdx}-${w}`}
            style={{
              fontSize: compact ? 48 : 34,
              fontWeight: isHL ? 900 : 800,
              lineHeight: 1.22,
              color: isHL && wordReveal > 0.82 ? accentColor : textColor,
              opacity: wordReveal,
              textShadow: lightSurface
                ? "none"
                : "0 4px 16px rgba(0,0,0,0.98), 0 1px 4px rgba(0,0,0,0.98)",
              display: "inline-block",
              letterSpacing: -0.3,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};
