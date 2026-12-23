import { describe, expect, it } from "vitest";
import {
  buildSetFields,
  emptyInputs,
  formatExerciseSets,
  inferTrackingType,
  inputsFromSet,
  payloadFromStoredSet,
  resolveTrackingType,
} from "./setModel";

const inputs = (patch: Partial<ReturnType<typeof emptyInputs>>) => ({
  ...emptyInputs(),
  ...patch,
});

describe("buildSetFields", () => {
  it("weight_reps needs reps and weight", () => {
    expect(
      buildSetFields("weight_reps", inputs({ reps: "10", weight_kg: "40" })),
    ).toEqual({ ok: true, fields: { weight_kg: 40, reps: 10 } });
    expect(buildSetFields("weight_reps", inputs({ reps: "10" }))).toEqual({
      ok: false,
      missing: ["weight_kg"],
    });
  });

  it("accepts a zero weight (bodyweight) as a valid value", () => {
    expect(
      buildSetFields("weight_reps", inputs({ reps: "8", weight_kg: "0" })),
    ).toEqual({ ok: true, fields: { weight_kg: 0, reps: 8 } });
  });

  it("reps sends the optional extra load only when filled", () => {
    expect(buildSetFields("reps", inputs({ reps: "12" }))).toEqual({
      ok: true,
      fields: { reps: 12 },
    });
    expect(
      buildSetFields("reps", inputs({ reps: "8", weight_kg: "10" })),
    ).toEqual({ ok: true, fields: { reps: 8, weight_kg: 10 } });
  });

  it("never sends fields the type does not use", () => {
    expect(
      buildSetFields("duration", inputs({ duration_s: "30", reps: "5" })),
    ).toEqual({ ok: true, fields: { duration_s: 30 } });
  });

  it("cardio needs duration or distance", () => {
    expect(buildSetFields("cardio", emptyInputs()).ok).toBe(false);
    expect(buildSetFields("cardio", inputs({ distance_m: "5000" }))).toEqual({
      ok: true,
      fields: { distance_m: 5000 },
    });
  });

  it("rejects negative numbers and fractional reps", () => {
    expect(buildSetFields("duration", inputs({ duration_s: "-1" })).ok).toBe(
      false,
    );
    expect(
      buildSetFields("weight_reps", inputs({ reps: "2.5", weight_kg: "10" }))
        .ok,
    ).toBe(false);
  });
});

describe("tracking type resolution", () => {
  it("prefers the declared type", () => {
    expect(resolveTrackingType("cardio", [{ reps: 10 }])).toBe("cardio");
  });

  it("infers from stored fields, then legacy unit, then the default", () => {
    expect(inferTrackingType([{ duration_s: 20 }])).toBe("duration");
    expect(inferTrackingType([{ weight_kg: 5, duration_s: 20 }])).toBe(
      "weight_duration",
    );
    expect(inferTrackingType([{ reps: 10 }])).toBe("reps");
    expect(inferTrackingType([{ value: "30", measurement: "s" }])).toBe(
      "duration",
    );
    expect(resolveTrackingType(undefined, [])).toBe("weight_reps");
  });
});

describe("legacy rows", () => {
  it("maps a legacy kg value into the weight input", () => {
    expect(inputsFromSet({ value: "45", measurement: "kg" }).weight_kg).toBe(
      "45",
    );
  });

  it("resends the legacy pair for rows without set fields, the fields otherwise", () => {
    const base = { exercise_id: "e1", is_completed: true };
    expect(
      payloadFromStoredSet({ ...base, value: "45", measurement: "kg" }),
    ).toEqual({ ...base, value: "45", measurement: "kg" });
    expect(
      payloadFromStoredSet({
        ...base,
        value: "40",
        measurement: "kg",
        weight_kg: 40,
        reps: 10,
        duration_s: null,
      }),
    ).toEqual({ ...base, weight_kg: 40, reps: 10 });
  });
});

describe("formatExerciseSets", () => {
  it("formats weighted sets as weight x reps", () => {
    expect(
      formatExerciseSets([
        { weight_kg: 40, reps: 10 },
        { weight_kg: 45, reps: 10 },
      ]),
    ).toEqual(["40x10", "45x10"]);
  });

  it("collapses identical timed sets", () => {
    expect(
      formatExerciseSets([
        { duration_s: 20 },
        { duration_s: 20 },
        { duration_s: 20 },
      ]),
    ).toEqual(["3x20s"]);
  });

  it("formats reps, weighted holds and cardio", () => {
    expect(formatExerciseSets([{ reps: 12 }])).toEqual(["12 reps"]);
    expect(formatExerciseSets([{ weight_kg: 10, duration_s: 30 }])).toEqual([
      "10kgx30s",
    ]);
    expect(
      formatExerciseSets([{ duration_s: 1800, distance_m: 5000 }]),
    ).toEqual(["30min · 5km"]);
  });

  it("falls back to the legacy value for old rows and skips empty ones", () => {
    expect(
      formatExerciseSets([
        { value: "45", measurement: "kg" },
        { value: "0", measurement: "kg" },
      ]),
    ).toEqual(["45kg"]);
  });
});
