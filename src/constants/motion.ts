/**
 * The one motion scale (next to the z-index scale). Durations are in seconds,
 * as framer-motion and the Recharts props expect after conversion. Animation
 * never delays data: content is usable at once, motion only eases it in.
 */
export const DURATION = {
  /** Hover/press feedback. */
  fast: 0.2,
  /** Fades and small slides: skeleton -> content, pages, sections. */
  base: 0.35,
  /** Numbers and bars easing to their value. */
  slow: 0.6,
  /** Charts growing in. */
  chart: 0.8,
} as const;

/** Decelerating curve: quick start, soft landing. */
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** Recharts takes an easing keyword, not a bezier. */
export const CHART_EASING = "ease-out" as const;

/** Lists appear with a short stagger that stops growing after a few items. */
export const STAGGER = { step: 0.04, maxItems: 8 } as const;

/** Entry delay of the `index`-th list item; never more than ~0.28 s. */
export function staggerDelay(index: number, step: number = STAGGER.step) {
  return Math.min(Math.max(index, 0), STAGGER.maxItems - 1) * step;
}
