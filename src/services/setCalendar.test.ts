import { afterEach, describe, expect, it } from "vitest";
import { workoutService } from "./workout";
import { installFakeHttp } from "../test/fakeHttp";

let restore = () => {};
afterEach(() => restore());

describe("workoutService.setCalendar", () => {
  it("setCalendar sends calendar_id as a query param so reserved characters are encoded", async () => {
    // Google holiday calendars look like "en.spain#holiday@group.v.calendar.google.com";
    // a raw "#" would cut the query string and send the wrong id.
    const id = "en.spain#holiday@group.v.calendar.google.com";
    const http = installFakeHttp(() => ({
      status: 200,
      data: { message: "Calendar updated" },
    }));
    restore = http.restore;
    await workoutService.setCalendar(id);
    const req = http.requests[0];
    expect(req).toMatchObject({
      method: "post",
      url: "/workouts/set-calendar",
      params: { calendar_id: id },
    });
  });
});
