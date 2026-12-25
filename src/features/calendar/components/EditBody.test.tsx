import React, { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import EditBody from "./EditBody";
import type { DraftSet } from "../types";
import { emptyInputs, type TrackingType } from "../../../utils/setModel";
import { installFakeHttp } from "../../../test/fakeHttp";

let restore = () => {};
afterEach(() => restore());

const draft = (type: TrackingType, n = 1): DraftSet[] =>
  Array.from({ length: n }, () => ({
    exercise_id: "e1",
    exercise_name: "ejercicio",
    muscle_name: "pecho",
    muscle_id: "m1",
    tracking_type: type,
    inputs: emptyInputs(),
    is_completed: false,
  }));

let latest: DraftSet[] = [];

const Harness: React.FC<{ initial: DraftSet[] }> = ({ initial }) => {
  const [sets, setSets] = useState(initial);
  latest = sets;
  return <EditBody draftSets={sets} onChange={setSets} />;
};

const labelsOf = (row: HTMLElement) =>
  within(row)
    .getAllByRole("spinbutton")
    .map((i) => i.getAttribute("aria-label"));

const INPUTS: Record<TrackingType, string[]> = {
  weight_reps: ["Peso (kg)", "Reps"],
  reps: ["Reps", "Peso (kg)"],
  duration: ["Duración (s)"],
  weight_duration: ["Peso (kg)", "Duración (s)"],
  cardio: ["Duración (s)", "Distancia (m)"],
};

describe("EditBody set form", () => {
  it.each(Object.entries(INPUTS))(
    "%s renders exactly its inputs",
    (type, expected) => {
      render(<Harness initial={draft(type as TrackingType)} />);
      expect(screen.getAllByRole("spinbutton")).toHaveLength(expected.length);
      expect(
        labelsOf(screen.getByText("Ejercicio").closest("div")!.parentElement!),
      ).toEqual(expected);
    },
  );

  it("adds and removes sets one row at a time, with no fixed count", () => {
    render(<Harness initial={draft("duration", 2)} />);
    expect(screen.getAllByLabelText("Duración (s)")).toHaveLength(2);

    fireEvent.click(screen.getByText("serie"));
    fireEvent.click(screen.getByText("serie"));
    expect(screen.getAllByLabelText("Duración (s)")).toHaveLength(4);
    expect(latest.every((s) => s.tracking_type === "duration")).toBe(true);

    fireEvent.click(screen.getAllByLabelText("Quitar serie")[0]);
    expect(screen.getAllByLabelText("Duración (s)")).toHaveLength(3);
  });

  it("stores what the user types per field", () => {
    render(<Harness initial={draft("weight_reps")} />);
    fireEvent.change(screen.getByLabelText("Peso (kg)"), {
      target: { value: "42.5" },
    });
    fireEvent.change(screen.getByLabelText("Reps"), {
      target: { value: "8" },
    });
    expect(latest[0].inputs).toMatchObject({ weight_kg: "42.5", reps: "8" });
  });
});

describe("EditBody catalog search", () => {
  const hit = {
    id: "e9",
    name: "Deadlift",
    display_name: "Peso muerto",
    muscle_id: "m2",
    muscle: { id: "m2", name: "espalda" },
    tracking_type: "weight_reps",
    status: "active",
  };

  const serve = () => {
    const http = installFakeHttp((req) =>
      req.url === "/exercises/search"
        ? {
            status: 200,
            data: { items: [hit], total: 1, limit: 20, offset: 0 },
          }
        : { status: 200, data: [] },
    );
    restore = http.restore;
  };

  it("adds an exercise found in the whole catalog as a new empty set", async () => {
    serve();
    render(<Harness initial={draft("weight_reps")} />);

    fireEvent.click(screen.getByText("Añadir ejercicio"));
    fireEvent.click(await screen.findByText("Peso muerto"));

    expect(latest).toHaveLength(2);
    expect(latest[1]).toMatchObject({
      exercise_id: "e9",
      exercise_name: "Peso muerto",
      muscle_name: "Espalda",
      muscle_id: "m2",
      tracking_type: "weight_reps",
      is_completed: false,
    });
    // The picker closes after the choice and the new exercise has its own card.
    expect(screen.queryByLabelText("Buscar ejercicio")).toBeNull();
    expect(screen.getByText("Peso muerto")).toBeTruthy();
  });

  it("adds one more set to an exercise that is already in the workout", async () => {
    serve();
    render(
      <Harness
        initial={draft("weight_reps").map((s) => ({ ...s, exercise_id: "e9" }))}
      />,
    );
    fireEvent.click(screen.getByText("Añadir ejercicio"));
    fireEvent.click(await screen.findByText("Peso muerto"));
    expect(latest.filter((s) => s.exercise_id === "e9")).toHaveLength(2);
    // It keeps the workout's own muscle group, not a second one.
    expect(new Set(latest.map((s) => s.muscle_name))).toEqual(
      new Set(["pecho"]),
    );
  });

  it("closes the picker without changing the sets", () => {
    serve();
    render(<Harness initial={draft("reps")} />);
    fireEvent.click(screen.getByText("Añadir ejercicio"));
    fireEvent.click(screen.getByLabelText("Cancelar"));
    expect(screen.queryByLabelText("Buscar ejercicio")).toBeNull();
    expect(latest).toHaveLength(1);
  });
});
