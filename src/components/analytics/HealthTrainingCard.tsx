import React, { useMemo, useState } from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { AlertCircle, HeartPulse } from "lucide-react";
import { motion } from "framer-motion";
import ChartHeader from "./ChartHeader";
import DeltaBadge from "./DeltaBadge";
import PeriodSelector from "../ui/PeriodSelector";
import { SkeletonChartArea } from "../ui/Skeleton";
import { MuscleBalancePoint } from "../../services/analytics";
import {
  CHART_TOOLTIP_CONFIG,
  AXIS_TICK_STYLE,
} from "../../constants/chartStyles";
import { CHART_HEIGHTS } from "../../constants/dimensions";
import { formatWeek, fmtVolume } from "../../utils/chartFormatters";
import { halfChange, pearson } from "../../utils/trend";
import { useChartAnimation } from "../../hooks/useMotion";
import { HealthMetric, useHealthSeries } from "./hooks/useHealthSeries";
import type { MessageKey } from "../../i18n";
import { useT } from "../../i18n/I18nContext";

interface Props {
  muscleBalance: MuscleBalancePoint[];
  /** Training data still loading. */
  loading: boolean;
  /** Selected analytics period, in days. */
  days: number;
}

const METRICS: {
  value: HealthMetric;
  labelKey: MessageKey;
  unit: string;
  digits: number;
}[] = [
  {
    value: "weight",
    labelKey: "analytics.health.weight",
    unit: "kg",
    digits: 1,
  },
  {
    value: "bodyFat",
    labelKey: "analytics.health.bodyFat",
    unit: "%",
    digits: 1,
  },
  { value: "sleep", labelKey: "analytics.health.sleep", unit: "h", digits: 1 },
  {
    value: "restingHr",
    labelKey: "analytics.health.restingHr",
    unit: "bpm",
    digits: 0,
  },
  { value: "steps", labelKey: "analytics.health.steps", unit: "", digits: 0 },
];

const HealthTrainingCard: React.FC<Props> = ({
  muscleBalance,
  loading,
  days,
}) => {
  const { t, decimal } = useT();
  const chartAnimation = useChartAnimation();
  const [metric, setMetric] = useState<HealthMetric>("weight");
  const health = useHealthSeries(days);
  const meta = METRICS.find((m) => m.value === metric) ?? METRICS[0];

  const rows = useMemo(() => {
    const volume: Record<string, number> = {};
    for (const r of muscleBalance) {
      if (r.volume > 0) volume[r.week] = (volume[r.week] ?? 0) + r.volume;
    }
    const series = health.weeks?.[metric] ?? {};
    const weeks = [
      ...new Set([...Object.keys(volume), ...Object.keys(series)]),
    ].sort();
    return weeks.map((week) => ({
      week,
      volume: volume[week] ?? null,
      value: series[week] ?? null,
    }));
  }, [muscleBalance, health.weeks, metric]);

  const values = rows.flatMap((r) => (r.value === null ? [] : [r.value]));
  const paired = rows.filter((r) => r.volume !== null && r.value !== null);
  const correlation = pearson(
    paired.map((r) => r.volume as number),
    paired.map((r) => r.value as number),
  );
  const average = values.length
    ? values.reduce((s, v) => s + v, 0) / values.length
    : 0;
  const xInterval = Math.max(0, Math.ceil(rows.length / 8) - 1);
  const axis = {
    stroke: AXIS_TICK_STYLE.fill,
    fontSize: AXIS_TICK_STYLE.fontSize,
    fontWeight: AXIS_TICK_STYLE.fontWeight,
    axisLine: false,
    tickLine: false,
  } as const;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 md:p-8"
    >
      <ChartHeader title={t("analytics.health.title")}>
        <PeriodSelector
          options={METRICS}
          value={metric}
          onChange={(v) => setMetric(v as HealthMetric)}
        />
      </ChartHeader>

      {loading || health.loading ? (
        <SkeletonChartArea height={CHART_HEIGHTS.LARGE} />
      ) : health.error ? (
        <div
          className={`${CHART_HEIGHTS.LARGE} flex flex-col items-center justify-center gap-3 text-center border border-dashed border-red-500/20 rounded-lg`}
        >
          <AlertCircle size={28} className="text-red-500/50" />
          <p className="text-slate-500 text-sm">
            {t("analytics.health.error")}
          </p>
          <button
            onClick={health.retry}
            className="text-xs text-primary hover:underline font-semibold"
          >
            {t("common.retry")}
          </button>
        </div>
      ) : values.length === 0 ? (
        <div
          className={`${CHART_HEIGHTS.LARGE} flex flex-col items-center justify-center gap-4 text-center border border-dashed border-white/[0.06] rounded-lg`}
        >
          <HeartPulse size={36} className="text-slate-700" />
          <p className="text-slate-500 text-sm">
            {t("analytics.health.empty")}
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-x-10 gap-y-4 mb-6">
            <div>
              <p className="text-xs font-semibold text-slate-500">
                {t("analytics.health.average")}
              </p>
              <p className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold text-white tabular-nums">
                  {decimal(average, meta.digits)}
                  {meta.unit && (
                    <span className="text-sm text-slate-500 ml-1">
                      {meta.unit}
                    </span>
                  )}
                </span>
                <DeltaBadge pct={halfChange(values)} />
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">
                {t("analytics.health.correlation")}
              </p>
              <p className="text-2xl font-bold text-white tabular-nums mt-1">
                {correlation === null ? "—" : decimal(correlation, 2)}
              </p>
            </div>
          </div>
          <div className={`${CHART_HEIGHTS.LARGE} w-full`}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={rows}>
                <CartesianGrid
                  strokeDasharray="5 5"
                  stroke="rgba(255,255,255,0.04)"
                  vertical={false}
                />
                <XAxis
                  {...axis}
                  dataKey="week"
                  interval={xInterval}
                  tickFormatter={(w: string) => formatWeek(w, t)}
                />
                <YAxis
                  {...axis}
                  yAxisId="volume"
                  width={42}
                  tickFormatter={(v: number) => fmtVolume(v, decimal)}
                />
                <YAxis
                  {...axis}
                  yAxisId="metric"
                  orientation="right"
                  width={42}
                  domain={["auto", "auto"]}
                  tickFormatter={(v: number) => decimal(v, meta.digits)}
                />
                <Tooltip
                  {...CHART_TOOLTIP_CONFIG}
                  cursor={{ fill: "rgba(255,255,255,0.02)" }}
                  labelFormatter={(w) => formatWeek(String(w), t)}
                  formatter={(v: unknown, name: unknown) =>
                    name === "volume"
                      ? [
                          typeof v === "number" ? fmtVolume(v, decimal) : "—",
                          t("analytics.evolution.volume"),
                        ]
                      : [
                          typeof v === "number"
                            ? `${decimal(v, meta.digits)} ${meta.unit}`.trim()
                            : "—",
                          t(meta.labelKey),
                        ]
                  }
                />
                <Bar
                  {...chartAnimation}
                  yAxisId="volume"
                  dataKey="volume"
                  fill="#f97316"
                  fillOpacity={0.35}
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  {...chartAnimation}
                  yAxisId="metric"
                  type="monotone"
                  dataKey="value"
                  stroke="#a855f7"
                  strokeWidth={3}
                  connectNulls
                  dot={{ r: 4, fill: "#a855f7", strokeWidth: 0 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </motion.div>
  );
};

export default HealthTrainingCard;
