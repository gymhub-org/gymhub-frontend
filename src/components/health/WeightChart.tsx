import React, { useMemo } from "react";
import { useChartAnimation } from "../../hooks/useMotion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WeightLogEntry } from "../../services/health";
import ChartCard from "./components/ChartCard";
import { CHART_TOOLTIP, fmtDate, xTickInterval } from "./chartUtils";
import { useT } from "../../i18n/I18nContext";

/** Weight (and body fat, when logged) over the selected period. */
const WeightChart: React.FC<{ logs: WeightLogEntry[] }> = ({ logs }) => {
  const { t, shortDate } = useT();
  const chartAnimation = useChartAnimation();
  const chartData = useMemo(
    () =>
      logs.map((l) => ({
        date: fmtDate(l.date, shortDate),
        weight: l.weight_kg,
        fat: l.body_fat_pct ?? undefined,
      })),
    [logs, shortDate],
  );
  const xInterval = xTickInterval(chartData.length);
  const hasFat = logs.some((l) => l.body_fat_pct != null);

  return (
    <ChartCard delay={0.05}>
      <h3 className="font-black text-white text-sm tracking-tight mb-0.5">
        {t("health.weight.trend")}
      </h3>
      <p className="text-[10px] text-slate-500 mb-5">
        {hasFat
          ? t("health.weight.chartSubtitleFat")
          : t("health.weight.chartSubtitle")}
      </p>
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0.02} />
              </linearGradient>
              {hasFat && (
                <linearGradient id="fatGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#a78bfa" stopOpacity={0.02} />
                </linearGradient>
              )}
            </defs>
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
              yAxisId="weight"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#475569", fontSize: 10 }}
              width={36}
              domain={["auto", "auto"]}
              tickFormatter={(v: number) => `${v}`}
            />
            {hasFat && (
              <YAxis
                yAxisId="fat"
                orientation="right"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#475569", fontSize: 10 }}
                width={28}
                domain={["auto", "auto"]}
                tickFormatter={(v: number) => `${v}%`}
              />
            )}
            <Tooltip
              {...CHART_TOOLTIP}
              cursor={{
                stroke: "rgba(255,255,255,0.06)",
                strokeWidth: 1,
              }}
              formatter={(v, name) =>
                name === "fat"
                  ? [`${v}%`, t("health.weight.fat")]
                  : [`${v} kg`, t("health.weight.weight")]
              }
            />
            <Area
              {...chartAnimation}
              yAxisId="weight"
              type="monotone"
              dataKey="weight"
              stroke="#2dd4bf"
              strokeWidth={2}
              fill="url(#weightGrad)"
              dot={false}
              activeDot={{ r: 4, fill: "#2dd4bf" }}
            />
            {hasFat && (
              <Area
                {...chartAnimation}
                yAxisId="fat"
                type="monotone"
                dataKey="fat"
                stroke="#a78bfa"
                strokeWidth={1.5}
                fill="url(#fatGrad)"
                dot={false}
                activeDot={{ r: 4, fill: "#a78bfa" }}
                connectNulls
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
};

export default WeightChart;
