import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { parseCard } from "./cardSchema";
import CardRenderer from "./CardRenderer";

const UUID = "6f1c0a52-0000-4000-8000-000000000001";
const chart = (data: Record<string, unknown>, version = 1) => ({
  id: UUID,
  kind: "chart",
  version,
  data: {
    chart_id: "workout_frequency",
    title: "Weekly workouts",
    alt: "You trained 3 times a week on average",
    period_days: 90,
    as_of: "2026-12-24",
    points: [
      { week: "2026-12-07", count: 3 },
      { week: "2026-12-14", count: 4 },
    ],
    ...data,
  },
});

const show = (raw: unknown) => {
  const card = parseCard(raw);
  if (!card) throw new Error("card was dropped");
  return render(<CardRenderer card={card} />);
};

describe("the chart card guard", () => {
  it.each([
    ["volume_trend", [{ date: "2026-12-01", volume: 10, volume_kind: "load" }]],
    ["muscle_balance", [{ week: "2026-12-07", muscle: "chest", volume: 5 }]],
    ["workout_frequency", [{ week: "2026-12-07", count: 3 }]],
    ["session_duration", [{ date: "2026-12-01", duration_min: 55 }]],
    [
      "weight_progress",
      [
        {
          date: "2026-12-01T00:00:00",
          value: 80,
          metric: "weight_kg",
          unit: "kg",
        },
      ],
    ],
    ["sleep", [{ date: "2026-12-01", duration_min: 420 }]],
    ["sleep", [{ date: "2026-12-01", duration_min: 420, efficiency: 91 }]],
  ])("accepts %s points", (chart_id, points) => {
    expect(parseCard(chart({ chart_id, points }))).not.toBeNull();
  });

  it.each([
    [
      "points that do not match the chart",
      { points: [{ week: "x", count: "3" }] },
    ],
    ["points that are not a list", { points: "x" }],
    ["no title", { title: undefined }],
    ["no alt", { alt: undefined }],
    [
      "more than 400 points",
      { points: Array(401).fill({ week: "w", count: 1 }) },
    ],
    ["a period out of range", { period_days: 0 }],
  ])("drops a chart with %s", (_n, data) => {
    expect(parseCard(chart(data))).toBeNull();
  });
});

describe("ChartCard", () => {
  it.each([
    [
      "weight_progress",
      { date: "2026-12-01T00:00:00", value: 80, metric: "reps", unit: "reps" },
      ["2026-12-01", "80", "reps"],
    ],
    [
      "sleep",
      { date: "2026-12-02", duration_min: 420, efficiency: 91 },
      ["2026-12-02", "420", "91"],
    ],
  ])("shows %s as a table", (chart_id, point, cells) => {
    show(chart({ chart_id, points: [point] }));
    fireEvent.click(screen.getByRole("button", { name: "Ver como tabla" }));
    expect(screen.getAllByRole("cell").map((c) => c.textContent)).toEqual(
      cells,
    );
  });

  it("is a named group with the finding as the accessible name of the chart", async () => {
    show(chart({}));
    expect(screen.getByRole("group", { name: "Weekly workouts" })).toBeTruthy();
    expect(
      await screen.findByRole("img", { name: /3 times a week/ }),
    ).toBeTruthy();
  });

  it("shows the same numbers as a table on request", async () => {
    show(chart({}));
    await screen.findByRole("img");
    expect(screen.queryByRole("table")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Ver como tabla/ }));
    const table = screen.getByRole("table");
    expect(table.textContent).toContain("3");
    expect(table.textContent).toContain("4");
    expect(table.textContent).toContain("2026-12-14");
  });

  it("says there is no data instead of drawing an empty chart", () => {
    show(chart({ points: [] }));
    expect(screen.getByText("Sin datos en este periodo")).toBeTruthy();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("falls back for a chart this build cannot draw", () => {
    show(chart({ chart_id: "hologram", points: [] }));
    expect(screen.getByText(/actualizar la app/i)).toBeTruthy();
  });

  it("falls back for a newer version of the kind", () => {
    show(chart({}, 2));
    expect(screen.getByText(/actualizar la app/i)).toBeTruthy();
  });

  it("states the date of its snapshot", () => {
    show(chart({}));
    expect(screen.getByText(/24 dic 2026/)).toBeTruthy();
  });
});
