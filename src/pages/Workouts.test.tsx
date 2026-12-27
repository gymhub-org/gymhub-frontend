import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Workouts from "./Workouts";
import { ToastProvider } from "../context/ToastContext";
import { installFakeHttp } from "../test/fakeHttp";
import { StaticI18nProvider } from "../i18n/I18nContext";

let restore = () => {};
afterEach(() => restore());

const renderPage = () =>
  render(
    <MemoryRouter>
      <ToastProvider>
        <Workouts />
      </ToastProvider>
    </MemoryRouter>,
  );

describe("Workouts page states", () => {
  it("shows the empty state (not an error) when the API returns no workouts", async () => {
    const http = installFakeHttp(() => ({ status: 200, data: [] }));
    restore = http.restore;
    renderPage();
    await screen.findByText("Sin entrenamientos");
    expect(screen.queryByText("Reintentar")).toBeNull();
  });

  it("shows an error with retry (not the empty state) when the load fails", async () => {
    let failing = true;
    const http = installFakeHttp((req) =>
      req.url === "/workouts" && failing
        ? { status: 500 }
        : { status: 200, data: [] },
    );
    restore = http.restore;
    renderPage();

    await screen.findByText("No se pudieron cargar los datos");
    expect(screen.queryByText("Sin entrenamientos")).toBeNull();

    failing = false;
    fireEvent.click(screen.getByText("Reintentar"));

    await screen.findByText("Sin entrenamientos");
    expect(screen.queryByText("No se pudieron cargar los datos")).toBeNull();
  });

  it("opens with the recent window and widens it when nothing recent exists", async () => {
    const old = {
      id: "w-old",
      user_id: "u",
      title: "Sesión antigua",
      start_time: "2025-01-10T10:00:00",
      end_time: "2025-01-10T11:00:00",
      exercise_sets: [],
    };
    const http = installFakeHttp((req) =>
      req.url === "/workouts"
        ? {
            status: 200,
            data: (req.params as { start_date?: string } | undefined)
              ?.start_date
              ? []
              : [old],
          }
        : { status: 200, data: [] },
    );
    restore = http.restore;
    renderPage();
    await screen.findByText("Sesión antigua");
    const asks = http.requests.filter((r) => r.url === "/workouts");
    expect(asks).toHaveLength(2);
    expect((asks[0].params as { start_date?: string }).start_date).toBeTruthy();
    expect(asks[1].params).toEqual({});
    // Everything is loaded: there is nothing older to offer.
    expect(screen.queryByText("Ver sesiones anteriores")).toBeNull();
  });

  it("extends the window on demand and stops offering it once nothing older comes back", async () => {
    const recent = {
      id: "w-new",
      user_id: "u",
      title: "Sesión reciente",
      start_time: new Date().toISOString().slice(0, 19),
      end_time: new Date().toISOString().slice(0, 19),
      exercise_sets: [],
    };
    const http = installFakeHttp(() => ({ status: 200, data: [recent] }));
    restore = http.restore;
    renderPage();
    fireEvent.click(await screen.findByText("Ver sesiones anteriores"));

    await waitFor(() =>
      expect(http.requests.filter((r) => r.url === "/workouts")).toHaveLength(
        2,
      ),
    );
    // The wider window brought no extra workouts: nothing older exists.
    await waitFor(() =>
      expect(screen.queryByText("Ver sesiones anteriores")).toBeNull(),
    );
    screen.getByText("Sesión reciente");
  });
});

describe("Workouts muscle filter names", () => {
  it("names the filter chips in the UI language, not the stored Spanish name", async () => {
    const workout = {
      id: "w1",
      user_id: "u",
      title: "Session",
      start_time: new Date().toISOString().slice(0, 19),
      end_time: new Date().toISOString().slice(0, 19),
      exercise_sets: [],
    };
    const http = installFakeHttp((req) => ({
      status: 200,
      data:
        req.url === "/muscles"
          ? [{ id: "m1", name: "pecho", display_name: "chest" }]
          : req.url === "/workouts"
            ? [workout]
            : [],
    }));
    restore = http.restore;
    render(
      <MemoryRouter>
        <StaticI18nProvider locale="en">
          <ToastProvider>
            <Workouts />
          </ToastProvider>
        </StaticI18nProvider>
      </MemoryRouter>,
    );
    fireEvent.click(await screen.findByText("Filters"));
    await screen.findByText("Chest");
    expect(screen.queryByText("Pecho")).toBeNull();
  });
});

describe("Workouts by period", () => {
  const session = (id: string, title: string, day: string) => ({
    id,
    user_id: "u",
    title,
    start_time: `${day}T10:00:00`,
    end_time: `${day}T11:00:00`,
    exercise_sets: [],
  });

  function backend() {
    const http = installFakeHttp((req) => {
      if (req.url !== "/workouts") return { status: 200, data: [] };
      const params = (req.params ?? {}) as { end_date?: string };
      return {
        status: 200,
        data: params.end_date
          ? []
          : [session("w1", "Sesión reciente", "2026-01-10")],
      };
    });
    restore = http.restore;
    return http;
  }

  const open = async () => {
    renderPage();
    await screen.findByText("Sesión reciente");
    fireEvent.click(screen.getByRole("button", { name: /Filtros/ }));
  };
  const set = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });

  it("asks the server for the chosen dates and keeps the filters when nothing matches", async () => {
    const http = backend();
    await open();
    set("Desde", "2024-03-01");
    set("Hasta", "2024-03-31");
    await screen.findByText("Sin resultados");
    expect(http.requests.map((r) => r.params)).toContainEqual({
      start_date: "2024-03-01",
      end_date: "2024-03-31",
    });
    expect(screen.getByLabelText("Desde")).toBeTruthy();
    expect(screen.queryByText("Ver sesiones anteriores")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Limpiar filtros" }));
    await screen.findByText("Sesión reciente");
  });

  it("does not ask with an end before the start", async () => {
    const http = backend();
    await open();
    set("Desde", "2024-03-31");
    const before = http.requests.length;
    set("Hasta", "2024-03-01");
    expect(
      screen.getByText("La fecha final es anterior a la inicial"),
    ).toBeTruthy();
    expect(
      http.requests
        .slice(before)
        .filter((r) => (r.params as any)?.end_date === "2024-03-01"),
    ).toEqual([]);
  });
});
