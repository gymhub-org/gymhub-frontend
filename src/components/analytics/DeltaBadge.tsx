import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { useT } from "../../i18n/I18nContext";

/** Signed percentage change, green when it grew and red when it fell. */
const DeltaBadge: React.FC<{ pct: number | null }> = ({ pct }) => {
  const { decimal } = useT();
  if (pct === null) return null;
  const up = pct >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-xs font-bold ${up ? "text-emerald-400" : "text-red-400"}`}
    >
      {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
      {decimal(Math.abs(pct), 0)}%
    </span>
  );
};

export default DeltaBadge;
