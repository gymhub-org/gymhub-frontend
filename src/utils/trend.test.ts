import { describe, expect, it } from "vitest";
import { halfChange, pctChange, pearson } from "./trend";

describe("pctChange", () => {
  it("is null without a baseline", () => expect(pctChange(5, 0)).toBeNull());
  it("is the relative change", () => expect(pctChange(150, 100)).toBe(50));
});

describe("halfChange", () => {
  it("compares the second half with the first", () =>
    expect(halfChange([10, 10, 20, 20])).toBe(100));
  it("ignores the middle point of an odd series", () =>
    expect(halfChange([10, 10, 99, 5, 5])).toBe(-50));
  it("is null for short series", () =>
    expect(halfChange([1, 2, 3])).toBeNull());
  it("is null for a zero baseline", () =>
    expect(halfChange([0, 0, 4, 4])).toBeNull());
});

describe("pearson", () => {
  it("is 1 for a perfect positive relation", () =>
    expect(pearson([1, 2, 3, 4], [2, 4, 6, 8])).toBeCloseTo(1));
  it("is -1 for a perfect negative relation", () =>
    expect(pearson([1, 2, 3, 4], [8, 6, 4, 2])).toBeCloseTo(-1));
  it("is null for short or constant series", () => {
    expect(pearson([1, 2, 3], [1, 2, 3])).toBeNull();
    expect(pearson([1, 2, 3, 4], [5, 5, 5, 5])).toBeNull();
  });
});
