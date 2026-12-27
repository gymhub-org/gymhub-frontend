/**
 * Data of the `chart` card (spec chat-generative-ui 3.3): which chart to draw and its points, with the same
 * shape the analytics endpoint of that chart returns. Cards are untrusted: every point is checked here.
 */

export const MAX_CHART_POINTS = 400;

export type ChartId =
  | "volume_trend"
  | "muscle_balance"
  | "workout_frequency"
  | "session_duration"
  | "weight_progress"
  | "sleep";

export interface ChartColumn {
  key: string;
  /** Bundle key of the column header in the "view as table" view. */
  labelKey:
    | "chat.card.chart.col.date"
    | "chat.card.chart.col.week"
    | "chat.card.chart.col.volume"
    | "chat.card.chart.col.muscle"
    | "chat.card.chart.col.count"
    | "chat.card.chart.col.duration"
    | "chat.card.chart.col.value"
    | "chat.card.chart.col.unit"
    | "chat.card.chart.col.efficiency";
}

type Point = Record<string, unknown>;
const isStr = (v: unknown): v is string => typeof v === "string";
const isNum = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);

/** The charts this build can draw: how to check a point and which columns the table shows. */
export const CHART_SPECS: Record<
  ChartId,
  { point: (p: Point) => boolean; columns: ChartColumn[] }
> = {
  volume_trend: {
    point: (p) =>
      isStr(p.date) &&
      isNum(p.volume) &&
      (p.volume_kind === "legacy" || p.volume_kind === "load"),
    columns: [
      { key: "date", labelKey: "chat.card.chart.col.date" },
      { key: "volume", labelKey: "chat.card.chart.col.volume" },
    ],
  },
  muscle_balance: {
    point: (p) => isStr(p.week) && isStr(p.muscle) && isNum(p.volume),
    columns: [
      { key: "week", labelKey: "chat.card.chart.col.week" },
      { key: "muscle_display_name", labelKey: "chat.card.chart.col.muscle" },
      { key: "volume", labelKey: "chat.card.chart.col.volume" },
    ],
  },
  workout_frequency: {
    point: (p) => isStr(p.week) && isNum(p.count),
    columns: [
      { key: "week", labelKey: "chat.card.chart.col.week" },
      { key: "count", labelKey: "chat.card.chart.col.count" },
    ],
  },
  session_duration: {
    point: (p) => isStr(p.date) && isNum(p.duration_min),
    columns: [
      { key: "date", labelKey: "chat.card.chart.col.date" },
      { key: "duration_min", labelKey: "chat.card.chart.col.duration" },
    ],
  },
  weight_progress: {
    point: (p) =>
      isStr(p.date) && isNum(p.value) && isStr(p.metric) && isStr(p.unit),
    columns: [
      { key: "date", labelKey: "chat.card.chart.col.date" },
      { key: "value", labelKey: "chat.card.chart.col.value" },
      { key: "unit", labelKey: "chat.card.chart.col.unit" },
    ],
  },
  sleep: {
    point: (p) =>
      isStr(p.date) &&
      isNum(p.duration_min) &&
      (p.efficiency == null || isNum(p.efficiency)),
    columns: [
      { key: "date", labelKey: "chat.card.chart.col.date" },
      { key: "duration_min", labelKey: "chat.card.chart.col.duration" },
      { key: "efficiency", labelKey: "chat.card.chart.col.efficiency" },
    ],
  },
};

export const isChartId = (v: unknown): v is ChartId =>
  isStr(v) && Object.hasOwn(CHART_SPECS, v);

export interface ChartData {
  chart_id: string;
  title: string;
  alt: string;
  period_days: number;
  as_of: string;
  points: Point[];
}

/**
 * Envelope of the chart data. A `chart_id` this build cannot draw still passes (the card shows the
 * fallback); the points of a chart it can draw must match that chart.
 */
export function isChartData(data: unknown): boolean {
  const d = data as Partial<ChartData> | null;
  if (!d || typeof d !== "object") return false;
  if (!isStr(d.chart_id) || !isStr(d.title) || !isStr(d.alt)) return false;
  if (!isStr(d.as_of)) return false;
  if (
    !Number.isInteger(d.period_days) ||
    d.period_days! < 1 ||
    d.period_days! > 365
  )
    return false;
  if (!Array.isArray(d.points) || d.points.length > MAX_CHART_POINTS)
    return false;
  if (!isChartId(d.chart_id)) return true;
  const check = CHART_SPECS[d.chart_id].point;
  return d.points.every(
    (p) => typeof p === "object" && p !== null && !Array.isArray(p) && check(p),
  );
}
