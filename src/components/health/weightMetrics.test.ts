import { describe, expect, it } from "vitest";
import type { WeightLogEntry } from "../../services/health";
import { bmiCategoryKey, computeWeightMetrics } from "./weightMetrics";

const log = (weight_kg: number, body_fat_pct: number | null = null) =>
  ({ date: "2026-01-01", weight_kg, body_fat_pct }) as WeightLogEntry;

describe("weightMetrics", () => {
  it("has no metrics for an empty log", () => {
    expect(computeWeightMetrics([], 1.8)).toEqual({
      latest: undefined,
      weightDelta: null,
      fatDelta: null,
      bmi: null,
      bmiDelta: null,
      leanMass: null,
      leanDelta: null,
    });
  });

  it("has no deltas with a single entry, but still a BMI and lean mass", () => {
    const m = computeWeightMetrics([log(80, 20)], 2);
    expect(m.weightDelta).toBeNull();
    expect(m.bmi).toBeCloseTo(20);
    expect(m.leanMass).toBeCloseTo(64);
    expect(m.leanDelta).toBeNull();
  });

  it("compares the latest entry with the first of the period", () => {
    const m = computeWeightMetrics([log(80, 20), log(78), log(76, 18)], 2);
    expect(m.latest?.weight_kg).toBe(76);
    expect(m.weightDelta).toBe(-4);
    expect(m.fatDelta).toBe(-2);
    expect(m.bmiDelta).toBeCloseTo(-1);
    expect(m.leanDelta).toBeCloseTo(76 * 0.82 - 64);
  });

  it("needs the height for BMI and body fat for lean mass", () => {
    const m = computeWeightMetrics([log(80), log(79)], null);
    expect(m.bmi).toBeNull();
    expect(m.leanMass).toBeNull();
  });

  it("classifies the BMI", () => {
    expect(bmiCategoryKey(17)).toBe("health.weight.bmi.under");
    expect(bmiCategoryKey(22)).toBe("health.weight.bmi.normal");
    expect(bmiCategoryKey(27)).toBe("health.weight.bmi.over");
    expect(bmiCategoryKey(31)).toBe("health.weight.bmi.obese");
  });
});
