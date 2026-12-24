import { describe, expect, it } from "vitest";
import { monthKey, monthWindow, spanOfMonths, toApiDate } from "./dateRange";

describe("dateRange", () => {
  it("sends a naive UTC datetime", () => {
    expect(toApiDate(new Date(Date.UTC(2026, 6, 16, 10, 30, 5)))).toBe(
      "2026-07-16T10:30:05",
    );
  });

  it("windows the visible month with its neighbours", () => {
    const keys = monthWindow(new Date(2026, 0, 15)).map(monthKey);
    expect(keys).toEqual(["2025-12", "2026-01", "2026-02"]);
  });

  it("spans from the first day of the first month to the end of the last", () => {
    const { start, end } = spanOfMonths(monthWindow(new Date(2026, 6, 16)));
    expect(monthKey(start)).toBe("2026-06");
    expect(start.getDate()).toBe(1);
    expect(monthKey(end)).toBe("2026-08");
    expect(end.getDate()).toBe(31);
    expect(end.getHours()).toBe(23);
  });
});
