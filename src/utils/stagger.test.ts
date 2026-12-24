import { describe, expect, it } from "vitest";
import { cardDelay, groupDelay } from "./stagger";

describe("stagger", () => {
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
