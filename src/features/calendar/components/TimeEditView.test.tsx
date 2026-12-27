import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import SessionCard from "./SessionCard";
import { StaticI18nProvider } from "../../../i18n/I18nContext";
import { toApiDate } from "../../../utils/dateRange";
import type { Workout } from "../../../services/workout";
import type { WorkoutEditControls } from "../api/useWorkoutEdit";

const planned = {
  id: "w1",
  title: "Pierna",
  start_time: "2999-01-01T10:00:00",
  end_time: "2999-01-01T11:00:00",
  exercise_sets: [],
} as unknown as Workout;

function open() {
  const onUpdateTime = vi.fn().mockResolvedValue(undefined);
  render(
    <StaticI18nProvider locale="es">
      <SessionCard
        workout={planned}
        showTitle
        edit={{ editingWorkoutId: null } as WorkoutEditControls}
        onDelete={vi.fn()}
        onUpdateTime={onUpdateTime}
      />
    </StaticI18nProvider>,
  );
  fireEvent.click(screen.getByTitle("Editar horario"));
  const set = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  const save = () =>
    fireEvent.click(screen.getByRole("button", { name: /Guardar hora/ }));
  return { onUpdateTime, set, save };
}

describe("time range editor", () => {
  it("uses labelled native time fields, reachable by keyboard", () => {
    open();
    for (const label of ["Inicio", "Fin"])
      expect(screen.getByLabelText(label).getAttribute("type")).toBe("time");
  });

  it("says so and ends the next day when the end is before the start", () => {
    const { set, save, onUpdateTime } = open();
    expect(screen.queryByText("Termina al día siguiente")).toBeNull();
    set("Inicio", "23:30");
    set("Fin", "00:15");
    screen.getByText("Termina al día siguiente");
    save();
    const [, start, end] = onUpdateTime.mock.calls[0];
    const local = (utc: string) => new Date(`${utc}Z`.replace("ZZ", "Z"));
    expect(local(end).getTime() - local(start).getTime()).toBe(45 * 60_000);
    expect(start).toBe(toApiDate(new Date("2999-01-01T23:30")));
  });

  it("cannot save with an empty time", () => {
    const { set, save, onUpdateTime } = open();
    set("Fin", "");
    save();
    expect(onUpdateTime).not.toHaveBeenCalled();
  });
});
