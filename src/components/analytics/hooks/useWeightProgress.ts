import { useCallback, useEffect, useMemo, useState } from "react";
import { parseISO } from "date-fns";
import { analyticsService } from "../../../services/analytics";
import { useT } from "../../../i18n/I18nContext";

export interface WeightDataPoint {
  date: string;
  value: number;
  formattedDate: string;
}

interface UseWeightProgressResult {
  weightData: WeightDataPoint[];
  loading: boolean;
  error: boolean;
  retry: () => void;
}

/** Best value per day of one exercise over the period; idle without an exercise. */
export function useWeightProgress(
  exerciseId: string | null,
  days: string,
): UseWeightProgressResult {
  const { date: formatDate } = useT();
  const [raw, setRaw] = useState<Omit<WeightDataPoint, "formattedDate">[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const weightData = useMemo<WeightDataPoint[]>(
    () =>
      raw.map((d) => ({
        ...d,
        formattedDate: formatDate(parseISO(d.date), "dd MMM"),
      })),
    [raw, formatDate],
  );

  useEffect(() => {
    if (!exerciseId) {
      setRaw([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setRaw([]);
    setError(false);
    analyticsService
      .getWeightProgress(exerciseId, Number(days))
      .then((res) => {
        if (!cancelled) setRaw(res);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [exerciseId, days, attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  return { weightData, loading, error, retry };
}
