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

describe("useCalendarWorkouts", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lets only the latest refetch decide the workouts", async () => {
    const initial = deferred<Workout[]>();
    const older = deferred<Workout[]>();
    const newer = deferred<Workout[]>();
    vi.mocked(workoutService.getWorkouts)
      .mockReturnValueOnce(initial.promise)
      .mockReturnValueOnce(older.promise)
      .mockReturnValueOnce(newer.promise);
    const { result } = renderHook(() => useCalendarWorkouts());
    expect(result.current.loading).toBe(true);
    await act(async () => initial.resolve([workout("first")]));
    await waitFor(() => expect(result.current.loading).toBe(false));

    let olderRequest!: Promise<Workout[]>;
    let newerRequest!: Promise<Workout[]>;
    act(() => {
      olderRequest = result.current.fetchWorkouts();
      newerRequest = result.current.fetchWorkouts();
    });
    // A refresh keeps the list on screen instead of going back to loading.
    expect(result.current.loading).toBe(false);
    expect(result.current.workouts[0].id).toBe("first");

    await act(async () => newer.resolve([workout("new")]));
    await newerRequest;
    await act(async () => older.resolve([workout("old")]));
    await olderRequest;
    expect(result.current.workouts[0].id).toBe("new");
  });

  it("preserves workouts on refresh failure and propagates only when requested", async () => {
    vi.mocked(workoutService.getWorkouts)
      .mockResolvedValueOnce([workout("visible")])
      .mockRejectedValueOnce(new Error("offline"))
      .mockRejectedValueOnce(new Error("offline"));
    const { result } = renderHook(() => useCalendarWorkouts());
    await waitFor(() => expect(result.current.workouts).toHaveLength(1));

    await act(async () => {
      expect(await result.current.fetchWorkouts()).toEqual([]);
    });
    await waitFor(() => expect(result.current.error).toBe(true));
    expect(result.current.workouts[0].id).toBe("visible");

    await expect(
      act(async () => result.current.fetchWorkouts({ propagateError: true })),
    ).rejects.toThrow("offline");
  });
});
