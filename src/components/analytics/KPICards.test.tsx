import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import KPICards from "./KPICards";
import type { AnalyticsSummary } from "../../services/analytics";

const summary = (previous: Partial<AnalyticsSummary> = {}) =>
  ({
    workout_count: 4,
    total_volume_kg: 1200,
    avg_duration_min: 50,
    pr_count: 1,
    total_sets: 20,
    total_reps: 200,
    prev_workout_count: 0,
    prev_total_volume_kg: 0,
    prev_avg_duration_min: null,
    prev_pr_count: 0,
    prev_total_sets: 0,
    prev_total_reps: 0,
    ...previous,
  }) as AnalyticsSummary;

const WHOLE = "No hay datos del periodo anterior para comparar";

describe("KPICards without data to compare with", () => {
  it("says so once when the previous period is empty", () => {
    render(<KPICards summary={summary()} loading={false} days={30} />);
    expect(screen.getByText(WHOLE)).toBeTruthy();
    expect(screen.queryByText("Sin datos previos")).toBeNull();
  });

  it("says so once for a year, which is not compared", () => {
    render(
      <KPICards
        summary={summary({ prev_workout_count: 3 })}
        loading={false}
        days={365}
      />,
    );
    expect(screen.getByText(WHOLE)).toBeTruthy();
  });

  it("marks only the figures that have no base", () => {
    render(
      <KPICards
        summary={summary({ prev_workout_count: 2 })}
        loading={false}
        days={30}
      />,
    );
    expect(screen.queryByText(WHOLE)).toBeNull();
    expect(screen.getAllByText("Sin datos previos")).toHaveLength(7);
    expect(screen.getByText("100%")).toBeTruthy();
  });
});
