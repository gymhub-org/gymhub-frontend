import { describe, expect, it } from "vitest";
import { aggregateHealth, isoWeekKey } from "./useHealthSeries";
import type {
  DailyHealth,
  SleepLog,
  WeightLogEntry,
} from "../../../services/health";

describe("isoWeekKey", () => {
  it("uses the ISO week-year around the new year", () => {
    expect(isoWeekKey("2026-01-01")).toBe("2026-W01");
    expect(isoWeekKey("2027-01-01")).toBe("2026-W53");
  });
});

describe("aggregateHealth", () => {
  const w = (date: string, kg: number, fat: number | null) =>
    ({ date, weight_kg: kg, body_fat_pct: fat }) as WeightLogEntry;

  it("averages weight per week and skips missing body fat", () => {
    const out = aggregateHealth(
      [w("2026-12-14", 80, null), w("2026-12-15", 82, 18)],
      [],
      [],
    );
    expect(out.weight["2026-W51"]).toBe(81);
    expect(out.bodyFat["2026-W51"]).toBe(18);
  });

  it("converts sleep to hours, main sleep only, ignoring empty nights", () => {
    const s = (date: string, min: number, main = true) =>
      ({ date, minutes_asleep: min, is_main_sleep: main }) as SleepLog;
    const out = aggregateHealth(
      [],
      [
        s("2026-12-14", 420),
        s("2026-12-15", 480),
        s("2026-12-16", 60, false),
        s("2026-12-17", 0),
      ],
      [],
    );
    expect(out.sleep["2026-W51"]).toBe(7.5);
  });

  it("ignores zero heart rate and steps", () => {
    const d = (date: string, steps: number, hr: number) =>
      ({ date, steps, resting_heart_rate: hr }) as DailyHealth;
    const out = aggregateHealth(
      [],
      [],
      [d("2026-12-14", 0, 0), d("2026-12-15", 10000, 55)],
    );
    expect(out.steps["2026-W51"]).toBe(10000);
    expect(out.restingHr["2026-W51"]).toBe(55);
  });
});
