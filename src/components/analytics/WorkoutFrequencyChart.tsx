import React from "react";
import Reveal from "../ui/Reveal";
import { useChartAnimation } from "../../hooks/useMotion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import ChartHeader from "./ChartHeader";
import ChartFrame from "./ChartFrame";
import { CHART_HEIGHTS } from "../../constants/dimensions";
import { SkeletonChartArea } from "../ui/Skeleton";
import { WorkoutFrequencyPoint } from "../../services/analytics";
import {
  CHART_TOOLTIP_CONFIG,
  AXIS_TICK_STYLE,
} from "../../constants/chartStyles";
import { formatWeek } from "../../utils/chartFormatters";
import { halfChange } from "../../utils/trend";
import { useT } from "../../i18n/I18nContext";

interface Props {
  data: WorkoutFrequencyPoint[];
  loading: boolean;
  /** Inside a chat card: no frame, no title (the card has them), shorter. */
  compact?: boolean;
}

const WorkoutFrequencyChart: React.FC<Props> = ({
  data,
  loading,
  compact = false,
}) => {
  const h = compact ? CHART_HEIGHTS.COMPACT : "h-[200px]";
  const { t, decimal } = useT();
  const chartAnimation = useChartAnimation();
  const avg =
    data.length > 0 ? data.reduce((s, d) => s + d.count, 0) / data.length : 0;
  const xInterval = Math.max(0, Math.ceil(data.length / 8) - 1);

  return (
    <ChartFrame compact={compact} delay={0.15}>
      {!compact && (
        <ChartHeader
          title={t("analytics.weekly.title")}
          stat={
            avg > 0
              ? {
                  label: t("analytics.average"),
                  value: decimal(avg, 1),
                  className: "text-accent",
                  delta: halfChange(data.map((d) => d.count)),
                }
              : undefined
          }
        />
      )}

      <Reveal loading={loading}>
        {loading ? (
          <SkeletonChartArea height={h} />
        ) : data.every((d) => d.count === 0) ? (
          <div
            className={`${h} flex items-center justify-center text-slate-600 text-sm`}
          >
            {t("analytics.weekly.empty")}
          </div>
        ) : (
          <div className={`${h} w-full`}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="freqGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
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
                  interval={xInterval}
                  tickFormatter={(w: string) => formatWeek(w, t)}
                />
                <YAxis
                  stroke={AXIS_TICK_STYLE.fill}
                  fontSize={AXIS_TICK_STYLE.fontSize}
                  fontWeight={AXIS_TICK_STYLE.fontWeight}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  width={20}
                />
                <Tooltip
                  {...CHART_TOOLTIP_CONFIG}
                  itemStyle={{
                    ...CHART_TOOLTIP_CONFIG.itemStyle,
                    color: "#3b82f6",
                  }}
                  formatter={(v: unknown) => [
                    t("analytics.weekly.tooltip", { count: String(v) }),
                    "",
                  ]}
                />
                <ReferenceLine
                  y={avg}
                  stroke="#f97316"
                  strokeDasharray="5 4"
                  strokeOpacity={0.5}
                  strokeWidth={1.5}
                />
                <Area
                  {...chartAnimation}
                  type="monotone"
                  dataKey="count"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fill="url(#freqGrad)"
                  dot={false}
                  activeDot={{
                    r: 6,
                    fill: "#3b82f6",
                    stroke: "#fff",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Reveal>
    </ChartFrame>
  );
};

export default WorkoutFrequencyChart;
