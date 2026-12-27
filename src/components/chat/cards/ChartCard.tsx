import React, { Component, Suspense, lazy, useMemo, useState } from "react";
import { isValid, parseISO } from "date-fns";
import { useT } from "../../../i18n/I18nContext";
import { SkeletonChartArea } from "../../ui/Skeleton";
import { CHART_HEIGHTS } from "../../../constants/dimensions";
import CardFallback from "./CardFallback";
import CardShell from "./CardShell";
import type { ChatCard } from "./cardSchema";
import { CHART_SPECS, isChartId, type ChartData } from "./chartData";

/** Catches a failed load of the chart chunk so the card can offer a retry. */
class ChunkBoundary extends Component<
  {
    children: React.ReactNode;
    fallback: (reset: () => void) => React.ReactNode;
  },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed
      ? this.props.fallback(() => this.setState({ failed: false }))
      : this.props.children;
  }
}

const SupportedChart: React.FC<{
  data: ChartData & { chart_id: keyof typeof CHART_SPECS };
}> = ({ data }) => {
  const { t, date, number } = useT();
  const [tableOpen, setTableOpen] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // A new lazy component per attempt: React caches a rejected import, so a retry needs a fresh one.
  const Body = useMemo(
    () => lazy(() => import("./ChartBody")),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [attempt],
  );
  const asOf = parseISO(data.as_of);
  const columns = CHART_SPECS[data.chart_id].columns;

  return (
    <CardShell title={data.title}>
      <h4 className="text-base font-semibold text-white">{data.title}</h4>
      {data.points.length === 0 ? (
        <p className="text-slate-400">{t("chat.card.chart.empty")}</p>
      ) : (
        <>
          <div role="img" aria-label={data.alt}>
            <ChunkBoundary
              key={attempt}
              fallback={(reset) => (
                <div className="flex flex-col items-start gap-2">
                  <p className="text-slate-400">{t("chat.card.chart.error")}</p>
                  <button
                    type="button"
                    className="btn-secondary px-3 py-1.5 rounded-md text-sm"
                    onClick={() => {
                      setAttempt((a) => a + 1);
                      reset();
                    }}
                  >
                    {t("common.retry")}
                  </button>
                </div>
              )}
            >
              <Suspense
                fallback={<SkeletonChartArea height={CHART_HEIGHTS.COMPACT} />}
              >
                <Body data={data} />
              </Suspense>
            </ChunkBoundary>
          </div>
          <button
            type="button"
            aria-expanded={tableOpen}
            className="text-sm text-slate-300 underline underline-offset-2"
            onClick={() => setTableOpen((o) => !o)}
          >
            {tableOpen
              ? t("chat.card.chart.hideTable")
              : t("chat.card.chart.viewTable")}
          </button>
          {tableOpen && (
            <div className="max-h-60 overflow-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    {columns.map((c) => (
                      <th
                        key={c.key}
                        scope="col"
                        className="py-1 pr-2 font-semibold text-slate-300"
                      >
                        {t(c.labelKey)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.points.map((p, i) => (
                    <tr key={i}>
                      {columns.map((c) => {
                        const raw =
                          p[c.key] ??
                          (c.key === "muscle_display_name" ? p.muscle : "");
                        // Some endpoints date a point with a time of day.
                        const v =
                          c.key === "date" ? String(raw).slice(0, 10) : raw;
                        return (
                          <td
                            key={c.key}
                            className={`py-1 pr-2 tabular-nums text-slate-200 ${c.key === "date" ? "whitespace-nowrap" : ""}`}
                          >
                            {typeof v === "number" ? number(v) : String(v)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      <p className="text-xs text-slate-400">
        {t("chat.card.chart.asOf", {
          date: isValid(asOf) ? date(asOf, "d MMM yyyy") : data.as_of,
        })}
      </p>
    </CardShell>
  );
};

/** A `chart` card: the finding as the accessible name, the drawing in a lazy chunk, the numbers as a table. */
const ChartCard: React.FC<{ card: ChatCard }> = ({ card }) => {
  const data = card.data as unknown as ChartData;
  // A chart this build cannot draw (a newer server) is a fallback, not an error.
  if (!isChartId(data.chart_id)) return <CardFallback />;
  return (
    <SupportedChart
      data={data as ChartData & { chart_id: keyof typeof CHART_SPECS }}
    />
  );
};

export default ChartCard;
