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
import { BarChart2 } from "lucide-react";
import { motion } from "framer-motion";
import { SkeletonChartArea } from "../ui/Skeleton";
import {
  CHART_TOOLTIP_CONFIG,
  AXIS_TICK_STYLE,
} from "../../constants/chartStyles";
import { fmtVolume } from "../../utils/chartFormatters";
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
}

const VolumeTrendChart: React.FC<Props> = ({ data, loading }) => {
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
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass-card p-6 md:p-8"
    >
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20">
          <BarChart2 size={22} />
        </div>
        <div>
          <h3 className="font-black text-white text-lg tracking-tight">
            {t("analytics.volume.title")}
          </h3>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-0.5">
            {t("analytics.volume.subtitle")}
          </p>
          {hasLegacy && hasLoad && (
            <p className="text-[10px] text-slate-600 mt-1">
              {t("analytics.volume.legacyNote")}
            </p>
          )}
        </div>
        {avg > 0 && (
          <div className="ml-auto text-right shrink-0">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              {t("analytics.average")}
            </p>
            <p className="text-2xl font-black text-primary tabular-nums">
              {fmtVolume(avg, decimal)}
            </p>
          </div>
        )}
      </div>

      <Reveal loading={loading}>
        {loading ? (
          <SkeletonChartArea height="h-[200px]" />
        ) : data.length === 0 ? (
          <div className="h-[200px] flex items-center justify-center text-slate-600 text-sm">
            {t("analytics.volume.empty")}
          </div>
        ) : (
          <div className="h-[200px] w-full">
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
    </motion.div>
  );
};

export default VolumeTrendChart;
