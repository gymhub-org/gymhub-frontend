import { useMemo } from "react";
import { isValid, parseISO } from "date-fns";
import VolumeTrendChart from "../../analytics/VolumeTrendChart";
import MuscleBalanceChart from "../../analytics/MuscleBalanceChart";
import WorkoutFrequencyChart from "../../analytics/WorkoutFrequencyChart";
import DurationHistogram from "../../analytics/DurationHistogram";
import WeightProgressChart from "../../analytics/WeightProgressChart";
import SleepChart, { type SleepNight } from "../../health/SleepChart";
import type {
  MuscleBalancePoint,
  SessionDuration,
  VolumeTrendPoint,
  WeightProgressPoint,
  WorkoutFrequencyPoint,
} from "../../../services/analytics";
import { useT } from "../../../i18n/I18nContext";
import type { ChartData } from "./chartData";

/**
 * The drawing of a chart card. It lives in its own module so `recharts` is a lazy chunk: the chat does
 * not add the chart library to the main bundle for users who never see a chart. The points were
 * checked by `isChartData`, so the casts only name what the guard already proved.
 */
const ChartBody: React.FC<{ data: ChartData }> = ({ data }) => {
  const { date } = useT();
  const volume = useMemo(
    () =>
      data.chart_id === "volume_trend"
        ? (data.points as unknown as VolumeTrendPoint[]).map((p) => {
            const day = parseISO(p.date);
            return {
              ...p,
              formattedDate: isValid(day) ? date(day, "dd MMM") : p.date,
            };
          })
        : [],
    [data, date],
  );
  const lifts = useMemo(
    () =>
      data.chart_id === "weight_progress"
        ? (data.points as unknown as WeightProgressPoint[]).map((p) => {
            const day = parseISO(p.date);
            return {
              ...p,
              formattedDate: isValid(day) ? date(day, "dd MMM") : p.date,
            };
          })
        : [],
    [data, date],
  );

  switch (data.chart_id) {
    case "volume_trend":
      return <VolumeTrendChart data={volume} loading={false} compact />;
    case "muscle_balance":
      return (
        <MuscleBalanceChart
          data={data.points as unknown as MuscleBalancePoint[]}
          loading={false}
          compact
        />
      );
    case "workout_frequency":
      return (
        <WorkoutFrequencyChart
          data={data.points as unknown as WorkoutFrequencyPoint[]}
          loading={false}
          compact
        />
      );
    case "session_duration":
      return (
        <DurationHistogram
          data={data.points as unknown as SessionDuration[]}
          loading={false}
          compact
        />
      );
    case "weight_progress":
      return <WeightProgressChart data={lifts} compact />;
    case "sleep":
      return <SleepChart data={data.points as unknown as SleepNight[]} />;
    default:
      return null;
  }
};

export default ChartBody;
