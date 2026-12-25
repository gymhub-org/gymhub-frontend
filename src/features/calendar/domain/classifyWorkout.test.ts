import { describe, expect, it } from "vitest";
import { classifyWorkout } from "./classifyWorkout";

const past = "2020-01-01T10:00:00";
const future = "2999-01-01T10:00:00";

describe("classifyWorkout", () => {
  it.each(["Unknown", "Strength Training"])(
    "trusts the backend kind over the activity name %s",
    (activity_name) => {
      const workout = {
        start_time: past,
        kind: "strength" as const,
        health_data: { activity_name },
      };
      expect(classifyWorkout(workout)).toBe("strength");
    },
  );

  it("returns the backend kind for planned and cardio workouts", () => {
    expect(classifyWorkout({ start_time: future, kind: "planned" })).toBe(
      "planned",
    );
    expect(classifyWorkout({ start_time: past, kind: "cardio" })).toBe(
      "cardio",
    );
  });

  it("classifies a workout without health data by its kind", () => {
    expect(classifyWorkout({ start_time: past, kind: "strength" })).toBe(
      "strength",
    );
  });

  it("does not guess cardio when the backend sends no kind", () => {
    expect(classifyWorkout({ start_time: past })).toBe("strength");
    expect(classifyWorkout({ start_time: future })).toBe("planned");
  });
});
