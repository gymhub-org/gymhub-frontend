import api from "./api";

export interface WeightProgressPoint {
  date: string;
  value: number;
  /** Column charted (`weight_kg`, `reps`, `duration_s`...) and its unit. */
  metric?: string;
  unit?: string;
}

export interface ExerciseFrequency {
  exercise_name: string;
  count: number;
  muscle_name: string;
  /** In the user's language; fall back to the stored names when absent. */
  exercise_display_name?: string | null;
  muscle_display_name?: string | null;
}

export interface MaxLift {
  exercise_id: string;
  exercise_name: string;
  muscle_name: string;
  exercise_display_name?: string | null;
  muscle_display_name?: string | null;
  max_value: number;
  measurement: string;
  metric?: string;
  date: string;
}

export interface AnalyticsSummary {
  workout_count: number;
  prev_workout_count: number;
  total_volume_kg: number;
  prev_total_volume_kg: number;
  avg_duration_min: number | null;
  prev_avg_duration_min: number | null;
  pr_count: number;
  prev_pr_count: number;
  total_sets?: number;
  prev_total_sets?: number;
  total_time_s?: number;
  prev_total_time_s?: number;
  total_reps?: number;
  prev_total_reps?: number;
}

export interface WorkoutFrequencyPoint {
  week: string;
  count: number;
}

/**
 * `legacy` volume is the old estimate (value x fixed set count); `load` is
 * reps x kg from real sets. The two are not comparable, never add them up.
 */
export type VolumeKind = "legacy" | "load";

export interface VolumeTrendPoint {
  date: string;
  volume: number;
  volume_kind: VolumeKind;
}

export interface MuscleBalancePoint {
  week: string;
  muscle: string;
  /** In the user's language; `muscle` stays the stored name (colour key). */
  muscle_display_name?: string | null;
  volume: number;
  sets?: number;
}

export interface SessionDuration {
  date: string;
  duration_min: number;
}

export const analyticsService = {
  getWeightProgress: async (
    exerciseId: string,
    days: number = 30,
  ): Promise<WeightProgressPoint[]> => {
    const response = await api.get<WeightProgressPoint[]>(
      "/analytics/weight-progress",
      { params: { exercise_id: exerciseId, days } },
    );
    return response.data;
  },
  getExerciseFrequency: async (
    muscleId?: string,
    days: number = 730,
  ): Promise<ExerciseFrequency[]> => {
    const params: Record<string, unknown> = { days };
    if (muscleId) params.muscle_id = muscleId;
    const response = await api.get<ExerciseFrequency[]>(
      "/analytics/frequency",
      {
        params,
      },
    );
    return response.data;
  },
  /** With `days`, only the exercises trained in that period (the pickers' options). */
  getMaxLifts: async (days?: number): Promise<MaxLift[]> => {
    const response = await api.get<MaxLift[]>("/analytics/max-lifts", {
      params: days ? { days } : undefined,
    });
    return response.data;
  },
  getExerciseHistory: async (exerciseId: string): Promise<any[]> => {
    const response = await api.get<any[]>(
      `/analytics/exercise-history/${exerciseId}`,
    );
    return response.data;
  },
  getSummary: async (days: number = 30): Promise<AnalyticsSummary> => {
    const response = await api.get<AnalyticsSummary>("/analytics/summary", {
      params: { days },
    });
    return response.data;
  },
  getWorkoutFrequency: async (
    days: number = 90,
  ): Promise<WorkoutFrequencyPoint[]> => {
    const response = await api.get<WorkoutFrequencyPoint[]>(
      "/analytics/workout-frequency",
      { params: { days } },
    );
    return response.data;
  },
  getVolumeTrend: async (days: number = 90): Promise<VolumeTrendPoint[]> => {
    const response = await api.get<
      (Omit<VolumeTrendPoint, "volume_kind"> & { volume_kind?: VolumeKind })[]
    >("/analytics/volume-trend", { params: { days } });
    // Annotate at the boundary: older responses carry no kind and are legacy.
    return response.data.map((p) => ({
      ...p,
      volume_kind: p.volume_kind === "load" ? "load" : "legacy",
    }));
  },
  getMuscleBalance: async (
    days: number = 90,
  ): Promise<MuscleBalancePoint[]> => {
    const response = await api.get<MuscleBalancePoint[]>(
      "/analytics/muscle-balance",
      { params: { days } },
    );
    return response.data;
  },
  getSessionDurations: async (
    days: number = 90,
  ): Promise<SessionDuration[]> => {
    const response = await api.get<SessionDuration[]>(
      "/analytics/session-durations",
      { params: { days } },
    );
    return response.data;
  },
};
