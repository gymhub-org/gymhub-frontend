import { afterEach, describe, expect, it } from "vitest";
import { authService, type AuthResponse, type User } from "./auth";
import { exerciseService } from "./exercise";
import {
  exerciseRequestService,
  type ExerciseRequest,
} from "./exerciseRequests";
import { feedbackService } from "./feedbackService";
import { healthConnectionService } from "./healthConnection";
import {
  healthService,
  type DailyHealth,
  type SleepLog,
  type WeightLogEntry,
} from "./health";
import { analyticsService } from "./analytics";
import { workoutService, type Workout } from "./workout";
import { installFakeHttp, type RecordedRequest } from "../test/fakeHttp";

/**
 * Contract tests: each service call goes through the real axios instance with
 * only the HTTP transport replaced. The oracle is the outgoing request (method,
 * path including trailing slash, query params, JSON body) and the value the
 * service hands back for a response shaped like the backend schemas
 * (gymhub-backend `app/schemas.py` and routers on origin/main).
 */

let restore = () => {};
afterEach(() => restore());

async function run(
  reply: unknown,
  call: () => Promise<unknown>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<{ req: RecordedRequest; result: any }> {
  const http = installFakeHttp(() => ({ status: 200, data: reply }));
  restore = http.restore;
  const result = await call();
  expect(http.requests).toHaveLength(1);
  const req = http.requests[0];
  return { req, result };
}

const sent = (r: RecordedRequest) => ({
  method: r.method,
  url: r.url,
  params: r.params,
  body: r.body,
});

// ---- Fixtures shaped like the backend responses -------------------------

const user = {
  id: "u1",
  email: "ana@example.com",
  name: "Ana",
  picture_url: null,
  is_root: 0,
  has_calendar: true,
  health_connected: true,
  health_reconnect_required: false,
  height_cm: 172.5,
} as unknown as User;

const authResponse: AuthResponse = {
  access_token: "jwt",
  token_type: "bearer",
  user,
};

const workout: Workout = {
  id: "w1",
  user_id: "u1",
  start_time: "2026-12-01T10:00:00",
  end_time: "2026-12-01T11:00:00",
  title: "Pecho",
  google_event_id: "ev1",
  exercise_sets: [
    {
      id: "s1",
      exercise_id: "e1",
      value: "45-40",
      measurement: "kg",
      is_completed: true,
      exercise: {
        id: "e1",
        name: "Press Banca",
        muscle: { id: "m1", name: "pecho" },
      },
    },
  ],
  health_data: {
    health_log_id: "log1",
    calories: 300,
    heart_rate_avg: 120,
    duration_ms: 3600000,
    activity_name: "Weights",
    azm_fat_burn: 10,
    azm_cardio: 5,
    azm_peak: 0,
    distance_km: 0,
    elevation_gain_m: 0,
    has_gps: false,
  },
};

const workoutCreate = {
  start_time: "2026-12-01T10:00:00",
  end_time: "2026-12-01T11:00:00",
  title: "Pecho",
  exercise_sets: [
    {
      exercise_id: "e1",
      value: "45-40",
      measurement: "kg",
      is_completed: false,
    },
  ],
};

const CORRELATION = "123e4567-e89b-42d3-a456-426614174000";
const syncBase = {
  failed: 0,
  outcome: "success",
  correlation_id: CORRELATION,
  issues: [],
  message: "",
};

const exerciseRequest: ExerciseRequest = {
  id: "r1",
  type: "exercise",
  exercise_name: "Press militar",
  muscle_id: "m1",
  status: "pending",
  created_at: "2026-12-01T10:00:00",
  requested_by: { id: "u1", name: "Ana", email: "ana@example.com" },
};

// ---- auth ----------------------------------------------------------------

describe("authService contract", () => {
  it("loginWithGoogle posts the code and returns the token + user", async () => {
    const { req, result } = await run(authResponse, () =>
      authService.loginWithGoogle("code-123"),
    );
    expect(sent(req)).toMatchObject({
      method: "post",
      url: "/auth/google",
      body: { code: "code-123" },
    });
    expect(result).toEqual(authResponse);
  });

  it("refreshSession posts to /auth/refresh without a body", async () => {
    const { req, result } = await run(authResponse, () =>
      authService.refreshSession(),
    );
    expect(sent(req)).toMatchObject({
      method: "post",
      url: "/auth/refresh",
      body: undefined,
    });
    expect(result.user.is_root).toBe(0);
  });

  it("serverLogout posts to /auth/logout", async () => {
    const { req } = await run({ message: "ok" }, () =>
      authService.serverLogout(),
    );
    expect(sent(req)).toMatchObject({ method: "post", url: "/auth/logout" });
  });

  it("getCurrentUser reads /auth/me", async () => {
    const { req, result } = await run(user, () => authService.getCurrentUser());
    expect(sent(req)).toMatchObject({ method: "get", url: "/auth/me" });
    expect(result).toEqual(user);
  });

  it("updateProfile puts height_cm to /auth/me", async () => {
    const { req } = await run(user, () =>
      authService.updateProfile({ height_cm: 180 }),
    );
    expect(sent(req)).toMatchObject({
      method: "put",
      url: "/auth/me",
      body: { height_cm: 180 },
    });
  });
});

// ---- exercises and muscles -----------------------------------------------

describe("exerciseService contract", () => {
  const muscle = { id: "m1", name: "pecho" };
  const exercise = { id: "e1", name: "Press Banca", muscle_id: "m1", muscle };

  it("getMuscles", async () => {
    const { req, result } = await run([muscle], () =>
      exerciseService.getMuscles(),
    );
    expect(sent(req)).toMatchObject({ method: "get", url: "/muscles" });
    expect(result).toEqual([muscle]);
  });

  it.each([
    [undefined, {}],
    ["m1", { muscle_id: "m1" }],
  ])(
    "getExercises(%s) sends only the filters it has",
    async (muscleId, params) => {
      const { req, result } = await run([exercise], () =>
        exerciseService.getExercises(muscleId),
      );
      expect(sent(req)).toMatchObject({
        method: "get",
        url: "/exercises",
        params,
      });
      expect(result).toEqual([exercise]);
    },
  );

  it("createExercise maps muscleId to muscle_id", async () => {
    const { req } = await run(exercise, () =>
      exerciseService.createExercise("Press Banca", "m1"),
    );
    expect(sent(req)).toMatchObject({
      method: "post",
      url: "/exercises",
      body: { name: "Press Banca", muscle_id: "m1" },
    });
  });

  it("createMuscle, updateMuscle, deleteMuscle", async () => {
    let r = await run(muscle, () => exerciseService.createMuscle("pecho"));
    expect(sent(r.req)).toMatchObject({
      method: "post",
      url: "/muscles",
      body: { name: "pecho" },
    });
    r = await run(muscle, () => exerciseService.updateMuscle("m1", "pectoral"));
    expect(sent(r.req)).toMatchObject({
      method: "put",
      url: "/muscles/m1",
      body: { name: "pectoral" },
    });
    r = await run({}, () => exerciseService.deleteMuscle("m1"));
    expect(sent(r.req)).toMatchObject({ method: "delete", url: "/muscles/m1" });
  });

  it("updateExercise and deleteExercise", async () => {
    let r = await run(exercise, () =>
      exerciseService.updateExercise("e1", "Press plano"),
    );
    expect(sent(r.req)).toMatchObject({
      method: "put",
      url: "/exercises/e1",
      body: { name: "Press plano" },
    });
    r = await run({}, () => exerciseService.deleteExercise("e1"));
    expect(sent(r.req)).toMatchObject({
      method: "delete",
      url: "/exercises/e1",
    });
  });

  it("getExerciseMedia returns the ExerciseMedia shape, nulls included", async () => {
    const media = {
      video_url_1: "https://youtu.be/x",
      video_url_2: null,
      image_url: null,
    };
    const { req, result } = await run(media, () =>
      exerciseService.getExerciseMedia("e1"),
    );
    expect(sent(req)).toMatchObject({
      method: "get",
      url: "/exercises/e1/media",
    });
    expect(result).toEqual(media);
  });
});

// ---- exercise requests ---------------------------------------------------

describe("exerciseRequestService contract", () => {
  it("createRequest posts to /exercise-requests (no trailing slash: the route is '')", async () => {
    const body = {
      type: "exercise" as const,
      exercise_name: "Press militar",
      muscle_id: "m1",
    };
    const { req, result } = await run(exerciseRequest, () =>
      exerciseRequestService.createRequest(body),
    );
    expect(sent(req)).toMatchObject({
      method: "post",
      url: "/exercise-requests",
      body,
    });
    expect(result).toEqual(exerciseRequest);
  });

  it("getMyRequests", async () => {
    const { req } = await run([exerciseRequest], () =>
      exerciseRequestService.getMyRequests(),
    );
    expect(sent(req)).toMatchObject({
      method: "get",
      url: "/exercise-requests/my",
    });
  });

  it.each([
    [undefined, {}],
    ["pending", { status: "pending" }],
  ])("getAllRequests(%s)", async (status, params) => {
    const { req } = await run([], () =>
      exerciseRequestService.getAllRequests(status),
    );
    expect(sent(req)).toMatchObject({
      method: "get",
      url: "/exercise-requests",
      params,
    });
  });

  it("approve and reject use PUT on the action sub-path", async () => {
    let r = await run(exerciseRequest, () =>
      exerciseRequestService.approveRequest("r1"),
    );
    expect(sent(r.req)).toMatchObject({
      method: "put",
      url: "/exercise-requests/r1/approve",
    });
    r = await run(exerciseRequest, () =>
      exerciseRequestService.rejectRequest("r1", "duplicado"),
    );
    expect(sent(r.req)).toMatchObject({
      method: "put",
      url: "/exercise-requests/r1/reject",
      body: { rejection_reason: "duplicado" },
    });
    r = await run(exerciseRequest, () =>
      exerciseRequestService.rejectRequest("r1"),
    );
    expect(r.req.body).toEqual({ rejection_reason: null });
  });

  it("delete, update and adminEdit", async () => {
    let r = await run({}, () => exerciseRequestService.deleteRequest("r1"));
    expect(sent(r.req)).toMatchObject({
      method: "delete",
      url: "/exercise-requests/r1",
    });
    r = await run(exerciseRequest, () =>
      exerciseRequestService.updateRequest("r1", { exercise_name: "X" }),
    );
    expect(sent(r.req)).toMatchObject({
      method: "put",
      url: "/exercise-requests/r1",
      body: { exercise_name: "X" },
    });
    r = await run(exerciseRequest, () =>
      exerciseRequestService.adminEditRequest("r1", { muscle_id: "m2" }),
    );
    expect(sent(r.req)).toMatchObject({
      method: "put",
      url: "/exercise-requests/r1/admin-edit",
      body: { muscle_id: "m2" },
    });
  });
});

// ---- feedback, health and weight -----------------------------------------

describe("feedbackService contract", () => {
  it("submit and getAll use the canonical '/feedback/' path", async () => {
    let r = await run({}, () =>
      feedbackService.submit({ message: "Muy buena", rating: 5 }),
    );
    expect(sent(r.req)).toMatchObject({
      method: "post",
      url: "/feedback/",
      body: { message: "Muy buena", rating: 5 },
    });
    const item = {
      id: "f1",
      message: "Muy buena",
      rating: null,
      created_at: "2026-12-01T10:00:00",
      user_name: "Ana",
      user_email: "ana@example.com",
    };
    const all = await run([item], () => feedbackService.getAll());
    expect(sent(all.req)).toMatchObject({ method: "get", url: "/feedback/" });
    expect(all.result).toEqual([item]);
  });
});

describe("healthConnectionService contract", () => {
  it("getStatus returns the status shape of GET /auth/health/status", async () => {
    const status = {
      provider: "google_health",
      connected: false,
      reconnect_required: true,
      has_location_scope: false,
      missing_scopes: [],
    };
    const { req, result } = await run(status, () =>
      healthConnectionService.getStatus(),
    );
    expect(sent(req)).toMatchObject({
      method: "get",
      url: "/auth/health/status",
    });
    expect(result).toEqual(status);
  });

  it("getAuthUrl reads GET /auth/health and disconnect sends DELETE /auth/health", async () => {
    let r = await run({ url: "https://accounts.example/consent" }, () =>
      healthConnectionService.getAuthUrl(),
    );
    expect(sent(r.req)).toMatchObject({ method: "get", url: "/auth/health" });
    expect(r.result).toEqual({ url: "https://accounts.example/consent" });
    const d = await run({ message: "disconnected" }, () =>
      healthConnectionService.disconnect(),
    );
    expect(sent(d.req)).toMatchObject({
      method: "delete",
      url: "/auth/health",
    });
  });
});

describe("healthService contract", () => {
  const sleep: SleepLog = {
    id: "sl1",
    user_id: "u1",
    health_log_id: null,
    date: "2026-12-01",
    start_time: "2026-11-30T23:00:00",
    end_time: "2026-12-01T07:00:00",
    duration_ms: 28800000,
    efficiency: 90,
    minutes_asleep: 450,
    minutes_awake: 30,
    minutes_to_fall_asleep: 10,
    time_in_bed: 480,
    minutes_deep: 80,
    minutes_light: 250,
    minutes_rem: 100,
    minutes_wake: 20,
    is_main_sleep: true,
    log_type: null,
  };
  const daily: DailyHealth = {
    id: "d1",
    user_id: "u1",
    date: "2026-12-01",
    steps: 9000,
    floors: 3,
    resting_heart_rate: 58,
    calories_out: 2500,
    minutes_sedentary: 600,
    minutes_lightly_active: 200,
    minutes_fairly_active: 30,
    minutes_very_active: 20,
    distance_km: 6.5,
  };
  const weight: WeightLogEntry = {
    id: "wl1",
    date: "2026-12-01",
    weight_kg: 80.5,
    body_fat_pct: null,
    created_at: "2026-12-01T08:00:00",
  };

  it.each([
    [undefined, "/health/sync?full=false"],
    [true, "/health/sync?full=true"],
  ])("sync(%s)", async (full, url) => {
    const result = {
      sleep_synced: 1,
      days_synced: 2,
      from_date: "2026-11-01",
      to_date: "2026-12-01",
    };
    const { req, result: got } = await run(result, () =>
      healthService.sync(full),
    );
    expect(sent(req)).toMatchObject({ method: "post", url });
    expect(got).toEqual(result);
  });

  it("getSyncStatus", async () => {
    const s = {
      last_sleep_date: "2026-12-01",
      last_daily_date: null,
      has_data: true,
    };
    const { req, result } = await run(s, () => healthService.getSyncStatus());
    expect(sent(req)).toMatchObject({
      method: "get",
      url: "/health/sync-status",
    });
    expect(result).toEqual(s);
  });

  it("getSleep and getDaily carry days in the query string, default 30", async () => {
    let r = await run([sleep], () => healthService.getSleep());
    expect(r.req.url).toBe("/health/sleep?days=30");
    expect(r.result).toEqual([sleep]);
    r = await run([daily], () => healthService.getDaily(90));
    expect(r.req.url).toBe("/health/daily?days=90");
    expect(r.result).toEqual([daily]);
  });

  it("weight log CRUD", async () => {
    let r = await run([weight], () => healthService.getWeightLogs());
    expect(r.req.url).toBe("/weight/?days=90");
    expect(r.result).toEqual([weight]);
    r = await run(weight, () =>
      healthService.logWeight({
        date: "2026-12-01",
        weight_kg: 80.5,
        body_fat_pct: 18,
      }),
    );
    expect(sent(r.req)).toMatchObject({
      method: "post",
      url: "/weight/",
      body: { date: "2026-12-01", weight_kg: 80.5, body_fat_pct: 18 },
    });
    r = await run({}, () => healthService.deleteWeightLog("wl1"));
    expect(sent(r.req)).toMatchObject({ method: "delete", url: "/weight/wl1" });
  });
});

// ---- analytics -----------------------------------------------------------

describe("analyticsService contract", () => {
  it("getWeightProgress sends exercise_id and days", async () => {
    const points = [{ date: "2026-12-01T00:00:00", value: 100 }];
    const { req, result } = await run(points, () =>
      analyticsService.getWeightProgress("e1"),
    );
    expect(sent(req)).toMatchObject({
      method: "get",
      url: "/analytics/weight-progress",
      params: { exercise_id: "e1", days: 30 },
    });
    expect(result).toEqual(points);
  });

  it.each([
    [undefined, { days: 730 }],
    ["m1", { days: 730, muscle_id: "m1" }],
  ])("getExerciseFrequency(%s)", async (muscleId, params) => {
    const rows = [
      { exercise_name: "Press Banca", count: 4, muscle_name: "pecho" },
    ];
    const { req, result } = await run(rows, () =>
      analyticsService.getExerciseFrequency(muscleId),
    );
    expect(sent(req)).toMatchObject({
      method: "get",
      url: "/analytics/frequency",
      params,
    });
    expect(result).toEqual(rows);
  });

  it("getMaxLifts and getExerciseHistory", async () => {
    const lift = {
      exercise_id: "e1",
      exercise_name: "Press Banca",
      muscle_name: "pecho",
      max_value: 100,
      measurement: "kg",
      date: "2026-12-01T00:00:00",
    };
    let r = await run([lift], () => analyticsService.getMaxLifts());
    expect(sent(r.req)).toMatchObject({
      method: "get",
      url: "/analytics/max-lifts",
    });
    expect(r.result).toEqual([lift]);
    r = await run([], () => analyticsService.getExerciseHistory("e1"));
    expect(sent(r.req)).toMatchObject({
      method: "get",
      url: "/analytics/exercise-history/e1",
    });
  });

  it("getSummary keeps null durations", async () => {
    const summary = {
      workout_count: 0,
      prev_workout_count: 0,
      total_volume_kg: 0,
      prev_total_volume_kg: 0,
      avg_duration_min: null,
      prev_avg_duration_min: null,
      pr_count: 0,
      prev_pr_count: 0,
    };
    const { req, result } = await run(summary, () =>
      analyticsService.getSummary(),
    );
    expect(sent(req)).toMatchObject({
      method: "get",
      url: "/analytics/summary",
      params: { days: 30 },
    });
    expect(result.avg_duration_min).toBeNull();
  });

  it.each([
    [
      "getWorkoutFrequency",
      "/analytics/workout-frequency",
      [{ week: "2026-W48", count: 3 }],
    ],
    [
      "getVolumeTrend",
      "/analytics/volume-trend",
      [{ date: "2026-12-01T00:00:00", volume: 1200, volume_kind: "legacy" }],
    ],
    [
      "getMuscleBalance",
      "/analytics/muscle-balance",
      [{ week: "2026-W48", muscle: "pecho", volume: 800 }],
    ],
    [
      "getSessionDurations",
      "/analytics/session-durations",
      [{ date: "2026-12-01T00:00:00", duration_min: 55 }],
    ],
  ] as const)("%s defaults to 90 days", async (method, url, rows) => {
    const { req, result } = await run(rows, () => analyticsService[method]());
    expect(sent(req)).toMatchObject({
      method: "get",
      url,
      params: { days: 90 },
    });
    expect(result).toEqual(rows);
  });
});

// ---- workouts ------------------------------------------------------------

describe("workoutService contract", () => {
  it.each([
    [undefined, undefined, {}],
    ["2026-12-01", undefined, { start_date: "2026-12-01" }],
    [
      "2026-12-01",
      "2026-12-31",
      { start_date: "2026-12-01", end_date: "2026-12-31" },
    ],
  ])("getWorkouts(%s, %s)", async (start, end, params) => {
    const { req, result } = await run([workout], () =>
      workoutService.getWorkouts(start, end),
    );
    expect(sent(req)).toMatchObject({
      method: "get",
      url: "/workouts",
      params,
    });
    expect(result).toEqual([workout]);
  });

  it("create, update and delete", async () => {
    let r = await run(workout, () =>
      workoutService.createWorkout(workoutCreate),
    );
    expect(sent(r.req)).toMatchObject({
      method: "post",
      url: "/workouts",
      body: workoutCreate,
    });
    expect(r.result).toEqual(workout);
    r = await run(workout, () =>
      workoutService.updateWorkout("w1", workoutCreate),
    );
    expect(sent(r.req)).toMatchObject({
      method: "put",
      url: "/workouts/w1",
      body: workoutCreate,
    });
    r = await run({ message: "deleted" }, () =>
      workoutService.deleteWorkout("w1"),
    );
    expect(sent(r.req)).toMatchObject({
      method: "delete",
      url: "/workouts/w1",
    });
  });

  it("syncHealth posts to the workout's sync-health route", async () => {
    const { req } = await run({}, () => workoutService.syncHealth("w1"));
    expect(sent(req)).toMatchObject({
      method: "post",
      url: "/workouts/w1/sync-health",
    });
  });

  it("syncAllFromCalendar is a GET and forwards X-Correlation-ID only when given", async () => {
    let r = await run({ message: "ok" }, () =>
      workoutService.syncAllFromCalendar(),
    );
    expect(sent(r.req)).toMatchObject({
      method: "get",
      url: "/workouts/sync-all",
    });
    expect(r.req.correlationId).toBeUndefined();
    r = await run({ message: "ok" }, () =>
      workoutService.syncAllFromCalendar(CORRELATION),
    );
    expect(r.req.correlationId).toBe(CORRELATION);
  });

  it("syncHealthBulk posts with the correlation id and returns the validated response", async () => {
    const body = { ...syncBase, synced: 2, not_found: 1, total: 3 };
    const { req, result } = await run(body, () =>
      workoutService.syncHealthBulk(CORRELATION),
    );
    expect(sent(req)).toMatchObject({
      method: "post",
      url: "/workouts/sync-health-bulk",
      body: undefined,
    });
    expect(req.correlationId).toBe(CORRELATION);
    expect(result).toEqual(body);
  });

  it("syncHealthBulk rejects a response that breaks the contract", async () => {
    const bad = {
      ...syncBase,
      outcome: "weird",
      synced: 2,
      not_found: 1,
      total: 3,
    };
    await expect(
      run(bad, () => workoutService.syncHealthBulk(CORRELATION)),
    ).rejects.toBeDefined();
  });

  it("syncHealthCreate sends days in the URL and validates created_activities", async () => {
    const body = {
      ...syncBase,
      created: 1,
      created_activities: [{ activity_name: "Weights", date: "2026-12-01" }],
    };
    const { req, result } = await run(body, () =>
      workoutService.syncHealthCreate(CORRELATION),
    );
    expect(sent(req)).toMatchObject({
      method: "post",
      url: "/workouts/sync-health-create-missing?days=30",
    });
    expect(req.correlationId).toBe(CORRELATION);
    expect(result).toEqual(body);
    const r2 = await run(body, () =>
      workoutService.syncHealthCreate(CORRELATION, 7),
    );
    expect(r2.req.url).toBe("/workouts/sync-health-create-missing?days=7");
  });

  it("getRoute returns lat/lon/ele points", async () => {
    const route = [{ lat: 40.1, lon: -3.7, ele: null }];
    const { req, result } = await run(route, () =>
      workoutService.getRoute("w1"),
    );
    expect(sent(req)).toMatchObject({
      method: "get",
      url: "/workouts/w1/route",
    });
    expect(result).toEqual(route);
  });

  it("calendar endpoints", async () => {
    let r = await run({ id: "c1", summary: "GymHub" }, () =>
      workoutService.createCalendar("Mi cal & más"),
    );
    expect(sent(r.req)).toMatchObject({
      method: "post",
      url: "/workouts/create-calendar?name=Mi%20cal%20%26%20m%C3%A1s",
    });
    const cals = [
      { id: "c1", summary: "GymHub", primary: false, selected: true },
    ];
    r = await run(cals, () => workoutService.getCalendars());
    expect(sent(r.req)).toMatchObject({
      method: "get",
      url: "/workouts/calendars",
    });
    expect(r.result).toEqual(cals);
  });

  it("reformatAll, resetAll and cardio endpoints", async () => {
    let r = await run({ updated: 1, failed: 0, total: 1 }, () =>
      workoutService.reformatAll(),
    );
    expect(sent(r.req)).toMatchObject({
      method: "post",
      url: "/workouts/reformat-all",
    });
    r = await run({ message: "ok" }, () => workoutService.resetAll());
    expect(sent(r.req)).toMatchObject({
      method: "post",
      url: "/exercises/reset-all",
    });
    const pending = [
      {
        id: "w2",
        title: "Cardio",
        start_time: "2026-12-01T10:00:00",
        end_time: "2026-12-01T11:00:00",
        activity_name: "Run",
        duration_ms: 3600000,
        calories: 500,
        heart_rate_avg: 140,
        distance_km: 8,
      },
    ];
    r = await run(pending, () => workoutService.getCardioPending());
    expect(sent(r.req)).toMatchObject({
      method: "get",
      url: "/workouts/cardio-pending",
    });
    expect(r.result).toEqual(pending);
    r = await run({ synced: 1, failed: 0, already_synced: 0 }, () =>
      workoutService.syncCardioToCalendar(["w2"]),
    );
    expect(sent(r.req)).toMatchObject({
      method: "post",
      url: "/workouts/sync-cardio-to-calendar",
      body: { workout_ids: ["w2"] },
    });
  });
});

describe("analyticsService volume_kind annotation", () => {
  it("keeps load volume and marks responses without a kind as legacy", async () => {
    const http = installFakeHttp(() => ({
      status: 200,
      data: [
        { date: "2026-12-01T00:00:00", volume: 1200, volume_kind: "load" },
        { date: "2026-12-02T00:00:00", volume: 900 },
      ],
    }));
    try {
      const points = await analyticsService.getVolumeTrend(30);
      expect(points.map((p) => p.volume_kind)).toEqual(["load", "legacy"]);
    } finally {
      http.restore();
    }
  });
});
