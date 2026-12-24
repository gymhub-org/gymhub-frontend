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
import type { SleepLog } from "../../services/health";
import { CHART_TOOLTIP, fmtDate, xTickInterval } from "./chartUtils";
import ChartCard from "./components/ChartCard";
import { useT } from "../../i18n/I18nContext";

interface Props {
  data: SleepLog[];
}

const SleepStagesChart: React.FC<Props> = ({ data }) => {
  const { t, shortDate, locale } = useT();
  const chartAnimation = useChartAnimation();
  const sorted = useMemo(
    () => [...data].sort((a, b) => a.date.localeCompare(b.date)),
    [data],
  );

  const stagesData = useMemo(
    () =>
      sorted.map((s) => ({
        date: fmtDate(s.date, shortDate),
        profundo: s.minutes_deep,
        ligero: s.minutes_light,
        rem: s.minutes_rem,
        despierto: s.minutes_wake,
      })),
    [sorted, locale],
  );

  const xInterval = xTickInterval(sorted.length);

  return (
    <ChartCard delay={0.15}>
      <h3 className="font-black text-white text-sm tracking-tight mb-0.5">
        {t("health.stages.title")}
      </h3>
      <p className="text-[10px] text-slate-500 mb-5">
        {t("health.stages.subtitle")}
      </p>
      <div className="h-[230px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={stagesData} barCategoryGap="6%">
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
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#475569", fontSize: 10 }}
              tickFormatter={(v: number) => `${v}m`}
              width={34}
            />
            <Tooltip
              {...CHART_TOOLTIP}
              cursor={{ fill: "rgba(255,255,255,0.02)" }}
              formatter={(v, name) => [
                `${v as number} min`,
                String(name).charAt(0).toUpperCase() + String(name).slice(1),
              ]}
            />
            <Legend
              wrapperStyle={{
                fontSize: "10px",
                color: "#94a3b8",
                paddingTop: "8px",
              }}
            />
            <Bar
              {...chartAnimation}
              dataKey="profundo"
              name={t("health.sleep.deep")}
              stackId="s"
              fill="#1e3a5f"
              fillOpacity={0.9}
              maxBarSize={36}
            />
            <Bar
              {...chartAnimation}
              dataKey="ligero"
              name={t("health.sleep.light")}
              stackId="s"
              fill="#3b82f6"
              fillOpacity={0.8}
              maxBarSize={36}
            />
            <Bar
              {...chartAnimation}
              dataKey="rem"
              name={t("health.sleep.rem")}
              stackId="s"
              fill="#a855f7"
              fillOpacity={0.85}
              maxBarSize={36}
            />
            <Bar
              {...chartAnimation}
              dataKey="despierto"
              name={t("health.sleep.wake")}
              stackId="s"
              fill="#334155"
              fillOpacity={0.7}
              maxBarSize={36}
              radius={[3, 3, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
};

export default SleepStagesChart;
