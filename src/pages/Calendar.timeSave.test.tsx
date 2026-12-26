import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useToast } from "../context/ToastContext";
import { workoutService, type Workout } from "../services/workout";
import Calendar from "./Calendar";

const auth = vi.hoisted(() => ({ user: { has_calendar: true } }));
vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ user: auth.user }),
}));
vi.mock("../context/ToastContext", () => ({ useToast: vi.fn() }));
vi.mock("../services/workout", () => ({
  workoutService: {
    getWorkouts: vi.fn(),
    updateWorkout: vi.fn(),
    updateWorkoutTimes: vi.fn(),
  },
}));
vi.mock("../features/calendar/hooks/useCalendarModals", () => ({
  useCalendarModals: () => ({
    selectedDayDate: new Date(2999, 0, 1, 12),
    setSelectedDayDate: vi.fn(),
    isCreatingEvent: false,
    setIsCreatingEvent: vi.fn(),
    isUploadingCardio: false,
    setIsUploadingCardio: vi.fn(),
  }),
}));
vi.mock("../features/calendar/components/CalendarHeader", () => ({
  default: () => <div />,
}));
vi.mock("../features/calendar/components/CalendarGrid", () => ({
  default: () => <div />,
}));
vi.mock("../features/calendar/components/CreateEventModal", () => ({
  default: () => <div />,
}));
vi.mock("../features/calendar/components/CardioUploadModal", () => ({
  default: () => <div />,
}));

const planned = (end: string): Workout => ({
  id: "w1",
  user_id: "u1",
  title: "Pierna",
  start_time: "2999-01-01T10:00:00",
  end_time: end,
  exercise_sets: [],
});

const addToast = vi.fn();

// jsdom has no scrolling; the time wheels scroll to their value on mount.
Element.prototype.scrollTo = vi.fn();

async function saveTime(end: string) {
  vi.mocked(workoutService.getWorkouts).mockResolvedValue([planned(end)]);
  render(<Calendar />);
  const [editTime] = await screen.findAllByRole("button", {
    name: "Editar horario",
  });
  fireEvent.click(editTime);
  fireEvent.click(screen.getByRole("button", { name: /Guardar hora/ }));
}

describe("Calendar time save", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useToast).mockReturnValue({
      addToast,
      removeToast: vi.fn(),
      toasts: [],
    });
  });

  it("shows an error and keeps the time editor open when the save fails", async () => {
    vi.mocked(workoutService.updateWorkoutTimes).mockRejectedValue(
      new Error("500"),
    );

    await saveTime("2999-01-01T11:00:00");

    await waitFor(() =>
      expect(addToast).toHaveBeenCalledWith(
        "No se pudo guardar el horario",
        "error",
      ),
    );
    expect(screen.getByRole("button", { name: /Guardar hora/ })).not.toBeNull();
  });

  it("rejects an end that is not after the start without calling the API", async () => {
    await saveTime("2999-01-01T10:00:00");

    await waitFor(() =>
      expect(addToast).toHaveBeenCalledWith(
        "La hora de fin debe ser posterior a la de inicio",
        "error",
      ),
    );
    expect(workoutService.updateWorkoutTimes).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Guardar hora/ })).not.toBeNull();
  });

  it("sends only the new times, without re-sending the sets", async () => {
    vi.mocked(workoutService.updateWorkoutTimes).mockResolvedValue(
      planned("2999-01-01T11:00:00"),
    );

    await saveTime("2999-01-01T11:00:00");

    await waitFor(() =>
      expect(addToast).toHaveBeenCalledWith("Horario actualizado", "success"),
    );
    expect(workoutService.updateWorkoutTimes).toHaveBeenCalledWith("w1", {
      start_time: expect.stringMatching(/T\d{2}:00:00$/),
      end_time: expect.stringMatching(/T\d{2}:00:00$/),
    });
    expect(workoutService.updateWorkout).not.toHaveBeenCalled();
  });
});
