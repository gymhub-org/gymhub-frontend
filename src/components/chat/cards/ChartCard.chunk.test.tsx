import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { parseCard } from "./cardSchema";
import CardRenderer from "./CardRenderer";

// The lazy chunk fails to load (offline, deploy in between): the card must say so and offer a retry.
vi.mock("./ChartBody", () => {
  throw new Error("chunk failed");
});

describe("ChartCard when the chart chunk cannot load", () => {
  it("shows a message and a retry button, and keeps the numbers reachable", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const card = parseCard({
      id: "6f1c0a52-0000-4000-8000-000000000001",
      kind: "chart",
      version: 1,
      data: {
        chart_id: "workout_frequency",
        title: "Weekly workouts",
        alt: "Three a week",
        period_days: 90,
        as_of: "2026-12-24",
        points: [{ week: "2026-12-07", count: 3 }],
      },
    })!;
    render(<CardRenderer card={card} />);
    expect(
      await screen.findByText(/No se pudo cargar el gráfico/),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Ver como tabla/ })).toBeTruthy();
  });
});
