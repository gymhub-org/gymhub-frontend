import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { StaticI18nProvider } from "../../../i18n/I18nContext";
import type { Workout } from "../../../services/workout";
import CalendarGrid from "./CalendarGrid";
import { groupByDay } from "../domain/monthGrid";

const days = [new Date(2026, 2, 1), new Date(2026, 2, 2), new Date(2026, 2, 3)];
const workout = {
  id: "w1",
  title: "Pecho",
  start_time: "2026-03-02T10:00:00",
  end_time: "2026-03-02T11:00:00",
  health_data: null,
  exercise_sets: [],
} as unknown as Workout;

describe("CalendarGrid keyboard access", () => {
  it("makes only days with workouts buttons, named by date and count", () => {
    const onDayClick = vi.fn();
    render(
      <StaticI18nProvider locale="es">
        <CalendarGrid
          daysInGrid={days}
          currentDate={new Date(2026, 2, 10)}
          workoutsByDay={groupByDay([workout])}
          loading={false}
          onDayClick={onDayClick}
        />
      </StaticI18nProvider>,
    );
    const buttons = screen.getAllByRole("button");
    // Without a handler for empty days, only the day with a session acts.
    expect(buttons).toHaveLength(1);
    expect(buttons[0].getAttribute("aria-label")).toMatch(/1 sesiones?/);
    fireEvent.click(buttons[0]);
    expect(onDayClick).toHaveBeenCalledWith(days[1], [workout]);
  });
});

describe("CalendarGrid cells", () => {
  const show = (onEmptyDayClick = vi.fn()) => {
    render(
      <StaticI18nProvider locale="es">
        <CalendarGrid
          daysInGrid={days}
          currentDate={new Date(2026, 2, 10)}
          workoutsByDay={groupByDay([workout])}
          loading={false}
          onDayClick={vi.fn()}
          onEmptyDayClick={onEmptyDayClick}
        />
      </StaticI18nProvider>,
    );
    return onEmptyDayClick;
  };

  it("lets an empty day be planned", () => {
    const onEmptyDayClick = show();
    fireEvent.click(
      screen.getByRole("button", { name: /Planificar.*1 de marzo/ }),
    );
    expect(onEmptyDayClick).toHaveBeenCalledWith(days[0]);
  });

  it("names the session inside its day", () => {
    show();
    screen.getByText("Pecho");
  });
});

describe("CalendarGrid empty and loading states", () => {
  const grid = (loading: boolean, month: number) =>
    render(
      <StaticI18nProvider locale="es">
        <CalendarGrid
          daysInGrid={days}
          currentDate={new Date(2026, month, 10)}
          workoutsByDay={groupByDay([workout])}
          loading={loading}
          onDayClick={vi.fn()}
          onEmptyDayClick={vi.fn()}
        />
      </StaticI18nProvider>,
    );
  const EMPTY = /Sin sesiones este mes/;

  it("says a month has no sessions, only when that is so", () => {
    grid(false, 2).unmount();
    expect(screen.queryByText(EMPTY)).toBeNull();
    grid(false, 3);
    screen.getByText(EMPTY);
  });

  it("marks the grid busy while loading and does not call it empty", () => {
    const { container } = grid(true, 3);
    expect(container.querySelector("[aria-busy='true']")).toBeTruthy();
    expect(screen.queryByText(EMPTY)).toBeNull();
  });
});
