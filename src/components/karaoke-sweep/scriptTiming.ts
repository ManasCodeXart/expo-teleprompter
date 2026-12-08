export const KARAOKE_WORDS_PER_MINUTE = 130;

const MS_PER_MINUTE = 60_000;

export interface KaraokeWordTiming {
  word: string;
  startMs: number;
  endMs: number;
  durationMs: number;
  weight: number;
}

export interface KaraokeScriptTiming {
  words: KaraokeWordTiming[];
  durations: number[];
  totalDurationMs: number;
  wordsPerMinute: number;
}

function tokenize(script: string): string[] {
  return script.split(/\s+/).filter(Boolean);
}

function wordWeight(word: string): number {
  return Math.max(1, word.length);
}

export function scriptToKaraokeTiming(
  script: string,
  wordsPerMinute: number = KARAOKE_WORDS_PER_MINUTE,
): KaraokeScriptTiming {
  const words = tokenize(script);
  const baseMs = MS_PER_MINUTE / wordsPerMinute;

  if (words.length === 0) {
    return { words: [], durations: [], totalDurationMs: 0, wordsPerMinute };
  }

  const weights = words.map(wordWeight);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  const meanWeight = totalWeight / words.length;

  let cursorMs = 0;
  const timedWords: KaraokeWordTiming[] = words.map((word, index) => {
    const weight = weights[index];
    const durationMs = (baseMs * weight) / meanWeight;
    const startMs = cursorMs;
    cursorMs += durationMs;
    return { word, startMs, endMs: cursorMs, durationMs, weight };
  });

  return {
    words: timedWords,
    durations: timedWords.map((timed) => timed.durationMs),
    totalDurationMs: cursorMs,
    wordsPerMinute,
  };
}
