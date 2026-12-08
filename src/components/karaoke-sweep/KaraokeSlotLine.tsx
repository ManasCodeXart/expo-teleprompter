import { memo, useMemo } from "react";
import type { SkFont } from "@shopify/react-native-skia";
import { Glyphs, Group, LinearGradient, vec } from "@shopify/react-native-skia";
import type { SharedValue } from "react-native-reanimated";
import { useDerivedValue } from "react-native-reanimated";
import {
  KARAOKE_ACTIVE_BASE_COLOR,
  KARAOKE_ACTIVE_SCALE,
  KARAOKE_ENTER_OFFSET,
  KARAOKE_EXIT_OFFSET,
  KARAOKE_NEXT_COLOR,
  KARAOKE_NEXT_SCALE,
  KARAOKE_PREVIOUS_COLOR,
  KARAOKE_PREVIOUS_SCALE,
  KARAOKE_SLOT_ACTIVE_Y,
  KARAOKE_SLOT_NEXT_Y,
  KARAOKE_SLOT_PREVIOUS_Y,
} from "./constants";
import { useSweepGradient } from "./gradientShader";
import type { LineLayout, ResolvedStyleConfig } from "./types";
import { useKaraokeProgress } from "./useKaraokeProgress";

interface SlotSnapshot {
  y: number;
  scale: number;
  opacity: number;
  color: string;
  brightOpacity: number;
}

interface KaraokeSlotLineProps {
  line: LineLayout;
  paddingHorizontal: number;
  activeLine: SharedValue<number>;
  totalLines: number;
  font: SkFont;
  progress: SharedValue<number>;
  style: ResolvedStyleConfig;
}

function hiddenAt(y: number, color: string, scale: number): SlotSnapshot {
  "worklet";

  return { y, scale, opacity: 0, color, brightOpacity: 0 };
}

function snapshotFor(
  index: number,
  active: number,
  total: number,
): SlotSnapshot {
  "worklet";

  if (index < 0 || index >= total) {
    return hiddenAt(KARAOKE_SLOT_NEXT_Y, KARAOKE_NEXT_COLOR, KARAOKE_NEXT_SCALE);
  }

  if (active === 0) {
    if (index === 0) {
      return {
        y: KARAOKE_SLOT_PREVIOUS_Y,
        scale: KARAOKE_ACTIVE_SCALE,
        opacity: 1,
        color: KARAOKE_ACTIVE_BASE_COLOR,
        brightOpacity: 1,
      };
    }
    if (index === 1) {
      return {
        y: KARAOKE_SLOT_ACTIVE_Y,
        scale: KARAOKE_NEXT_SCALE,
        opacity: 1,
        color: KARAOKE_NEXT_COLOR,
        brightOpacity: 0,
      };
    }
    return hiddenAt(
      KARAOKE_SLOT_NEXT_Y + KARAOKE_ENTER_OFFSET,
      KARAOKE_NEXT_COLOR,
      KARAOKE_NEXT_SCALE,
    );
  }

  if (index === active - 1) {
    return {
      y: KARAOKE_SLOT_PREVIOUS_Y,
      scale: KARAOKE_PREVIOUS_SCALE,
      opacity: 1,
      color: KARAOKE_PREVIOUS_COLOR,
      brightOpacity: 0,
    };
  }

  if (index === active) {
    return {
      y: KARAOKE_SLOT_ACTIVE_Y,
      scale: KARAOKE_ACTIVE_SCALE,
      opacity: 1,
      color: KARAOKE_ACTIVE_BASE_COLOR,
      brightOpacity: 1,
    };
  }

  if (index === active + 1) {
    return {
      y: KARAOKE_SLOT_NEXT_Y,
      scale: KARAOKE_NEXT_SCALE,
      opacity: 1,
      color: KARAOKE_NEXT_COLOR,
      brightOpacity: 0,
    };
  }

  if (index === active - 2) {
    return hiddenAt(
      KARAOKE_SLOT_PREVIOUS_Y - KARAOKE_EXIT_OFFSET,
      KARAOKE_PREVIOUS_COLOR,
      KARAOKE_PREVIOUS_SCALE,
    );
  }

  if (index === active + 2) {
    return hiddenAt(
      KARAOKE_SLOT_NEXT_Y + KARAOKE_ENTER_OFFSET,
      KARAOKE_NEXT_COLOR,
      KARAOKE_NEXT_SCALE,
    );
  }

  return hiddenAt(KARAOKE_SLOT_NEXT_Y, KARAOKE_NEXT_COLOR, KARAOKE_NEXT_SCALE);
}

function hexToRgb(color: string): { r: number; g: number; b: number } {
  "worklet";

  if (color.charAt(0) !== "#") {
    return { r: 0, g: 0, b: 0 };
  }

  let hex = color.slice(1);
  if (hex.length === 3) {
    hex = hex.charAt(0) + hex.charAt(0) + hex.charAt(1) + hex.charAt(1) + hex.charAt(2) + hex.charAt(2);
  }

  const value = parseInt(hex, 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

function lerpColor(from: string, to: string, t: number): string {
  "worklet";

  const rawT = Math.min(1, Math.max(0, t));
  const clamped = Number.isFinite(rawT) ? rawT : 0;
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  const r = Math.round(a.r + (b.r - a.r) * clamped);
  const g = Math.round(a.g + (b.g - a.g) * clamped);
  const blue = Math.round(a.b + (b.b - a.b) * clamped);

  return `rgba(${r}, ${g}, ${blue}, 1)`;
}

function lerpSnapshot(
  from: SlotSnapshot,
  to: SlotSnapshot,
  t: number,
): SlotSnapshot {
  "worklet";

  const rawT = Math.min(1, Math.max(0, t));
  const clamped = Number.isFinite(rawT) ? rawT : 0;

  return {
    y: from.y + (to.y - from.y) * clamped,
    scale: from.scale + (to.scale - from.scale) * clamped,
    opacity: from.opacity + (to.opacity - from.opacity) * clamped,
    color: lerpColor(from.color, to.color, clamped),
    brightOpacity:
      from.brightOpacity + (to.brightOpacity - from.brightOpacity) * clamped,
  };
}

function snapshotAt(
  index: number,
  activeFloat: number,
  total: number,
): SlotSnapshot {
  "worklet";

  const base = Math.floor(activeFloat);
  const frac = activeFloat - base;
  const from = snapshotFor(index, base, total);
  const to = snapshotFor(index, base + 1, total);
  return lerpSnapshot(from, to, frac);
}

function KaraokeSlotLineImpl({
  line,
  paddingHorizontal,
  activeLine,
  totalLines,
  font,
  progress,
  style,
}: KaraokeSlotLineProps) {
  const localProgress = useKaraokeProgress(progress, line);
  const gradient = useSweepGradient(
    localProgress,
    line.width,
    style.featherGap,
    style.highlightColor,
  );

  const index = line.index;
  const halfLine = line.height / 2;
  const fitScale = line.fitScale;
  const glyphs = useMemo(
    () =>
      line.glyphs.map((glyph) => ({
        id: glyph.id,
        pos: vec(glyph.x, 0),
      })),
    [line.glyphs],
  );

  const snapshot = useDerivedValue(() => {
    "worklet";

    return snapshotAt(index, activeLine.value, totalLines);
  });

  const opacity = useDerivedValue(() => {
    "worklet";

    return snapshot.value.opacity;
  });

  const brightOpacity = useDerivedValue(() => {
    "worklet";

    return snapshot.value.brightOpacity;
  });

  const color = useDerivedValue(() => {
    "worklet";

    return snapshot.value.color;
  });

  const transform = useDerivedValue(() => {
    "worklet";

    const snap = snapshot.value;
    const scale = snap.scale * fitScale;

    return [
      { translateX: paddingHorizontal },
      { translateY: snap.y - halfLine },
      { scale },
    ];
  });

  const origin = vec(0, halfLine);

  return (
    <Group transform={transform} origin={origin} opacity={opacity}>
      <Glyphs
        x={0}
        y={line.baseline}
        font={font}
        glyphs={glyphs}
        color={color}
      />

      <Group opacity={brightOpacity}>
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
    </Group>
  );
}

export const KaraokeSlotLine = memo(KaraokeSlotLineImpl);
KaraokeSlotLine.displayName = "KaraokeSlotLine";
