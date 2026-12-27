import { MemoryRouter } from "react-router-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useToast } from "../context/ToastContext";
import { workoutService, type Workout } from "../services/workout";
import {
  SyncDiagnosticError,
  invalidSyncResponse,
} from "../services/syncDiagnostics";
import Calendar from "./Calendar";

const auth = vi.hoisted(() => ({ user: { has_calendar: true } }));
vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ user: auth.user }),
}));
vi.mock("../context/ToastContext", () => ({ useToast: vi.fn() }));
vi.mock("../services/workout", () => ({
  workoutService: {
    getWorkouts: vi.fn(),
    syncAllFromCalendar: vi.fn(),
    syncHealthBulk: vi.fn(),
    syncHealthCreate: vi.fn(),
    getHealthPending: vi.fn(),
    deleteWorkout: vi.fn(),
    createWorkout: vi.fn(),
    updateWorkout: vi.fn(),
  },
}));
vi.mock("../features/calendar/api/useWorkoutEdit", () => ({
  useWorkoutEdit: () => ({
    editingWorkoutId: null,
    draftSets: [],
    isSaving: false,
    enterEditMode: vi.fn(),
    cancelEdit: vi.fn(),
    saveEdit: vi.fn(),
    setDraftSets: vi.fn(),
  }),
}));
vi.mock("../features/calendar/hooks/useCalendarModals", () => ({
  useCalendarModals: () => ({
    selectedDayDate: new Date(2026, 6, 16, 12),
    setSelectedDayDate: vi.fn(),
    isCreatingEvent: false,
    setIsCreatingEvent: vi.fn(),
    isUploadingCardio: false,
    setIsUploadingCardio: vi.fn(),
  }),
}));
vi.mock("../features/calendar/components/CalendarHeader", () => ({
  default: ({
    onSync,
    isSyncing,
  }: {
    onSync: () => void;
    isSyncing: boolean;
  }) => (
    <button data-testid="sync" onClick={onSync}>
      {isSyncing ? "syncing" : "sync"}
    </button>
  ),
}));
vi.mock("../features/calendar/components/CalendarGrid", () => ({
  default: () => <div />,
}));
vi.mock("../features/calendar/components/CalendarLegend", () => ({
  default: () => <div />,
}));
vi.mock("../features/calendar/components/CreateEventModal", () => ({
  default: () => <div />,
}));
vi.mock("../features/calendar/components/CardioUploadModal", () => ({
  default: () => <div />,
}));
vi.mock("../components/ui/ErrorState", () => ({
  default: () => <div>error state</div>,
}));
vi.mock("../features/calendar/components/DayDetailModal", () => ({
  default: ({
    selectedDay,
    onDelete,
  }: {
    selectedDay: { workouts: Workout[] } | null;
    onDelete: (id: string) => Promise<void>;
  }) => (
    <div>
      <div data-testid="modal-calories">
        {selectedDay?.workouts[0]?.health_data?.calories ?? "none"}
      </div>
      <button data-testid="delete" onClick={() => onDelete("workout-1")} />
    </div>
  ),
}));

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

const refreshedWorkout: Workout = {
  id: "workout-1",
  user_id: "user",
  start_time: "2026-07-16T10:00:00",
  end_time: "2026-07-16T11:00:00",
  title: "Weights",
  exercise_sets: [],
  health_data: {
    calories: 420,
    heart_rate_avg: 130,
    duration_ms: 3600000,
    azm_fat_burn: 10,
    azm_cardio: 5,
    azm_peak: 0,
    distance_km: 0,
    elevation_gain_m: 0,
    has_gps: false,
  },
};

describe("Calendar sync orchestration", () => {
  const addToast = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useToast).mockReturnValue({
      addToast,
      removeToast: vi.fn(),
      toasts: [],
    });
    vi.mocked(workoutService.getWorkouts).mockResolvedValue([]);
    vi.mocked(workoutService.syncAllFromCalendar).mockResolvedValue({
      message: "ok",
    });
    vi.mocked(workoutService.syncHealthBulk).mockImplementation(async (id) => ({
      synced: 0,
      not_found: 0,
      total: 0,
      failed: 0,
      outcome: "no_data",
      correlation_id: id,
      issues: [],
    }));
    vi.mocked(workoutService.getHealthPending).mockResolvedValue([]);
  });

  it("shares one correlation ID, preserves step order, and ignores duplicate clicks", async () => {
    const firstStep = deferred<{ message: string }>();
    vi.mocked(workoutService.syncAllFromCalendar).mockReturnValue(
      firstStep.promise,
    );
    render(<Calendar />, { wrapper: MemoryRouter });
    await waitFor(() =>
      expect(workoutService.getWorkouts).toHaveBeenCalledTimes(3),
    );

    fireEvent.click(screen.getByTestId("sync"));
    fireEvent.click(screen.getByTestId("sync"));
    expect(workoutService.syncAllFromCalendar).toHaveBeenCalledTimes(1);
    firstStep.resolve({ message: "ok" });

    await waitFor(() =>
      expect(workoutService.getHealthPending).toHaveBeenCalledTimes(1),
    );
    const correlationIds = [
      vi.mocked(workoutService.syncAllFromCalendar).mock.calls[0][0],
      vi.mocked(workoutService.syncHealthBulk).mock.calls[0][0],
    ];
    expect(new Set(correlationIds).size).toBe(1);
    expect(addToast).toHaveBeenCalledTimes(1);
    // New activities are offered to choose from, never created by the sync.
    expect(workoutService.syncHealthCreate).not.toHaveBeenCalled();
  });

  it("says what the calendar import brought in and what it left as it was", async () => {
    vi.mocked(workoutService.syncAllFromCalendar).mockResolvedValue({
      sync_type: "full",
      processed: 7,
      kept_unchanged: 2,
    });
    render(<Calendar />, { wrapper: MemoryRouter });
    fireEvent.click(screen.getByTestId("sync"));
    await waitFor(() => expect(addToast).toHaveBeenCalledTimes(1));
    const [message, kind] = vi.mocked(addToast).mock.calls[0];
    expect(message).toContain("7");
    expect(message).toContain("2");
    expect(kind).toBe("success");
  });

  it("builds the success toast from the counts, not the backend text, and logs nothing", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    vi.mocked(workoutService.syncHealthBulk).mockImplementation(async (id) => ({
      synced: 2,
      not_found: 1,
      total: 3,
      failed: 0,
      outcome: "success",
      correlation_id: id,
      issues: [],
      message: "BACKEND TEXT",
    }));
    render(<Calendar />, { wrapper: MemoryRouter });
    await waitFor(() =>
      expect(workoutService.getWorkouts).toHaveBeenCalledTimes(3),
    );
    fireEvent.click(screen.getByTestId("sync"));

    await waitFor(() => expect(addToast).toHaveBeenCalled());
    expect(addToast).toHaveBeenCalledWith(
      "Sincronización de salud: 2 emparejado(s), 1 sin coincidencia.",
      "success",
    );
    expect(log).not.toHaveBeenCalled();
    log.mockRestore();
  });

  it("treats partial 200 responses as stage-aware diagnostics", async () => {
    vi.mocked(workoutService.syncHealthBulk).mockImplementation(async (id) => ({
      synced: 1,
      not_found: 0,
      total: 2,
      failed: 1,
      outcome: "partial",
      correlation_id: id,
      issues: [
        {
          stage: "processing",
          code: "GOOGLE_HEALTH_ACTIVITY_PROCESSING_FAILED",
          retryable: false,
          count: 1,
        },
      ],
    }));
    render(<Calendar />, { wrapper: MemoryRouter });
    await waitFor(() =>
      expect(workoutService.getWorkouts).toHaveBeenCalledTimes(3),
    );
    fireEvent.click(screen.getByTestId("sync"));

    await waitFor(() => expect(addToast).toHaveBeenCalled());
    expect(addToast.mock.calls[0][0]).toContain("procesar o asociar");
    expect(addToast.mock.calls[0][1]).toBe("error");
    expect(addToast.mock.calls[0][2]).toBe(10000);
    expect(addToast.mock.calls[0][0]).not.toBe("Sincronización completada");
  });

  it.each([
    [false, "does not report a missing Calendar to a user without one", false],
    [true, "reports a missing Calendar to a user who had one", true],
  ])("has_calendar=%s: %s", async (hasCalendar, _name, reported) => {
    auth.user = { has_calendar: hasCalendar };
    vi.mocked(workoutService.syncAllFromCalendar).mockRejectedValue(
      new SyncDiagnosticError({
        stage: "google_calendar",
        code: "GOOGLE_CALENDAR_REAUTH_REQUIRED",
        retryable: false,
        correlationId: "50debc2b-c826-46d0-9b6e-bf2a4dd9257f",
      }),
    );
    render(<Calendar />, { wrapper: MemoryRouter });
    fireEvent.click(screen.getByTestId("sync"));
    await waitFor(() => expect(addToast).toHaveBeenCalled());
    expect(addToast.mock.calls[0][1]).toBe(reported ? "error" : "success");
    auth.user = { has_calendar: true };
  });

  it("shows a safe thrown stage and releases the spinner", async () => {
    const correlationId = "50debc2b-c826-46d0-9b6e-bf2a4dd9257f";
    vi.mocked(workoutService.syncHealthBulk).mockRejectedValue(
      new SyncDiagnosticError({
        stage: "database_persistence",
        code: "HEALTH_PERSISTENCE_FAILED",
        retryable: true,
        correlationId,
      }),
    );
    render(<Calendar />, { wrapper: MemoryRouter });
    await waitFor(() =>
      expect(workoutService.getWorkouts).toHaveBeenCalledTimes(3),
    );
    fireEvent.click(screen.getByTestId("sync"));

    await waitFor(() =>
      expect(screen.getByTestId("sync").textContent).toBe("sync"),
    );
    expect(addToast.mock.calls[0][0]).toContain(
      "No se aplicaron los cambios pendientes",
    );
    expect(addToast.mock.calls[0][0]).toContain(correlationId);
  });

  it("releases the spinner and reports completion after StrictMode effect replay", async () => {
    const firstStep = deferred<{ message: string }>();
    vi.mocked(workoutService.syncAllFromCalendar).mockReturnValue(
      firstStep.promise,
    );
    render(
      <StrictMode>
        <Calendar />
      </StrictMode>,
      { wrapper: MemoryRouter },
    );
    // The query cache dedupes StrictMode's replayed mount into one request.
    await waitFor(() =>
      expect(workoutService.getWorkouts).toHaveBeenCalledTimes(3),
    );

    fireEvent.click(screen.getByTestId("sync"));
    expect(screen.getByTestId("sync").textContent).toBe("syncing");
    firstStep.resolve({ message: "ok" });

    await waitFor(() =>
      expect(screen.getByTestId("sync").textContent).toBe("sync"),
    );
    expect(addToast).toHaveBeenCalledWith(
      "Sincronización completada",
      "success",
    );
  });

  it("treats malformed success responses as HTTP diagnostics", async () => {
    const correlationId = "50debc2b-c826-46d0-9b6e-bf2a4dd9257f";
    vi.mocked(workoutService.syncHealthBulk).mockRejectedValue(
      invalidSyncResponse(correlationId),
    );
    render(<Calendar />, { wrapper: MemoryRouter });
    await waitFor(() =>
      expect(workoutService.getWorkouts).toHaveBeenCalledTimes(3),
    );
    fireEvent.click(screen.getByTestId("sync"));

    await waitFor(() => expect(addToast).toHaveBeenCalled());
    expect(addToast.mock.calls[0][0]).toContain(
      "No se pudo comunicar con GymHub",
    );
    expect(addToast.mock.calls[0][0]).toContain(correlationId);
    expect(screen.getByTestId("sync").textContent).toBe("sync");
  });

  it("refreshes live modal data after success", async () => {
    // Three month requests on load; the refresh after the sync brings the workout.
    let calls = 0;
    vi.mocked(workoutService.getWorkouts).mockImplementation(async () =>
      ++calls === 4 ? [refreshedWorkout] : [],
    );
    render(<Calendar />, { wrapper: MemoryRouter });
    await waitFor(() =>
      expect(workoutService.getWorkouts).toHaveBeenCalledTimes(3),
    );
    fireEvent.click(screen.getByTestId("sync"));

    await waitFor(() =>
      expect(screen.getByTestId("modal-calories").textContent).toBe("420"),
    );
    expect(addToast).toHaveBeenCalledWith(
      "Sincronización completada",
      "success",
    );
  });

  it("does not claim success when the final refresh fails", async () => {
    let calls = 0;
    vi.mocked(workoutService.getWorkouts).mockImplementation(async () => {
      if (++calls === 1) return [refreshedWorkout];
      if (calls <= 3) return [];
      throw invalidSyncResponse("50debc2b-c826-46d0-9b6e-bf2a4dd9257f");
    });
    render(<Calendar />, { wrapper: MemoryRouter });
    await waitFor(() =>
      expect(screen.getByTestId("modal-calories").textContent).toBe("420"),
    );
    fireEvent.click(screen.getByTestId("sync"));

    await waitFor(() => expect(addToast).toHaveBeenCalled());
    expect(addToast.mock.calls[0][0]).toContain(
      "No se pudo comunicar con GymHub",
    );
    expect(addToast.mock.calls[0][1]).toBe("error");
    expect(screen.getByTestId("modal-calories").textContent).toBe("420");
  });

  it("deletes the workout, refreshes the list and confirms with a success toast", async () => {
    vi.mocked(workoutService.deleteWorkout).mockResolvedValue({
      message: "ok",
    });
    render(<Calendar />, { wrapper: MemoryRouter });
    await waitFor(() =>
      expect(workoutService.getWorkouts).toHaveBeenCalledTimes(3),
    );
    fireEvent.click(screen.getByTestId("delete"));

    await waitFor(() =>
      expect(addToast).toHaveBeenCalledWith(expect.any(String), "success"),
    );
    expect(workoutService.deleteWorkout).toHaveBeenCalledWith("workout-1");
    expect(
      vi.mocked(workoutService.getWorkouts).mock.calls.length,
    ).toBeGreaterThan(3);
  });

  it("shows an error toast and does not refresh when the delete fails", async () => {
    vi.mocked(workoutService.deleteWorkout).mockRejectedValue(new Error("x"));
    render(<Calendar />, { wrapper: MemoryRouter });
    await waitFor(() =>
      expect(workoutService.getWorkouts).toHaveBeenCalledTimes(3),
    );
    fireEvent.click(screen.getByTestId("delete"));

    await waitFor(() =>
      expect(addToast).toHaveBeenCalledWith(expect.any(String), "error"),
    );
    expect(addToast).not.toHaveBeenCalledWith(expect.any(String), "success");
    expect(workoutService.getWorkouts).toHaveBeenCalledTimes(3);
  });

  it("asks about new activities only after the unread lines are closed", async () => {
    vi.mocked(workoutService.syncAllFromCalendar).mockResolvedValue({
      message: "ok",
      unread_lines: [{ date: "2026-07-16", line: "Press ??" }],
    });
    vi.mocked(workoutService.getHealthPending).mockResolvedValue([
      {
        log_id: "a",
        activity_name: "Run",
        start_time: "2026-07-16T09:00:00",
        duration_min: 30,
      },
    ]);
    render(<Calendar />, { wrapper: MemoryRouter });
    fireEvent.click(screen.getByTestId("sync"));
    await screen.findByText("Press ??");
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    await screen.findByText("Importar de Google Health");
  });
});
