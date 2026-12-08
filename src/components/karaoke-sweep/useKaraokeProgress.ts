import { useDerivedValue } from "react-native-reanimated";
import type { DerivedValue, SharedValue } from "react-native-reanimated";
import type { LineLayout } from "./types";

function resolveWindow(
  progress: number,
  startProgress: number,
  endProgress: number,
): number {
  "worklet";

  if (endProgress <= startProgress) {
    return progress >= endProgress ? 1 : 0;
  }

  if (progress <= startProgress) {
    return 0;
  }

  if (progress >= endProgress) {
    return 1;
  }

  return (progress - startProgress) / (endProgress - startProgress);
}

export function resolveLineLocalProgress(
  progress: number,
  line: LineLayout,
): number {
  "worklet";

  return resolveWindow(progress, line.startProgress, line.endProgress);
}

export function useKaraokeProgress(
  progress: SharedValue<number>,
  line: LineLayout,
): DerivedValue<number> {
  const { startProgress, endProgress } = line;

  return useDerivedValue(() =>
    resolveWindow(progress.value, startProgress, endProgress),
  );
}
