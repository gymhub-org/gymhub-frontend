import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import PendingMappingPanel from "./PendingMappingPanel";
import { ToastProvider, useToast } from "../../context/ToastContext";
import { installFakeHttp, type RecordedRequest } from "../../test/fakeHttp";

// The app renders toasts in the layout; tests render them here.
const Toasts = () => {
  const { toasts } = useToast();
  return (
    <ul>
      {toasts.map((t) => (
        <li key={t.id}>{t.message}</li>
      ))}
    </ul>
  );
};

let restore = () => {};
afterEach(() => restore());

const pending = [
  {
    id: "p1",
    name: "press banca plano",
    muscle_id: "m1",
    muscle_name: "pecho",
    sets: 6,
    users: 2,
  },
  {
    id: "p2",
    name: "fondos raros",
    muscle_id: "m2",
    muscle_name: "triceps",
    sets: 1,
    users: 1,
  },
];

const library = [
  { id: "e1", name: "Press de banca", muscle_id: "m1" },
  { id: "p1", name: "press banca plano", muscle_id: "m1" },
];

function setup(handler: (req: RecordedRequest) => unknown) {
  const http = installFakeHttp(handler as never);
  restore = http.restore;
  render(
    <ToastProvider>
      <PendingMappingPanel />
      <Toasts />
    </ToastProvider>,
  );
  return http;
}

describe("PendingMappingPanel", () => {
  it("shows a loading state while the list is requested", () => {
    setup(() => new Promise(() => {}));
    expect(screen.getByText("Cargando pendientes…")).toBeTruthy();
  });

  it("shows an empty state, not an error, when nothing is pending", async () => {
    setup(() => ({ status: 200, data: [] }));
    await screen.findByText("No hay ejercicios pendientes de mapear.");
    expect(screen.queryByText(/No se pudieron cargar/)).toBeNull();
  });

  it("shows an error with retry, then recovers", async () => {
    let failing = true;
    setup(() => (failing ? { status: 500 } : { status: 200, data: pending }));
    await screen.findByText("No se pudieron cargar los pendientes");
    failing = false;
    fireEvent.click(screen.getByText("Reintentar"));
    await screen.findByText("press banca plano");
  });

  it("approves a pending exercise and removes it from the list", async () => {
    const http = setup((req) =>
      req.method === "post"
        ? { status: 200, data: {} }
        : { status: 200, data: pending },
    );
    await screen.findByText("press banca plano");
    fireEvent.click(screen.getAllByText("Aprobar")[0]);
    await waitFor(() =>
      expect(screen.queryByText("press banca plano")).toBeNull(),
    );
    expect(
      http.requests.some(
        (r) => r.method === "post" && r.url === "/exercises/p1/approve",
      ),
    ).toBe(true);
    expect(screen.getByText("fondos raros")).toBeTruthy();
  });

  it("keeps the row and reports an error when approving fails", async () => {
    setup((req) =>
      req.method === "post" ? { status: 409 } : { status: 200, data: pending },
    );
    await screen.findByText("press banca plano");
    fireEvent.click(screen.getAllByText("Aprobar")[0]);
    await screen.findByText("No se pudo aprobar el ejercicio");
    expect(screen.getByText("press banca plano")).toBeTruthy();
  });

  it("merges into a library exercise through the standardize flow", async () => {
    const http = setup((req) => {
      if (req.url === "/exercises/pending")
        return { status: 200, data: pending };
      if (req.url === "/exercises") return { status: 200, data: library };
      return { status: 200, data: { message: "ok" } };
    });
    await screen.findByText("press banca plano");
    fireEvent.click(screen.getAllByText("Fusionar")[0]);

    const select = await screen.findByLabelText(
      "Fusionar press banca plano en",
    );
    // The pending exercise itself is not offered as a target.
    expect(
      screen.queryByRole("option", { name: "press banca plano" }),
    ).toBeNull();
    fireEvent.change(select, { target: { value: "Press de banca" } });
    fireEvent.click(screen.getByText("Confirmar fusión"));

    await waitFor(() =>
      expect(screen.queryByText("press banca plano")).toBeNull(),
    );
    const post = http.requests.find((r) => r.url === "/exercises/standardize");
    expect(post?.body).toEqual({
      standard_name: "Press de banca",
      exercise_ids_to_merge: ["p1"],
      muscle_id: "m1",
    });
    expect(http.requests.find((r) => r.url === "/exercises")?.params).toEqual({
      muscle_id: "m1",
    });
  });

  it("explains when the muscle has nothing to merge into", async () => {
    setup((req) =>
      req.url === "/exercises"
        ? { status: 200, data: [] }
        : { status: 200, data: pending },
    );
    await screen.findByText("press banca plano");
    fireEvent.click(screen.getAllByText("Fusionar")[0]);
    await screen.findByText(/No hay ejercicios en este grupo/);
  });

  it("shows an error with retry when the merge targets fail to load", async () => {
    setup((req) =>
      req.url === "/exercises"
        ? { status: 500 }
        : { status: 200, data: pending },
    );
    await screen.findByText("press banca plano");
    fireEvent.click(screen.getAllByText("Fusionar")[0]);
    await screen.findByText("No se pudieron cargar los ejercicios");
  });
});
