import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Settings from "./Settings";
import { AuthProvider } from "../context/AuthContext";
import { ToastProvider, useToast } from "../context/ToastContext";
import { setToken } from "../services/tokenStore";
import { installFakeHttp, type RecordedRequest } from "../test/fakeHttp";
import type { User } from "../services/auth";

let restore = () => {};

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

function setup(opts: {
  createFails?: boolean;
  hasCalendar?: boolean;
  listFails?: boolean;
}) {
  let hasCalendar = opts.hasCalendar ?? false;
  let calendars = [
    { id: "c1", summary: "Personal", selected: false },
    { id: "c2", summary: "Trabajo", selected: false },
  ];
  const user = (): User => ({
    id: "u1",
    email: "ana@example.com",
    name: "Ana",
    is_root: 0,
    has_calendar: hasCalendar,
    health_connected: false,
    health_reconnect_required: false,
  });
  const http = installFakeHttp((req: RecordedRequest) => {
    switch (req.url.split("?")[0]) {
      case "/auth/refresh":
        return {
          status: 200,
          data: { access_token: "t", token_type: "bearer", user: user() },
        };
      case "/auth/me":
        return { status: 200, data: user() };
      case "/users/me/consents":
        return { status: 200, data: { consents: [] } };
      case "/workouts/calendars":
        if (opts.listFails) return { status: 500 };
        return { status: 200, data: calendars };
      case "/workouts/create-calendar":
        if (opts.createFails) return { status: 500 };
        calendars = [
          ...calendars,
          { id: "c3", summary: "GymHub", selected: false },
        ];
        return { status: 200, data: { id: "c3", summary: "GymHub" } };
      case "/workouts/set-calendar":
        hasCalendar = true;
        calendars = calendars.map((c) => ({
          ...c,
          selected: c.id === req.params?.calendar_id,
        }));
        return { status: 200, data: { message: "ok" } };
      case "/auth/health/status":
        return {
          status: 200,
          data: {
            provider: "google_health",
            connected: false,
            reconnect_required: false,
            has_location_scope: true,
            missing_scopes: [],
          },
        };
      default:
        return { status: 200, data: [] };
    }
  });
  restore = http.restore;
  render(
    <MemoryRouter>
      <AuthProvider>
        <ToastProvider>
          <Settings />
          <Toasts />
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
  return http;
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  restore();
  setToken(null);
});

describe("Settings calendar section", () => {
  it("creates a new calendar and makes it the active one", async () => {
    const http = setup({});
    fireEvent.click(await screen.findByText("Crear calendario nuevo"));
    const input = screen.getByLabelText("Nombre del calendario");
    fireEvent.change(input, { target: { value: "Mi gym" } });
    fireEvent.click(screen.getByText("Crear"));

    await screen.findByText("Calendario creado y configurado");
    const urls = http.requests.map((r) => r.url.split("?")[0]);
    expect(urls.indexOf("/workouts/create-calendar")).toBeLessThan(
      urls.indexOf("/workouts/set-calendar"),
    );
    const create = http.requests.find((r) =>
      r.url.startsWith("/workouts/create-calendar"),
    );
    expect(create?.url).toBe("/workouts/create-calendar?name=Mi%20gym");
    const set = http.requests.find((r) => r.url === "/workouts/set-calendar");
    expect(set?.params).toEqual({ calendar_id: "c3" });
    expect(localStorage.getItem("gymhub_selected_calendar_id")).toBe("c3");
    await waitFor(() =>
      expect(screen.queryByLabelText("Nombre del calendario")).toBeNull(),
    );
    await screen.findByText("GymHub");
  });

  it("restores the locally remembered calendar when the server has none selected", async () => {
    localStorage.setItem("gymhub_selected_calendar_id", "c2");
    const http = setup({});
    await waitFor(() =>
      expect(
        http.requests.find((r) => r.url === "/workouts/set-calendar")?.params,
      ).toEqual({ calendar_id: "c2" }),
    );
  });

  it("shows the load error with a retry when the calendars cannot be listed", async () => {
    const http = setup({ listFails: true });
    await screen.findByText("Error al cargar los calendarios");
    const before = http.requests.filter((r) =>
      r.url.startsWith("/workouts/calendars"),
    ).length;
    fireEvent.click(screen.getByRole("button", { name: /Reintentar/ }));
    await waitFor(() =>
      expect(
        http.requests.filter((r) => r.url.startsWith("/workouts/calendars"))
          .length,
      ).toBeGreaterThan(before),
    );
  });

  it("selects an existing calendar", async () => {
    const http = setup({});
    fireEvent.click(await screen.findByText("Seleccionar Calendario"));
    fireEvent.click(await screen.findByText("Trabajo"));
    await screen.findByText("Calendario configurado correctamente");
    expect(
      http.requests.find((r) => r.url === "/workouts/set-calendar")?.params,
    ).toEqual({ calendar_id: "c2" });
  });

  it("keeps the form open with an error when creation fails", async () => {
    const http = setup({ createFails: true });
    fireEvent.click(await screen.findByText("Crear calendario nuevo"));
    fireEvent.click(screen.getByText("Crear"));
    await screen.findByText(/No se pudo crear el calendario/);
    expect(screen.getByLabelText("Nombre del calendario")).toBeTruthy();
    expect(http.requests.some((r) => r.url === "/workouts/set-calendar")).toBe(
      false,
    );
  });

  it("does not create a calendar with an empty name", async () => {
    const http = setup({});
    fireEvent.click(await screen.findByText("Crear calendario nuevo"));
    fireEvent.change(screen.getByLabelText("Nombre del calendario"), {
      target: { value: "  " },
    });
    fireEvent.click(screen.getByText("Crear"));
    await screen.findByText("Escribe un nombre para el calendario");
    expect(
      http.requests.some((r) => r.url.startsWith("/workouts/create-calendar")),
    ).toBe(false);
  });
});
