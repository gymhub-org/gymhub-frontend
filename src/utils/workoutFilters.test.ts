import { describe, expect, it } from "vitest";
import type { Workout } from "../services/workout";
import {
  filterByHealthData,
  filterByMuscle,
  paginate,
  splitWorkouts,
} from "./workoutFilters";

const workout = (
  id: string,
  start: string,
  muscleIds: string[] = [],
  health = false,
): Workout =>
  ({
    id,
    start_time: start,
    exercise_sets: muscleIds.map((m) => ({ exercise: { muscle: { id: m } } })),
    health_data: health ? {} : null,
  }) as unknown as Workout;

const NOW = new Date("2026-06-15T12:00:00");
const past1 = workout("p1", "2026-06-01T10:00:00", ["chest"], true);
const past2 = workout("p2", "2026-06-02T10:00:00", ["back", "chest"]);
const future1 = workout("f1", "2026-07-01T10:00:00", ["back"]);
const all = [past1, past2, future1];
const base = { selectedMuscles: [], muscleFilterMode: "or" as const };

describe("workoutFilters", () => {
  it("filters by muscle with OR and AND semantics", () => {
    expect(filterByMuscle(all, ["back", "chest"], "or")).toHaveLength(3);
    expect(filterByMuscle(all, ["back", "chest"], "and")).toEqual([past2]);
    expect(filterByMuscle(all, [], "and")).toBe(all);
  });

  it("keeps only workouts with health data when asked", () => {
    expect(filterByHealthData(all, true)).toEqual([past1]);
    expect(filterByHealthData(all, false)).toBe(all);
  });

  it("splits planned workouts from the history", () => {
    const { upcoming, history } = splitWorkouts(
      all,
      { ...base, healthDataOnly: false },
      NOW,
    );
    expect(upcoming).toEqual([future1]);
    expect(history).toEqual([past1, past2]);
  });

  it("applies the muscle filter to both lists and the health filter only to history", () => {
    const { upcoming, history } = splitWorkouts(
      all,
      {
        selectedMuscles: ["chest"],
        muscleFilterMode: "or",
        healthDataOnly: true,
      },
      NOW,
    );
    expect(upcoming).toEqual([]);
    expect(history).toEqual([past1]);
    expect(
      splitWorkouts(
        all,
        {
          selectedMuscles: ["back"],
          muscleFilterMode: "or",
          healthDataOnly: false,
        },
        NOW,
      ).upcoming,
    ).toEqual([future1]);
  });

  it("paginates 1-based and reports the page count", () => {
    const items = [1, 2, 3, 4, 5];
    expect(paginate(items, 1, 2)).toEqual({ pageItems: [1, 2], totalPages: 3 });
    expect(paginate(items, 3, 2)).toEqual({ pageItems: [5], totalPages: 3 });
    expect(paginate([], 1, 10)).toEqual({ pageItems: [], totalPages: 0 });
  });
});
