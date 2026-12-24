import api from "./api";
import type { TrackingType } from "../utils/setModel";

export interface Muscle {
  id: string;
  name: string;
}

export interface Exercise {
  id: string;
  name: string;
  muscle_id: string;
  muscle?: Muscle;
  /** Which inputs a set of this exercise needs; absent until the API exposes it. */
  tracking_type?: TrackingType | null;
}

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
  description?: string | null;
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

export const exerciseService = {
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
  createExercise: async (name: string, muscleId: string): Promise<Exercise> => {
    const response = await api.post<Exercise>("/exercises", {
      name,
      muscle_id: muscleId,
    });
    return response.data;
  },
  createMuscle: async (name: string): Promise<Muscle> => {
    const response = await api.post<Muscle>("/muscles", { name });
    return response.data;
  },
  updateMuscle: async (muscleId: string, name: string): Promise<Muscle> => {
    const response = await api.put<Muscle>(`/muscles/${muscleId}`, { name });
    return response.data;
  },
  deleteMuscle: async (muscleId: string): Promise<void> => {
    await api.delete(`/muscles/${muscleId}`);
  },
  updateExercise: async (
    exerciseId: string,
    name: string,
  ): Promise<Exercise> => {
    const response = await api.put<Exercise>(`/exercises/${exerciseId}`, {
      name,
    });
    return response.data;
  },
  deleteExercise: async (exerciseId: string): Promise<void> => {
    await api.delete(`/exercises/${exerciseId}`);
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
