import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { workoutService, type Workout } from "../../../services/workout";
import { useCalendarWorkouts } from "./useCalendarWorkouts";

vi.mock("../../../services/workout", () => ({
  workoutService: { getWorkouts: vi.fn() },
}));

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

/** Local month (0-11) a request's start bound belongs to. */
const monthOf = (start?: string) => new Date(`${start}Z`).getMonth();

/** A backend that answers each month request with that month's workout. */
const serveByMonth = () =>
  vi.mocked(workoutService.getWorkouts).mockImplementation(async (start) => {
    const month = monthOf(start) + 1;
    return [inMonth(`m${month}`, month)];
  });

describe("useCalendarWorkouts", () => {
  beforeEach(() => vi.resetAllMocks());

  it("asks for the visible month and its neighbours, one request each", async () => {
    serveByMonth();
    const { result } = renderHook(() =>
      useCalendarWorkouts(new Date(2026, 6, 16)),
    );
    await waitFor(() => expect(result.current.workouts).toHaveLength(3));
    const months = vi
      .mocked(workoutService.getWorkouts)
      .mock.calls.map(([start]) => monthOf(start))
      .sort();
    expect(months).toEqual([5, 6, 7]);
    expect(result.current.loading).toBe(false);
  });

  it("loads only the missing month on navigation, and going back is free", async () => {
    serveByMonth();
    const { result, rerender } = renderHook(
      ({ date }) => useCalendarWorkouts(date),
      { initialProps: { date: new Date(2026, 6, 16) } },
    );
    await waitFor(() => expect(result.current.workouts).toHaveLength(3));

    rerender({ date: new Date(2026, 7, 16) });
    await waitFor(() =>
      expect(workoutService.getWorkouts).toHaveBeenCalledTimes(4),
    );
    // Only September was missing.
    expect(
      monthOf(vi.mocked(workoutService.getWorkouts).mock.calls[3][0]),
    ).toBe(8);
    await waitFor(() =>
      expect(result.current.workouts.map((w) => w.id)).toEqual([
        "m7",
        "m8",
        "m9",
      ]),
    );

    rerender({ date: new Date(2026, 6, 16) });
    await waitFor(() => expect(result.current.workouts).toHaveLength(3));
    expect(workoutService.getWorkouts).toHaveBeenCalledTimes(4);
  });

  it("refreshes the visible window and resolves with the fresh list", async () => {
    serveByMonth();
    const { result } = renderHook(() =>
      useCalendarWorkouts(new Date(2026, 6, 16)),
    );
    await waitFor(() => expect(result.current.workouts).toHaveLength(3));

    vi.mocked(workoutService.getWorkouts).mockImplementation(async (start) => [
      inMonth(`fresh${monthOf(start)}`, monthOf(start) + 1),
    ]);
    let fresh: Workout[] = [];
    await act(async () => {
      fresh = await result.current.fetchWorkouts();
    });
    expect(fresh.map((w) => w.id)).toEqual(["fresh5", "fresh6", "fresh7"]);
    await waitFor(() =>
      expect(result.current.workouts.map((w) => w.id)).toEqual([
        "fresh5",
        "fresh6",
        "fresh7",
      ]),
    );
  });

  it("preserves workouts on refresh failure and propagates only when requested", async () => {
    serveByMonth();
    const { result } = renderHook(() =>
      useCalendarWorkouts(new Date(2026, 6, 16)),
    );
    await waitFor(() => expect(result.current.workouts).toHaveLength(3));

    vi.mocked(workoutService.getWorkouts).mockRejectedValue(
      new Error("offline"),
    );
    await act(async () => {
      expect(await result.current.fetchWorkouts()).toEqual([]);
    });
    await waitFor(() => expect(result.current.error).toBe(true));
    expect(result.current.workouts).toHaveLength(3);

    await expect(
      act(async () => result.current.fetchWorkouts({ propagateError: true })),
    ).rejects.toThrow("offline");
  });
});
