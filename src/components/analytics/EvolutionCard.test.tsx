import { afterEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import EvolutionCard from "./EvolutionCard";
import { installFakeHttp } from "../../test/fakeHttp";

let restore = () => {};
afterEach(() => restore());

describe("EvolutionCard record", () => {
  it("dates the best of the period and links to that day", async () => {
    const http = installFakeHttp(() => ({
      status: 200,
      data: [
        { date: "2026-12-01", value: 80 },
        { date: "2026-12-08", value: 95 },
        { date: "2026-12-15", value: 90 },
      ],
    }));
    restore = http.restore;
    render(
      <MemoryRouter>
        <EvolutionCard
          exercises={[{ id: "e1", name: "Squat", muscle_id: "legs" }]}
          muscleBalance={[]}
          loading={false}
          days="90"
        />
      </MemoryRouter>,
    );
    const link = await screen.findByRole("link", { name: /8 dic 2026/ });
    expect(link.getAttribute("href")).toBe("/calendar?date=2026-12-08");
    expect(screen.getByText(/Récord del periodo/)).toBeTruthy();
  });
});
