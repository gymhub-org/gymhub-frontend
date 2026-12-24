import { describe, expect, it } from "vitest";
import {
  DURATION,
  STAGGER,
  cardDelay,
  groupDelay,
  staggerDelay,
} from "./motion";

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

describe("exercise list stagger", () => {
  it("staggers the first groups and cards", () => {
    expect(groupDelay(0)).toBe(0);
    expect(groupDelay(2)).toBeCloseTo(0.1);
    expect(cardDelay(0, 3)).toBeCloseTo(0.06);
  });

  it("caps the delay however many groups and cards there are", () => {
    expect(groupDelay(500)).toBeLessThanOrEqual(0.25);
    expect(cardDelay(500, 700)).toBeLessThanOrEqual(0.5);
    expect(cardDelay(30, 699)).toBe(cardDelay(40, 12));
  });

  it("does not delay anything under reduced motion", () => {
    expect(groupDelay(4, true)).toBe(0);
    expect(cardDelay(4, 9, true)).toBe(0);
  });
});
