import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Canvas, Skia, useTypeface } from "@shopify/react-native-skia";
import { ScrollView, StyleSheet, View } from "react-native";
import type { LayoutChangeEvent } from "react-native";
import Animated, {
  cancelAnimation,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { isLoading as fontIsLoading } from "expo-font";
import { KaraokeLine } from "./KaraokeLine";
import { KaraokeSlotLine } from "./KaraokeSlotLine";
import {
  DEFAULT_PADDING_HORIZONTAL,
  DEFAULT_PADDING_VERTICAL,
  KARAOKE_FONT_FAMILY,
  KARAOKE_SLOT_NEXT_Y,
  KARAOKE_TRANSITION_SPRING,
  resolveStyleConfig,
} from "./constants";
import {
  createFont,
  hasUsableTypeface,
  resolveFontFamily,
  textLayout,
} from "./textLayout";
import type { KaraokeSweepTextProps } from "./types";

function activeLineIndex(progress: number, lineStarts: number[]): number {
  "worklet";

  const p = Math.min(1, Math.max(0, progress));
  let active = 0;
  for (let index = 0; index < lineStarts.length; index += 1) {
    if (p >= lineStarts[index]) {
      active = index;
    }
  }
  return active;
}

const ACTIVE_EPSILON = 0.0001;

const KARAOKE_FONT_SOURCE = require("../../../assets/fonts/SpaceGrotesk-SemiBold.ttf");

function KaraokeSweepTextImpl({
  script,
  progress,
  style,
  paddingHorizontal = DEFAULT_PADDING_HORIZONTAL,
  paddingVertical = DEFAULT_PADDING_VERTICAL,
  containerStyle,
  scrollEnabled = true,
  autoScroll = false,
  onLinesChange,
}: KaraokeSweepTextProps) {
  const [containerWidth, setContainerWidth] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);
  const resolvedStyle = useMemo(() => resolveStyleConfig(style), [style]);

  const karaokeTypeface = useTypeface(KARAOKE_FONT_SOURCE);
  const useKaraokeTypeface = resolvedStyle.fontFamily === KARAOKE_FONT_FAMILY;
  const font = useMemo(() => {
    if (useKaraokeTypeface) {
      return karaokeTypeface
        ? Skia.Font(karaokeTypeface, resolvedStyle.fontSize)
        : null;
    }
    return createFont(resolvedStyle);
  }, [resolvedStyle, karaokeTypeface, useKaraokeTypeface]);
  const fontFamily = useMemo(
    () => resolveFontFamily(resolvedStyle.fontFamily),
    [resolvedStyle.fontFamily],
  );
  const [fontReady, setFontReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const check = () => {
      if (cancelled) return;
      setFontReady(
        font !== null &&
          hasUsableTypeface(font) &&
          (useKaraokeTypeface || !fontIsLoading(fontFamily)),
      );
    };

    check();
    const frame = requestAnimationFrame(check);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [font, fontFamily, useKaraokeTypeface]);

  const contentWidth = Math.max(0, containerWidth - paddingHorizontal * 2);

  const lines = useMemo(
    () =>
      fontReady && font !== null && contentWidth > 0
        ? textLayout(script, contentWidth, resolvedStyle, font)
        : [],
    [script, contentWidth, resolvedStyle, font, fontReady],
  );

  useEffect(() => {
    onLinesChange?.(lines);
  }, [lines, onLinesChange]);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    const nextHeight = event.nativeEvent.layout.height;
    setContainerWidth((current) =>
      Math.abs(current - nextWidth) < 0.5 ? current : nextWidth,
    );
    setContainerHeight((current) =>
      Math.abs(current - nextHeight) < 0.5 ? current : nextHeight,
    );
  }, []);

  const lineHeight = resolvedStyle.lineHeight;

  const activeLine = useSharedValue(0);
  const lineStarts = useMemo(() => lines.map((line) => line.startProgress), [lines]);

  const [visibleLineIndex, setVisibleLineIndex] = useState(0);

  const hasMounted = useSharedValue(false);
  const hasChangedSinceMount = useSharedValue(false);
  const lastActiveLine = useSharedValue(0);

  const activeLineIndexValue = useDerivedValue(() => {
    "worklet";

    return activeLineIndex(progress.value, lineStarts);
  });

  useAnimatedReaction(
    () => lineStarts.join(","),
    (starts) => {
      void starts;
      const current = activeLineIndexValue.value;
      runOnJS(setVisibleLineIndex)(current);
      if (current === lastActiveLine.value) {
        return;
      }
      cancelAnimation(activeLine);
      activeLine.set(current);
      lastActiveLine.set(current);
    },
  );

  useAnimatedReaction(
    () => activeLineIndexValue.value,
    (currentActive) => {
      if (!hasMounted.value) {
        hasMounted.set(true);
        lastActiveLine.set(currentActive);
        runOnJS(setVisibleLineIndex)(currentActive);
        return;
      }

      if (currentActive === lastActiveLine.value) {
        return;
      }
      lastActiveLine.set(currentActive);
      hasChangedSinceMount.set(true);
      runOnJS(setVisibleLineIndex)(currentActive);

      if (currentActive <= activeLine.value + ACTIVE_EPSILON) {
        return;
      }

      cancelAnimation(activeLine);
      activeLine.set(withSpring(currentActive, KARAOKE_TRANSITION_SPRING));
    },
  );

  const scrollY = useDerivedValue(() => {
    "worklet";

    if (!autoScroll || lines.length === 0 || containerHeight <= 0) {
      return 0;
    }

    const active = activeLineIndexValue.value;
    const activeTop = active * lineHeight;
    const viewport = Math.max(0, containerHeight - paddingVertical * 2);
    const canvasHeight = lines.length * lineHeight;
    const maxScroll = Math.max(0, canvasHeight - viewport);

    return Math.min(maxScroll, Math.max(0, activeTop));
  });

  const scrollStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -scrollY.value }],
  }));

  const hasContent = contentWidth > 0 && lines.length > 0;
  const canvasHeight = lines.length * lineHeight;

  const windowCenter =
    lines.length === 0 ? 0 : Math.min(visibleLineIndex, lines.length - 1);
  const visibleLines = lines.slice(
    Math.max(0, windowCenter - 2),
    Math.min(lines.length, windowCenter + 3),
  );

  if (autoScroll) {
    return (
      <View style={[styles.root, containerStyle]} onLayout={onLayout}>
        {hasContent && font ? (
          <Canvas
            style={{
              width: containerWidth,
              height:
                containerHeight > 0
                  ? containerHeight
                  : KARAOKE_SLOT_NEXT_Y + lineHeight,
            }}
          >
            {visibleLines.map((line) => (
              <KaraokeSlotLine
                key={`${line.index}-${line.text}`}
                activeLine={activeLine}
                font={font}
                line={line}
                paddingHorizontal={paddingHorizontal}
                progress={progress}
                style={resolvedStyle}
                totalLines={lines.length}
              />
            ))}
          </Canvas>
        ) : null}
      </View>
    );
  }

  return (
    <View style={[styles.root, containerStyle]} onLayout={onLayout}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal, paddingVertical },
        ]}
        scrollEnabled={scrollEnabled}
        showsVerticalScrollIndicator={false}
      >
        {hasContent && font ? (
          <Animated.View style={scrollStyle}>
            <Canvas style={{ width: contentWidth, height: canvasHeight }}>
              {lines.map((line) => (
                <KaraokeLine
                  key={`${line.index}-${line.text}`}
                  line={line}
                  top={line.index * lineHeight}
                  containerWidth={contentWidth}
                  font={font}
                  progress={progress}
                  style={resolvedStyle}
                />
              ))}
            </Canvas>
          </Animated.View>
        ) : null}
      </ScrollView>
    </View>
  );
}

export const KaraokeSweepText = memo(KaraokeSweepTextImpl);
KaraokeSweepText.displayName = "KaraokeSweepText";

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
});
