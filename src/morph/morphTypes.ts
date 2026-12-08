import type { EasingFunctionFactory } from "react-native-reanimated";

export interface MorphSize {
  readonly w: number;
  readonly h: number;
}

export type MorphSizeMap = Record<string, MorphSize>;

export type MorphMeasure = (key: string, w: number, h: number) => void;

export type MorphMode = "stack" | "replace";

export interface UseMorphBoxOptions {
  activeKey: string | null;
  sizes: MorphSizeMap;
  collapsedSize: MorphSize;
  mode?: MorphMode;
  minWidth?: number;
  duration?: number;
  easing?: EasingFunctionFactory;
  onCollapseComplete?: () => void;
  onExpandComplete?: () => void;
  seedOpen?: boolean;
}
