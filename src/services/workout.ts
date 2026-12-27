import { reportCalendarWriteFailed } from "./calendarWrite";
import api from "./api";
import { invalidating, queryKeys } from "./queryClient";
import type { TrackingType } from "../utils/setModel";
import {
  invalidSyncResponse,
  isCanonicalUuid,
  type ServerSyncStage,
} from "./syncDiagnostics";

export type SyncOutcome = "success" | "partial" | "no_data" | "skipped";

export interface SyncIssue {
  stage: ServerSyncStage;
  code: string;
  retryable: boolean;
  count?: number;
}

interface SyncResponseBase {
  failed: number;
  outcome: SyncOutcome;
  correlation_id: string;
  issues: SyncIssue[];
  message?: string;
}

/** A Calendar line that looks like a set and was not imported. */
export interface UnreadLine {
  title?: string | null;
  date: string;
  line: string;
}

/** Result of `/workouts/sync-all`: the counts build the text in the UI language. */
export interface CalendarImportResponse {
  message?: string;
  correlation_id?: string;
  sync_type?: "full" | "incremental";
  processed?: number;
  deleted?: number;
  kept_unchanged?: number;
  unread_lines?: UnreadLine[];
}

export interface HealthBulkSyncResponse extends SyncResponseBase {
  calendar_updated?: number;
  repaired?: number;
  remaining?: number;
  synced: number;
  not_found: number;
  total: number;
  skipped?: string;
}

export interface CreatedHealthActivity {
  activity_name: string;
  date: string;
}

export interface HealthCreateMissingResponse extends SyncResponseBase {
  created: number;
  created_activities: CreatedHealthActivity[];
  /** Chosen ids that were not pending any more. */
  skipped_ids?: string[];
}

const SYNC_OUTCOMES = new Set<SyncOutcome>([
  "success",
  "partial",
  "no_data",
  "skipped",
]);

function isSyncIssue(value: unknown): value is SyncIssue {
  if (!value || typeof value !== "object") return false;
  const issue = value as Record<string, unknown>;
  return (
    [
      "health_auth",
      "health_api",
      "processing",
      "database_persistence",
    ].includes(String(issue.stage)) &&
    typeof issue.code === "string" &&
    typeof issue.retryable === "boolean" &&
    (issue.count === undefined || typeof issue.count === "number")
  );
}

function isSyncResponseBase(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object") return false;
  const response = value as Record<string, unknown>;
  return (
    typeof response.failed === "number" &&
    typeof response.outcome === "string" &&
    SYNC_OUTCOMES.has(response.outcome as SyncOutcome) &&
    isCanonicalUuid(response.correlation_id) &&
    Array.isArray(response.issues) &&
    response.issues.every(isSyncIssue)
  );
}

function validateBulkResponse(
  value: unknown,
  correlationId: string,
): HealthBulkSyncResponse {
  if (
    !isSyncResponseBase(value) ||
    typeof value.synced !== "number" ||
    typeof value.not_found !== "number" ||
    typeof value.total !== "number"
  ) {
    throw invalidSyncResponse(correlationId);
  }
  return value as unknown as HealthBulkSyncResponse;
}

function validateCreateResponse(
  value: unknown,
  correlationId: string,
): HealthCreateMissingResponse {
  if (
    !isSyncResponseBase(value) ||
    typeof value.created !== "number" ||
    !Array.isArray(value.created_activities) ||
    !value.created_activities.every(
      (activity) =>
        activity !== null &&
        typeof activity === "object" &&
        typeof (activity as Record<string, unknown>).activity_name ===
          "string" &&
        typeof (activity as Record<string, unknown>).date === "string",
    )
  ) {
    throw invalidSyncResponse(correlationId);
  }
  return value as unknown as HealthCreateMissingResponse;
}

/** An item of `GET /workouts/health-pending`. */
export interface PendingActivity {
  log_id: string;
  activity_name: string;
  start_time: string;
  duration_min: number;
}

export interface ExerciseSet {
  id?: string;
  exercise_id: string;
  /** Legacy pair, still returned (dual-write) and the only data of old rows. */
  value: string;
  measurement: string;
  is_completed: boolean;
  /** Set model: one row per set. Absent or null on rows that predate it. */
  set_number?: number | null;
  reps?: number | null;
  weight_kg?: number | null;
  duration_s?: number | null;
  distance_m?: number | null;
  exercise?: {
    id: string;
    name: string;
    /** Name in the user's language; fall back to `name` when absent. */
    display_name?: string | null;
    tracking_type?: TrackingType | null;
    muscle?: {
      id: string;
      name: string;
      display_name?: string | null;
    };
  };
}

export type WorkoutKind = "planned" | "strength" | "cardio";

export interface Workout {
  /** Set by create, update and reschedule only. */
  calendar_sync?: "written" | "skipped" | "failed" | null;
  id: string;
  user_id: string;
  start_time: string;
  end_time: string;
  title: string;
  notes?: string | null;
  google_event_id?: string;
  /** Set by the backend; see `classifyWorkout`. */
  kind?: WorkoutKind;
  exercise_sets: ExerciseSet[];
  health_data?: {
    health_log_id?: string | null;
    calories: number;
    heart_rate_avg: number;
    duration_ms: number;
    activity_name?: string;
    azm_fat_burn: number;
    azm_cardio: number;
    azm_peak: number;
    distance_km: number;
    elevation_gain_m: number;
    has_gps: boolean;
  };
}

/**
 * A set to store: send either the set-model fields or the legacy
 * `value` + `measurement` pair, never both.
 */
export interface ExerciseSetPayload {
  exercise_id: string;
  is_completed: boolean;
  reps?: number;
  weight_kg?: number;
  duration_s?: number;
  distance_m?: number;
  value?: string;
  measurement?: string;
}

export interface WorkoutCreate {
  start_time: string;
  end_time: string;
  title: string;
  /** Left out keeps the stored notes; null clears them. */
  notes?: string | null;
  exercise_sets: ExerciseSetPayload[];
}

export interface PlanResult {
  card_id: string;
  replayed: boolean;
  workouts: Workout[];
  calendar: { synced: number; failed: number; connected: boolean };
}

export interface CardioPendingWorkout {
  id: string;
  title: string;
  start_time: string;
  end_time: string;
  activity_name: string;
  duration_ms: number;
  calories: number;
  heart_rate_avg: number;
  distance_km: number;
}

export interface SyncCardioResult {
  synced: number;
  failed: number;
  already_synced: number;
}

/** A Google Calendar of the user; `selected` marks the one GymHub writes to. */
export interface GoogleCalendar {
  id: string;
  summary: string;
  selected: boolean;
  [key: string]: unknown;
}

/**
 * Saving a session again is what retries its Calendar event. Moving it to the
 * times it already has does that without creating a second session.
 */
function watchCalendar(saved: Workout): Workout {
  if (saved.calendar_sync !== "failed") return saved;
  reportCalendarWriteFailed(async () => {
    const again = await api.patch<Workout>(`/workouts/${saved.id}`, {
      start_time: saved.start_time,
      end_time: saved.end_time,
    });
    return again.data.calendar_sync !== "failed";
  });
  return saved;
}

const rawWorkoutService = {
  getWorkouts: async (
    startDate?: string,
    endDate?: string,
  ): Promise<Workout[]> => {
    const params: any = {};
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    const response = await api.get<Workout[]>("/workouts", { params });
    return response.data;
  },
  createWorkout: async (workout: WorkoutCreate): Promise<Workout> => {
    const response = await api.post<Workout>("/workouts", workout);
    return watchCalendar(response.data);
  },
  updateWorkout: async (
    id: string,
    workout: WorkoutCreate,
  ): Promise<Workout> => {
    const response = await api.put<Workout>(`/workouts/${id}`, workout);
    return watchCalendar(response.data);
  },
  /** Creates the sessions of a chat plan card; safe to repeat for the same card. */
  applyPlan: async (
    cardId: string,
    workouts: WorkoutCreate[],
  ): Promise<PlanResult> => {
    const response = await api.post<PlanResult>("/workouts/plans", {
      card_id: cardId,
      workouts,
    });
    return response.data;
  },
  /** Moves a workout in time; its title and sets stay as they are. */
  updateWorkoutTimes: async (
    id: string,
    times: { start_time: string; end_time: string },
  ): Promise<Workout> => {
    const response = await api.patch<Workout>(`/workouts/${id}`, times);
    return watchCalendar(response.data);
  },
  deleteWorkout: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/workouts/${id}`);
    return response.data;
  },
  syncHealth: async (id: string): Promise<any> => {
    const response = await api.post(`/workouts/${id}/sync-health`);
    return response.data;
  },
  syncAllFromCalendar: async (
    correlationId?: string,
  ): Promise<CalendarImportResponse> => {
    const response = await api.post<CalendarImportResponse>(
      "/workouts/sync-all",
      undefined,
      {
        headers: correlationId
          ? { "X-Correlation-ID": correlationId }
          : undefined,
      },
    );
    return response.data;
  },
  syncHealthBulk: async (
    correlationId: string,
  ): Promise<HealthBulkSyncResponse> => {
    const response = await api.post<unknown>(
      "/workouts/sync-health-bulk",
      undefined,
      { headers: { "X-Correlation-ID": correlationId } },
    );
    return validateBulkResponse(response.data, correlationId);
  },
  syncHealthCreate: async (
    correlationId: string,
    days: number = 30,
    externalIds?: string[],
  ): Promise<HealthCreateMissingResponse> => {
    const response = await api.post<unknown>(
      `/workouts/sync-health-create-missing?days=${days}`,
      externalIds ? { external_ids: externalIds } : undefined,
      { headers: { "X-Correlation-ID": correlationId } },
    );
    return validateCreateResponse(response.data, correlationId);
  },
  getHealthPending: async (days: number): Promise<PendingActivity[]> => {
    const response = await api.get<PendingActivity[]>(
      "/workouts/health-pending",
      { params: { days } },
    );
    if (!Array.isArray(response.data)) throw new Error();
    return response.data;
  },
  getRoute: async (
    workoutId: string,
  ): Promise<{ lat: number; lon: number; ele: number | null }[]> => {
    const response = await api.get(`/workouts/${workoutId}/route`);
    return response.data;
  },
  createCalendar: async (
    name: string,
  ): Promise<{ id: string; summary: string }> => {
    const response = await api.post<{ id: string; summary: string }>(
      `/workouts/create-calendar?name=${encodeURIComponent(name)}`,
    );
    return response.data;
  },
  getCalendars: async (): Promise<GoogleCalendar[]> => {
    const response = await api.get<GoogleCalendar[]>("/workouts/calendars");
    return response.data;
  },
  setCalendar: async (calendarId: string): Promise<{ message: string }> => {
    const response = await api.post<{ message: string }>(
      "/workouts/set-calendar",
      undefined,
      { params: { calendar_id: calendarId } },
    );
    return response.data;
  },
  reformatAll: async (): Promise<{
    updated: number;
    failed: number;
    total: number;
  }> => {
    const response = await api.post<{
      updated: number;
      failed: number;
      total: number;
    }>("/workouts/reformat-all");
    return response.data;
  },
  getCardioPending: async (): Promise<CardioPendingWorkout[]> => {
    const response = await api.get<CardioPendingWorkout[]>(
      "/workouts/cardio-pending",
    );
    return response.data;
  },
  syncCardioToCalendar: async (
    workoutIds: string[],
  ): Promise<SyncCardioResult> => {
    const response = await api.post<SyncCardioResult>(
      "/workouts/sync-cardio-to-calendar",
      { workout_ids: workoutIds },
    );
    return response.data;
  },
};

const writesWorkouts = [queryKeys.workouts, queryKeys.maxLifts] as const;

/** Workout reads are cached: every write that can change them invalidates the cache. */
export const workoutService = {
  ...rawWorkoutService,
  createWorkout: invalidating(
    rawWorkoutService.createWorkout,
    ...writesWorkouts,
  ),
  applyPlan: invalidating(rawWorkoutService.applyPlan, ...writesWorkouts),
  updateWorkout: invalidating(
    rawWorkoutService.updateWorkout,
    ...writesWorkouts,
  ),
  updateWorkoutTimes: invalidating(
    rawWorkoutService.updateWorkoutTimes,
    ...writesWorkouts,
  ),
  deleteWorkout: invalidating(
    rawWorkoutService.deleteWorkout,
    ...writesWorkouts,
  ),
  syncHealth: invalidating(rawWorkoutService.syncHealth, ...writesWorkouts),
  syncAllFromCalendar: invalidating(
    rawWorkoutService.syncAllFromCalendar,
    ...writesWorkouts,
  ),
  syncHealthBulk: invalidating(
    rawWorkoutService.syncHealthBulk,
    ...writesWorkouts,
  ),
  syncHealthCreate: invalidating(
    rawWorkoutService.syncHealthCreate,
    ...writesWorkouts,
  ),
  setCalendar: invalidating(rawWorkoutService.setCalendar, ...writesWorkouts),
  reformatAll: invalidating(rawWorkoutService.reformatAll, ...writesWorkouts),
  syncCardioToCalendar: invalidating(
    rawWorkoutService.syncCardioToCalendar,
    ...writesWorkouts,
  ),
};
