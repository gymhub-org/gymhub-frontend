import { describe, expect, it } from "vitest";
import { toPercentages } from "./percentages";

const sum = (values: number[]) => values.reduce((acc, v) => acc + v, 0);

describe("toPercentages", () => {
  it("adds up to 100 where independent rounding gave 99", () => {
    expect(toPercentages([1, 1, 1])).toEqual([34, 33, 33]);
  });

  it("adds up to 100 where independent rounding gave 101", () => {
    expect(toPercentages([495, 495, 10])).toEqual([50, 49, 1]);
  });

  it("gives the missing points to the largest fractions", () => {
    // 16.67 / 33.33 / 50: only the first has the fraction worth a point.
    expect(toPercentages([10, 20, 30])).toEqual([17, 33, 50]);
  });

  it("returns all zeros when there is no data", () => {
    expect(toPercentages([0, 0, 0, 0])).toEqual([0, 0, 0, 0]);
    expect(toPercentages([])).toEqual([]);
  });

  it("keeps a part with no data at zero", () => {
    expect(toPercentages([0, 1, 1, 1])).toEqual([0, 34, 33, 33]);
  });

  it("adds up to exactly 100 for every small combination", () => {
    for (let a = 0; a <= 20; a++)
      for (let b = 0; b <= 20; b++)
        for (let c = 0; c <= 20; c++) {
          if (a + b + c === 0) continue;
          expect(sum(toPercentages([a, b, c, 7]))).toBe(100);
        }
  });
});
