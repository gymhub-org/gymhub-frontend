import { describe, expect, it } from "vitest";
import { translateEs } from "../../i18n";
import {
  DEFAULT_TIME,
  SPLITS,
  buildEventTimes,
  buildSingleEvent,
  buildSingleEventTitle,
  buildWeeklyEvents,
  daysFromNow,
  validateSingleForm,
} from "./eventBuilders";

const muscles = [
  { id: "m1", name: "pecho" },
  { id: "m2", name: "espalda" },
] as never[];

describe("eventBuilders", () => {
  it("builds one-hour event times from a date and a start time", () => {
    const { start, end } = buildEventTimes("2026-03-02", "10:30");
    expect(start).toHaveLength(19);
    expect(new Date(end).getTime() - new Date(start).getTime()).toBe(3600_000);
  });

  it("builds a single event with the typed span", () => {
    const e = buildSingleEvent("Pecho", "2026-03-02", "10:00", "11:30");
    expect(e.title).toBe("Pecho");
    expect(new Date(e.end).getTime() - new Date(e.start).getTime()).toBe(
      90 * 60_000,
    );
  });

  it("joins the picked muscles capitalized, in the picked order", () => {
    expect(buildSingleEventTitle(muscles, ["m2", "m1"])).toBe(
      "Espalda - Pecho",
    );
    expect(buildSingleEventTitle(muscles, ["m1", "zzz"])).toBe("Pecho");
  });

  it("validates the single form: a muscle first, then an end after the start", () => {
    expect(validateSingleForm([], "10:00", "11:00", translateEs)).toBe(
      translateEs("calendar.create.pickMuscle"),
    );
    expect(validateSingleForm(["m1"], "11:00", "11:00", translateEs)).toBe(
      translateEs("calendar.create.endAfterStart"),
    );
    expect(
      validateSingleForm(["m1"], "10:00", "11:00", translateEs),
    ).toBeNull();
  });

  it("plans one event per split day, using the assignment or tomorrow-onwards defaults", () => {
    const events = buildWeeklyEvents(
      3,
      { 1: { date: "2030-01-05", time: "18:00" } },
      translateEs,
    );
    expect(events.map((e) => e.title)).toEqual(
      SPLITS[3].map((d) => translateEs(d.labelKey)),
    );
    expect(events[0].start.slice(0, 10)).toBe(
      buildEventTimes(daysFromNow(1), DEFAULT_TIME).start.slice(0, 10),
    );
    expect(events[1].start).toBe(buildEventTimes("2030-01-05", "18:00").start);
    expect(buildWeeklyEvents(4, {}, translateEs)).toHaveLength(4);
  });

  it("formats days from now as yyyy-MM-dd", () => {
    expect(daysFromNow(2)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
