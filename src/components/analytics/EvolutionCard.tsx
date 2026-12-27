import React, { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { AlertCircle, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import SearchableSelect, { SelectOption } from "../ui/SearchableSelect";
import ChartHeader from "./ChartHeader";
import DeltaBadge from "./DeltaBadge";
import RecordDate from "../RecordDate";
import { SkeletonChartArea } from "../ui/Skeleton";
import { MuscleBalancePoint } from "../../services/analytics";
import { Exercise, displayName, localizedName } from "../../services/exercise";
import {
  CHART_TOOLTIP_CONFIG,
  AXIS_TICK_STYLE,
} from "../../constants/chartStyles";
import { CHART_HEIGHTS } from "../../constants/dimensions";
import { formatWeek, fmtVolume } from "../../utils/chartFormatters";
import { halfChange, pctChange } from "../../utils/trend";
import { useChartAnimation } from "../../hooks/useMotion";
import { useWeightProgress } from "./hooks/useWeightProgress";
import { useT } from "../../i18n/I18nContext";

interface Props {
  exercises: Exercise[];
  muscleBalance: MuscleBalancePoint[];
  loading: boolean;
  /** Selected analytics period, in days. */
  days: string;
}

const Stat: React.FC<{
  label: string;
  value: React.ReactNode;
  delta?: number | null;
}> = ({ label, value, delta }) => (
  <div>
    <p className="text-xs font-semibold text-slate-500">{label}</p>
    <p className="flex items-baseline gap-2 mt-1">
      <span className="text-2xl font-bold text-white tabular-nums">
        {value}
      </span>
      <DeltaBadge pct={delta ?? null} />
    </p>
  </div>
);

const EvolutionCard: React.FC<Props> = ({
  exercises,
  muscleBalance,
  loading,
  days,
}) => {
  const { t, decimal } = useT();
  const chartAnimation = useChartAnimation();
  const [picked, setPicked] = useState("");

  const muscles = useMemo(() => {
    const byStored = new Map<string, string>();
    for (const r of muscleBalance) {
      if (r.volume > 0)
        byStored.set(r.muscle, localizedName(r.muscle, r.muscle_display_name));
    }
    return [...byStored].map(([stored, label]) => ({ stored, label }));
  }, [muscleBalance]);

  const options = useMemo<SelectOption[]>(
    () => [
      ...muscles
        .slice()
        .sort((a, b) => a.label.localeCompare(b.label))
        .map((m) => ({
          value: `m:${m.stored}`,
          label: m.label,
          hint: t("analytics.evolution.muscle"),
        })),
      ...exercises
        .slice()
        .sort((a, b) => displayName(a).localeCompare(displayName(b)))
        .map((e) => ({
          value: `e:${e.id}`,
          label: displayName(e),
          hint: t("analytics.evolution.exercise"),
        })),
    ],
    [muscles, exercises, t],
  );

  // Keep the pick only while the period still offers it; otherwise the first option.
  const value = options.some((o) => o.value === picked)
    ? picked
    : (options[0]?.value ?? "");
  const kind = value.startsWith("m:") ? "muscle" : "exercise";
  const key = value.slice(2);

  const exerciseId = kind === "exercise" && value ? key : null;
  const weight = useWeightProgress(exerciseId, days);

  // Weekly volume and sets of the picked muscle, and its share of all volume.
  const muscleWeeks = useMemo(() => {
    if (kind !== "muscle" || !value) return [];
    return muscleBalance
      .filter((r) => r.muscle === key && r.volume > 0)
      .map((r) => ({ week: r.week, volume: r.volume, sets: r.sets ?? 0 }))
      .sort((a, b) => a.week.localeCompare(b.week));
  }, [muscleBalance, kind, key, value]);

  const muscleStats = useMemo(() => {
    const total = muscleBalance.reduce((s, r) => s + r.volume, 0);
    const volume = muscleWeeks.reduce((s, w) => s + w.volume, 0);
    return {
      volume,
      sets: muscleWeeks.reduce((s, w) => s + w.sets, 0),
      share: total > 0 ? (volume / total) * 100 : 0,
      delta: halfChange(muscleWeeks.map((w) => w.volume)),
    };
  }, [muscleBalance, muscleWeeks]);

  const values = weight.weightData.map((d) => d.value);
  const exerciseStats = {
    best: values.length ? Math.max(...values) : 0,
    average: values.length
      ? values.reduce((s, v) => s + v, 0) / values.length
      : 0,
    delta:
      values.length > 1
        ? pctChange(values[values.length - 1], values[0])
        : null,
  };

  // The first day that reached the best value of the period.
  const record = weight.weightData.find((d) => d.value === exerciseStats.best);

  const busy = loading || (kind === "exercise" && weight.loading);
  const empty =
    !value ||
    (kind === "muscle"
      ? muscleWeeks.length === 0
      : weight.weightData.length === 0);
  const xInterval = (n: number) => Math.max(0, Math.ceil(n / 8) - 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 md:p-8"
    >
      <ChartHeader title={t("analytics.evolution.title")}>
        <SearchableSelect
          className="w-full sm:w-80"
          label={t("analytics.evolution.pick")}
          placeholder={t("analytics.evolution.pick")}
          searchPlaceholder={t("common.search")}
          emptyText={t("common.noResults")}
          options={options}
          value={value}
          onChange={setPicked}
        />
      </ChartHeader>

      {busy ? (
        <SkeletonChartArea height={CHART_HEIGHTS.LARGE} />
      ) : kind === "exercise" && weight.error ? (
        <div
          className={`${CHART_HEIGHTS.LARGE} flex flex-col items-center justify-center gap-3 text-center border border-dashed border-red-500/20 rounded-lg`}
        >
          <AlertCircle size={28} className="text-red-500/50" />
          <p className="text-slate-500 text-sm">
            {t("analytics.weight.error")}
          </p>
          <button
            onClick={weight.retry}
            className="text-xs text-primary hover:underline font-semibold"
          >
            {t("common.retry")}
          </button>
        </div>
      ) : empty ? (
        <div
          className={`${CHART_HEIGHTS.LARGE} flex flex-col items-center justify-center gap-4 text-center border border-dashed border-white/[0.06] rounded-lg`}
        >
          <TrendingUp size={36} className="text-slate-700" />
          <p className="text-slate-500 text-sm">
            {t(
              options.length === 0
                ? "analytics.weight.noExercises"
                : "analytics.weight.empty",
            )}
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-x-10 gap-y-4 mb-6">
            {kind === "muscle" ? (
              <>
                <Stat
                  label={t("analytics.evolution.volume")}
                  value={fmtVolume(muscleStats.volume, decimal)}
                  delta={muscleStats.delta}
                />
                <Stat
                  label={t("analytics.kpi.sets")}
                  value={Math.round(muscleStats.sets)}
                />
                <Stat
                  label={t("analytics.evolution.share")}
                  value={`${decimal(muscleStats.share, 0)}%`}
                />
              </>
            ) : (
              <>
                <Stat
                  label={t("analytics.evolution.best")}
                  value={decimal(exerciseStats.best, 1)}
                />
                <Stat
                  label={t("analytics.evolution.average")}
                  value={decimal(exerciseStats.average, 1)}
                />
                <Stat
                  label={t("analytics.evolution.change")}
                  value={t("analytics.evolution.sessionsCount", {
                    count: values.length,
                  })}
                  delta={exerciseStats.delta}
                />
              </>
            )}
          </div>
          {kind === "exercise" && record && (
            <p className="text-xs text-slate-400 mb-4">
              {t("analytics.evolution.record")}:{" "}
              <span className="text-white font-bold tabular-nums">
                {decimal(record.value, 1)}
              </span>{" "}
              · <RecordDate date={record.date} />
            </p>
          )}
          <div className={`${CHART_HEIGHTS.LARGE} w-full`}>
            <ResponsiveContainer width="100%" height="100%">
              {kind === "muscle" ? (
                <BarChart data={muscleWeeks}>
                  <CartesianGrid
                    strokeDasharray="5 5"
                    stroke="rgba(255,255,255,0.04)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="week"
                    stroke={AXIS_TICK_STYLE.fill}
                    fontSize={AXIS_TICK_STYLE.fontSize}
                    fontWeight={AXIS_TICK_STYLE.fontWeight}
                    axisLine={false}
                    tickLine={false}
                    interval={xInterval(muscleWeeks.length)}
                    tickFormatter={(w: string) => formatWeek(w, t)}
                  />
                  <YAxis
                    stroke={AXIS_TICK_STYLE.fill}
                    fontSize={AXIS_TICK_STYLE.fontSize}
                    fontWeight={AXIS_TICK_STYLE.fontWeight}
                    axisLine={false}
                    tickLine={false}
                    width={42}
                    tickFormatter={(v: number) => fmtVolume(v, decimal)}
                  />
                  <Tooltip
                    {...CHART_TOOLTIP_CONFIG}
                    cursor={{ fill: "rgba(255,255,255,0.02)" }}
                    labelFormatter={(w) => formatWeek(String(w), t)}
                    formatter={(v: unknown) => [
                      typeof v === "number" ? fmtVolume(v, decimal) : String(v),
                      t("analytics.evolution.volume"),
                    ]}
                  />
                  <Bar
                    {...chartAnimation}
                    dataKey="volume"
                    fill="#f97316"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              ) : (
                <LineChart data={weight.weightData}>
                  <CartesianGrid
                    strokeDasharray="5 5"
                    stroke="rgba(255,255,255,0.04)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="formattedDate"
                    stroke={AXIS_TICK_STYLE.fill}
                    fontSize={AXIS_TICK_STYLE.fontSize}
                    fontWeight={AXIS_TICK_STYLE.fontWeight}
                    axisLine={false}
                    tickLine={false}
                    interval={xInterval(weight.weightData.length)}
                  />
                  <YAxis
                    stroke={AXIS_TICK_STYLE.fill}
                    fontSize={AXIS_TICK_STYLE.fontSize}
                    fontWeight={AXIS_TICK_STYLE.fontWeight}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip {...CHART_TOOLTIP_CONFIG} />
                  <Line
                    {...chartAnimation}
                    type="monotone"
                    dataKey="value"
                    stroke="#f97316"
                    strokeWidth={3}
                    dot={({ key, cx, cy, payload }) => (
                      // The record stands out: larger and ringed in white.
                      <circle
                        key={key}
                        cx={cx}
                        cy={cy}
                        r={payload.date === record?.date ? 7 : 4}
                        fill="#f97316"
                        stroke="#fff"
                        strokeWidth={payload.date === record?.date ? 2 : 0}
                      />
                    )}
                    activeDot={{ r: 7, fill: "#f97316", stroke: "#fff" }}
                  />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
        </>
      )}
    </motion.div>
  );
};

export default EvolutionCard;
