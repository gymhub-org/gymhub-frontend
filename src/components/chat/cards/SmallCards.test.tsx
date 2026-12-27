import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CardRenderer from "./CardRenderer";
import { ChatActions } from "./chatActions";
import { parseCard } from "./cardSchema";

const id = "00000000-0000-4000-8000-000000000001";
const card = (kind: string, data: unknown) =>
  parseCard({ id, kind, version: 1, data });

const show = (kind: string, data: unknown, send = vi.fn(), close = vi.fn()) => {
  render(
    <MemoryRouter>
      <ChatActions.Provider value={{ send, close, prefill: () => {} }}>
        <CardRenderer card={card(kind, data)!} />
      </ChatActions.Provider>
    </MemoryRouter>,
  );
  return { send, close };
};

describe("small chat cards", () => {
  it("shows a record with the one it beats", () => {
    show("pr", {
      exercise_id: id,
      name: "Press banca",
      metric: "weight_kg",
      value: 82.5,
      unit: "kg",
      achieved_at: "2026-12-20",
      previous: { value: 80, achieved_at: "2026-11-02" },
    });
    screen.getByRole("group", { name: "Press banca" });
    screen.getByText("82,5 kg");
    screen.getByText(/80 kg/);
  });

  it("summarises a workout and opens its day", () => {
    const { close } = show("workout_summary", {
      workout_id: id,
      title: "Pecho",
      date: "2026-12-20",
      duration_min: 60,
      exercises: [{ name: "Press banca", sets_text: "3x8", is_pr: true }],
    });
    screen.getByText("3x8");
    const link = screen.getByRole("link", { name: "Abrir entrenamiento" });
    expect(link.getAttribute("href")).toBe("/calendar?date=2026-12-20");
    fireEvent.click(link);
    expect(close).toHaveBeenCalled();
  });

  it("sends a quick reply as the person's message", () => {
    const { send } = show("quick_replies", {
      items: [{ label: "Este mes", message: "¿Qué hice este mes?" }],
    });
    fireEvent.click(screen.getByRole("button", { name: "Este mes" }));
    expect(send).toHaveBeenCalledWith("¿Qué hice este mes?");
  });

  it("drops cards whose data does not fit", () => {
    expect(card("pr", { name: "x" })).toBeNull();
    expect(card("workout_summary", { title: "x" })).toBeNull();
    expect(card("quick_replies", { items: [] })).toBeNull();
  });
});
