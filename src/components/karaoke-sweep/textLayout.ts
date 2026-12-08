import { matchFont } from "@shopify/react-native-skia";
import type { SkFont } from "@shopify/react-native-skia";
import { Platform } from "react-native";
import {
  KARAOKE_CLAUSE_BREAK_BONUS,
  KARAOKE_LINE_COST_SCALE,
  KARAOKE_MAX_LINE_WIDTH,
  KARAOKE_SENTENCE_BREAK_BONUS,
  KARAOKE_SENTENCE_BREAK_RATIO,
  KARAOKE_SHORT_FINAL_LINE_PENALTY,
  KARAOKE_SHORT_FINAL_LINE_RATIO,
  KARAOKE_SINGLE_WORD_LINE_PENALTY,
  KARAOKE_STOP_WORD_PENALTY,
  KARAOKE_STOP_WORDS,
  KARAOKE_TARGET_LINE_WIDTH,
  resolveStyleConfig,
} from "./constants";
import type {
  LineLayout,
  PositionedGlyph,
  ResolvedStyleConfig,
  StyleConfig,
  WordChunk,
} from "./types";

const FALLBACK_FONT_FAMILY = "sans-serif";

export function resolveFontFamily(fontFamily: string): string {
  if (Platform.OS !== "android") {
    return fontFamily;
  }

  if (
    fontFamily === "System" ||
    fontFamily === "system" ||
    fontFamily === "sans-serif-ui" ||
    fontFamily === "ui-sans-serif"
  ) {
    return FALLBACK_FONT_FAMILY;
  }

  return fontFamily;
}

function matchStyle(style: ResolvedStyleConfig, fontFamily: string): SkFont {
  return matchFont({
    fontFamily,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    fontStyle: style.fontStyle,
  });
}

export function hasUsableTypeface(font: SkFont): boolean {
  const metrics = font.getMetrics();
  return metrics.ascent !== 0 || metrics.descent !== 0;
}

export function createFont(style: ResolvedStyleConfig): SkFont {
  const font = matchStyle(style, resolveFontFamily(style.fontFamily));

  if (hasUsableTypeface(font)) {
    return font;
  }

  const fallback = matchStyle(style, FALLBACK_FONT_FAMILY);

  if (__DEV__ && !hasUsableTypeface(fallback)) {
    console.warn(
      `KaraokeSweepText: no font matched "${style.fontFamily}", so the text cannot be drawn.`,
    );
  }

  return fallback;
}

export interface GlyphRun {
  width: number;
  glyphs: PositionedGlyph[];
}

export function measureGlyphRun(
  font: SkFont,
  text: string,
  letterSpacing: number,
): GlyphRun {
  if (text.length === 0) {
    return { width: 0, glyphs: [] };
  }

  const ids = font.getGlyphIDs(text);
  if (ids.length === 0) {
    return { width: 0, glyphs: [] };
  }

  const advances = font.getGlyphWidths(ids);
  const glyphs: PositionedGlyph[] = [];
  let width = 0;

  for (let index = 0; index < ids.length; index += 1) {
    glyphs.push({ id: ids[index], x: width });
    width += advances[index];
    if (index < ids.length - 1) {
      width += letterSpacing;
    }
  }

  return { width, glyphs };
}

interface WordToken {
  text: string;
  key: string;
  sentenceEnd: boolean;
  clauseEnd: boolean;
  stopWord: boolean;
}

interface RawLine {
  text: string;
  words: WordChunk[];
  glyphs: PositionedGlyph[];
  width: number;
}

type MeasureText = (text: string) => number;

const STOP_WORD_SET = new Set<string>(KARAOKE_STOP_WORDS);
const SENTENCE_END = /[.!?][)"'\]}]*$/;
const CLAUSE_END = /[,;:][)"'\]}]*$/;

function classifyToken(text: string): WordToken {
  const key = text.replace(/[^A-Za-z0-9']/g, "").toLowerCase();

  return {
    text,
    key,
    sentenceEnd: SENTENCE_END.test(text),
    clauseEnd: CLAUSE_END.test(text),
    stopWord: STOP_WORD_SET.has(key),
  };
}

function tokenizeScript(segment: string): WordToken[] {
  return segment
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .map(classifyToken);
}

function splitScriptSegments(script: string): string[] {
  return script.split(/\r\n|\r|\n/);
}

function lineCost(
  width: number,
  targetWidth: number,
  wordCount: number,
  lastWord: WordToken,
  isLastLine: boolean,
): number {
  const distance = (width - targetWidth) / targetWidth;
  let cost = distance * distance * KARAOKE_LINE_COST_SCALE;

  if (wordCount === 1) {
    cost += KARAOKE_SINGLE_WORD_LINE_PENALTY;
  }

  if (isLastLine && width < targetWidth * KARAOKE_SHORT_FINAL_LINE_RATIO) {
    cost += KARAOKE_SHORT_FINAL_LINE_PENALTY;
  }

  if (lastWord.stopWord) {
    cost += KARAOKE_STOP_WORD_PENALTY;
  }

  if (lastWord.sentenceEnd && width >= targetWidth * KARAOKE_SENTENCE_BREAK_RATIO) {
    cost -= KARAOKE_SENTENCE_BREAK_BONUS;
  }

  if (lastWord.clauseEnd) {
    cost -= KARAOKE_CLAUSE_BREAK_BONUS;
  }

  return cost;
}

function breakTokens(
  tokens: WordToken[],
  measure: MeasureText,
  targetWidth: number,
  maxWidth: number,
): WordToken[][] {
  const count = tokens.length;
  if (count === 0) {
    return [];
  }

  const best = new Array<number>(count + 1).fill(Number.POSITIVE_INFINITY);
  const next = new Array<number>(count + 1).fill(count);
  best[count] = 0;

  for (let start = count - 1; start >= 0; start -= 1) {
    let text = "";

    for (let end = start; end < count; end += 1) {
      text = end === start ? tokens[end].text : `${text} ${tokens[end].text}`;
      const width = measure(text);
      const wordCount = end - start + 1;

      if (width > maxWidth && wordCount > 1) {
        break;
      }

      const cost =
        lineCost(width, targetWidth, wordCount, tokens[end], end === count - 1) +
        best[end + 1];

      if (cost < best[start]) {
        best[start] = cost;
        next[start] = end + 1;
      }
    }
  }

  const lines: WordToken[][] = [];
  let start = 0;

  while (start < count) {
    const end = next[start];
    lines.push(tokens.slice(start, end));
    start = end;
  }

  return lines;
}

export function breakLinesIntoPhrases(
  script: string,
  measure: MeasureText,
  targetWidth: number = KARAOKE_TARGET_LINE_WIDTH,
  maxWidth: number = KARAOKE_MAX_LINE_WIDTH,
): string[] {
  return splitScriptSegments(script).flatMap((segment) =>
    breakTokens(tokenizeScript(segment), measure, targetWidth, maxWidth).map(
      (line) => line.map((word) => word.text).join(" "),
    ),
  );
}

function buildRawLine(
  words: WordToken[],
  measure: MeasureText,
  font: SkFont,
  letterSpacing: number,
): RawLine {
  let text = "";
  const chunks: WordChunk[] = [];
  let cursor = 0;

  for (const word of words) {
    if (chunks.length > 0) {
      text += " ";
      cursor += 1;
    }

    const startIndex = cursor;
    text += word.text;
    cursor += word.text.length;

    chunks.push({
      text: word.text,
      startIndex,
      endIndex: cursor,
      width: measure(word.text),
      weight: Math.max(1, word.text.length),
      continuesWord: false,
      startProgress: 0,
      endProgress: 0,
    });
  }

  const lineLength = Math.max(1, text.length);
  for (const word of chunks) {
    word.startProgress = word.startIndex / lineLength;
    word.endProgress = word.endIndex / lineLength;
  }

  const run = measureGlyphRun(font, text, letterSpacing);

  return {
    text,
    words: chunks,
    glyphs: run.glyphs,
    width: run.width,
  };
}

export function totalLineWeight(lines: readonly LineLayout[]): number {
  return lines.reduce((sum, line) => sum + line.weight, 0);
}

export function textLayout(
  script: string,
  containerWidth: number,
  style: StyleConfig,
  font?: SkFont,
): LineLayout[] {
  if (containerWidth <= 0 || script.length === 0) {
    return [];
  }

  const resolved = resolveStyleConfig(style);
  const measuringFont = font ?? createFont(resolved);
  const metrics = measuringFont.getMetrics();
  const letterSpacing = resolved.letterSpacing;

  const widthCache = new Map<string, number>();
  const measure: MeasureText = (text) => {
    if (text.length === 0) {
      return 0;
    }

    const cached = widthCache.get(text);
    if (cached !== undefined) {
      return cached;
    }

    const width = measureGlyphRun(measuringFont, text, letterSpacing).width;
    widthCache.set(text, width);
    return width;
  };

  const tokenGroups = splitScriptSegments(script)
    .map(tokenizeScript)
    .filter((tokens) => tokens.length > 0);
  if (tokenGroups.length === 0) {
    return [];
  }

  const maxWidth = Math.min(KARAOKE_MAX_LINE_WIDTH, containerWidth);
  const targetWidth = Math.min(KARAOKE_TARGET_LINE_WIDTH, maxWidth);

  const rawLines = tokenGroups
    .flatMap((tokens) =>
      breakTokens(tokens, measure, targetWidth, maxWidth),
    )
    .map((words) => buildRawLine(words, measure, measuringFont, letterSpacing));

  if (rawLines.length === 0) {
    return [];
  }

  const totalWeight = rawLines.reduce((sum, line) => {
    return sum + Math.max(1, line.text.length);
  }, 0);

  let weightCursor = 0;

  return rawLines.map((line, index) => {
    const weight = Math.max(1, line.text.length);
    const startProgress = weightCursor / totalWeight;
    weightCursor += weight;
    const endProgress = weightCursor / totalWeight;

    const contentHeight = metrics.descent - metrics.ascent;

    const fitScale = line.width > maxWidth ? Math.max(0, maxWidth / line.width) : 1;

    return {
      index,
      text: line.text,
      words: line.words,
      glyphs: line.glyphs,
      width: line.width,
      height: resolved.lineHeight,
      baseline: (resolved.lineHeight - contentHeight) / 2 - metrics.ascent,
      weight,
      startProgress,
      endProgress,
      fitScale,
    };
  });
}
