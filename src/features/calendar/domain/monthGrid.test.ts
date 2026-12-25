import { format } from "date-fns";
import { describe, expect, it } from "vitest";
import { buildMonthGrid, dayKey, groupByDay } from "./monthGrid";
import type { Workout } from "../../../services/workout";

const keys = (days: Date[]) => days.map((d) => format(d, "yyyy-MM-dd"));

describe("buildMonthGrid", () => {
  // February 2027 starts on a Monday and fits in 4 weeks; August 2026 needs 6.
  // March and October hold the daylight saving changes in Europe.
  it.each([
    [new Date(2027, 1, 15), "2027-02-01", "2027-03-14"],
    [new Date(2026, 7, 15), "2026-07-27", "2026-09-06"],
    [new Date(2026, 2, 15), "2026-02-23", "2026-04-05"],
    [new Date(2026, 9, 15), "2026-09-28", "2026-11-08"],
  ])("covers 6 Monday-first weeks around %s", (month, first, last) => {
    const days = keys(buildMonthGrid(month));

    expect(days).toHaveLength(42);
    expect(new Set(days).size).toBe(42);
    expect([days[0], days[41]]).toEqual([first, last]);
  });
});

describe("groupByDay", () => {
  const at = (id: string, start_time: string) =>
    ({ id, start_time }) as Workout;

  it("groups by local day and keeps the received order", () => {
    const evening = at("evening", "2026-07-16T18:00:00");
    const morning = at("morning", "2026-07-16T08:00:00");
    const other = at("other", "2026-07-17T10:00:00");

    const byDay = groupByDay([evening, morning, other]);

    expect(byDay.get(dayKey(new Date(2026, 6, 16)))).toEqual([
      evening,
      morning,
    ]);
    expect(byDay.get(dayKey(new Date(2026, 6, 17)))).toEqual([other]);
    expect(byDay.get(dayKey(new Date(2026, 6, 18)))).toBeUndefined();
  });
});
