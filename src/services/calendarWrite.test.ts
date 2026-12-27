import { afterEach, describe, expect, it, vi } from "vitest";
import { workoutService } from "./workout";
import { onCalendarWriteFailed } from "./calendarWrite";
import { installFakeHttp } from "../test/fakeHttp";

let restore = () => {};
afterEach(() => restore());

const times = {
  start_time: "2026-12-20T10:00:00",
  end_time: "2026-12-20T11:00:00",
};

describe("Calendar write warning", () => {
  it.each(["written", "skipped"])("says nothing when %s", async (state) => {
    restore = installFakeHttp(() => ({
      status: 200,
      data: { id: "w1", calendar_sync: state },
    })).restore;
    const listener = vi.fn();
    const stop = onCalendarWriteFailed(listener);
    await workoutService.updateWorkoutTimes("w1", times);
    stop();
    expect(listener).not.toHaveBeenCalled();
  });

  it("offers a retry that saves the session again, without duplicating it", async () => {
    let state = "failed";
    const http = installFakeHttp(() => ({
      status: 200,
      data: { id: "w1", ...times, calendar_sync: state },
    }));
    restore = http.restore;
    let retry: (() => Promise<boolean>) | undefined;
    const stop = onCalendarWriteFailed((again) => (retry = again));
    await workoutService.createWorkout({
      ...times,
      title: "Pecho",
      exercise_sets: [],
    });
    state = "written";
    await expect(retry!()).resolves.toBe(true);
    stop();
    expect(http.requests.map((r) => [r.method, r.url])).toEqual([
      ["post", "/workouts"],
      ["patch", "/workouts/w1"],
    ]);
  });
});
