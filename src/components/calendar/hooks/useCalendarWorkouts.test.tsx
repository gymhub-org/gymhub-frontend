import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { workoutService, type Workout } from "../../../services/workout";
import { useCalendarWorkouts } from "./useCalendarWorkouts";

vi.mock("../../../services/workout", () => ({
  workoutService: { getWorkouts: vi.fn() },
}));

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const workout = (id: string): Workout => ({
  id,
  user_id: "user",
  start_time: "2026-07-16T10:00:00",
  end_time: "2026-07-16T11:00:00",
  title: id,
  exercise_sets: [],
});

const inMonth = (id: string, month: number): Workout => ({
  ...workout(id),
  start_time: `2026-${String(month).padStart(2, "0")}-10T10:00:00`,
  end_time: `2026-${String(month).padStart(2, "0")}-10T11:00:00`,
});

describe("useCalendarWorkouts", () => {
  beforeEach(() => vi.resetAllMocks());

  it("asks only for the visible month and its neighbours", async () => {
    vi.mocked(workoutService.getWorkouts).mockResolvedValue([]);
    renderHook(() => useCalendarWorkouts(new Date(2026, 6, 16)));
    await waitFor(() =>
      expect(workoutService.getWorkouts).toHaveBeenCalledTimes(1),
    );
    const [start, end] = vi.mocked(workoutService.getWorkouts).mock.calls[0];
    // June 1st through August 31st, local month bounds as naive UTC.
    expect(new Date(`${start}Z`).getMonth()).toBe(5);
    expect(new Date(`${end}Z`).getMonth()).toBe(7);
  });

  it("loads only the missing month on navigation and keeps what it has", async () => {
    vi.mocked(workoutService.getWorkouts)
      .mockResolvedValueOnce([inMonth("june", 6), inMonth("july", 7)])
      .mockResolvedValueOnce([inMonth("sept", 9)]);
    const { result, rerender } = renderHook(
      ({ date }) => useCalendarWorkouts(date),
      { initialProps: { date: new Date(2026, 6, 16) } },
    );
    await waitFor(() => expect(result.current.workouts).toHaveLength(2));

    // August is already inside the first window: no request.
    rerender({ date: new Date(2026, 7, 16) });
    await waitFor(() =>
      expect(workoutService.getWorkouts).toHaveBeenCalledTimes(2),
    );
    // Its neighbour September was missing, and only that span was asked for.
    const [start] = vi.mocked(workoutService.getWorkouts).mock.calls[1];
    expect(new Date(`${start}Z`).getMonth()).toBe(8);
    await waitFor(() => expect(result.current.workouts).toHaveLength(3));

    // Going back is free: everything is still loaded.
    rerender({ date: new Date(2026, 6, 16) });
    await new Promise((r) => setTimeout(r, 20));
    expect(workoutService.getWorkouts).toHaveBeenCalledTimes(2);
    expect(result.current.workouts).toHaveLength(3);
  });

  it("lets only the latest refresh decide the workouts and loading state", async () => {
    const initial = deferred<Workout[]>();
    const older = deferred<Workout[]>();
    const newer = deferred<Workout[]>();
    vi.mocked(workoutService.getWorkouts)
      .mockReturnValueOnce(initial.promise)
      .mockReturnValueOnce(older.promise)
      .mockReturnValueOnce(newer.promise);
    const { result } = renderHook(() => useCalendarWorkouts());
    await act(async () => initial.resolve([workout("first")]));

    let olderRequest!: Promise<Workout[]>;
    let newerRequest!: Promise<Workout[]>;
    act(() => {
      olderRequest = result.current.fetchWorkouts();
      newerRequest = result.current.fetchWorkouts();
    });
    await act(async () => newer.resolve([workout("new")]));
    await newerRequest;
    expect(result.current.workouts[0].id).toBe("new");
    expect(result.current.loading).toBe(false);

    await act(async () => older.resolve([workout("old")]));
    await olderRequest;
    expect(result.current.workouts[0].id).toBe("new");
    expect(result.current.loading).toBe(false);
  });

  it("preserves workouts on refresh failure and propagates only when requested", async () => {
    vi.mocked(workoutService.getWorkouts)
      .mockResolvedValueOnce([workout("visible")])
      .mockRejectedValueOnce(new Error("offline"))
      .mockRejectedValueOnce(new Error("offline"));
    const { result } = renderHook(() => useCalendarWorkouts());
    await waitFor(() => expect(result.current.workouts).toHaveLength(1));

    await act(async () => {
      await result.current.fetchWorkouts();
    });
    expect(result.current.workouts[0].id).toBe("visible");
    expect(result.current.error).toBe(true);

    await expect(
      act(async () => result.current.fetchWorkouts({ propagateError: true })),
    ).rejects.toThrow("offline");
    await waitFor(() => expect(result.current.loading).toBe(false));
  });
});
