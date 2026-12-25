import { afterEach, describe, expect, it, vi } from "vitest";
import { daysFromNow, fmtDuration, toBackendIso } from "./time";

afterEach(() => vi.useRealTimers());

describe("time", () => {
  it("counts days on the local calendar, across a month end", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 31, 23, 30));

    expect(daysFromNow(1)).toBe("2026-02-01");
  });

  it("turns a local date and time into the API's UTC form", () => {
    expect(toBackendIso("2026-07-16", "10:30")).toBe(
      new Date(2026, 6, 16, 10, 30).toISOString().slice(0, 19),
    );
  });

  it("formats a duration in hours and minutes", () => {
    expect(fmtDuration(5_400_000)).toBe("1h 30m");
    expect(fmtDuration(2_700_000)).toBe("45m");
  });
});
