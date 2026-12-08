import type { RNFontSlant, RNFontWeight } from "@shopify/react-native-skia";
import type { StyleProp, ViewStyle } from "react-native";
import type { SharedValue } from "react-native-reanimated";

export interface WordChunk {
  text: string;
  startIndex: number;
  endIndex: number;
  width: number;
  weight: number;
  continuesWord: boolean;
  startProgress: number;
  endProgress: number;
}

export interface LineLayout {
  index: number;
  text: string;
  words: WordChunk[];
  glyphs: PositionedGlyph[];
  width: number;
  height: number;
  baseline: number;
  weight: number;
  startProgress: number;
  endProgress: number;
  fitScale: number;
}

export type TextAlignment = "left" | "center" | "right";

export interface PositionedGlyph {
  id: number;
  x: number;
}

export interface StyleConfig {
  fontSize?: number;
  lineHeight?: number;
  letterSpacing?: number;
  fontFamily?: string;
  fontWeight?: RNFontWeight;
  fontStyle?: RNFontSlant;
  baseColor?: string;
  highlightColor?: string;
  featherGap?: number;
  textAlign?: TextAlignment;
}

export interface ResolvedStyleConfig {
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  fontFamily: string;
  fontWeight: RNFontWeight;
  fontStyle: RNFontSlant;
  baseColor: string;
  highlightColor: string;
  featherGap: number;
  textAlign: TextAlignment;
}

export interface ExplicitWordTiming {
  durations: readonly number[];
}

export interface KaraokeSweepTextProps {
  script: string;
  progress: SharedValue<number>;
  style?: StyleConfig;
  paddingHorizontal?: number;
  wordTiming?: ExplicitWordTiming;
  paddingVertical?: number;
  containerStyle?: StyleProp<ViewStyle>;
  scrollEnabled?: boolean;
  onLinesChange?: (lines: LineLayout[]) => void;
  autoScroll?: boolean;
}
