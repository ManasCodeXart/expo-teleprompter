import { RecorderTrigger } from "@/components/recorder/RecorderTrigger";
import { verticalScale } from "@/constants/scaling";
import {
  MORPH_EASING,
  MORPH_FADE_DURATION,
  MORPH_SPRING_CONTENT,
  MORPH_SPRING_PRESENCE,
  MORPH_SPRING_PRESENCE_EXIT,
} from "@/morph/morph";
import { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function IndexScreen() {
  const insets = useSafeAreaInsets();
  const [recorderVisible, setRecorderVisible] = useState(false);
  const [recorderExpanded, setRecorderExpanded] = useState(false);
  const [runId, setRunId] = useState(0);

  const buttonOpacity = useSharedValue(1);
  const buttonScale = useSharedValue(1);
  const buttonLift = useSharedValue(0);
  const buttonPress = useSharedValue(1);

  useEffect(() => {
    buttonOpacity.set(
      withTiming(recorderVisible ? 0 : 1, {
        duration: recorderVisible ? MORPH_FADE_DURATION - 70 : MORPH_FADE_DURATION,
        easing: MORPH_EASING,
      }),
    );
    buttonScale.set(
      withSpring(
        recorderVisible ? 0.92 : 1,
        recorderVisible
          ? MORPH_SPRING_PRESENCE_EXIT
          : MORPH_SPRING_PRESENCE,
      ),
    );
    buttonLift.set(
      withSpring(
        recorderVisible ? verticalScale(10) : 0,
        recorderVisible
          ? MORPH_SPRING_PRESENCE_EXIT
          : MORPH_SPRING_PRESENCE,
      ),
    );
    buttonPress.set(withSpring(1, MORPH_SPRING_CONTENT));
  }, [buttonLift, buttonOpacity, buttonPress, buttonScale, recorderVisible]);

  const buttonStyle = useAnimatedStyle(() => ({
    opacity: buttonOpacity.value,
    transform: [
      { translateY: buttonLift.value },
      { scale: buttonScale.value * buttonPress.value },
    ],
  }));

  const showRecorder = useCallback(() => {
    setRecorderExpanded(false);
    setRunId((id) => id + 1);
    setRecorderVisible(true);
  }, []);

  const handleEntered = useCallback(() => {
    setRecorderExpanded(true);
  }, []);

  const handleHidden = useCallback(() => {
    setRecorderExpanded(false);
    setRecorderVisible(false);
  }, []);

  return (
    <View style={styles.screen}>
      <View
        pointerEvents="box-none"
        style={[styles.buttonWrap, { bottom: insets.bottom + verticalScale(30) }]}
      >
        <Animated.View
          accessibilityElementsHidden={recorderVisible}
          importantForAccessibility={recorderVisible ? "no-hide-descendants" : "auto"}
          pointerEvents={recorderVisible ? "none" : "auto"}
          style={buttonStyle}
        >
          <Pressable
            accessibilityLabel="Teleprompter"
            accessibilityRole="button"
            onPress={showRecorder}
            onPressIn={() => {
              buttonPress.set(withSpring(0.96, MORPH_SPRING_CONTENT));
            }}
            onPressOut={() => {
              buttonPress.set(withSpring(1, MORPH_SPRING_CONTENT));
            }}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.buttonLabel}>Teleprompter</Text>
          </Pressable>
        </Animated.View>
      </View>

      {recorderVisible ? (
        <RecorderTrigger
          key={runId}
          expanded={recorderExpanded}
          onEntered={handleEntered}
          onExpandedChange={setRecorderExpanded}
          onHidden={handleHidden}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: "#2c2c2c",
    flex: 1,
  },
  buttonWrap: {
    alignItems: "center",
    left: 0,
    position: "absolute",
    right: 0,
  },
  button: {
    alignItems: "center",
    backgroundColor: "#181818",
    borderRadius: verticalScale(46),
    boxShadow: "#00000046",
    height: verticalScale(65),
    justifyContent: "center",
    paddingHorizontal: verticalScale(24),
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: verticalScale(6) },
    shadowOpacity: 0.25,
    shadowRadius: verticalScale(12),
    width: verticalScale(200),
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonLabel: {
    color: "#FFFFFF",
    fontFamily: "SpaceGroteskSemiBold",
    fontSize: verticalScale(15),
  },
});
