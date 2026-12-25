import { describe, expect, it } from "vitest";
import { groupDraftSets, groupWorkoutSets } from "./groupSets";
import { translateEs } from "../../../i18n";
import type { ExerciseSet } from "../../../services/workout";
import type { DraftSet } from "../types";

const stored = (exercise_id: string, muscle_id: string): ExerciseSet =>
  ({
    exercise_id,
    exercise: {
      id: exercise_id,
      name: "press",
      muscle: { id: muscle_id, name: "pecho" },
    },
  }) as ExerciseSet;

const draft = (exercise_id: string, muscle_id: string) =>
  ({ exercise_id, muscle_id, muscle_name: "pecho" }) as DraftSet;

describe("groupWorkoutSets", () => {
  it("keeps apart exercises and muscles that share a name", () => {
    const groups = groupWorkoutSets(
      [stored("e1", "m1"), stored("e2", "m1"), stored("e3", "m2")],
      translateEs,
    );

    expect(groups.map((g) => [g.id, g.exercises.map((e) => e.id)])).toEqual([
      ["m1", ["e1", "e2"]],
      ["m2", ["e3"]],
    ]);
  });
});

describe("groupDraftSets", () => {
  it("groups by muscle id, not by muscle name", () => {
    const groups = groupDraftSets([draft("e1", "m1"), draft("e2", "m2")]);

    expect(Object.keys(groups)).toEqual(["m1", "m2"]);
    expect(Object.keys(groups.m2.exercises)).toEqual(["e2"]);
  });
});
