import React, { useMemo } from "react";
import Reveal from "../ui/Reveal";
import { useChartAnimation } from "../../hooks/useMotion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts";
import ChartHeader from "./ChartHeader";
import ChartFrame from "./ChartFrame";
import { CHART_HEIGHTS } from "../../constants/dimensions";
import { SkeletonChartArea } from "../ui/Skeleton";
import { SessionDuration } from "../../services/analytics";
import {
  CHART_TOOLTIP_CONFIG,
  AXIS_TICK_STYLE,
} from "../../constants/chartStyles";
import { useT } from "../../i18n/I18nContext";

const BUCKETS = [
  { label: "< 30min", min: 0, max: 30, color: "#64748b" },
  { label: "30–45min", min: 30, max: 45, color: "#f59e0b" },
  { label: "45–60min", min: 45, max: 60, color: "#10b981" },
  { label: "60–75min", min: 60, max: 75, color: "#3b82f6" },
  { label: "> 75min", min: 75, max: Infinity, color: "#a855f7" },
];

interface Props {
  data: SessionDuration[];
  loading: boolean;
  /** Inside a chat card: no frame, no title (the card has them), shorter. */
  compact?: boolean;
}

const DurationHistogram: React.FC<Props> = ({
  data,
  loading,
  compact = false,
}) => {
  const h = compact ? CHART_HEIGHTS.COMPACT : "h-[200px]";
  const { t } = useT();
  const chartAnimation = useChartAnimation();
  const chartData = useMemo(() => {
    const counts = BUCKETS.map((b) => ({ ...b, count: 0 }));
    for (const d of data) {
      const bucket = counts.find(
        (b) => d.duration_min >= b.min && d.duration_min < b.max,
      );
      if (bucket) bucket.count++;
    }
    return counts;
  }, [data]);

  const total = chartData.reduce((s, b) => s + b.count, 0);

  return (
    <ChartFrame compact={compact} delay={0.05}>
      {!compact && (
        <ChartHeader
          title={t("analytics.duration.title")}
          stat={
            total > 0
              ? { label: t("analytics.duration.sessions"), value: total }
              : undefined
          }
        />
      )}

      <Reveal loading={loading}>
        {loading ? (
          <SkeletonChartArea height={h} />
        ) : total === 0 ? (
          <div
            className={`${h} flex items-center justify-center text-slate-600 text-sm`}
          >
            {t("analytics.duration.empty")}
          </div>
        ) : (
          <div className={`${h} w-full`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barCategoryGap="24%">
                <CartesianGrid
                  strokeDasharray="5 5"
                  stroke="rgba(255,255,255,0.04)"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  stroke={AXIS_TICK_STYLE.fill}
                  fontSize={AXIS_TICK_STYLE.fontSize}
                  fontWeight={AXIS_TICK_STYLE.fontWeight}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  stroke={AXIS_TICK_STYLE.fill}
                  fontSize={AXIS_TICK_STYLE.fontSize}
                  fontWeight={AXIS_TICK_STYLE.fontWeight}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  width={24}
                />
                <Tooltip
                  {...CHART_TOOLTIP_CONFIG}
                  formatter={(v: unknown) => [
                    t(
                      Number(v) === 1
                        ? "analytics.duration.tooltipOne"
                        : "analytics.duration.tooltipMany",
                      {
                        count: String(v),
                        pct:
                          total > 0 ? Math.round((Number(v) / total) * 100) : 0,
                      },
                    ),
                    "",
                  ]}
                />
                <Bar {...chartAnimation} dataKey="count" radius={[6, 6, 0, 0]}>
                  {chartData.map((bucket, i) => (
                    <Cell key={i} fill={bucket.color} />
                  ))}
                  <LabelList
                    dataKey="count"
                    position="top"
                    formatter={(v: unknown) => {
                      const n = typeof v === "number" ? v : 0;
                      return n > 0 && total > 0
                        ? `${Math.round((n / total) * 100)}%`
                        : "";
                    }}
                    style={{
                      fill: "#64748b",
                      fontSize: 10,
                      fontWeight: "bold",
                    }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Reveal>
    </ChartFrame>
  );
};

export default DurationHistogram;
