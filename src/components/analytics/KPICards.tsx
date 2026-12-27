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

// The highlighted half is outlined in the primary colour on a faint tint of it;
// the other half is the plain dark card colour.
const OUTLINED = {
  fill: "rgba(249,115,22,0.14)",
  stroke: "#f97316",
  strokeWidth: 1.5,
  vectorEffect: "non-scaling-stroke",
} as const;
const PLAIN = { fill: "#0b1220", stroke: "none" } as const;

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

  const changeOf = (card: Kpi) =>
    showComparison ? pctChange(card.value, card.prevValue) : null;
  // With nothing at all to compare with, one line says it instead of eight.
  const comparable = all.some((card) => changeOf(card) !== null);

  return (
    <div className="space-y-2">
      {!comparable && (
        <p className="text-xs text-slate-400">{t("analytics.noPrevious")}</p>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {pairs.map((pair, p) => (
          <div
            key={p}
            className="relative min-h-[128px] sm:min-h-[148px] rounded-lg border border-white/10 p-3 sm:p-5 flex flex-col justify-between overflow-hidden"
          >
            {/* The diagonal splits the box in two halves: one in the primary colour, the other dark; they swap in every other box. */}
            <svg
              aria-hidden="true"
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <polygon
                points="0,0 100,0 0,100"
                {...(p % 2 === 0 ? OUTLINED : PLAIN)}
              />
              <polygon
                points="100,0 100,100 0,100"
                {...(p % 2 === 0 ? PLAIN : OUTLINED)}
              />
            </svg>
            {pair.map((card, j) => {
              const pct = changeOf(card);
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (p * 2 + j) * 0.05 }}
                  className={`relative min-w-0 ${j === 1 ? "text-right self-end" : ""}`}
                >
                  {j === 0 && (
                    <p
                      className={`text-xs font-semibold truncate text-slate-500`}
                    >
                      {card.label}
                    </p>
                  )}
                  <div
                    className={`flex flex-wrap items-baseline gap-x-2 ${j === 1 ? "justify-end mb-1" : "mt-1"}`}
                  >
                    <p className="text-2xl sm:text-3xl font-bold text-white tabular-nums leading-none">
                      <AnimatedNumber value={card.value} format={card.format} />
                    </p>
                    <DeltaBadge pct={pct} />
                    {pct === null && comparable && (
                      <span className="text-xs text-slate-400">
                        {t("analytics.noPreviousShort")}
                      </span>
                    )}
                  </div>
                  {j === 1 && (
                    <p
                      className={`text-xs font-semibold truncate text-slate-500`}
                    >
                      {card.label}
                    </p>
                  )}
                </motion.div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export default KPICards;
