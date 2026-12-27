import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { parseISO } from "date-fns";
import type { Exercise } from "../../../services/exercise";
import {
  analyticsService,
  AnalyticsSummary,
  WorkoutFrequencyPoint,
  MuscleBalancePoint,
  SessionDuration,
  VolumeKind,
  MaxLift,
  ExerciseFrequency,
} from "../../../services/analytics";
import { useT } from "../../../i18n/I18nContext";

interface VolumeTrendDataPoint {
  date: string;
  volume: number;
  volume_kind: VolumeKind;
  formattedDate: string;
}

export type AnalyticsSection =
  | "exercises"
  | "summary"
  | "frequency"
  | "volume"
  | "muscles"
  | "durations"
  | "distribution";

/** One card's data: each section loads, fails and retries on its own. */
interface SectionState<T> {
  data: T;
  loading: boolean;
  failed: boolean;
}

/**
 * Loads one section independently of the others. A failed request resets the
 * data (never stale); a newer load supersedes an older one.
 */
function useSection<T>(
  fetcher: () => Promise<T>,
  empty: T,
  deps: readonly unknown[],
): SectionState<T> {
  const [state, setState] = useState<SectionState<T>>({
    data: empty,
    loading: true,
    failed: false,
  });
  const latest = useRef(fetcher);
  latest.current = fetcher;

  useEffect(() => {
    let cancelled = false;
    setState((prev) => ({ ...prev, loading: true, failed: false }));
    latest
      .current()
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, failed: false });
      })
      .catch(() => {
        if (!cancelled) setState({ data: empty, loading: false, failed: true });
      });
    return () => {
      cancelled = true;
    };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  return state;
}

/**
 * The weight-progress dropdown lists the exercises the user has actually
 * logged (from their records), not the whole catalog: it needs a few rows, not
 * ~700. Records carry no muscle id, so the muscle name stands in for it.
 */
export function maxLiftsToExercises(lifts: MaxLift[]): Exercise[] {
  return lifts.map((l) => ({
    id: l.exercise_id,
    name: l.exercise_name,
    display_name: l.exercise_display_name,
    muscle_id: l.muscle_name,
    muscle: {
      id: l.muscle_name,
      name: l.muscle_name,
      display_name: l.muscle_display_name,
    },
  }));
}

interface AnalyticsData {
  exercises: Exercise[];
  summary: AnalyticsSummary | null;
  freqData: WorkoutFrequencyPoint[];
  volumeData: VolumeTrendDataPoint[];
  muscleBalance: MuscleBalancePoint[];
  sessionDurations: SessionDuration[];
  distribution: ExerciseFrequency[];
  /** Any section is still loading (the retry button's busy state). */
  loading: boolean;
  /** Per section: a card shows its skeleton only while its own request runs. */
  loadingSections: ReadonlySet<AnalyticsSection>;
  /** Every request failed: the whole page is an error. */
  error: boolean;
  /** Sections whose own request failed (their data is reset, never stale). */
  failed: ReadonlySet<AnalyticsSection>;
  reload: () => void;
}

export function useAnalyticsData(globalDays: string): AnalyticsData {
  const { date: formatDate, locale } = useT();
  const [reloadKey, setReloadKey] = useState(0);
  const days = Number(globalDays);
  const byPeriod = [days, reloadKey, locale] as const;

  const lifts = useSection(
    () => analyticsService.getMaxLifts(days),
    [] as MaxLift[],
    byPeriod,
  );
  const summary = useSection(
    () => analyticsService.getSummary(days),
    null as AnalyticsSummary | null,
    byPeriod,
  );
  const freq = useSection(
    () => analyticsService.getWorkoutFrequency(days),
    [] as WorkoutFrequencyPoint[],
    byPeriod,
  );
  const volume = useSection(
    () => analyticsService.getVolumeTrend(days),
    [] as Omit<VolumeTrendDataPoint, "formattedDate">[],
    byPeriod,
  );
  const muscles = useSection(
    () => analyticsService.getMuscleBalance(days),
    [] as MuscleBalancePoint[],
    byPeriod,
  );
  const durations = useSection(
    () => analyticsService.getSessionDurations(days),
    [] as SessionDuration[],
    byPeriod,
  );

  const distribution = useSection(
    () => analyticsService.getExerciseFrequency(undefined, days),
    [] as ExerciseFrequency[],
    byPeriod,
  );

  const exercises = useMemo(
    () => maxLiftsToExercises(lifts.data),
    [lifts.data],
  );
  const volumeData = useMemo<VolumeTrendDataPoint[]>(
    () =>
      volume.data.map((d) => ({
        ...d,
        formattedDate: formatDate(parseISO(d.date), "dd MMM"),
      })),
    [volume.data, formatDate],
  );

  const sections: [AnalyticsSection, SectionState<unknown>][] = [
    ["exercises", lifts],
    ["summary", summary],
    ["frequency", freq],
    ["volume", volume],
    ["muscles", muscles],
    ["durations", durations],
    ["distribution", distribution],
  ];
  const loadingSections = new Set(
    sections.filter(([, s]) => s.loading).map(([name]) => name),
  );
  const failed = new Set(
    sections.filter(([, s]) => s.failed).map(([name]) => name),
  );
  // A genuine backend failure rejects every request: that is an error state,
  // not an empty dashboard.
  const error = loadingSections.size === 0 && failed.size === sections.length;

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return {
    exercises,
    summary: summary.data,
    freqData: freq.data,
    volumeData,
    muscleBalance: muscles.data,
    sessionDurations: durations.data,
    distribution: distribution.data,
    loading: loadingSections.size > 0,
    loadingSections,
    error,
    failed,
    reload,
  };
}
