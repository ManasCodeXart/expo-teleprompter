import {
  Easing,
  type EasingFunctionFactory,
  type WithSpringConfig,
} from "react-native-reanimated";

import { verticalScale } from "@/constants/scaling";

export const MORPH_EASING: EasingFunctionFactory = Easing.bezier(
  0.22,
  1,
  0.36,
  1,
);

export const MORPH_FADE_DURATION = 220;

export const MORPH_DURATION = 460;

export const MORPH_SLIDE_DISTANCE = verticalScale(36);

export const MORPH_SPRING = { damping: 26, mass: 1, stiffness: 200 } as const;

export const MORPH_COLLAPSED = "collapsed";

export const MORPH_SPRING_CONTENT: WithSpringConfig = {
  duration: 180,
  dampingRatio: 0.9,
};

export const MORPH_SPRING_PRESENCE: WithSpringConfig = {
  duration: 170,
  dampingRatio: 0.85,
};

export const MORPH_SPRING_PRESENCE_EXIT: WithSpringConfig = {
  duration: 110,
  dampingRatio: 1,
  overshootClamping: true,
};

export const MORPH_SPRING_REVEAL: WithSpringConfig = {
  duration: 190,
  dampingRatio: 0.9,
};
