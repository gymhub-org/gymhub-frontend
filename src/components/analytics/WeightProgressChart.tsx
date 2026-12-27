import React from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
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
import { xTickInterval } from "../health/chartUtils";

export interface WeightProgressRow {
  date: string;
  formattedDate: string;
  value: number;
}

interface Props {
  data: WeightProgressRow[];
  /** Day of the period's best, drawn larger. */
  recordDate?: string;
  /** Inside a chat card: the lower height. */
  compact?: boolean;
}

/** Best value per day of one exercise. */
const WeightProgressChart: React.FC<Props> = ({
  data,
  recordDate,
  compact,
}) => {
  const chartAnimation = useChartAnimation();
  return (
    <div
      className={`${compact ? CHART_HEIGHTS.COMPACT : CHART_HEIGHTS.LARGE} w-full`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: compact ? 18 : 5 }}>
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
            interval={xTickInterval(data.length)}
          />
          <YAxis
            stroke={AXIS_TICK_STYLE.fill}
            fontSize={AXIS_TICK_STYLE.fontSize}
            fontWeight={AXIS_TICK_STYLE.fontWeight}
            axisLine={false}
            tickLine={false}
            width={compact ? 32 : undefined}
          />
          <Tooltip {...CHART_TOOLTIP_CONFIG} />
          <Line
            {...chartAnimation}
            type="monotone"
            dataKey="value"
            stroke="#f97316"
            strokeWidth={3}
            dot={({ key, cx, cy, payload }) => (
              // The record stands out: larger and ringed in white.
              <circle
                key={key}
                cx={cx}
                cy={cy}
                r={payload.date === recordDate ? 7 : 4}
                fill="#f97316"
                stroke="#fff"
                strokeWidth={payload.date === recordDate ? 2 : 0}
              />
            )}
            activeDot={{ r: 7, fill: "#f97316", stroke: "#fff" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default WeightProgressChart;
