import React, { useState } from "react";
import PeriodSelector from "../components/ui/PeriodSelector";
import { GLOBAL_PERIODS } from "../constants/periods";
import KPICards from "../components/analytics/KPICards";
import WorkoutFrequencyChart from "../components/analytics/WorkoutFrequencyChart";
import VolumeTrendChart from "../components/analytics/VolumeTrendChart";
import MuscleBalanceChart from "../components/analytics/MuscleBalanceChart";
import DurationHistogram from "../components/analytics/DurationHistogram";
import WeightProgressCard from "../components/analytics/WeightProgressCard";
import FrequencyAnalysisCard from "../components/analytics/FrequencyAnalysisCard";
import ErrorState from "../components/ui/ErrorState";
import { useAnalyticsData } from "../components/analytics/hooks/useAnalyticsData";
import { useT } from "../i18n/I18nContext";

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-600 mb-6">
    {children}
  </p>
);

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
  const [globalDays, setGlobalDays] = useState("30");

  const {
    exercises,
    summary,
    freqData,
    volumeData,
    muscleBalance,
    sessionDurations,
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
          <h2 className="text-4xl font-black text-white tracking-tight">
            {t("analytics.page.title")}
          </h2>
          <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.3em] mt-2">
            {t("analytics.page.subtitle")}
          </p>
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

          {/* Tendencias temporales */}
          <div>
            <SectionLabel>{t("analytics.page.trends")}</SectionLabel>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {failed.has("frequency") ? (
                <SectionError onRetry={reload} busy={loading} />
              ) : (
                <WorkoutFrequencyChart
                  data={freqData}
                  loading={loadingSections.has("frequency")}
                />
              )}
              {failed.has("volume") ? (
                <SectionError onRetry={reload} busy={loading} />
              ) : (
                <VolumeTrendChart
                  data={volumeData}
                  loading={loadingSections.has("volume")}
                />
              )}
            </div>
          </div>

          {/* Composición muscular + Consistencia de sesiones */}
          <div>
            <SectionLabel>{t("analytics.page.composition")}</SectionLabel>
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
          </div>

          {/* Per-exercise weight progress (own period selector) */}
          {failed.has("exercises") ? (
            <SectionError onRetry={reload} busy={loading} />
          ) : (
            <WeightProgressCard
              exercises={exercises}
              loading={loadingSections.has("exercises")}
            />
          )}

          {/* Frequency distribution */}
          <FrequencyAnalysisCard />
        </>
      )}
    </div>
  );
};

export default Analytics;
