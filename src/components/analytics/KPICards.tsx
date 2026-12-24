import React from "react";
import AnimatedNumber from "../ui/AnimatedNumber";
import { motion } from "framer-motion";
import { SkeletonCard } from "../ui/Skeleton";
import { AnalyticsSummary } from "../../services/analytics";
import { useT } from "../../i18n/I18nContext";
import { pctChange } from "../../utils/trend";
import DeltaBadge from "./DeltaBadge";

interface Props {
  summary: AnalyticsSummary | null;
  loading: boolean;
  days: number;
}

interface Kpi {
  label: string;
  value: number;
  prevValue: number;
  format: (n: number) => string;
}

const perSession = (total: number | undefined, sessions: number): number =>
  sessions > 0 ? (total ?? 0) / sessions : 0;

const KPICards: React.FC<Props> = ({ summary, loading, days }) => {
  const { t, decimal } = useT();
  if (loading || !summary) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  const showComparison = days < 365;
  const int = (n: number) => String(Math.round(n));

  const all: Kpi[] = [
    {
      label: t("analytics.kpi.workouts"),
      value: summary.workout_count,
      prevValue: summary.prev_workout_count,
      format: int,
    },
    {
      label: t("analytics.kpi.volume"),
      value: summary.total_volume_kg,
      prevValue: summary.prev_total_volume_kg,
      format: (n) =>
        n >= 1000 ? `${decimal(n / 1000, 1)}t` : `${Math.round(n)}kg`,
    },
    {
      label: t("analytics.kpi.duration"),
      value: summary.avg_duration_min ?? 0,
      prevValue: summary.prev_avg_duration_min ?? 0,
      format: (n) =>
        summary.avg_duration_min != null ? `${Math.round(n)}min` : "—",
    },
    {
      label: t("analytics.kpi.records"),
      value: summary.pr_count,
      prevValue: summary.prev_pr_count,
      format: int,
    },
    {
      label: t("analytics.kpi.sets"),
      value: summary.total_sets ?? 0,
      prevValue: summary.prev_total_sets ?? 0,
      format: int,
    },
    {
      label: t("analytics.kpi.reps"),
      value: summary.total_reps ?? 0,
      prevValue: summary.prev_total_reps ?? 0,
      format: int,
    },
    {
      label: t("analytics.kpi.setsPerSession"),
      value: perSession(summary.total_sets, summary.workout_count),
      prevValue: perSession(
        summary.prev_total_sets,
        summary.prev_workout_count,
      ),
      format: (n) => decimal(n, 1),
    },
    {
      label: t("analytics.kpi.volumePerSession"),
      value: perSession(summary.total_volume_kg, summary.workout_count),
      prevValue: perSession(
        summary.prev_total_volume_kg,
        summary.prev_workout_count,
      ),
      format: (n) =>
        n >= 1000 ? `${decimal(n / 1000, 1)}t` : `${Math.round(n)}kg`,
    },
  ];

  // Related figures side by side: sessions, load, work done, and the rest.
  const order = [0, 2, 1, 7, 4, 6, 5, 3];
  const cards = order.map((i) => all[i]);
  const pairs = [0, 2, 4, 6].map((i) => cards.slice(i, i + 2));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
      {pairs.map((pair, p) => (
        <div
          key={p}
          className={`grid grid-cols-2 gap-6 ${p >= 2 ? "md:pt-8 md:border-t md:border-white/5" : ""}`}
        >
          {pair.map((card, j) => {
            const pct = showComparison
              ? pctChange(card.value, card.prevValue)
              : null;
            return (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (p * 2 + j) * 0.05 }}
                className="min-w-0"
              >
                <p className="text-xs font-semibold text-slate-500 truncate">
                  {card.label}
                </p>
                <div className="flex items-baseline gap-2 mt-2">
                  <p className="text-3xl font-bold text-white tabular-nums leading-none">
                    <AnimatedNumber value={card.value} format={card.format} />
                  </p>
                  <DeltaBadge pct={pct} />
                </div>
              </motion.div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default KPICards;
