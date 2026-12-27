import { describe, expect, it } from "vitest";
import { parseDayParam } from "./dayParam";

describe("parseDayParam", () => {
  it("reads a day and ignores anything else", () => {
    expect(parseDayParam("2026-12-08")?.getDate()).toBe(8);
    expect(parseDayParam("2026-13-40")).toBeNull();
    expect(parseDayParam("soon")).toBeNull();
    expect(parseDayParam(null)).toBeNull();
  });
});
