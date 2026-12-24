import api from "./api";
import { invalidating, queryKeys } from "./queryClient";
import type { TrackingType } from "../utils/setModel";

export interface Muscle {
  id: string;
  name: string;
  /** Stable English identifier; never shown. */
  slug?: string | null;
  /** Name in the user's language; fall back to `name` when absent. */
  display_name?: string | null;
}

export interface Exercise {
  id: string;
  name: string;
  slug?: string | null;
  /** Name in the user's language; fall back to `name` when absent. */
  display_name?: string | null;
  muscle_id: string;
  muscle?: Muscle;
  /** Which inputs a set of this exercise needs; absent until the API exposes it. */
  tracking_type?: TrackingType | null;
}

/** One result of the catalog search. */
export interface ExerciseSearchHit extends Exercise {
  status?: "active" | "pending" | null;
  equipment?: string | null;
  /** The name or alias that matched, when it is not the displayed name. */
  matched_name?: string | null;
}

export interface ExerciseSearchPage {
  items: ExerciseSearchHit[];
  /** All matches, not only this page. */
  total: number;
  limit: number;
  offset: number;
}

export interface ExerciseSearchParams {
  q?: string;
  /** Muscle id or name. */
  muscle?: string;
  equipment?: string;
  limit?: number;
  offset?: number;
}

/** Upper-cases only the first letter: the API sends names in lowercase. */
export const capitalizeFirst = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

/**
 * The name to show for an exercise or muscle: the localized one, else the
 * stored one, with the first letter capitalized everywhere the same way.
 */
export const localizedName = (
  stored: string,
  localized?: string | null,
): string => capitalizeFirst(localized?.trim() || stored);

export const displayName = (item: {
  name: string;
  display_name?: string | null;
}): string => localizedName(item.name, item.display_name);

/** An unknown Calendar exercise name waiting for root to approve or merge it. */
export interface PendingExercise {
  id: string;
  name: string;
  muscle_id: string;
  muscle_name?: string | null;
  sets: number;
  users: number;
}

export type MuscleRole = "primary" | "secondary";

export interface ExerciseDetailMuscle {
  slug: string;
  display_name?: string | null;
  role: MuscleRole;
}

/** Library codes of an exercise; every field is null for legacy or custom ones. */
export interface ExerciseInfo {
  level?: string | null;
  equipment?: string | null;
  mechanic?: string | null;
  force?: string | null;
  category?: string | null;
}

export interface ExerciseDetail {
  id: string;
  slug?: string | null;
  name: string;
  display_name?: string | null;
  tracking_type?: TrackingType | null;
  /** Short lead text; optional, shown only when the API sends a non-empty one. */
  muscles: ExerciseDetailMuscle[];
  info: ExerciseInfo;
  instructions: string[];
  instructions_locale?: string | null;
}

export interface ExerciseMedia {
  video_url_1: string | null;
  video_url_2: string | null;
  image_url: string | null;
}

const rawExerciseService = {
  getMuscles: async (): Promise<Muscle[]> => {
    const response = await api.get<Muscle[]>("/muscles");
    return response.data;
  },
  getExercises: async (muscleId?: string): Promise<Exercise[]> => {
    const params: any = {};
    if (muscleId) params.muscle_id = muscleId;
    const response = await api.get<Exercise[]>("/exercises", { params });
    return response.data;
  },
  /** Search the whole catalog by name or alias in any language; empty browses. */
  searchExercises: async (
    params: ExerciseSearchParams = {},
    signal?: AbortSignal,
  ): Promise<ExerciseSearchPage> => {
    const query: Record<string, string | number> = {};
    if (params.q?.trim()) query.q = params.q.trim();
    if (params.muscle) query.muscle = params.muscle;
    if (params.equipment) query.equipment = params.equipment;
    if (params.limit != null) query.limit = params.limit;
    if (params.offset != null) query.offset = params.offset;
    const response = await api.get<ExerciseSearchPage>("/exercises/search", {
      params: query,
      signal,
    });
    const page = response.data as Partial<ExerciseSearchPage> | undefined;
    // Never trust the shape: a malformed answer must not crash the picker.
    const items = Array.isArray(page?.items) ? page.items : [];
    return {
      items,
      total: typeof page?.total === "number" ? page.total : items.length,
      limit: page?.limit ?? params.limit ?? items.length,
      offset: page?.offset ?? params.offset ?? 0,
    };
  },
  /** One exercise with its muscles by role, info codes and instructions. */
  getExerciseDetail: async (exerciseId: string): Promise<ExerciseDetail> => {
    const response = await api.get<Partial<ExerciseDetail>>(
      `/exercises/${exerciseId}`,
    );
    const d = response.data;
    // Legacy exercises answer with empty parts; never trust a part to exist.
    return {
      ...d,
      id: d.id ?? exerciseId,
      name: d.name ?? "",
      muscles: Array.isArray(d.muscles) ? d.muscles : [],
      info: d.info ?? {},
      instructions: Array.isArray(d.instructions) ? d.instructions : [],
    };
  },
  getPending: async (): Promise<PendingExercise[]> => {
    const response = await api.get<PendingExercise[]>("/exercises/pending");
    return response.data;
  },
  approvePending: async (exerciseId: string): Promise<Exercise> => {
    const response = await api.post<Exercise>(
      `/exercises/${exerciseId}/approve`,
    );
    return response.data;
  },
  /** Merge exercises into the standard one (the existing standardize flow). */
  standardize: async (data: {
    standard_name: string;
    exercise_ids_to_merge: string[];
    muscle_id: string;
  }): Promise<{ message: string }> => {
    const response = await api.post<{ message: string }>(
      "/exercises/standardize",
      data,
    );
    return response.data;
  },
  getExerciseMedia: async (exerciseId: string): Promise<ExerciseMedia> => {
    const response = await api.get<ExerciseMedia>(
      `/exercises/${exerciseId}/media`,
    );
    return response.data;
  },
};

const changesCatalog = [
  queryKeys.exercises,
  queryKeys.muscles,
  queryKeys.maxLifts,
  queryKeys.workouts,
] as const;

/** Catalog reads are cached: merging or approving exercises invalidates them. */
export const exerciseService = {
  ...rawExerciseService,
  approvePending: invalidating(
    rawExerciseService.approvePending,
    ...changesCatalog,
  ),
  standardize: invalidating(rawExerciseService.standardize, ...changesCatalog),
};
