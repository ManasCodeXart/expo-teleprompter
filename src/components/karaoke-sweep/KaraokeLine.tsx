import { memo, useMemo } from "react";
import type { SkFont } from "@shopify/react-native-skia";
import { Glyphs, Group, LinearGradient, vec } from "@shopify/react-native-skia";
import type { SharedValue } from "react-native-reanimated";
import { useSweepGradient } from "./gradientShader";
import type { LineLayout, ResolvedStyleConfig } from "./types";
import { useKaraokeProgress } from "./useKaraokeProgress";

interface KaraokeLineProps {
  line: LineLayout;
  top: number;
  containerWidth: number;
  font: SkFont;
  progress: SharedValue<number>;
  style: ResolvedStyleConfig;
}

function KaraokeLineImpl({
  line,
  top,
  containerWidth,
  font,
  progress,
  style,
}: KaraokeLineProps) {
  const localProgress = useKaraokeProgress(progress, line);

  const gradient = useSweepGradient(
    localProgress,
    line.width,
    style.featherGap,
    style.highlightColor,
  );

  const x =
    style.textAlign === "center"
      ? Math.max(0, (containerWidth - line.width) / 2)
      : style.textAlign === "right"
        ? Math.max(0, containerWidth - line.width)
        : 0;

  const fitScale = line.fitScale ?? 1;
  const halfLine = line.height / 2;
  const glyphs = useMemo(
    () =>
      line.glyphs.map((glyph) => ({
        id: glyph.id,
        pos: vec(glyph.x, 0),
      })),
    [line.glyphs],
  );

  return (
    <Group
      transform={[
        { translateX: x },
        { translateY: top },
        { scale: fitScale },
      ]}
      origin={vec(0, halfLine)}
    >
      <Glyphs
        x={0}
        y={line.baseline}
        font={font}
        glyphs={glyphs}
        color={style.baseColor}
      />

      <Glyphs x={0} y={line.baseline} font={font} glyphs={glyphs}>
        <LinearGradient
          start={gradient.start}
          end={gradient.end}
          colors={gradient.colors}
          positions={gradient.positions}
          transform={gradient.transform}
        />
      </Glyphs>
    </Group>
  );
}

export const KaraokeLine = memo(KaraokeLineImpl);
KaraokeLine.displayName = "KaraokeLine";
