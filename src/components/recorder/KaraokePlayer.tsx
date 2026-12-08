import { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  cancelAnimation,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import {
  KaraokeSweepText,
  scriptToKaraokeTiming,
  totalLineWeight,
  type LineLayout,
  type StyleConfig,
} from "@/components/karaoke-sweep";
import { MORPH_SPRING_REVEAL } from "@/morph/morph";

import {
  DEFAULT_SPEED,
  KARAOKE_CARD_OFFSET_Y,
  KARAOKE_FONT_SIZE,
  KARAOKE_LETTER_SPACING,
  KARAOKE_LINE_HEIGHT,
  RECORDING_STATUS_PADDING_HORIZONTAL,
  RECORD_COMPLETE_HOLD_MS,
  RECORD_CONTENT_RISE,
  RECORD_CONTENT_SCALE_FROM,
} from "./constants";
import { RecordingStatusBar } from "./RecordingStatusBar";
import { useRecordingClock } from "./useRecordingClock";

const KARAOKE_STYLE: StyleConfig = {
  fontSize: KARAOKE_FONT_SIZE,
  lineHeight: KARAOKE_LINE_HEIGHT,
  letterSpacing: KARAOKE_LETTER_SPACING,
};

interface KaraokePlayerProps {
  script: string;
  active?: boolean;
  onComplete?: () => void;
}

function KaraokePlayer({
  script,
  active = true,
  onComplete,
}: KaraokePlayerProps) {
  const [ready, setReady] = useState(false);

  const { formattedElapsed, estimatedTotalDurationMs, progress } =
    useRecordingClock(DEFAULT_SPEED, active && ready);

  const timing = useMemo(() => scriptToKaraokeTiming(script), [script]);

  const reveal = useSharedValue(0);

  useEffect(() => {
    if (!active || !ready) return;
    reveal.set(withSpring(1, MORPH_SPRING_REVEAL));
    return () => {
      cancelAnimation(reveal);
    };
  }, [active, ready, reveal]);

  const revealStyle = useAnimatedStyle(() => {
    const p = reveal.value;
    return {
      opacity: Math.min(1, Math.max(0, p)),
      transform: [
        { translateY: (1 - p) * RECORD_CONTENT_RISE },
        {
          scale:
            RECORD_CONTENT_SCALE_FROM +
            (1 - RECORD_CONTENT_SCALE_FROM) * p,
        },
      ],
    };
  });

  const handleComplete = useCallback(() => {
    onComplete?.();
  }, [onComplete]);

  const completeHold = useSharedValue(0);

  useEffect(() => {
    return () => {
      cancelAnimation(completeHold);
    };
  }, [completeHold]);

  useAnimatedReaction(
    () =>
      active && estimatedTotalDurationMs.value > 0 && progress.value >= 1,
    (done, previous) => {
      if (done && !previous) {
        completeHold.set(
          withTiming(
            1,
            { duration: RECORD_COMPLETE_HOLD_MS },
            (finished) => {
              if (finished) runOnJS(handleComplete)();
            },
          ),
        );
      }
    },
  );

  const handleLinesChange = useCallback(
    (lines: LineLayout[]) => {
      const totalWeight = totalLineWeight(lines);
      if (totalWeight <= 0) {
        estimatedTotalDurationMs.set(0);
        return;
      }

      const totalMs = lines.reduce(
        (sum, line) =>
          sum + (line.weight / totalWeight) * timing.totalDurationMs,
        0,
      );
      estimatedTotalDurationMs.set(totalMs);
      if (totalMs > 0) {
        setReady(true);
      }
    },
    [estimatedTotalDurationMs, timing.totalDurationMs],
  );

  return (
    <Animated.View pointerEvents="none" style={[styles.root, revealStyle]}>
      <KaraokeSweepText
        autoScroll
        containerStyle={styles.karaoke}
        onLinesChange={handleLinesChange}
        paddingHorizontal={RECORDING_STATUS_PADDING_HORIZONTAL}
        paddingVertical={0}
        progress={progress}
        scrollEnabled={false}
        script={script}
        style={KARAOKE_STYLE}
      />

      <RecordingStatusBar
        formattedElapsed={formattedElapsed}
        speed={DEFAULT_SPEED}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    bottom: 0,
    left: 0,
    overflow: "hidden",
    position: "absolute",
    right: 0,
    top: 0,
  },
  karaoke: {
    overflow: "hidden",
    transform: [{ translateY: KARAOKE_CARD_OFFSET_Y }],
  },
});

export { KaraokePlayer };
