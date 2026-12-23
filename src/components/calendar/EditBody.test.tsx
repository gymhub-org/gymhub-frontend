import React, { useState } from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import EditBody from "./EditBody";
import type { DraftSet } from "./types";
import { emptyInputs, type TrackingType } from "../../utils/setModel";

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
  weight_reps: ["Weight (kg)", "Reps"],
  reps: ["Reps", "Weight (kg)"],
  duration: ["Duration (s)"],
  weight_duration: ["Weight (kg)", "Duration (s)"],
  cardio: ["Duration (s)", "Distance (m)"],
};

describe("EditBody set form", () => {
  it.each(Object.entries(INPUTS))(
    "%s renders exactly its inputs",
    (type, expected) => {
      render(<Harness initial={draft(type as TrackingType)} />);
      expect(screen.getAllByRole("spinbutton")).toHaveLength(expected.length);
      expect(
        labelsOf(screen.getByText("ejercicio").closest("div")!.parentElement!),
      ).toEqual(expected);
    },
  );

  it("adds and removes sets one row at a time, with no fixed count", () => {
    render(<Harness initial={draft("duration", 2)} />);
    expect(screen.getAllByLabelText("Duration (s)")).toHaveLength(2);

    fireEvent.click(screen.getByText("set"));
    fireEvent.click(screen.getByText("set"));
    expect(screen.getAllByLabelText("Duration (s)")).toHaveLength(4);
    expect(latest.every((s) => s.tracking_type === "duration")).toBe(true);

    fireEvent.click(screen.getAllByLabelText("Remove set")[0]);
    expect(screen.getAllByLabelText("Duration (s)")).toHaveLength(3);
  });

  it("stores what the user types per field", () => {
    render(<Harness initial={draft("weight_reps")} />);
    fireEvent.change(screen.getByLabelText("Weight (kg)"), {
      target: { value: "42.5" },
    });
    fireEvent.change(screen.getByLabelText("Reps"), {
      target: { value: "8" },
    });
    expect(latest[0].inputs).toMatchObject({ weight_kg: "42.5", reps: "8" });
  });
});
