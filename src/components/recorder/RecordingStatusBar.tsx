import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import {
  RECORDING_DOT_MIN_OPACITY,
  RECORDING_DOT_PULSE_MS,
  RECORDING_STATUS_COLORS,
  RECORDING_STATUS_DOT_GAP,
  RECORDING_STATUS_DOT_SIZE,
  RECORDING_STATUS_FONT_SIZE,
  RECORDING_STATUS_FONT_WEIGHT,
  RECORDING_STATUS_PADDING_HORIZONTAL,
  RECORDING_STATUS_TOP_OFFSET,
} from "./constants";

interface RecordingStatusBarProps {
  formattedElapsed: string;
  speed: number;
}

function RecordingStatusBar({
  formattedElapsed,
  speed,
}: RecordingStatusBarProps) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.set(
      withRepeat(
        withTiming(RECORDING_DOT_MIN_OPACITY, {
          duration: RECORDING_DOT_PULSE_MS,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true,
      ),
    );

    return () => {
      cancelAnimation(pulse);
    };
  }, [pulse]);

  const dotStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <View
      pointerEvents="none"
      style={[
        styles.container,
        { paddingTop: RECORDING_STATUS_TOP_OFFSET },
      ]}
    >
      <View style={styles.left}>
        <Animated.View style={[styles.dot, dotStyle]} />
        <Text allowFontScaling={false} style={styles.recLabel}>
          REC
        </Text>
        <Text allowFontScaling={false} style={styles.timer}>
          {formattedElapsed}
        </Text>
      </View>

      <Text allowFontScaling={false} style={styles.speed}>
        {`${speed}x`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    left: 0,
    paddingHorizontal: RECORDING_STATUS_PADDING_HORIZONTAL,
    position: "absolute",
    right: 0,
    top: 0,
  },
  left: {
    alignItems: "center",
    flexDirection: "row",
  },
  dot: {
    backgroundColor: RECORDING_STATUS_COLORS.dot,
    borderRadius: RECORDING_STATUS_DOT_SIZE / 2,
    height: RECORDING_STATUS_DOT_SIZE,
    marginRight: RECORDING_STATUS_DOT_GAP,
    width: RECORDING_STATUS_DOT_SIZE,
  },
  recLabel: {
    color: RECORDING_STATUS_COLORS.label,
    fontSize: RECORDING_STATUS_FONT_SIZE,
    fontWeight: RECORDING_STATUS_FONT_WEIGHT,
    letterSpacing: 0.5,
    marginRight: RECORDING_STATUS_DOT_GAP,
  },
  timer: {
    color: RECORDING_STATUS_COLORS.timer,
    fontSize: RECORDING_STATUS_FONT_SIZE,
    fontVariant: ["tabular-nums"],
    fontWeight: RECORDING_STATUS_FONT_WEIGHT,
  },
  speed: {
    color: RECORDING_STATUS_COLORS.speed,
    fontSize: RECORDING_STATUS_FONT_SIZE,
    fontVariant: ["tabular-nums"],
    fontWeight: RECORDING_STATUS_FONT_WEIGHT,
  },
});

export { RecordingStatusBar };
