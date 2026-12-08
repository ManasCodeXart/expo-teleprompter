import { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { verticalScale } from "@/constants/scaling";

import {
  COLORS,
  COPY_BUTTON_RADIUS,
  COPY_BUTTON_SIZE,
  COPY_ICON_SIZE,
  COPY_SHEET_BORDER,
  COPY_SHEET_RADIUS,
  COPY_SHEET_SIZE,
} from "./constants";

interface CopyButtonProps {
  onPress: () => void;
}

function CopyButtonImpl({ onPress }: CopyButtonProps) {
  return (
    <Pressable
      accessibilityLabel="Copy script"
      accessibilityRole="button"
      hitSlop={verticalScale(6)}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <View style={styles.icon}>
        <View style={styles.backSheet} />
        <View style={styles.frontSheet} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: COLORS.copyButtonBackground,
    borderRadius: COPY_BUTTON_RADIUS,
    height: COPY_BUTTON_SIZE,
    justifyContent: "center",
    width: COPY_BUTTON_SIZE,
  },
  pressed: {
    opacity: 0.7,
  },
  icon: {
    height: COPY_ICON_SIZE,
    width: COPY_ICON_SIZE,
  },
  backSheet: {
    borderColor: COLORS.copyIcon,
    borderRadius: COPY_SHEET_RADIUS,
    borderWidth: COPY_SHEET_BORDER,
    height: COPY_SHEET_SIZE,
    left: 0,
    position: "absolute",
    top: 0,
    width: COPY_SHEET_SIZE,
  },
  frontSheet: {
    backgroundColor: COLORS.copyIcon,
    borderColor: COLORS.copyButtonBackground,
    borderRadius: COPY_SHEET_RADIUS,
    borderWidth: COPY_SHEET_BORDER,
    bottom: 0,
    height: COPY_SHEET_SIZE,
    position: "absolute",
    right: 0,
    width: COPY_SHEET_SIZE,
  },
});

const CopyButton = memo(CopyButtonImpl);
CopyButton.displayName = "CopyButton";

export { CopyButton };
