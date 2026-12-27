import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ChartBody from "./ChartBody";

vi.mock("../../analytics/VolumeTrendChart", () => ({
  default: () => <p>VolumeTrendChart</p>,
}));
vi.mock("../../analytics/MuscleBalanceChart", () => ({
  default: () => <p>MuscleBalanceChart</p>,
}));
vi.mock("../../analytics/WorkoutFrequencyChart", () => ({
  default: () => <p>WorkoutFrequencyChart</p>,
}));
vi.mock("../../analytics/DurationHistogram", () => ({
  default: () => <p>DurationHistogram</p>,
}));
vi.mock("../../analytics/WeightProgressChart", () => ({
  default: () => <p>WeightProgressChart</p>,
}));
vi.mock("../../health/SleepChart", () => ({
  default: () => <p>SleepChart</p>,
}));

const body = (chart_id: string) => (
  <ChartBody
    data={{
      chart_id,
      title: "t",
      alt: "a",
      period_days: 30,
      as_of: "2026-12-24",
      points: [],
    }}
  />
);

describe("ChartBody", () => {
  it.each([
    ["volume_trend", "VolumeTrendChart"],
    ["muscle_balance", "MuscleBalanceChart"],
    ["workout_frequency", "WorkoutFrequencyChart"],
    ["session_duration", "DurationHistogram"],
    ["weight_progress", "WeightProgressChart"],
    ["sleep", "SleepChart"],
  ])("draws %s with %s", (chartId, component) => {
    render(body(chartId));
    expect(screen.getByText(component)).toBeTruthy();
  });
});
