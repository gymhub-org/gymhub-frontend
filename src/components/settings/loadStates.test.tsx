import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import AdminPanel from "./AdminPanel";
import ExerciseLibrary from "./ExerciseLibrary";
import { StandardizeExercisesContent } from "../../pages/StandardizeExercises";
import { ToastProvider } from "../../context/ToastContext";
import { installFakeHttp } from "../../test/fakeHttp";

let restore = () => {};
afterEach(() => restore());

const wrap = (ui: React.ReactElement) =>
  render(<ToastProvider>{ui}</ToastProvider>);

const muscles = [{ id: "m1", name: "pecho" }];
const exercises = [
  { id: "e1", name: "Press Banca", muscle_id: "m1", muscle: muscles[0] },
];
const request = {
  id: "r1",
  type: "exercise",
  status: "pending",
  exercise_name: "Press militar",
  muscle_id: "m1",
  created_at: "2026-12-01T10:00:00",
  requested_by: { id: "u2", name: "Luis", email: "luis@example.com" },
};

describe("ExerciseLibrary load states", () => {
  const server = (state: { failing: boolean; empty?: boolean }) =>
    installFakeHttp((req) => {
      if (state.failing) return { status: 500 };
      if (req.url === "/muscles")
        return { status: 200, data: state.empty ? [] : muscles };
      return { status: 200, data: state.empty ? [] : exercises };
    });

  it("shows the library when the load succeeds", async () => {
    const http = server({ failing: false });
    restore = http.restore;
    wrap(<ExerciseLibrary />);
    await screen.findByText("pecho");
    expect(screen.queryByRole("button", { name: /Reintentar/ })).toBeNull();
  });

  it("shows only the add button, not an error, when there are no muscles", async () => {
    const http = server({ failing: false, empty: true });
    restore = http.restore;
    wrap(<ExerciseLibrary />);
    await screen.findByText("Nuevo grupo muscular");
    expect(screen.queryByText(/No se pudo cargar/)).toBeNull();
  });

  it("shows an error with retry (not an empty library) when loading fails, then recovers", async () => {
    const state = { failing: true };
    const http = server(state);
    restore = http.restore;
    wrap(<ExerciseLibrary />);

    await screen.findByText("No se pudo cargar la biblioteca");
    expect(screen.queryByText("Nuevo grupo muscular")).toBeNull();

    state.failing = false;
    fireEvent.click(screen.getByRole("button", { name: /Reintentar/ }));

    await screen.findByText("pecho");
    expect(screen.queryByText("No se pudo cargar la biblioteca")).toBeNull();
  });
});

describe("StandardizeExercises load states", () => {
  const unique = [
    { id: "e1", name: "Press Banca", muscle_name: "pecho" },
    { id: "e2", name: "press banca", muscle_name: "pecho" },
  ];

  it("lists the exercises of the first muscle", async () => {
    const http = installFakeHttp((req) =>
      req.url === "/exercises/unique"
        ? { status: 200, data: unique }
        : { status: 200, data: {} },
    );
    restore = http.restore;
    wrap(<StandardizeExercisesContent />);
    await screen.findByText("Press Banca");
    expect(screen.getByText("press banca")).toBeTruthy();
  });

  it("still loads the list when the best-effort cleanup request fails", async () => {
    const http = installFakeHttp((req) => {
      if (req.url === "/exercises/cleanup-unused") return { status: 500 };
      return { status: 200, data: unique };
    });
    restore = http.restore;
    wrap(<StandardizeExercisesContent />);
    await screen.findByText("Press Banca");
  });

  it("shows an error with retry when the list fails to load, then recovers", async () => {
    let failing = true;
    const http = installFakeHttp((req) => {
      if (req.url === "/exercises/unique")
        return failing ? { status: 500 } : { status: 200, data: unique };
      return { status: 200, data: {} };
    });
    restore = http.restore;
    wrap(<StandardizeExercisesContent />);

    await screen.findByText("No se pudieron cargar los ejercicios");
    expect(screen.queryByText("Sin ejercicios")).toBeNull();

    failing = false;
    fireEvent.click(screen.getByRole("button", { name: /Reintentar/ }));
    await screen.findByText("Press Banca");
  });
});

describe("AdminPanel requests tab load states", () => {
  const openRequests = async () => {
    wrap(<AdminPanel />);
    fireEvent.click(await screen.findByRole("button", { name: /Solicitudes/ }));
  };

  it("lists the pending requests", async () => {
    const http = installFakeHttp((req) =>
      req.url === "/exercise-requests"
        ? { status: 200, data: [request] }
        : { status: 200, data: [] },
    );
    restore = http.restore;
    await openRequests();
    await screen.findByText("Press militar");
  });

  it("shows 'Sin solicitudes' when there are none", async () => {
    const http = installFakeHttp(() => ({ status: 200, data: [] }));
    restore = http.restore;
    await openRequests();
    await screen.findByText("Sin solicitudes");
    expect(screen.queryByText(/No se pudieron cargar/)).toBeNull();
  });

  it("shows an error with retry instead of 'Sin solicitudes' when loading fails, then recovers", async () => {
    let failing = true;
    const http = installFakeHttp((req) => {
      if (req.url === "/exercise-requests")
        return failing ? { status: 500 } : { status: 200, data: [request] };
      return { status: 200, data: [] };
    });
    restore = http.restore;
    await openRequests();

    await screen.findByText("No se pudieron cargar las solicitudes");
    expect(screen.queryByText("Sin solicitudes")).toBeNull();

    failing = false;
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    await screen.findByText("Press militar");
  });
});
