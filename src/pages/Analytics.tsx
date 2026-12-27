import React, { useState } from "react";
import PeriodSelector from "../components/ui/PeriodSelector";
import { GLOBAL_PERIODS } from "../constants/periods";
import KPICards from "../components/analytics/KPICards";
import WorkoutFrequencyChart from "../components/analytics/WorkoutFrequencyChart";
import VolumeTrendChart from "../components/analytics/VolumeTrendChart";
import MuscleBalanceChart from "../components/analytics/MuscleBalanceChart";
import DurationHistogram from "../components/analytics/DurationHistogram";
import ExerciseDistribution from "../components/analytics/ExerciseDistribution";
import EvolutionCard from "../components/analytics/EvolutionCard";
import HealthTrainingCard from "../components/analytics/HealthTrainingCard";
import ErrorState from "../components/ui/ErrorState";
import { useAnalyticsData } from "../components/analytics/hooks/useAnalyticsData";
import { useT } from "../i18n/I18nContext";
import { useAuth } from "../context/AuthContext";
import { getHealthConnectionState } from "../utils/healthConnection";

/** A card that failed on its own: the rest of the page keeps working. */
const SectionError: React.FC<{ onRetry: () => void; busy: boolean }> = ({
  onRetry,
  busy,
}) => {
  const { t } = useT();
  return (
    <ErrorState
      variant="inline"
      title={t("analytics.page.sectionError")}
      onRetry={onRetry}
      retrying={busy}
    />
  );
};

const Analytics: React.FC = () => {
  const { t } = useT();
  const { user } = useAuth();
  // Health data only exists once Google Health is linked.
  const hasHealth = getHealthConnectionState(user) === "connected";
  const [globalDays, setGlobalDays] = useState("30");

  const {
    exercises,
    summary,
    freqData,
    volumeData,
    muscleBalance,
    sessionDurations,
    distribution,
    loading,
    loadingSections,
    error,
    failed,
    reload,
  } = useAnalyticsData(globalDays);

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-bold text-white tracking-tight">
            {t("analytics.page.title")}
          </h2>
        </div>
        <PeriodSelector
          options={GLOBAL_PERIODS}
          value={globalDays}
          onChange={setGlobalDays}
        />
      </div>

      {error ? (
        <ErrorState
          message={t("analytics.page.loadError")}
          onRetry={reload}
          retrying={loading}
        />
      ) : (
        <>
          {/* KPI Cards — Pattern 1: period comparison */}
          {failed.has("summary") ? (
            <SectionError onRetry={reload} busy={loading} />
          ) : (
            <KPICards
              summary={summary}
              loading={loadingSections.has("summary")}
              days={Number(globalDays)}
            />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {failed.has("volume") ? (
              <SectionError onRetry={reload} busy={loading} />
            ) : (
              <VolumeTrendChart
                data={volumeData}
                loading={loadingSections.has("volume")}
              />
            )}
            {failed.has("frequency") ? (
              <SectionError onRetry={reload} busy={loading} />
            ) : (
              <WorkoutFrequencyChart
                data={freqData}
                loading={loadingSections.has("frequency")}
              />
            )}
          </div>

          {failed.has("exercises") || failed.has("muscles") ? (
            <SectionError onRetry={reload} busy={loading} />
          ) : (
            <div
              className={`grid grid-cols-1 gap-6 ${hasHealth ? "lg:grid-cols-2" : ""}`}
            >
              <EvolutionCard
                exercises={exercises}
                muscleBalance={muscleBalance}
                loading={
                  loadingSections.has("exercises") ||
                  loadingSections.has("muscles")
                }
                days={globalDays}
              />
              {hasHealth && (
                <HealthTrainingCard
                  muscleBalance={muscleBalance}
                  loading={loadingSections.has("muscles")}
                  days={Number(globalDays)}
                />
              )}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {failed.has("muscles") ? (
              <SectionError onRetry={reload} busy={loading} />
            ) : (
              <MuscleBalanceChart
                data={muscleBalance}
                loading={loadingSections.has("muscles")}
              />
            )}
            {failed.has("durations") ? (
              <SectionError onRetry={reload} busy={loading} />
            ) : (
              <DurationHistogram
                data={sessionDurations}
                loading={loadingSections.has("durations")}
              />
            )}
          </div>

          {failed.has("distribution") ? (
            <SectionError onRetry={reload} busy={loading} />
          ) : (
            <ExerciseDistribution
              data={distribution}
              loading={loadingSections.has("distribution")}
            />
          )}
        </>
      )}
    </div>
  );
};

export default Analytics;
