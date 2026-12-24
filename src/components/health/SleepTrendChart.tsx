import React, { useMemo } from "react";
import { useChartAnimation } from "../../hooks/useMotion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { SleepLog } from "../../services/health";
import { CHART_TOOLTIP, fmtDate, xTickInterval } from "./chartUtils";
import ChartCard from "./components/ChartCard";
import { useT } from "../../i18n/I18nContext";
import type { Translate } from "../../i18n";

/**
 * Tooltip text for one series: hours get an "h" suffix, efficiency a "%".
 * The series is told apart by its translated name, so it must be compared with
 * the same translation (a literal would break in the other language).
 */
export function formatSleepTooltip(
  value: number,
  name: string,
  t: Translate,
  decimal: (value: number, digits?: number) => string,
): [string, string] {
  return name === t("health.trend.hours")
    ? [`${decimal(value, 1)}h`, name]
    : [`${value}%`, name];
}

interface Props {
  data: SleepLog[];
}

const SleepTrendChart: React.FC<Props> = ({ data }) => {
  const { t, shortDate, locale, decimal } = useT();
  const chartAnimation = useChartAnimation();
  const sorted = useMemo(
    () => [...data].sort((a, b) => a.date.localeCompare(b.date)),
    [data],
  );

  const trendData = useMemo(
    () =>
      sorted.map((s) => ({
        date: fmtDate(s.date, shortDate),
        horas: parseFloat((s.duration_ms / 3_600_000).toFixed(2)),
        eficiencia: s.efficiency,
      })),
    [sorted, locale],
  );

  const avgHours = useMemo(
    () =>
      sorted.length
        ? sorted.reduce((a, s) => a + s.duration_ms, 0) /
          sorted.length /
          3_600_000
        : 0,
    [sorted],
  );

  const avgEff = useMemo(
    () =>
      sorted.length
        ? sorted.reduce((a, s) => a + s.efficiency, 0) / sorted.length
        : 0,
    [sorted],
  );

  const xInterval = xTickInterval(sorted.length);

  return (
    <ChartCard delay={0.05} className="lg:col-span-2">
      <h3 className="font-black text-white text-sm tracking-tight mb-0.5">
        {t("health.trend.title")}
      </h3>
      <p className="text-[10px] text-slate-500 mb-5">
        {t("analytics.average")}:{" "}
        <span className="text-blue-400 font-bold">{decimal(avgHours, 1)}h</span>{" "}
        ·{" "}
        <span className="text-purple-400 font-bold">
          {t("health.trend.efficiencyValue", { value: decimal(avgEff, 1) })}
        </span>
      </p>
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trendData}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#475569", fontSize: 10 }}
              interval={xInterval}
            />
            <YAxis
              yAxisId="horas"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#475569", fontSize: 10 }}
              tickFormatter={(v: number) => `${v}h`}
              domain={["auto", "auto"]}
              width={32}
            />
            <YAxis
              yAxisId="efic"
              orientation="right"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#475569", fontSize: 10 }}
              tickFormatter={(v: number) => `${v}%`}
              domain={[50, 100]}
              width={32}
            />
            <Tooltip
              {...CHART_TOOLTIP}
              formatter={(v, name) =>
                formatSleepTooltip(v as number, String(name), t, decimal)
              }
            />
            <Legend
              wrapperStyle={{
                fontSize: "10px",
                color: "#94a3b8",
                paddingTop: "8px",
              }}
            />
            <Line
              {...chartAnimation}
              yAxisId="horas"
              type="monotone"
              dataKey="horas"
              name={t("health.trend.hours")}
              stroke="#3b82f6"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 4, fill: "#3b82f6" }}
            />
            <Line
              {...chartAnimation}
              yAxisId="efic"
              type="monotone"
              dataKey="eficiencia"
              name={t("health.sleep.efficiency")}
              stroke="#a855f7"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 4, fill: "#a855f7" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
};

export default SleepTrendChart;
