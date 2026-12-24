import { describe, expect, it } from "vitest";
import { DURATION, STAGGER, staggerDelay } from "./motion";

describe("motion scale", () => {
  it("keeps every duration in the 0.2-0.8 s range", () => {
    for (const d of Object.values(DURATION)) {
      expect(d).toBeGreaterThanOrEqual(0.2);
      expect(d).toBeLessThanOrEqual(0.8);
    }
  });

  it("staggers the first items and stops growing, so long lists never lag", () => {
    expect(staggerDelay(0)).toBe(0);
    expect(staggerDelay(2)).toBeCloseTo(2 * STAGGER.step);
    const cap = staggerDelay(STAGGER.maxItems - 1);
    expect(staggerDelay(700)).toBe(cap);
    expect(cap).toBeLessThan(0.3);
    expect(staggerDelay(-3)).toBe(0);
  });
});
