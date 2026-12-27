import React from "react";
import type { ExerciseFrequency } from "../../services/analytics";
import { localizedName } from "../../services/exercise";
import { useT } from "../../i18n/I18nContext";
import Reveal from "../ui/Reveal";
import { SkeletonChartArea } from "../ui/Skeleton";
import ChartHeader from "./ChartHeader";

const SHOWN = 8;

/** How the sets of the period split across exercises: the top ones. */
const ExerciseDistribution: React.FC<{
  data: ExerciseFrequency[];
  loading: boolean;
}> = ({ data, loading }) => {
  const { t, decimal } = useT();
  const total = data.reduce((sum, row) => sum + row.count, 0);
  const top = [...data].sort((a, b) => b.count - a.count).slice(0, SHOWN);

  return (
    <div className="glass-card p-6 md:p-8">
      <ChartHeader title={t("analytics.distribution.title")} />
      <Reveal loading={loading}>
        {loading ? (
          <SkeletonChartArea height="h-[220px]" />
        ) : total === 0 ? (
          <p className="h-[220px] flex items-center justify-center text-slate-400 text-sm">
            {t("analytics.distribution.empty")}
          </p>
        ) : (
          <ul className="space-y-3">
            {top.map((row) => (
              <li key={row.exercise_name}>
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-slate-200 truncate">
                    {localizedName(
                      row.exercise_name,
                      row.exercise_display_name,
                    )}
                  </span>
                  <span className="text-slate-400 tabular-nums shrink-0">
                    {row.count} · {decimal((row.count / total) * 100, 0)}%
                  </span>
                </div>
                <div className="mt-1 h-1 rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${(row.count / top[0].count) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Reveal>
    </div>
  );
};

export default ExerciseDistribution;
