import { useCallback, useEffect, useState } from "react";
import { getISOWeek, getISOWeekYear, parseISO } from "date-fns";
import {
  healthService,
  DailyHealth,
  SleepLog,
  WeightLogEntry,
} from "../../../services/health";

export type HealthMetric =
  "weight" | "bodyFat" | "sleep" | "restingHr" | "steps";

/** Weekly mean of each health metric, keyed by ISO week ("2026-W48"). */
export type HealthWeeks = Record<HealthMetric, Record<string, number>>;

export const isoWeekKey = (date: string): string => {
  const d = parseISO(date);
  return `${getISOWeekYear(d)}-W${String(getISOWeek(d)).padStart(2, "0")}`;
};

function weeklyMean<T>(
  rows: T[],
  date: (r: T) => string,
  value: (r: T) => number | null,
): Record<string, number> {
  const acc: Record<string, { sum: number; n: number }> = {};
  for (const r of rows) {
    const v = value(r);
    if (v === null || !Number.isFinite(v)) continue;
    const k = isoWeekKey(date(r));
    (acc[k] ??= { sum: 0, n: 0 }).sum += v;
    acc[k].n += 1;
  }
  return Object.fromEntries(
    Object.entries(acc).map(([k, { sum, n }]) => [k, sum / n]),
  );
}

export function aggregateHealth(
  weight: WeightLogEntry[],
  sleep: SleepLog[],
  daily: DailyHealth[],
): HealthWeeks {
  return {
    weight: weeklyMean(
      weight,
      (r) => r.date,
      (r) => r.weight_kg,
    ),
    bodyFat: weeklyMean(
      weight,
      (r) => r.date,
      (r) => r.body_fat_pct,
    ),
    sleep: weeklyMean(
      sleep.filter((s) => s.is_main_sleep),
      (r) => r.date,
      (r) => (r.minutes_asleep > 0 ? r.minutes_asleep / 60 : null),
    ),
    restingHr: weeklyMean(
      daily,
      (r) => r.date,
      (r) => (r.resting_heart_rate > 0 ? r.resting_heart_rate : null),
    ),
    steps: weeklyMean(
      daily,
      (r) => r.date,
      (r) => (r.steps > 0 ? r.steps : null),
    ),
  };
}

interface Result {
  weeks: HealthWeeks | null;
  loading: boolean;
  error: boolean;
  retry: () => void;
}

/** Weight, sleep and daily activity of the period, reduced to weekly means. */
export function useHealthSeries(days: number): Result {
  const [weeks, setWeeks] = useState<HealthWeeks | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    Promise.allSettled([
      healthService.getWeightLogs(days),
      healthService.getSleep(days),
      healthService.getDaily(days),
    ]).then(([w, s, d]) => {
      if (cancelled) return;
      // One missing source is just an empty metric; all of them failing is an error.
      if ([w, s, d].every((r) => r.status === "rejected")) {
        setError(true);
        setWeeks(null);
      } else {
        setWeeks(
          aggregateHealth(
            w.status === "fulfilled" ? w.value : [],
            s.status === "fulfilled" ? s.value : [],
            d.status === "fulfilled" ? d.value : [],
          ),
        );
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [days, attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  return { weeks, loading, error, retry };
}
