import React, { useMemo } from "react";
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
import {
  CHART_TOOLTIP_CONFIG,
  AXIS_TICK_STYLE,
} from "../../constants/chartStyles";
import { fmtVolume } from "../../utils/chartFormatters";
import { halfChange } from "../../utils/trend";
import { useT } from "../../i18n/I18nContext";

interface DataPoint {
  date: string;
  volume: number;
  volume_kind?: "legacy" | "load";
  formattedDate: string;
}

interface Props {
  data: DataPoint[];
  loading: boolean;
  /** Inside a chat card: no frame, no title (the card has them), shorter. */
  compact?: boolean;
}

const VolumeTrendChart: React.FC<Props> = ({
  data,
  loading,
  compact = false,
}) => {
  const h = compact ? CHART_HEIGHTS.COMPACT : "h-[200px]";
  const { t, number, decimal } = useT();
  const chartAnimation = useChartAnimation();
  // Legacy (estimated) and load (reps x kg) volume are different formulas: they
  // get their own series and the average only uses the current formula.
  const series = useMemo(
    () =>
      data.map((d) => ({
        ...d,
        loadVolume: d.volume_kind === "load" ? d.volume : null,
        legacyVolume: d.volume_kind === "load" ? null : d.volume,
      })),
    [data],
  );
  const loadPoints = data.filter((d) => d.volume_kind === "load");
  const averaged = loadPoints.length > 0 ? loadPoints : data;
  const avg =
    averaged.length > 0
      ? averaged.reduce((s, d) => s + d.volume, 0) / averaged.length
      : 0;
  const hasLegacy = series.some((d) => d.legacyVolume !== null);
  const hasLoad = loadPoints.length > 0;
  const xInterval = Math.max(0, Math.ceil(data.length / 8) - 1);

  return (
    <ChartFrame compact={compact} delay={0.2}>
      {!compact && (
        <ChartHeader
          title={t("analytics.volume.title")}
          stat={
            avg > 0
              ? {
                  label: t("analytics.average"),
                  value: fmtVolume(avg, decimal),
                  className: "text-primary",
                  delta: halfChange(averaged.map((d) => d.volume)),
                }
              : undefined
          }
        />
      )}
      {hasLegacy && hasLoad && (
        <p className="text-xs text-slate-600 -mt-4 mb-4">
          {t("analytics.volume.legacyNote")}
        </p>
      )}

      <Reveal loading={loading}>
        {loading ? (
          <SkeletonChartArea height={h} />
        ) : data.length === 0 ? (
          <div
            className={`${h} flex items-center justify-center text-slate-600 text-sm`}
          >
            {t("analytics.volume.empty")}
          </div>
        ) : (
          <div className={`${h} w-full`}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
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
                  interval={xInterval}
                />
                <YAxis
                  stroke={AXIS_TICK_STYLE.fill}
                  fontSize={AXIS_TICK_STYLE.fontSize}
                  fontWeight={AXIS_TICK_STYLE.fontWeight}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                  tickFormatter={(v: number) => fmtVolume(v, decimal)}
                />
                <Tooltip
                  {...CHART_TOOLTIP_CONFIG}
                  itemStyle={{
                    ...CHART_TOOLTIP_CONFIG.itemStyle,
                    color: "#f97316",
                  }}
                  formatter={(v: unknown) => [
                    typeof v === "number" ? `${number(v)}kg` : "",
                    "",
                  ]}
                />
                <ReferenceLine
                  y={avg}
                  stroke="#a855f7"
                  strokeDasharray="5 4"
                  strokeOpacity={0.5}
                  strokeWidth={1.5}
                />
                {hasLegacy && (
                  <Area
                    {...chartAnimation}
                    type="monotone"
                    dataKey="legacyVolume"
                    stroke="#64748b"
                    strokeDasharray="4 3"
                    strokeWidth={2}
                    fill="none"
                    dot={false}
                    connectNulls={false}
                  />
                )}
                <Area
                  {...chartAnimation}
                  type="monotone"
                  dataKey="loadVolume"
                  stroke="#f97316"
                  strokeWidth={2.5}
                  fill="url(#volGrad)"
                  dot={false}
                  connectNulls={false}
                  activeDot={{
                    r: 6,
                    fill: "#f97316",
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

export default VolumeTrendChart;
