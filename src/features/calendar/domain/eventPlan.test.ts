import { describe, expect, it } from "vitest";
import { translateEs } from "../../../i18n";
import {
  SPLITS,
  buildEventTimes,
  buildSingleEvent,
  buildSingleEventTitle,
  buildWeeklyEvents,
  validateSingleForm,
} from "./eventPlan";
import { daysFromNow, DEFAULT_EVENT_TIME } from "./time";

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
    expect(validateSingleForm([], "10:00", "11:00")).toBe(
      "calendar.create.pickMuscle",
    );
    expect(validateSingleForm(["m1"], "11:00", "11:00")).toBe(
      "calendar.create.endAfterStart",
    );
    expect(validateSingleForm(["m1"], "10:00", "11:00")).toBeNull();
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
      buildEventTimes(daysFromNow(1), DEFAULT_EVENT_TIME).start.slice(0, 10),
    );
    expect(events[1].start).toBe(buildEventTimes("2030-01-05", "18:00").start);
    expect(buildWeeklyEvents(4, {}, translateEs)).toHaveLength(4);
  });

  it("never drops a muscle the catalog renamed or lacks", () => {
    const muscles = [...new Set(SPLITS[3].flatMap((d) => d.muscles))]
      .filter((name) => name !== "antebrazo")
      .map((name, i) => ({
        id: `m${i}`,
        name: name === "biceps" ? "biceps braquial" : name,
      }));

    const [first] = buildWeeklyEvents(3, {}, translateEs, muscles);

    expect(first.title).toBe("Espalda - Biceps - Antebrazo");
  });

  it("titles each day with the stored muscle names, so it can be imported back", () => {
    const catalog = [
      "pecho",
      "hombro",
      "triceps",
      "biceps",
      "espalda",
      "abdomen",
      "gluteos",
      "femoral",
      "cuadriceps",
      "gemelos",
      "antebrazo",
      "aductores",
      "abductores",
    ].map((name) => ({ id: name, name })) as never[];
    const titles = buildWeeklyEvents(3, {}, translateEs, catalog).map(
      (e) => e.title,
    );
    expect(titles[0]).toBe("Espalda - Biceps - Antebrazo");
    expect(titles[2]).toContain("Aductores - Abductores");
    // Every muscle group is trained in both splits.
    for (const split of [3, 4] as const)
      expect(new Set(SPLITS[split].flatMap((d) => d.muscles)).size).toBe(13);
  });

  it("uses the end the user set", () => {
    const [first] = buildWeeklyEvents(
      3,
      { 0: { date: "2030-01-05", time: "18:00", end: "19:45" } },
      translateEs,
    );
    expect(
      new Date(first.end).getTime() - new Date(first.start).getTime(),
    ).toBe(105 * 60_000);
  });

  it("formats days from now as yyyy-MM-dd", () => {
    expect(daysFromNow(2)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
