import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CardRenderer from "./CardRenderer";
import { ChatActions } from "./chatActions";
import { parseCard } from "./cardSchema";
import { installFakeHttp } from "../../../test/fakeHttp";
import { queryClient } from "../../../services/queryClient";

const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

const catalog = ["Cuadriceps", "Femoral"].map((muscle, i) => ({
  id: `e${i}`,
  name: `move ${i}`,
  muscle_id: `m${i}`,
  muscle: { id: `m${i}`, name: muscle.toLowerCase() },
}));

const plan = (date: string) => ({
  title: "Semana de pierna",
  days: [
    {
      date,
      start_time: "10:00",
      end_time: "11:00",
      title: "Pierna",
      exercises: [
        {
          exercise_id: "e0",
          name: "sentadilla",
          tracking_type: "weight_reps",
          sets: [{ weight_kg: 80, reps: 8 }],
        },
        {
          exercise_id: "e1",
          name: "peso muerto rumano",
          tracking_type: "weight_reps",
          sets: [{ weight_kg: 60, reps: 10 }],
        },
      ],
    },
  ],
});

let restore = () => {};
afterEach(() => {
  restore();
  queryClient.clear();
});

const show = (
  n: number,
  {
    date = "2999-03-01",
    state,
    latestPlanId,
    failures = 0,
    detail = "no",
    calendar = { synced: 0, failed: 1, connected: true },
  }: {
    date?: string;
    state?: unknown;
    latestPlanId?: string;
    failures?: number;
    detail?: unknown;
    calendar?: { synced: number; failed: number; connected: boolean };
  } = {},
) => {
  let left = failures;
  const http = installFakeHttp((req) => {
    if (req.url === "/exercises") return { status: 200, data: catalog };
    if (left-- > 0) return { status: 422, data: { detail } };
    return {
      status: 200,
      data: {
        card_id: id(n),
        replayed: false,
        workouts: [
          {
            id: "w",
            title: "Pierna",
            start_time: "2999-03-01T09:00:00",
            google_event_id: null,
          },
        ],
        calendar,
      },
    };
  });
  restore = http.restore;
  const card = parseCard({
    id: id(n),
    kind: "weekly_plan",
    version: 1,
    data: plan(date),
    state,
  })!;
  const prefill = vi.fn();
  render(
    <MemoryRouter>
      <ChatActions.Provider
        value={{ send: vi.fn(), close: vi.fn(), prefill, latestPlanId }}
      >
        <CardRenderer card={card} />
      </ChatActions.Provider>
    </MemoryRouter>,
  );
  const posts = () => http.requests.filter((r) => r.method === "post");
  return { posts, prefill };
};

const add = () => screen.getByRole("button", { name: "Añadir a mi plan" });

describe("weekly plan card", () => {
  it("shows every exercise and its sets, grouped by catalog muscle", async () => {
    show(1);
    await screen.findByText("Cuadriceps");
    screen.getByText("Femoral");
    screen.getByText("80x8");
    screen.getByText("Peso muerto rumano");
  });

  it("adds the planned sessions once and says what missed the calendar", async () => {
    const { posts } = show(2);
    fireEvent.click(add());
    fireEvent.click(screen.getByRole("button", { name: "Añadiendo…" }));
    await screen.findByText(/^Añadido el /);
    expect(posts()).toHaveLength(1);
    const body = posts()[0].body as {
      card_id: string;
      workouts: { exercise_sets: unknown[] }[];
    };
    expect(body.card_id).toBe(id(2));
    expect(body.workouts[0].exercise_sets[0]).toEqual({
      exercise_id: "e0",
      is_completed: false,
      weight_kg: 80,
      reps: 8,
    });
    screen.getByText(/no llegaron a Google Calendar: Pierna/);
    const link = screen.getByRole("link", {
      name: "Ver la semana en el calendario",
    });
    expect(link.getAttribute("href")).toBe("/calendar?date=2999-03-01");
  });

  it("retries with the same card id after an error", async () => {
    const { posts } = show(3, { failures: 1 });
    fireEvent.click(add());
    fireEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    await screen.findByText(/^Añadido el /);
    expect(posts().map((r) => (r.body as { card_id: string }).card_id)).toEqual(
      [id(3), id(3)],
    );
  });

  it("stays added after a reload", () => {
    show(4, { state: { applied: true } });
    screen.getByText("Plan añadido");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("says when it was added, from the history", () => {
    show(7, {
      state: { applied: true, applied_at: "2026-12-20T10:00:00" },
    });
    screen.getByText("Añadido el 20 dic 2026");
  });

  it("confirms that the sessions reached Google Calendar", async () => {
    show(8, { calendar: { synced: 1, failed: 0, connected: true } });
    fireEvent.click(add());
    await screen.findByText("Sincronizado con Google Calendar");
  });

  it("says nothing about a calendar that is not connected", async () => {
    show(9, { calendar: { synced: 0, failed: 0, connected: false } });
    fireEvent.click(add());
    await screen.findByText(/^Añadido el /);
    expect(screen.queryByText(/Google Calendar/)).toBeNull();
  });

  it.each([
    [10, "Workout 2: unknown exercise", "Workout 2: unknown exercise"],
    [11, [{ msg: "reps must be positive" }], "reps must be positive"],
  ])("shows why the backend refused (%s)", async (n, detail, shown) => {
    show(n, { failures: 1, detail });
    fireEvent.click(add());
    await screen.findByText(new RegExp(shown));
    screen.getByText(/No se pudo añadir el plan/);
  });

  it("cannot add dates that have passed, but can ask for a change", () => {
    const { prefill } = show(5, { date: "2020-01-01" });
    expect((add() as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Cambiar" }));
    expect(prefill).toHaveBeenCalledWith("Cambia el plan: ");
  });

  it("collapses when a newer plan exists", () => {
    show(6, { latestPlanId: id(99) });
    screen.getByText("Sustituido por un plan más nuevo");
    expect(screen.queryByRole("button")).toBeNull();
  });
});
