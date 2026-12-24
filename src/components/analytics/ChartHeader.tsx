import React from "react";
import DeltaBadge from "./DeltaBadge";

interface Props {
  title: string;
  /** Optional headline figure shown on the right (label above, value below). */
  stat?: {
    label: string;
    value: React.ReactNode;
    className?: string;
    /** Trend of the series over the period, in percent. */
    delta?: number | null;
  };
  /** Controls aligned on the right (pickers). */
  children?: React.ReactNode;
}

/** Plain title row shared by the analytics charts: no icon, no subtitle. */
const ChartHeader: React.FC<Props> = ({ title, stat, children }) => (
  <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
    <h3 className="font-bold text-white text-base tracking-tight">{title}</h3>
    <div className="flex flex-wrap items-center gap-4">
      {children}
      {stat && (
        <div className="text-right shrink-0">
          <p className="text-xs font-semibold text-slate-500">{stat.label}</p>
          <p className="flex items-baseline justify-end gap-2">
            <span
              className={`text-2xl font-bold tabular-nums ${stat.className ?? "text-white"}`}
            >
              {stat.value}
            </span>
            <DeltaBadge pct={stat.delta ?? null} />
          </p>
        </div>
      )}
    </div>
  </div>
);

export default ChartHeader;
