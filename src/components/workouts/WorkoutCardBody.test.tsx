import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import WorkoutCardBody from "./WorkoutCardBody";
import type { ExerciseSet, Workout } from "../../services/workout";

const set = (patch: Partial<ExerciseSet>): ExerciseSet => ({
  exercise_id: "e1",
  value: "0",
  measurement: "kg",
  is_completed: true,
  exercise: {
    id: "e1",
    name: "ejercicio",
    muscle: { id: "m1", name: "pecho" },
  },
  ...patch,
});

const workout = (sets: ExerciseSet[]): Workout => ({
  id: "w1",
  user_id: "u1",
  start_time: "2026-12-01T10:00:00",
  end_time: "2026-12-01T11:00:00",
  title: "Sesion",
  exercise_sets: sets,
});

const renderCard = (sets: ExerciseSet[]) =>
  render(<WorkoutCardBody workout={workout(sets)} isUpcoming={false} />);

describe("WorkoutCardBody sets", () => {
  it("shows weighted sets as weight x reps", () => {
    renderCard([
      set({ weight_kg: 40, reps: 10, value: "40", measurement: "kg" }),
      set({ weight_kg: 45, reps: 10, value: "45", measurement: "kg" }),
    ]);
    expect(screen.getByText("40x10")).toBeTruthy();
    expect(screen.getByText("45x10")).toBeTruthy();
  });

  it("collapses repeated timed sets", () => {
    renderCard([
      set({ duration_s: 20, value: "20", measurement: "s" }),
      set({ duration_s: 20, value: "20", measurement: "s" }),
      set({ duration_s: 20, value: "20", measurement: "s" }),
    ]);
    expect(screen.getByText("3x20s")).toBeTruthy();
  });

  it("falls back to the legacy value for rows without sets", () => {
    renderCard([set({ value: "45", measurement: "kg" })]);
    expect(screen.getByText("45kg")).toBeTruthy();
  });

  it("marks a completed set with no data", () => {
    renderCard([set({ value: "0", measurement: "kg" })]);
    expect(screen.getByText("✓")).toBeTruthy();
  });
});
