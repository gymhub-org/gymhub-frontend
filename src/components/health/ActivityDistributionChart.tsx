import React, { useMemo } from "react";
import { useChartAnimation } from "../../hooks/useMotion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { DailyHealth } from "../../services/health";
import { CHART_TOOLTIP, fmtDate, xTickInterval } from "./chartUtils";
import ChartCard from "./components/ChartCard";
import { useT } from "../../i18n/I18nContext";

interface Props {
  data: DailyHealth[];
}

const ActivityDistributionChart: React.FC<Props> = ({ data }) => {
  const { t, shortDate, locale, decimal } = useT();
  const chartAnimation = useChartAnimation();
  const sorted = useMemo(
    () => [...data].sort((a, b) => a.date.localeCompare(b.date)),
    [data],
  );

  const activityData = useMemo(() => {
    return sorted.map((d) => {
      const total =
        d.minutes_sedentary +
        d.minutes_lightly_active +
        d.minutes_fairly_active +
        d.minutes_very_active;
      if (!total)
        return {
          date: fmtDate(d.date, shortDate),
          sedentario: 0,
          ligero: 0,
          moderado: 0,
          intenso: 0,
        };
      const pct = (v: number): number => Math.round((v / total) * 100);
      return {
        date: fmtDate(d.date, shortDate),
        sedentario: pct(d.minutes_sedentary),
        ligero: pct(d.minutes_lightly_active),
        moderado: pct(d.minutes_fairly_active),
        intenso: pct(d.minutes_very_active),
      };
    });
  }, [sorted, locale]);

  const xInterval = xTickInterval(sorted.length);

  return (
    <ChartCard delay={0.1}>
      <h3 className="font-black text-white text-sm tracking-tight mb-0.5">
        {t("health.distribution.title")}
      </h3>
      <p className="text-[10px] text-slate-500 mb-5">
        {t("health.distribution.subtitle")}
      </p>
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={activityData} barCategoryGap="8%">
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#475569", fontSize: 9 }}
              interval={xInterval}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#475569", fontSize: 9 }}
              tickFormatter={(v: number) => `${v}%`}
              domain={[0, 100]}
              width={30}
            />
            <Tooltip
              {...CHART_TOOLTIP}
              cursor={{ fill: "rgba(255,255,255,0.02)" }}
              formatter={(v, name) => [
                `${decimal(v as number, 1)}%`,
                String(name).charAt(0).toUpperCase() + String(name).slice(1),
              ]}
            />
            <Legend wrapperStyle={{ fontSize: "9px", color: "#94a3b8" }} />
            <Bar
              {...chartAnimation}
              dataKey="sedentario"
              name={t("health.distribution.sedentary")}
              stackId="a"
              fill="#334155"
              fillOpacity={0.85}
              maxBarSize={36}
            />
            <Bar
              {...chartAnimation}
              dataKey="ligero"
              name={t("health.distribution.light")}
              stackId="a"
              fill="#f59e0b"
              fillOpacity={0.85}
              maxBarSize={36}
            />
            <Bar
              {...chartAnimation}
              dataKey="moderado"
              name={t("health.distribution.moderate")}
              stackId="a"
              fill="#f97316"
              fillOpacity={0.85}
              maxBarSize={36}
            />
            <Bar
              {...chartAnimation}
              dataKey="intenso"
              name={t("health.distribution.intense")}
              stackId="a"
              fill="#ef4444"
              fillOpacity={0.9}
              maxBarSize={36}
              radius={[3, 3, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
};

export default ActivityDistributionChart;
