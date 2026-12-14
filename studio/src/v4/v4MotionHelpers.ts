import { ShowrunnerBeat, ShowrunnerBundle } from "./channelThemes";

/**
 * Isolated Engine E (v4) ASR-aligned mouth openness helper for BullHost (Bò Bóc Giá).
 * Zero cross-imports from studio/src/v5/.
 */
export function computeV4MouthOpen(
  bundle: ShowrunnerBundle,
  beat: ShowrunnerBeat,
  localFrame: number
): number {
  const globalFrame = Math.max(0, Math.round((beat.startFrame || 0) + localFrame));
  const rawEnvelope = (bundle as unknown as { mouthOpen?: number[] }).mouthOpen;
  if (Array.isArray(rawEnvelope) && rawEnvelope.length > 0) {
    const idx = Math.min(rawEnvelope.length - 1, globalFrame);
    const val = Number(rawEnvelope[idx]);
    if (Number.isFinite(val)) {
      return Math.max(0, Math.min(1, val));
    }
  }

  const timings = beat.wordTimings;
  if (Array.isArray(timings) && timings.length > 0) {
    const isGlobal = timings[0].startFrame >= beat.durationFrames * 0.9 && (beat.startFrame || 0) > 0;
    const f = isGlobal ? globalFrame : localFrame;
    const active = timings.find((w) => f >= w.startFrame - 1 && f <= w.endFrame + 1);
    if (!active) return 0.02;
    const wordDur = Math.max(2, active.endFrame - active.startFrame);
    const rel = Math.max(0, Math.min(1, (f - active.startFrame) / wordDur));
    const syllables = Math.max(1, Math.min(3, Math.ceil(active.word.length / 4)));
    return 0.18 + Math.abs(Math.sin(rel * Math.PI * syllables)) * 0.62;
  }

  const inSpeechWindow = localFrame > 4 && localFrame < Math.max(10, beat.durationFrames - 10);
  if (!inSpeechWindow) return 0.02;
  return 0.16 + Math.abs(Math.sin(localFrame * 0.34)) * 0.52;
}

/**
 * Computes active spoken word index inside a beat, preferring ASR wordTimings if available.
 */
export function getV4ActiveWordIndex(
  beat: ShowrunnerBeat,
  localFrame: number,
  wordCount: number
): number {
  if (wordCount <= 1) return 0;
  const timings = beat.wordTimings;
  if (Array.isArray(timings) && timings.length > 0) {
    const isGlobal = timings[0].startFrame >= beat.durationFrames * 0.9 && (beat.startFrame || 0) > 0;
    const f = isGlobal ? (beat.startFrame || 0) + localFrame : localFrame;
    let found = 0;
    for (let i = 0; i < timings.length; i++) {
      if (f >= timings[i].startFrame) found = i;
      else break;
    }
    return Math.min(wordCount - 1, found);
  }
  const progress = Math.min(0.999, Math.max(0, localFrame / Math.max(1, beat.durationFrames)));
  return Math.min(wordCount - 1, Math.floor(progress * wordCount));
}
