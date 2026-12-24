// formatWeek: used in WorkoutFrequencyChart and MuscleBalanceChart
export function formatWeek(
  w: string,
  t: (key: "analytics.weekShort", vars: { n: string }) => string,
): string {
  const parts = w.split("-W");
  return parts.length === 2 ? t("analytics.weekShort", { n: parts[1] }) : w;
}

// fmtVolume: used in VolumeTrendChart and MuscleBalanceChart
export function fmtVolume(
  v: number,
  decimal: (value: number, digits?: number) => string,
): string {
  return v >= 1000 ? `${decimal(v / 1000, 1)}t` : `${Math.round(v)}kg`;
}

// capitalize: used in MuscleBalanceChart, WeightProgressCard, FrequencyAnalysisCard
export function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}
