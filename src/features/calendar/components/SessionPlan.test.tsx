import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import SessionCard from "./SessionCard";
import { useWorkoutEdit } from "../api/useWorkoutEdit";
import { ToastProvider } from "../../../context/ToastContext";
import { ExerciseModalProvider } from "../../../context/ExerciseModalContext";
import { installFakeHttp } from "../../../test/fakeHttp";
import type { Workout } from "../../../services/workout";

const pad = (n: number) => String(n).padStart(2, "0");
const today = new Date();
const day = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

const planned = (date: string): Workout =>
  ({
    id: "w1",
    title: "Pierna",
    start_time: `${date}T12:00:00`,
    end_time: `${date}T13:00:00`,
    exercise_sets: ["a", "b", "c"].map((id) => ({
      exercise_id: id,
      is_completed: false,
      reps: 8,
      weight_kg: 40,
      value: "40",
      measurement: "kg",
      exercise: {
        id,
        name: `ejercicio ${id}`,
        muscle_id: "m",
        muscle: { id: "m", name: "gluteos" },
      },
    })),
  }) as unknown as Workout;

let restore = () => {};
afterEach(() => restore());

const show = (workout: Workout) => {
  let stored = workout;
  const http = installFakeHttp((req) => {
    const body = req.body as Workout;
    stored = {
      ...stored,
      notes: "notes" in body ? body.notes : stored.notes,
      exercise_sets: body.exercise_sets.map((set, i) => ({
        ...stored.exercise_sets[i],
        ...set,
      })),
    };
    return { status: 200, data: stored };
  });
  restore = http.restore;
  const Host = () => {
    const [current, setCurrent] = useState(workout);
    const edit = useWorkoutEdit(async () => setCurrent(stored));
    return (
      <SessionCard
        workout={current}
        showTitle
        edit={edit}
        onDelete={vi.fn()}
        onUpdateTime={vi.fn()}
      />
    );
  };
  render(
    <ToastProvider>
      <ExerciseModalProvider>
        <Host />
      </ExerciseModalProvider>
    </ToastProvider>,
  );
  return http.requests;
};

const boxes = () => screen.queryAllByRole("button", { name: /como hecho/ });

describe("a planned session with sets", () => {
  it("ticks one exercise, saves, and keeps the other two pending", async () => {
    const requests = show(planned(day));
    fireEvent.click(boxes()[0]);
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Guardar" })).toBeNull(),
    );
    expect(boxes().map((b) => b.getAttribute("aria-pressed"))).toEqual([
      "true",
      "false",
      "false",
    ]);
    const body = requests[0].body as Workout;
    expect(body.exercise_sets).toHaveLength(3);
    expect(body).not.toHaveProperty("notes");
  });

  it("cannot be ticked before its day, but can be edited", () => {
    show(planned("2999-01-01"));
    expect(boxes()).toHaveLength(0);
    screen.getByRole("button", { name: "Editar ejercicios" });
  });

  it("saves a note without touching the sets", async () => {
    const requests = show(planned(day));
    fireEvent.click(screen.getByRole("button", { name: "Añadir nota" }));
    fireEvent.change(screen.getByLabelText("Notas"), {
      target: { value: "Rodilla bien" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await screen.findByText("Rodilla bien");
    const body = requests[0].body as Workout;
    expect(body.notes).toBe("Rodilla bien");
    expect(body.exercise_sets.map((s) => s.is_completed)).toEqual([
      false,
      false,
      false,
    ]);
  });
});
