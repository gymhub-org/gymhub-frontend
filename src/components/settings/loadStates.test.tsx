import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import AdminPanel from "./AdminPanel";
import { StandardizeExercisesContent } from "../../pages/StandardizeExercises";
import { ToastProvider } from "../../context/ToastContext";
import { installFakeHttp } from "../../test/fakeHttp";

let restore = () => {};
afterEach(() => restore());

const wrap = (ui: React.ReactElement) =>
  render(<ToastProvider>{ui}</ToastProvider>);

const request = {
  id: "r1",
  type: "exercise",
  status: "pending",
  exercise_name: "Press militar",
  muscle_id: "m1",
  created_at: "2026-12-01T10:00:00",
  requested_by: { id: "u2", name: "Luis", email: "luis@example.com" },
};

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
    expect(screen.getByText("Press banca")).toBeTruthy();
  });

  it("shows the localized names of the exercises and the muscle", async () => {
    const http = installFakeHttp((req) =>
      req.url === "/exercises/unique"
        ? {
            status: 200,
            data: [
              {
                id: "e1",
                name: "press banca",
                display_name: "bench press",
                muscle_name: "pecho",
                muscle_display_name: "chest",
              },
            ],
          }
        : { status: 200, data: {} },
    );
    restore = http.restore;
    wrap(<StandardizeExercisesContent />);
    await screen.findByText("Bench press");
    expect(screen.getAllByText("Chest").length).toBeGreaterThan(0);
  });

  it("builds the merge message from the server's params, in the UI language", async () => {
    const http = installFakeHttp((req) => {
      if (req.url === "/exercises/unique") return { status: 200, data: unique };
      if (req.url === "/exercises/standardize")
        return {
          status: 200,
          data: {
            message: "2 exercises merged into 'Bench press'",
            code: "EXERCISES_MERGED",
            params: { merged: 2, standard_name: "Press de banca", workouts: 3 },
          },
        };
      return { status: 200, data: {} };
    });
    restore = http.restore;
    wrap(<StandardizeExercisesContent />);
    fireEvent.click(await screen.findByText("Press Banca"));
    fireEvent.click(screen.getByText("Press banca"));
    fireEvent.click(
      await screen.findByRole("button", { name: /Unificar \(2\)/ }),
    );
    await screen.findByText(
      "Se unificaron 2 ejercicios en «Press de banca». Se actualizaron 3 entrenamientos.",
    );
  });

  it("only reads when the screen mounts: no POST, no catalog cleanup", async () => {
    const http = installFakeHttp(() => ({ status: 200, data: unique }));
    restore = http.restore;
    wrap(<StandardizeExercisesContent />);
    await screen.findByText("Press Banca");
    expect(http.requests.filter((r) => r.method !== "get")).toEqual([]);
    expect(http.requests.some((r) => r.url.includes("cleanup"))).toBe(false);
    expect(http.requests.map((r) => r.url)).toEqual(["/exercises/unique"]);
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
