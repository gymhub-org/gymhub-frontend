import { useEffect, useState } from "react";
import { useToast } from "../../../context/ToastContext";
import {
  exerciseService,
  type Exercise,
  type Muscle,
} from "../../../services/exercise";
import {
  exerciseRequestService,
  type ExerciseRequest,
} from "../../../services/exerciseRequests";
import { useT } from "../../../i18n/I18nContext";
import { useOnLocaleChange } from "../../../i18n/useOnLocaleChange";

/**
 * The user's exercise/muscle requests grouped by status, with the catalog data
 * the request modal needs and the delete action.
 */
export function useExerciseRequests() {
  const { t } = useT();
  const { addToast } = useToast();
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [requests, setRequests] = useState<ExerciseRequest[]>([]);
  const [musclesError, setMusclesError] = useState(false);
  const [requestsError, setRequestsError] = useState(false);

  const loadMuscles = async () => {
    try {
      const m = await exerciseService.getMuscles();
      setMuscles(m);
      setMusclesError(false);
    } catch {
      setMusclesError(true);
    }
  };

  const loadRequests = async () => {
    try {
      setRequests(await exerciseRequestService.getMyRequests());
      setRequestsError(false);
    } catch {
      setRequestsError(true);
    }
  };

  const loadData = async () => {
    await Promise.all([
      loadMuscles(),
      loadRequests(),
      exerciseService
        .getExercises()
        .then(setExercises)
        // Only used to hide approved requests whose exercise was deleted.
        .catch(() => {}),
    ]);
  };

  useEffect(() => {
    loadData();
  }, []);
  // Muscle and exercise names come back in the request language.
  useOnLocaleChange(loadData);

  // Check if the created exercise still exists in the catalog.
  // The FK is SET NULL on delete, so if exercise_id is still set the exercise
  // definitely exists in the DB — no need to verify against the client list.
  // For old requests without exercise_id, fall back to name match.
  const exerciseStillExists = (req: ExerciseRequest) => {
    if (req.exercise_id != null) return true;
    return exercises.some(
      (e) => e.name.toLowerCase() === req.exercise_name.toLowerCase(),
    );
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(t("settings.requests.confirmDelete"))) return;
    try {
      await exerciseRequestService.deleteRequest(id);
      addToast(t("settings.requests.deleted"), "success");
      loadData();
    } catch (err: any) {
      addToast(
        err.response?.data?.detail || t("settings.requests.deleteError"),
        "error",
      );
    }
  };

  const pending = requests.filter((r) => r.status === "pending");
  const rejected = requests.filter((r) => r.status === "rejected");
  const approved = requests
    .filter((r) => r.status === "approved")
    .filter((r) => exerciseStillExists(r));

  return {
    muscles,
    musclesError,
    requestsError,
    loadMuscles,
    loadRequests,
    loadData,
    handleDelete,
    pending,
    rejected,
    approved,
  };
}
