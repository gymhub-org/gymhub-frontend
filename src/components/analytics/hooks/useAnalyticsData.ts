import { useEffect, useMemo, useState } from "react";
import { parseISO } from "date-fns";
import { exerciseService, Exercise } from "../../../services/exercise";
import {
  analyticsService,
  AnalyticsSummary,
  WorkoutFrequencyPoint,
  MuscleBalancePoint,
  SessionDuration,
  VolumeKind,
} from "../../../services/analytics";
import { useT } from "../../../i18n/I18nContext";

interface VolumeTrendDataPoint {
  date: string;
  volume: number;
  volume_kind: VolumeKind;
  formattedDate: string;
}

export type AnalyticsSection =
  "exercises" | "summary" | "frequency" | "volume" | "muscles" | "durations";

interface AnalyticsData {
  exercises: Exercise[];
  summary: AnalyticsSummary | null;
  freqData: WorkoutFrequencyPoint[];
  volumeData: VolumeTrendDataPoint[];
  muscleBalance: MuscleBalancePoint[];
  sessionDurations: SessionDuration[];
  loading: boolean;
  /** Every request failed: the whole page is an error. */
  error: boolean;
  /** Sections whose own request failed (their data is reset, never stale). */
  failed: ReadonlySet<AnalyticsSection>;
  reload: () => void;
}

export function useAnalyticsData(globalDays: string): AnalyticsData {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [freqData, setFreqData] = useState<WorkoutFrequencyPoint[]>([]);
  const { date: formatDate, locale } = useT();
  const [rawVolume, setRawVolume] = useState<
    Omit<VolumeTrendDataPoint, "formattedDate">[]
  >([]);
  const volumeData = useMemo<VolumeTrendDataPoint[]>(
    () =>
      rawVolume.map((d) => ({
        ...d,
        formattedDate: formatDate(parseISO(d.date), "dd MMM"),
      })),
    [rawVolume, formatDate],
  );
  const [muscleBalance, setMuscleBalance] = useState<MuscleBalancePoint[]>([]);
  const [sessionDurations, setSessionDurations] = useState<SessionDuration[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [failed, setFailed] = useState<ReadonlySet<AnalyticsSection>>(
    new Set(),
  );
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(false);
      const days = Number(globalDays);
      const results = await Promise.allSettled([
        exerciseService.getExercises(),
        analyticsService.getSummary(days),
        analyticsService.getWorkoutFrequency(days),
        analyticsService.getVolumeTrend(days),
        analyticsService.getMuscleBalance(days),
        analyticsService.getSessionDurations(days),
      ]);

      if (cancelled) return;

      // A genuine backend failure rejects every request: that is an error
      // state, not an empty dashboard.
      if (results.every((r) => r.status === "rejected")) {
        setError(true);
        setLoading(false);
        return;
      }

      // Partial failure: each slice is replaced on every load, so a failed
      // request clears its data (never stale) and flags only its own card.
      const [exRes, summaryRes, freqRes, volRes, muscleRes, durRes] = results;
      const failedNow = new Set<AnalyticsSection>();
      const apply = <T>(
        section: AnalyticsSection,
        res: PromiseSettledResult<T>,
        set: (v: T) => void,
        empty: T,
      ) => {
        if (res.status === "fulfilled") set(res.value);
        else {
          set(empty);
          failedNow.add(section);
        }
      };
      apply("exercises", exRes, setExercises, []);
      apply("summary", summaryRes, setSummary, null);
      apply("frequency", freqRes, setFreqData, []);
      apply("volume", volRes, setRawVolume, []);
      apply("muscles", muscleRes, setMuscleBalance, []);
      apply("durations", durRes, setSessionDurations, []);
      setFailed(failedNow);

      setLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [globalDays, reloadKey, locale]); // eslint-disable-line react-hooks/exhaustive-deps

  const reload = () => setReloadKey((k) => k + 1);

  return {
    exercises,
    summary,
    freqData,
    volumeData,
    muscleBalance,
    sessionDurations,
    loading,
    error,
    failed,
    reload,
  };
}
