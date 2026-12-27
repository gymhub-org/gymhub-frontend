import React, { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AXIS_TICK_STYLE,
  CHART_TOOLTIP_CONFIG,
} from "../../constants/chartStyles";
import { CHART_HEIGHTS } from "../../constants/dimensions";
import { useChartAnimation } from "../../hooks/useMotion";
import { useT } from "../../i18n/I18nContext";
import { fmtDate, xTickInterval } from "./chartUtils";

export interface SleepNight {
  date: string;
  duration_min: number;
  efficiency?: number | null;
}

/** Hours slept per night; the efficiency of a night is named in its tooltip. */
const SleepChart: React.FC<{ data: SleepNight[] }> = ({ data }) => {
  const { t, shortDate, decimal } = useT();
  const chartAnimation = useChartAnimation();
  const rows = useMemo(
    () =>
      [...data]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((n) => ({
          day: fmtDate(n.date, shortDate),
          hours: n.duration_min / 60,
          efficiency: n.efficiency,
        })),
    [data, shortDate],
  );

  return (
    <div className={`${CHART_HEIGHTS.COMPACT} w-full`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows}>
          <CartesianGrid
            strokeDasharray="5 5"
            stroke="rgba(255,255,255,0.04)"
            vertical={false}
          />
          <XAxis
            dataKey="day"
            stroke={AXIS_TICK_STYLE.fill}
            fontSize={AXIS_TICK_STYLE.fontSize}
            fontWeight={AXIS_TICK_STYLE.fontWeight}
            axisLine={false}
            tickLine={false}
            interval={xTickInterval(rows.length)}
          />
          <YAxis
            stroke={AXIS_TICK_STYLE.fill}
            fontSize={AXIS_TICK_STYLE.fontSize}
            fontWeight={AXIS_TICK_STYLE.fontWeight}
            axisLine={false}
            tickLine={false}
            width={32}
            tickFormatter={(v: number) => `${v}h`}
          />
          <Tooltip
            {...CHART_TOOLTIP_CONFIG}
            cursor={{ fill: "rgba(255,255,255,0.02)" }}
            formatter={(v, _name, item) => {
              const { efficiency } = item.payload as (typeof rows)[number];
              const hours = `${decimal(Number(v), 1)}h`;
              return [
                efficiency == null
                  ? hours
                  : `${hours} · ${t("health.trend.efficiencyValue", { value: decimal(efficiency, 0) })}`,
                t("health.trend.hours"),
              ];
            }}
          />
          <Bar
            {...chartAnimation}
            dataKey="hours"
            fill="#3b82f6"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SleepChart;
