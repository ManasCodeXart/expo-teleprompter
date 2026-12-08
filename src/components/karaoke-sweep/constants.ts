import { verticalScale } from "@/constants/scaling";
import type { WithSpringConfig } from "react-native-reanimated";
import type { ResolvedStyleConfig, StyleConfig } from "./types";

export const DEFAULT_FONT_SIZE = verticalScale(26);
export const DEFAULT_LINE_HEIGHT = verticalScale(40);
export const DEFAULT_FEATHER_GAP = verticalScale(36);
export const DEFAULT_LETTER_SPACING = 0;

export const DEFAULT_FONT_FAMILY = "sans-serif";
export const DEFAULT_FONT_WEIGHT = "400" as const;
export const DEFAULT_FONT_STYLE = "normal" as const;

export const KARAOKE_FONT_FAMILY = "SpaceGroteskSemiBold";
export const KARAOKE_FONT_WEIGHT = "600" as const;

export const DEFAULT_BASE_COLOR = "rgba(255,255,255,0.28)";
export const DEFAULT_HIGHLIGHT_COLOR = "#FFFFFF";
export const DEFAULT_TEXT_ALIGN = "left" as const;

export const DEFAULT_PADDING_HORIZONTAL = verticalScale(20);
export const DEFAULT_PADDING_VERTICAL = verticalScale(28);

export const KARAOKE_TARGET_LINE_WIDTH = verticalScale(315);
export const KARAOKE_MAX_LINE_WIDTH = verticalScale(345);

export const KARAOKE_SENTENCE_BREAK_RATIO = 0.55;
export const KARAOKE_SHORT_FINAL_LINE_RATIO = 0.5;

export const KARAOKE_LINE_COST_SCALE = 100;
export const KARAOKE_SENTENCE_BREAK_BONUS = 20;
export const KARAOKE_CLAUSE_BREAK_BONUS = 12;
export const KARAOKE_STOP_WORD_PENALTY = 18;
export const KARAOKE_SINGLE_WORD_LINE_PENALTY = 60;
export const KARAOKE_SHORT_FINAL_LINE_PENALTY = 80;

export const KARAOKE_STOP_WORDS = [
  "a",
  "an",
  "the",
  "to",
  "of",
  "and",
  "or",
  "for",
  "in",
  "on",
  "with",
] as const;

export const KARAOKE_SLOT_OFFSET_Y = -verticalScale(30);

export const KARAOKE_SLOT_PREVIOUS_Y =
  verticalScale(119) + KARAOKE_SLOT_OFFSET_Y;
export const KARAOKE_SLOT_ACTIVE_Y =
  verticalScale(159) + KARAOKE_SLOT_OFFSET_Y;
export const KARAOKE_SLOT_NEXT_Y =
  verticalScale(204) + KARAOKE_SLOT_OFFSET_Y;

export const KARAOKE_PREVIOUS_SCALE = 0.6;
export const KARAOKE_ACTIVE_SCALE = 1;
export const KARAOKE_NEXT_SCALE = 1;

export const KARAOKE_PREVIOUS_COLOR = "#666666";
export const KARAOKE_ACTIVE_BASE_COLOR = "#6E6E6E";
export const KARAOKE_NEXT_COLOR = "#6E6E6E";
export const KARAOKE_HIGHLIGHT_COLOR = "#FFFFFF";

export const KARAOKE_EXIT_OFFSET = verticalScale(36);
export const KARAOKE_ENTER_OFFSET = verticalScale(36);

export const KARAOKE_TRANSITION_SPRING: WithSpringConfig = {
  duration: 260,
  dampingRatio: 0.9,
  overshootClamping: true,
};

export const DEFAULT_STYLE: ResolvedStyleConfig = {
  fontSize: DEFAULT_FONT_SIZE,
  lineHeight: DEFAULT_LINE_HEIGHT,
  letterSpacing: DEFAULT_LETTER_SPACING,
  fontFamily: KARAOKE_FONT_FAMILY,
  fontWeight: KARAOKE_FONT_WEIGHT,
  fontStyle: DEFAULT_FONT_STYLE,
  baseColor: DEFAULT_BASE_COLOR,
  highlightColor: DEFAULT_HIGHLIGHT_COLOR,
  featherGap: DEFAULT_FEATHER_GAP,
  textAlign: DEFAULT_TEXT_ALIGN,
};

export function resolveStyleConfig(style?: StyleConfig): ResolvedStyleConfig {
  if (!style) {
    return DEFAULT_STYLE;
  }

  return {
    fontSize: style.fontSize ?? DEFAULT_STYLE.fontSize,
    lineHeight: style.lineHeight ?? DEFAULT_STYLE.lineHeight,
    letterSpacing: style.letterSpacing ?? DEFAULT_STYLE.letterSpacing,
    fontFamily: style.fontFamily ?? DEFAULT_STYLE.fontFamily,
    fontWeight: style.fontWeight ?? DEFAULT_STYLE.fontWeight,
    fontStyle: style.fontStyle ?? DEFAULT_STYLE.fontStyle,
    baseColor: style.baseColor ?? DEFAULT_STYLE.baseColor,
    highlightColor: style.highlightColor ?? DEFAULT_STYLE.highlightColor,
    featherGap: style.featherGap ?? DEFAULT_STYLE.featherGap,
    textAlign: style.textAlign ?? DEFAULT_STYLE.textAlign,
  };
}
