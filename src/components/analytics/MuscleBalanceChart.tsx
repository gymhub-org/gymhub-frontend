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
  Legend,
} from "recharts";
import ChartHeader from "./ChartHeader";
import ChartFrame from "./ChartFrame";
import { CHART_HEIGHTS } from "../../constants/dimensions";
import { SkeletonChartArea } from "../ui/Skeleton";
import { MuscleBalancePoint } from "../../services/analytics";
import {
  CHART_TOOLTIP_CONFIG,
  AXIS_TICK_STYLE,
} from "../../constants/chartStyles";
import { MUSCLE_COLORS } from "../../constants/colors";
import { localizedName } from "../../services/exercise";
import { formatWeek, fmtVolume } from "../../utils/chartFormatters";
import { useT } from "../../i18n/I18nContext";

const FALLBACK_COLORS = [
  "#f97316",
  "#3b82f6",
  "#a855f7",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#06b6d4",
];

interface Props {
  data: MuscleBalancePoint[];
  loading: boolean;
  /** Inside a chat card: no frame, no title (the card has them), shorter. */
  compact?: boolean;
}

const MuscleBalanceChart: React.FC<Props> = ({
  data,
  loading,
  compact = false,
}) => {
  const h = compact ? CHART_HEIGHTS.COMPACT : "h-[220px]";
  const { t, decimal } = useT();
  const chartAnimation = useChartAnimation();
  const { pivotData, muscles, storedByLabel } = useMemo(() => {
    // Bars are named in the user's language; colours are keyed by the stored name.
    const stored: Record<string, string> = {};
    const map: Record<string, Record<string, number>> = {};
    const muscleSet = new Set<string>();
    for (const row of data) {
      if (row.volume <= 0) continue;
      if (!map[row.week]) map[row.week] = {};
      const m = localizedName(row.muscle, row.muscle_display_name);
      stored[m] = row.muscle;
      map[row.week][m] = (map[row.week][m] || 0) + row.volume;
      muscleSet.add(m);
    }
    const weeks = Object.keys(map).sort();
    return {
      pivotData: weeks.map((week) => ({ week, ...map[week] })),
      muscles: [...muscleSet],
      storedByLabel: stored,
    };
  }, [data]);

  const xInterval = Math.max(0, Math.ceil(pivotData.length / 8) - 1);

  const getColor = (muscle: string, i: number) =>
    MUSCLE_COLORS[(storedByLabel[muscle] ?? muscle).toLowerCase()] ??
    FALLBACK_COLORS[i % FALLBACK_COLORS.length];

  return (
    <ChartFrame compact={compact} delay={0.1}>
      {!compact && <ChartHeader title={t("analytics.balance.title")} />}

      <Reveal loading={loading}>
        {loading ? (
          <SkeletonChartArea height={h} />
        ) : pivotData.length === 0 ? (
          <div
            className={`${h} flex items-center justify-center text-slate-600 text-sm`}
          >
            {t("analytics.balance.empty")}
          </div>
        ) : (
          <div className={`${h} w-full`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pivotData}>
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
                  tickFormatter={(v: number) => fmtVolume(v, decimal)}
                  width={42}
                />
                <Tooltip
                  {...CHART_TOOLTIP_CONFIG}
                  formatter={(v: unknown, name: unknown) => [
                    typeof v === "number" ? fmtVolume(v, decimal) : String(v),
                    String(name),
                  ]}
                />
                <Legend
                  wrapperStyle={{ paddingTop: 16 }}
                  formatter={(value) => (
                    <span
                      style={{
                        color: "#64748b",
                        fontWeight: "bold",
                        fontSize: 10,
                      }}
                    >
                      {value}
                    </span>
                  )}
                />
                {muscles.map((m, i) => (
                  <Bar
                    {...chartAnimation}
                    key={m}
                    dataKey={m}
                    stackId="a"
                    fill={getColor(m, i)}
                    radius={
                      i === muscles.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]
                    }
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Reveal>
    </ChartFrame>
  );
};

export default MuscleBalanceChart;
