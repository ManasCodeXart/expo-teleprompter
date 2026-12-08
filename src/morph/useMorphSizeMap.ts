import { useCallback, useState } from "react";

import type { MorphMeasure, MorphSizeMap } from "./morphTypes";

function useMorphSizeMap() {
  const [sizes, setSizes] = useState<MorphSizeMap>({});

  const measure = useCallback<MorphMeasure>((key, w, h) => {
    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return;
    setSizes((current) => {
      const existing = current[key];
      if (existing?.w === w && existing.h === h) return current;
      return { ...current, [key]: { w, h } };
    });
  }, []);

  return { measure, sizes };
}

export { useMorphSizeMap };
