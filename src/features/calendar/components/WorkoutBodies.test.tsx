import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { StaticI18nProvider } from "../../../i18n/I18nContext";
import { ExerciseModalProvider } from "../../../context/ExerciseModalContext";
import type { Workout } from "../../../services/workout";
import { WeightsBody } from "./WorkoutBodies";

const workoutWith = (exercise_id: string) =>
  ({
    id: "w1",
    title: "Pecho",
    start_time: "2020-03-02T10:00:00",
    end_time: "2020-03-02T11:00:00",
    health_data: null,
    exercise_sets: [
      {
        exercise_id,
        value: "10",
        measurement: "reps",
        is_completed: true,
        reps: 10,
        exercise: {
          id: exercise_id,
          name: "press banca",
          muscle: { id: "m1", name: "pecho" },
        },
      },
    ],
  }) as unknown as Workout;

const show = (w: Workout) =>
  render(
    <StaticI18nProvider locale="es">
      <ExerciseModalProvider>
        <WeightsBody workout={w} />
      </ExerciseModalProvider>
    </StaticI18nProvider>,
  );

describe("WeightsBody exercise links", () => {
  it("opens the exercise sheet from a name that has an id", () => {
    show(workoutWith("e1"));
    screen.getByRole("button", { name: /press banca/i });
  });

  it("shows plain text, not a dead link, when the set has no exercise id", () => {
    show(workoutWith(""));
    screen.getByText(/press banca/i);
    expect(screen.queryByRole("button", { name: /press banca/i })).toBeNull();
  });
});
