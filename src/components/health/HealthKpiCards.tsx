import React from "react";
import { motion } from "framer-motion";
import { Activity, Flame, Moon, Clock } from "lucide-react";
import type { SleepLog, DailyHealth } from "../../services/health";
import {
  SLEEP_QUALITY,
  TARGET_SLEEP_HOURS,
  SIGNIFICANT_CHANGE_THRESHOLD,
} from "./chartUtils";
import { useT } from "../../i18n/I18nContext";

interface Props {
  currentDaily: DailyHealth[];
  prevDaily: DailyHealth[];
  currentSleep: SleepLog[];
  prevSleep: SleepLog[];
}

function avg(values: number[]): number {
  if (!values.length) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function pctChange(current: number, prev: number): number | null {
  if (!prev || !current) return null;
  return ((current - prev) / prev) * 100;
}

interface HealthMetrics {
  curSteps: number;
  prevSteps: number;
  curCalories: number;
  prevCalories: number;
  curEff: number;
  prevEff: number;
  curHours: number;
  prevHours: number;
  maxSteps: number;
}

function useHealthMetrics(
  currentDaily: DailyHealth[],
  prevDaily: DailyHealth[],
  currentSleep: SleepLog[],
  prevSleep: SleepLog[],
): HealthMetrics {
  const curSteps = avg(currentDaily.map((d) => d.steps));
  const prevSteps = avg(prevDaily.map((d) => d.steps));

  const curCalories = avg(
    currentDaily.filter((d) => d.calories_out > 0).map((d) => d.calories_out),
  );
  const prevCalories = avg(
    prevDaily.filter((d) => d.calories_out > 0).map((d) => d.calories_out),
  );

  const curEff = avg(currentSleep.map((s) => s.efficiency));
  const prevEff = avg(prevSleep.map((s) => s.efficiency));

  const curHours = avg(currentSleep.map((s) => s.duration_ms / 3_600_000));
  const prevHours = avg(prevSleep.map((s) => s.duration_ms / 3_600_000));

  const maxSteps = currentDaily.length
    ? Math.max(...currentDaily.map((d) => d.steps))
    : 0;

  return {
    curSteps,
    prevSteps,
    curCalories,
    prevCalories,
    curEff,
    prevEff,
    curHours,
    prevHours,
    maxSteps,
  };
}

interface CardDef {
  icon: React.ReactNode;
  iconBg: string;
  iconBorder: string;
  iconColor: string;
  borderColor: string;
  label: string;
  value: string;
  subValue?: string;
  change: number | null;
  higherIsBetter: boolean;
}

const KpiCard: React.FC<CardDef & { delay: number }> = ({
  icon,
  iconBg,
  iconBorder,
  iconColor,
  borderColor,
  label,
  value,
  subValue,
  change,
  higherIsBetter,
  delay,
}) => {
  const { t, decimal } = useT();
  let changeEl: React.ReactNode = null;
  if (change !== null) {
    const good = higherIsBetter
      ? change > SIGNIFICANT_CHANGE_THRESHOLD
      : change < -SIGNIFICANT_CHANGE_THRESHOLD;
    const bad = higherIsBetter
      ? change < -SIGNIFICANT_CHANGE_THRESHOLD
      : change > SIGNIFICANT_CHANGE_THRESHOLD;
    const colorClass = good
      ? "text-green-400"
      : bad
        ? "text-red-400"
        : "text-slate-500";
    const arrow =
      change > SIGNIFICANT_CHANGE_THRESHOLD
        ? "↑"
        : change < -SIGNIFICANT_CHANGE_THRESHOLD
          ? "↓"
          : "→";
    changeEl = (
      <p className={`text-[10px] font-bold ${colorClass}`}>
        {arrow} {decimal(Math.abs(change), 1)}%{" "}
        <span className="text-slate-600 font-normal">
          {t("health.kpi.vsPrev")}
        </span>
      </p>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={`glass-card p-5 border-l-2 ${borderColor} flex flex-col gap-2`}
    >
      <div
        className={`w-9 h-9 ${iconBg} ${iconColor} ${iconBorder} rounded-xl flex items-center justify-center border transition-transform hover:scale-110`}
      >
        {icon}
      </div>
      <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mt-1">
        {label}
      </p>
      <p className="text-2xl font-black text-white leading-none">{value}</p>
      {subValue && <p className="text-[10px] text-slate-500">{subValue}</p>}
      {changeEl}
    </motion.div>
  );
};

const HealthKpiCards: React.FC<Props> = ({
  currentDaily,
  prevDaily,
  currentSleep,
  prevSleep,
}) => {
  const { t, number, decimal } = useT();
  const {
    curSteps,
    prevSteps,
    curCalories,
    prevCalories,
    curEff,
    prevEff,
    curHours,
    prevHours,
    maxSteps,
  } = useHealthMetrics(currentDaily, prevDaily, currentSleep, prevSleep);

  const cards: (CardDef & { delay: number })[] = [
    {
      icon: <Activity size={16} />,
      iconBg: "bg-primary/10",
      iconBorder: "border-primary/20",
      iconColor: "text-primary",
      borderColor: "border-primary/50",
      label: t("health.kpi.steps"),
      value: curSteps > 0 ? number(Math.round(curSteps)) : "—",
      subValue:
        maxSteps > 0
          ? t("health.kpi.max", { value: number(maxSteps) })
          : undefined,
      change: pctChange(curSteps, prevSteps),
      higherIsBetter: true,
      delay: 0,
    },
    {
      icon: <Flame size={16} />,
      iconBg: "bg-amber-500/10",
      iconBorder: "border-amber-500/20",
      iconColor: "text-amber-400",
      borderColor: "border-amber-500/50",
      label: t("health.kpi.calories"),
      value: curCalories > 0 ? `${number(Math.round(curCalories))} kcal` : "—",
      change: pctChange(curCalories, prevCalories),
      higherIsBetter: true,
      delay: 0.07,
    },
    {
      icon: <Moon size={16} />,
      iconBg: "bg-blue-500/10",
      iconBorder: "border-blue-500/20",
      iconColor: "text-blue-400",
      borderColor: "border-blue-500/50",
      label: t("health.kpi.efficiency"),
      value: curEff > 0 ? `${decimal(curEff, 1)}%` : "—",
      subValue:
        curEff >= SLEEP_QUALITY.EXCELLENT
          ? t("health.kpi.excellent")
          : curEff >= SLEEP_QUALITY.ACCEPTABLE
            ? t("health.kpi.acceptable")
            : curEff > 0
              ? t("health.kpi.improvable")
              : undefined,
      change: pctChange(curEff, prevEff),
      higherIsBetter: true,
      delay: 0.14,
    },
    {
      icon: <Clock size={16} />,
      iconBg: "bg-purple-500/10",
      iconBorder: "border-purple-500/20",
      iconColor: "text-purple-400",
      borderColor: "border-purple-500/50",
      label: t("health.kpi.hours"),
      value: curHours > 0 ? `${decimal(curHours, 1)}h` : "—",
      subValue:
        curHours >= TARGET_SLEEP_HOURS
          ? t("health.kpi.goalReached")
          : curHours > 0
            ? t("health.kpi.missing", {
                hours: decimal(TARGET_SLEEP_HOURS - curHours, 1),
              })
            : undefined,
      change: pctChange(curHours, prevHours),
      higherIsBetter: true,
      delay: 0.21,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <KpiCard key={card.label} {...card} />
      ))}
    </div>
  );
};

export default HealthKpiCards;
