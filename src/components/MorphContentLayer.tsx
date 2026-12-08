import { memo, type ReactNode } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";

import type { MorphMeasure } from "../morph/morphTypes";

interface MorphContentLayerProps {
  active: boolean;
  children: ReactNode;
  contentKey: string;
  onMeasure: MorphMeasure;
}

const MorphContentLayer = memo(
  ({ active, children, contentKey, onMeasure }: MorphContentLayerProps) => (
    <View
      accessibilityElementsHidden={!active}
      importantForAccessibility={active ? "auto" : "no-hide-descendants"}
      pointerEvents={active ? "auto" : "none"}
      style={styles.layer}
    >
      <View
        onLayout={(event: LayoutChangeEvent) => {
          const { width, height } = event.nativeEvent.layout;
          onMeasure(contentKey, Math.ceil(width), Math.ceil(height));
        }}
      >
        {children}
      </View>
    </View>
  ),
);

MorphContentLayer.displayName = "MorphContentLayer";

const styles = StyleSheet.create({
  layer: {
    left: 0,
    position: "absolute",
    top: 0,
  },
});

export { MorphContentLayer };
