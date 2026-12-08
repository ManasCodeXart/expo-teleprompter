import { useCallback, useEffect, useState } from "react";
import {
  useFrameCallback,
  useSharedValue,
  type FrameInfo,
  type SharedValue,
} from "react-native-reanimated";

import { DEFAULT_SPEED } from "./constants";

const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const REC_TICK_MS = 1000;

function padTwo(value: number): string {
  return value < 10 ? `0${value}` : `${value}`;
}

export function formatElapsedMmSs(elapsedMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / MS_PER_SECOND));
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  return `${padTwo(minutes)}:${padTwo(seconds)}`;
}

function clamp01(value: number): number {
  "worklet";

  return Math.min(1, Math.max(0, value));
}

export interface RecordingClock {
  recordingStartTime: SharedValue<number>;
  elapsedMs: SharedValue<number>;
  formattedElapsed: string;
  estimatedTotalDurationMs: SharedValue<number>;
  progress: SharedValue<number>;
}

export function useRecordingClock(
  speedMultiplier: number = DEFAULT_SPEED,
  running: boolean = true,
): RecordingClock {
  const recordingStartTime = useSharedValue(0);
  const frameAnchor = useSharedValue(0);
  const elapsedMs = useSharedValue(0);
  const estimatedTotalDurationMs = useSharedValue(0);
  const progress = useSharedValue(0);
  const speedShared = useSharedValue(speedMultiplier);

  const [formattedElapsed, setFormattedElapsed] = useState("00:00");

  useEffect(() => {
    speedShared.set(speedMultiplier);
  }, [speedMultiplier, speedShared]);

  useEffect(() => {
    if (!running) {
      recordingStartTime.set(0);
      frameAnchor.set(0);
      elapsedMs.set(0);
      progress.set(0);
      return;
    }

    const start = Date.now();
    recordingStartTime.set(start);
    frameAnchor.set(0);

    const tick = () => {
      setFormattedElapsed(formatElapsedMmSs(Date.now() - start));
    };

    const interval = setInterval(tick, REC_TICK_MS);
    return () => clearInterval(interval);
  }, [elapsedMs, frameAnchor, progress, recordingStartTime, running]);

  const onFrame = useCallback(
    (frameInfo: FrameInfo) => {
      "worklet";

      const start = recordingStartTime.value;
      if (start <= 0) {
        elapsedMs.set(0);
        progress.set(0);
        return;
      }

      if (frameAnchor.value <= 0) {
        frameAnchor.set(frameInfo.timestamp);
      }

      const elapsed = frameInfo.timestamp - frameAnchor.value;
      elapsedMs.set(elapsed);

      const total = estimatedTotalDurationMs.value;
      progress.set(
        total > 0 ? clamp01((elapsed * speedShared.value) / total) : 0,
      );
    },
    [
      elapsedMs,
      estimatedTotalDurationMs,
      frameAnchor,
      progress,
      recordingStartTime,
      speedShared,
    ],
  );

  const frameCallback = useFrameCallback(onFrame, false);

  useEffect(() => {
    frameCallback.setActive(running);
  }, [frameCallback, running]);

  return {
    recordingStartTime,
    elapsedMs,
    formattedElapsed,
    estimatedTotalDurationMs,
    progress,
  };
}
