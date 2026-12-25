import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useWorkoutEdit } from "./useWorkoutEdit";
import { ToastProvider } from "../../../context/ToastContext";
import { installFakeHttp } from "../../../test/fakeHttp";
import type { ExerciseSet, Workout } from "../../../services/workout";
import type { TrackingType } from "../../../utils/setModel";

let restore = () => {};
afterEach(() => restore());

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <ToastProvider>{children}</ToastProvider>
);

const workoutWith = (
  sets: Partial<ExerciseSet>[],
  tracking_type?: TrackingType,
): Workout => ({
  id: "w1",
  user_id: "u1",
  start_time: "2026-12-01T10:00:00",
  end_time: "2026-12-01T11:00:00",
  title: "Sesion",
  exercise_sets: sets.map((s) => ({
    exercise_id: "e1",
    value: "0",
    measurement: "kg",
    is_completed: true,
    exercise: {
      id: "e1",
      name: "ejercicio",
      tracking_type,
      muscle: { id: "m1", name: "x" },
    },
    ...s,
  })),
});

function setup() {
  const http = installFakeHttp(() => ({ status: 200, data: {} }));
  restore = http.restore;
  const refresh = vi.fn().mockResolvedValue(undefined);
  const hook = renderHook(() => useWorkoutEdit(refresh), { wrapper });
  const put = () => http.requests.find((r) => r.method === "put");
  return { hook, put, http };
}

const typeInto = (
  hook: ReturnType<typeof setup>["hook"],
  index: number,
  patch: Record<string, string>,
) =>
  act(() =>
    hook.result.current.setDraftSets(
      hook.result.current.draftSets.map((s, i) =>
        i === index ? { ...s, inputs: { ...s.inputs, ...patch } } : s,
      ),
    ),
  );

const CASES: [TrackingType, Record<string, string>, object][] = [
  ["weight_reps", { weight_kg: "40", reps: "10" }, { weight_kg: 40, reps: 10 }],
  ["reps", { reps: "12" }, { reps: 12 }],
  ["duration", { duration_s: "20" }, { duration_s: 20 }],
  [
    "weight_duration",
    { weight_kg: "10", duration_s: "30" },
    { weight_kg: 10, duration_s: 30 },
  ],
  [
    "cardio",
    { duration_s: "1800", distance_m: "5000" },
    { duration_s: 1800, distance_m: 5000 },
  ],
];

describe("useWorkoutEdit payload", () => {
  it.each(CASES)(
    "%s submits only its fields",
    async (type, typed, expected) => {
      const { hook, put } = setup();
      const workout = workoutWith(
        [{ exercise_id: "e1" }, { exercise_id: "e1" }],
        type,
      );
      await act(() => hook.result.current.enterEditMode(workout));
      typeInto(hook, 0, typed);
      typeInto(hook, 1, typed);
      await act(() => hook.result.current.saveEdit(workout));

      const sets = (put()!.body as { exercise_sets: object[] }).exercise_sets;
      expect(sets).toEqual([
        { exercise_id: "e1", is_completed: true, ...expected },
        { exercise_id: "e1", is_completed: true, ...expected },
      ]);
    },
  );

  it("does not submit a completed set that misses a required field", async () => {
    const { hook, put } = setup();
    const workout = workoutWith([{ exercise_id: "e1" }], "weight_reps");
    await act(() => hook.result.current.enterEditMode(workout));
    typeInto(hook, 0, { reps: "10" });
    await act(() => hook.result.current.saveEdit(workout));
    expect(put()).toBeUndefined();
  });

  it("loads stored set fields into the form and drops untouched blank rows", async () => {
    const { hook, put } = setup();
    const workout = workoutWith(
      [{ weight_kg: 40, reps: 10, value: "40", measurement: "kg" }],
      "weight_reps",
    );
    await act(() => hook.result.current.enterEditMode(workout));
    expect(hook.result.current.draftSets[0].inputs).toMatchObject({
      weight_kg: "40",
      reps: "10",
    });
    await act(() => hook.result.current.saveEdit(workout));
    expect((put()!.body as { exercise_sets: object[] }).exercise_sets).toEqual([
      { exercise_id: "e1", is_completed: true, weight_kg: 40, reps: 10 },
    ]);
  });

  it("uses the tracking_type the API declares on the workout's exercise over inference", async () => {
    const { hook } = setup();
    // Stored fields alone would be inferred as "reps"; the API says duration.
    const workout = workoutWith([
      {
        reps: 5,
        exercise: {
          id: "e1",
          name: "ejercicio",
          tracking_type: "duration",
          muscle: { id: "m1", name: "x" },
        },
      },
    ]);
    await act(() => hook.result.current.enterEditMode(workout));
    expect(hook.result.current.draftSets[0].tracking_type).toBe("duration");
  });
});

describe("useWorkoutEdit draft", () => {
  it("holds exactly the stored sets and asks the catalog for nothing", async () => {
    const { hook, http } = setup();

    await act(async () => {
      hook.result.current.enterEditMode(
        workoutWith([
          { id: "s1", reps: 10, weight_kg: 40 },
          { id: "s2", reps: 8, weight_kg: 45 },
        ]),
      );
    });

    expect(hook.result.current.editingWorkoutId).toBe("w1");
    expect(
      hook.result.current.draftSets.map((s) => [
        s.exercise_id,
        s.inputs.reps,
        s.inputs.weight_kg,
      ]),
    ).toEqual([
      ["e1", "10", "40"],
      ["e1", "8", "45"],
    ]);
    expect(http.requests).toEqual([]);
  });
});
