import { useMemo } from "react";
import { useReducedMotionConfig } from "framer-motion";
import { CHART_EASING, DURATION } from "../constants/motion";

/**
 * True when motion must be off. Follows `MotionConfig reducedMotion`
 * ("user" reads prefers-reduced-motion), so one switch governs framer-motion,
 * the count-up and the charts.
 */
export function useReducedMotion(): boolean {
  return useReducedMotionConfig() === true;
}

/**
 * Props for a Recharts series (Bar, Line, Area, Pie). Recharts re-animates when
 * the series `data` changes, not on a plain re-render, so keep that data
 * memoized. Reduced motion turns the animation off entirely.
 */
export function useChartAnimation() {
  const reduced = useReducedMotion();
  return useMemo(
    () => ({
      isAnimationActive: !reduced,
      animationBegin: 0,
      animationDuration: Math.round(DURATION.chart * 1000),
      animationEasing: CHART_EASING,
    }),
    [reduced],
  );
}
