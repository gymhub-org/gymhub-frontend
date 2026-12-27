import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import ExerciseDistribution from "./ExerciseDistribution";

const row = (name: string, count: number) => ({
  exercise_name: name,
  exercise_display_name: null,
  muscle_name: "chest",
  count,
});

describe("ExerciseDistribution", () => {
  it("lists the most trained exercises, most sets first, with their share", () => {
    const data = [
      row("Row", 1),
      row("Squat", 6),
      ...Array.from({ length: 8 }, (_, i) => row(`Extra ${i}`, 2)),
    ];
    render(<ExerciseDistribution data={data} loading={false} />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(8);
    expect(items[0].textContent).toContain("Squat");
    expect(items[0].textContent).toContain("6 · 26%");
    expect(screen.queryByText("Row")).toBeNull();
  });

  it("says when the period has no exercises", () => {
    render(<ExerciseDistribution data={[]} loading={false} />);
    expect(screen.getByText("Sin ejercicios en este periodo")).toBeTruthy();
  });

  it("shows no list while loading", () => {
    render(<ExerciseDistribution data={[]} loading />);
    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.queryByText("Sin ejercicios en este periodo")).toBeNull();
  });
});
