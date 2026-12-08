import { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { verticalScale } from "@/constants/scaling";

import {
  COLORS,
  RECORD_BUTTON_SIZE,
  RECORD_DOT_SIZE,
} from "./constants";

interface RecordButtonProps {
  onPress: () => void;
}

function RecordButtonImpl({ onPress }: RecordButtonProps) {
  return (
    <Pressable
      accessibilityLabel="Start recording"
      accessibilityRole="button"
      hitSlop={verticalScale(6)}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <View style={styles.dot} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: COLORS.recordRed,
    borderRadius: RECORD_BUTTON_SIZE / 2,
    height: RECORD_BUTTON_SIZE,
    justifyContent: "center",
    width: RECORD_BUTTON_SIZE,
  },
  pressed: {
    opacity: 0.75,
  },
  dot: {
    backgroundColor: COLORS.recordDot,
    borderRadius: RECORD_DOT_SIZE / 2,
    height: RECORD_DOT_SIZE,
    width: RECORD_DOT_SIZE,
  },
});

const RecordButton = memo(RecordButtonImpl);
RecordButton.displayName = "RecordButton";

export { RecordButton };
