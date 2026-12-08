import { useCallback, useEffect, useRef, useState } from "react";
import {
  Keyboard,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  cancelAnimation,
  Extrapolation,
  interpolate,
  interpolateColor,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { MorphContentLayer } from "@/components/MorphContentLayer";
import {
  MORPH_SPRING_PRESENCE,
  MORPH_SPRING_PRESENCE_EXIT,
} from "@/morph/morph";
import type { MorphSize } from "@/morph/morphTypes";
import { useMorphBox } from "@/morph/useMorphBox";
import { useMorphSizeMap } from "@/morph/useMorphSizeMap";

import { CopyButton } from "./CopyButton";
import { KaraokePlayer } from "./KaraokePlayer";
import { RecordButton } from "./RecordButton";
import { ScriptView } from "./ScriptView";
import {
  COLORS,
  CONTENT_SCALE_FROM,
  COPY_STAGGER_WINDOW,
  ENTRANCE_HANDOFF_AT,
  PILL_HEIGHT,
  PILL_PADDING_HORIZONTAL,
  PILL_RADIUS,
  PILL_SIDE_MARGIN,
  RECORD_CARD_COLORS,
  RECORD_CARD_FADE_DISTANCE,
  RECORD_CARD_HEIGHT,
  RECORD_HOLD_MS,
  RECORD_PILL_HEIGHT,
  RECORD_PILL_RADIUS,
  RECORD_PILL_WIDTH,
  RECORD_STAGGER_WINDOW,
  SCRIPT_CARD_HEIGHT,
  SCRIPT_CARD_MIN_SIDE_MARGIN,
  SCRIPT_CARD_RADIUS,
  SCRIPT_CARD_WIDTH,
  SCRIPT_REVEAL_RISE,
  STAGGER_RISE,
  TRIGGER_SCALE_FROM,
  TRIGGER_SIZE,
  TRIGGER_TOP_OFFSET,
} from "./constants";

const OPEN_KEY = "open";
const SCRIPT_KEY = "script";
const RECORD_KEY = "record-overlay";

type Stage =
  | "pill"
  | "script"
  | "collapsing"
  | "holding"
  | "expanding"
  | "playing";

const STAGE_PILL: Stage = "pill";

function isRecordingStage(stage: Stage): boolean {
  "worklet";

  return (
    stage === "collapsing" ||
    stage === "holding" ||
    stage === "expanding" ||
    stage === "playing"
  );
}

const COLLAPSED_SIZE: MorphSize = { h: TRIGGER_SIZE, w: TRIGGER_SIZE };
const RECORD_COLLAPSED_SIZE: MorphSize = {
  h: RECORD_PILL_HEIGHT,
  w: RECORD_PILL_WIDTH,
};

interface RecorderTriggerProps {
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onEntered?: () => void;
  onHidden: () => void;
  style?: StyleProp<ViewStyle>;
}

function RecorderTrigger({
  expanded,
  onExpandedChange,
  onEntered,
  onHidden,
  style,
}: RecorderTriggerProps) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const pillWidth = Math.max(
    TRIGGER_SIZE,
    Math.ceil(windowWidth - PILL_SIDE_MARGIN * 2),
  );
  const scriptWidth = Math.max(
    TRIGGER_SIZE,
    Math.min(
      SCRIPT_CARD_WIDTH,
      Math.ceil(windowWidth - SCRIPT_CARD_MIN_SIDE_MARGIN * 2),
    ),
  );

  const [script, setScript] = useState("");
  const [scriptFocusable, setScriptFocusable] = useState(false);
  const [stage, setStageState] = useState<Stage>(STAGE_PILL);
  const stageRef = useRef<Stage>(STAGE_PILL);
  const [recordingScript, setRecordingScript] = useState("");
  const collapsingRef = useRef(false);
  const exitingRef = useRef(false);
  const interactedRef = useRef(false);
  const enteredRef = useRef(false);
  const onEnteredRef = useRef(onEntered);

  const presence = useSharedValue(0);
  const holdProgress = useSharedValue(0);

  const setStage = useCallback((next: Stage) => {
    if (stageRef.current === next) return;
    stageRef.current = next;
    setStageState(next);
  }, []);

  useEffect(() => {
    onEnteredRef.current = onEntered;
  }, [onEntered]);

  useEffect(() => {
    presence.set(withSpring(1, MORPH_SPRING_PRESENCE));

    return () => {
      cancelAnimation(presence);
    };
  }, [presence]);

  const handleEntered = useCallback(() => {
    if (enteredRef.current) return;
    enteredRef.current = true;
    if (interactedRef.current) return;
    onEnteredRef.current?.();
  }, []);

  useAnimatedReaction(
    () => presence.value >= ENTRANCE_HANDOFF_AT,
    (reached) => {
      if (reached) runOnJS(handleEntered)();
    },
  );

  const recording = isRecordingStage(stage);
  const activeKey: string | null = !expanded
    ? null
    : stage === "collapsing" || stage === "holding"
      ? null
      : stage === "expanding" || stage === "playing"
        ? RECORD_KEY
        : stage === "script"
          ? SCRIPT_KEY
          : OPEN_KEY;
  const collapsedSize = recording ? RECORD_COLLAPSED_SIZE : COLLAPSED_SIZE;

  const { measure, sizes } = useMorphSizeMap();

  useEffect(() => {
    measure(RECORD_KEY, scriptWidth, RECORD_CARD_HEIGHT);
  }, [measure, scriptWidth]);

  const handleExitComplete = useCallback(() => {
    exitingRef.current = false;
    setStage(STAGE_PILL);
    onHidden();
  }, [onHidden, setStage]);

  const fadeOutAndExit = useCallback(() => {
    cancelAnimation(presence);
    presence.set(
      withSpring(0, MORPH_SPRING_PRESENCE_EXIT, (finished) => {
        if (finished) runOnJS(handleExitComplete)();
      }),
    );
  }, [handleExitComplete, presence]);

  const handleHoldComplete = useCallback(() => {
    if (exitingRef.current) return;
    if (stageRef.current !== "holding") return;
    setStage("expanding");
  }, [setStage]);

  const handleCollapseComplete = useCallback(() => {
    if (isRecordingStage(stageRef.current)) {
      if (exitingRef.current) {
        collapsingRef.current = false;
        fadeOutAndExit();
        return;
      }

      setStage("holding");
      holdProgress.set(0);
      holdProgress.set(
        withTiming(1, { duration: RECORD_HOLD_MS }, (finished) => {
          if (finished) runOnJS(handleHoldComplete)();
        }),
      );
      return;
    }

    if (exitingRef.current) return;
    if (!collapsingRef.current) return;

    collapsingRef.current = false;
    exitingRef.current = true;
    fadeOutAndExit();
  }, [fadeOutAndExit, handleHoldComplete, holdProgress, setStage]);

  const handleExpandComplete = useCallback(() => {
    if (exitingRef.current) return;
    if (stageRef.current !== "expanding") return;
    setStage("playing");
  }, [setStage]);

  const { boxH, boxStyle, boxW } = useMorphBox({
    activeKey,
    collapsedSize,
    mode: "replace",
    onCollapseComplete: handleCollapseComplete,
    onExpandComplete: handleExpandComplete,
    sizes,
  });

  useEffect(() => {
    return () => {
      cancelAnimation(holdProgress);
    };
  }, [holdProgress]);

  useAnimatedReaction(
    () => activeKey === SCRIPT_KEY && boxH.value >= SCRIPT_CARD_HEIGHT - 0.5,
    (settled) => {
      runOnJS(setScriptFocusable)(settled);
    },
  );

  const expand = useCallback(() => {
    collapsingRef.current = false;
    interactedRef.current = true;
    if (isRecordingStage(stageRef.current)) return;
    setStage(STAGE_PILL);

    if (exitingRef.current) {
      exitingRef.current = false;
      cancelAnimation(presence);
      presence.set(withSpring(1, MORPH_SPRING_PRESENCE));
    }

    onExpandedChange(true);
  }, [onExpandedChange, presence, setStage]);

  const dismiss = useCallback(() => {
    if (exitingRef.current) return;
    if (collapsingRef.current && !isRecordingStage(stageRef.current)) return;
    interactedRef.current = true;
    Keyboard.dismiss();
    cancelAnimation(holdProgress);

    if (isRecordingStage(stageRef.current)) {
      collapsingRef.current = true;
      exitingRef.current = true;
      if (stageRef.current === "holding") {
        fadeOutAndExit();
      } else {
        onExpandedChange(false);
      }
      return;
    }

    if (!expanded) {
      collapsingRef.current = false;
      exitingRef.current = true;
      fadeOutAndExit();
      return;
    }

    collapsingRef.current = true;
    onExpandedChange(false);
  }, [expanded, fadeOutAndExit, holdProgress, onExpandedChange]);

  const startRecording = useCallback(() => {
    if (stageRef.current !== "script") return;
    const trimmed = script.trim();
    if (trimmed.length === 0) return;
    Keyboard.dismiss();
    setRecordingScript(trimmed);
    setStage("collapsing");
  }, [script, setStage]);

  const copyStyle = useAnimatedStyle(() => {
    const reveal = interpolate(
      boxW.value,
      [TRIGGER_SIZE, pillWidth],
      [0, 1],
      Extrapolation.CLAMP,
    );
    const p = interpolate(
      reveal,
      COPY_STAGGER_WINDOW,
      [0, 1],
      Extrapolation.CLAMP,
    );

    return {
      opacity: p,
      transform: [
        { translateY: (1 - p) * STAGGER_RISE },
        { scale: CONTENT_SCALE_FROM + (1 - CONTENT_SCALE_FROM) * p },
      ],
    };
  });

  const recordStyle = useAnimatedStyle(() => {
    const reveal = interpolate(
      boxW.value,
      [TRIGGER_SIZE, pillWidth],
      [0, 1],
      Extrapolation.CLAMP,
    );
    const p = interpolate(
      reveal,
      RECORD_STAGGER_WINDOW,
      [0, 1],
      Extrapolation.CLAMP,
    );

    return {
      opacity: p,
      transform: [
        { translateY: (1 - p) * STAGGER_RISE },
        { scale: CONTENT_SCALE_FROM + (1 - CONTENT_SCALE_FROM) * p },
      ],
    };
  });

  const contentStyle = useAnimatedStyle(() => {
    const heightP = interpolate(
      boxH.value,
      [PILL_HEIGHT, SCRIPT_CARD_HEIGHT],
      [0, 1],
      Extrapolation.CLAMP,
    );

    return {
      opacity: isRecordingStage(stage)
        ? 0
        : stage === "script"
          ? interpolate(heightP, [0, 0.32], [1, 0], Extrapolation.CLAMP)
          : 1,
      transform: [{ translateY: Math.min(0, (boxH.value - PILL_HEIGHT) / 2) }],
    };
  });

  const scriptContentStyle = useAnimatedStyle(() => {
    const heightP = interpolate(
      boxH.value,
      [PILL_HEIGHT, SCRIPT_CARD_HEIGHT],
      [0, 1],
      Extrapolation.CLAMP,
    );
    const reveal = interpolate(
      heightP,
      [0.45, 0.92],
      [0, 1],
      Extrapolation.CLAMP,
    );

    return {
      opacity: !isRecordingStage(stage)
        ? reveal
        : stage === "collapsing" || stage === "holding"
          ? interpolate(
              boxH.value,
              [
                SCRIPT_CARD_HEIGHT - RECORD_CARD_FADE_DISTANCE,
                SCRIPT_CARD_HEIGHT,
              ],
              [0, 1],
              Extrapolation.CLAMP,
            )
          : 0,
      transform: [
        { translateX: (boxW.value - scriptWidth) / 2 },
        { translateY: (1 - reveal) * SCRIPT_REVEAL_RISE },
        { scale: 0.99 + 0.01 * reveal },
      ],
    };
  });

  const boxRadiusStyle = useAnimatedStyle(() => ({
    borderRadius: interpolate(
      boxH.value,
      [PILL_HEIGHT, SCRIPT_CARD_HEIGHT],
      [PILL_RADIUS, SCRIPT_CARD_RADIUS],
      Extrapolation.CLAMP,
    ),
  }));

  const recordSurfaceStyle = useAnimatedStyle(() => {
    if (!isRecordingStage(stage)) return {};

    const borderRadius = interpolate(
      boxH.value,
      [RECORD_PILL_HEIGHT, RECORD_CARD_HEIGHT],
      [RECORD_PILL_RADIUS, SCRIPT_CARD_RADIUS],
      Extrapolation.CLAMP,
    );

    if (stage !== "expanding" && stage !== "playing") {
      return { borderRadius };
    }

    return {
      backgroundColor: interpolateColor(
        boxH.value,
        [RECORD_PILL_HEIGHT, RECORD_CARD_HEIGHT],
        [COLORS.pillBackground, RECORD_CARD_COLORS.cardBackground],
      ),
      borderRadius,
    };
  });

  const presenceStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, presence.value)),
    transform: [
      {
        scale: TRIGGER_SCALE_FROM + (1 - TRIGGER_SCALE_FROM) * presence.value,
      },
    ],
  }));

  const recordContentStyle = useAnimatedStyle(() => {
    const heightP = interpolate(
      boxH.value,
      [RECORD_PILL_HEIGHT, RECORD_CARD_HEIGHT],
      [0, 1],
      Extrapolation.CLAMP,
    );

    return {
      opacity: interpolate(heightP, [0, 0.3], [0, 1], Extrapolation.CLAMP),
      transform: [{ translateX: (boxW.value - scriptWidth) / 2 }],
    };
  });

  const openScript = useCallback(() => {
    interactedRef.current = true;
    if (stageRef.current !== STAGE_PILL) return;
    setStage("script");
  }, [setStage]);

  const handleCopy = openScript;
  const handleRecord = openScript;

  return (
    <View pointerEvents="box-none" style={[styles.root, style]}>
      <Pressable
        accessibilityLabel="Close recorder controls"
        accessibilityRole="button"
        onPress={dismiss}
        pointerEvents="auto"
        style={styles.backdrop}
      />

      <Animated.View
        pointerEvents="box-none"
        style={[styles.lift, { paddingTop: insets.top + TRIGGER_TOP_OFFSET }]}
      >
        <Animated.View
          pointerEvents="auto"
          style={[
            styles.box,
            boxStyle,
            recording ? recordSurfaceStyle : boxRadiusStyle,
            presenceStyle,
          ]}
        >
          <Pressable
            accessibilityElementsHidden={expanded}
            accessibilityLabel="Open recording controls"
            accessibilityRole="button"
            accessibilityState={{ expanded }}
            importantForAccessibility={expanded ? "no-hide-descendants" : "auto"}
            onPress={expand}
            pointerEvents={expanded ? "none" : "auto"}
            style={StyleSheet.absoluteFill}
          />

          <MorphContentLayer
            active={expanded && stage === STAGE_PILL}
            contentKey={OPEN_KEY}
            onMeasure={measure}
          >
            <Animated.View style={contentStyle}>
              <View style={[styles.row, { width: pillWidth }]}>
                <Animated.View style={copyStyle}>
                  <CopyButton onPress={handleCopy} />
                </Animated.View>
                <Animated.View style={recordStyle}>
                  <RecordButton onPress={handleRecord} />
                </Animated.View>
              </View>
            </Animated.View>
          </MorphContentLayer>

          <MorphContentLayer
            active={expanded && stage === "script"}
            contentKey={SCRIPT_KEY}
            onMeasure={measure}
          >
            <Animated.View style={scriptContentStyle}>
              <ScriptView
                focusable={scriptFocusable}
                onChangeText={setScript}
                onStartRecording={startRecording}
                value={script}
                width={scriptWidth}
              />
            </Animated.View>
          </MorphContentLayer>

          {stage === "expanding" || stage === "playing" ? (
            <Animated.View
              pointerEvents="none"
              style={[styles.recordLayer, { width: scriptWidth }, recordContentStyle]}
            >
              <KaraokePlayer
                active={stage === "playing"}
                onComplete={dismiss}
                script={recordingScript}
              />
            </Animated.View>
          ) : null}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    bottom: 0,
    justifyContent: "flex-start",
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  backdrop: {
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  lift: {
    alignItems: "center",
  },
  box: {
    backgroundColor: COLORS.pillBackground,
    borderRadius: PILL_RADIUS,
    height: PILL_HEIGHT,
    overflow: "hidden",
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    height: PILL_HEIGHT,
    justifyContent: "space-between",
    paddingHorizontal: PILL_PADDING_HORIZONTAL,
  },
  recordLayer: {
    height: RECORD_CARD_HEIGHT,
    left: 0,
    position: "absolute",
    top: 0,
  },
});

export { RecorderTrigger };
