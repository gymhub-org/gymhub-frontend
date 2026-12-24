import React from "react";
import { useT } from "../../../i18n/I18nContext";

export interface KpiCardProps {
  label: string;
  value: string;
  delta: number | null;
  unit: string;
  color: string;
  subtitle?: string;
}

const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  delta,
  unit,
  color,
  subtitle,
}) => {
  const { t, decimal } = useT();
  const sign = delta != null ? (delta > 0 ? "+" : "") : "";
  const deltaColor =
    delta == null
      ? "text-slate-500"
      : delta === 0
        ? "text-slate-400"
        : delta < 0
          ? "text-emerald-400"
          : "text-rose-400";

  return (
    <div className="glass-card p-5 flex flex-col gap-2">
      <p
        className="text-[9px] font-black uppercase tracking-[0.25em]"
        style={{ color }}
      >
        {label}
      </p>
      <p className="text-3xl font-black text-white tracking-tight">{value}</p>
      {subtitle && (
        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">
          {subtitle}
        </p>
      )}
      {delta != null && (
        <p className={`text-xs font-bold ${deltaColor}`}>
          {t("health.weight.deltaPeriod", {
            delta: `${sign}${decimal(delta, 1)}`,
            unit,
          })}
        </p>
      )}
    </div>
  );
};

export default KpiCard;
