import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Workout } from "../../../services/workout";
import WorkoutIndicator from "./WorkoutIndicator";

const workout = (overrides: Partial<Workout>): Workout =>
  ({
    id: "w1",
    title: "A very long session title that does not fit in a day cell",
    kind: "strength",
    start_time: "2026-01-01T09:00:00",
    end_time: "2026-01-01T10:00:00",
    exercise_sets: [],
    ...overrides,
  }) as Workout;

describe("WorkoutIndicator", () => {
  // jsdom has no layout, so the class that stops flexbox from squashing the mark is what is checked.
  it.each<[string, Partial<Workout>]>([
    ["planned", { kind: "planned" }],
    ["cardio", { kind: "cardio" }],
    ["with health data", { health_data: {} as Workout["health_data"] }],
    ["with sets", { exercise_sets: [{}] as Workout["exercise_sets"] }],
    ["empty", {}],
  ])("keeps its shape next to a long title when %s", (_, overrides) => {
    const { container } = render(
      <WorkoutIndicator workout={workout(overrides)} />,
    );
    expect(container.firstElementChild?.getAttribute("class")).toContain(
      "shrink-0",
    );
  });
});
