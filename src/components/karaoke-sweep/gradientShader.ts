import type { SkPoint, Transforms3d } from "@shopify/react-native-skia";
import { vec } from "@shopify/react-native-skia";
import { useMemo } from "react";
import type { DerivedValue, SharedValue } from "react-native-reanimated";
import { useDerivedValue } from "react-native-reanimated";

const TRANSPARENT_WHITE = "rgba(250, 250, 250, 0)";

export interface SweepGradientGeometry {
  start: SkPoint;
  end: SkPoint;
  colors: string[];
  positions: number[];
  width: number;
  featherGap: number;
  transform: DerivedValue<Transforms3d>;
}

export function updateTransform(
  progress: number,
  width: number,
  featherGap: number,
): Transforms3d {
  "worklet";

  const clamped = Math.min(1, Math.max(0, progress));
  const distance = width + featherGap;

  return [{ translateX: -width + clamped * distance }];
}

export function useSweepGradient(
  localProgress: SharedValue<number>,
  width: number,
  featherGap: number,
  highlightColor: string,
): SweepGradientGeometry {
  const safeWidth = Math.max(1, width);
  const safeFeather = Math.max(0, featherGap);
  const featherStop = Math.min(1, Math.max(0, 1 - safeFeather / safeWidth));

  const geometry = useMemo(
    () => ({
      start: vec(0, 0),
      end: vec(safeWidth, 0),
      colors: [highlightColor, highlightColor, TRANSPARENT_WHITE],
      positions: [0, featherStop, 1],
    }),
    [safeWidth, featherStop, highlightColor],
  );

  const transform = useDerivedValue(() =>
    updateTransform(localProgress.value, safeWidth, safeFeather),
  );

  return {
    ...geometry,
    width: safeWidth,
    featherGap: safeFeather,
    transform,
  };
}
