import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Settings from "./Settings";
import { AuthProvider } from "../context/AuthContext";
import { ToastProvider } from "../context/ToastContext";
import { setToken } from "../services/tokenStore";
import { installFakeHttp } from "../test/fakeHttp";
import type { User } from "../services/auth";

type Role = "normal" | "root";
type Health = "not_connected" | "connected" | "reconnect_required";
type Calendar = "has" | "none";
type Data = "loading" | "empty" | "error" | "ok";

const user = (role: Role, calendar: Calendar, is_root?: unknown): User => ({
  id: "u1",
  email: "ana@example.com",
  name: "Ana",
  is_root: (is_root ?? (role === "root" ? 1 : 0)) as number,
  has_calendar: calendar === "has",
  health_connected: false,
  health_reconnect_required: false,
});

const healthStatus = (health: Health) => ({
  provider: "google_health",
  connected: health === "connected",
  reconnect_required: health === "reconnect_required",
  has_location_scope: true,
  missing_scopes: [],
});

let restore = () => {};

function backend(opts: {
  user: User;
  health: Health;
  data: Data;
  calendarsFail?: () => boolean;
}) {
  const http = installFakeHttp((req) => {
    switch (req.url) {
      case "/auth/refresh":
        return {
          status: 200,
          data: { access_token: "t", token_type: "bearer", user: opts.user },
        };
      case "/auth/health/status":
        return { status: 200, data: healthStatus(opts.health) };
      case "/users/me/consents":
        return { status: 200, data: { consents: [] } };
      case "/workouts/calendars":
        if (opts.data === "loading") return new Promise(() => {}) as never;
        if (opts.data === "error" || opts.calendarsFail?.())
          return { status: 500 };
        return {
          status: 200,
          data:
            opts.data === "empty"
              ? []
              : [{ id: "c1", summary: "Mi calendario", selected: true }],
        };
      default:
        return { status: 200, data: [] };
    }
  });
  restore = http.restore;
  return http;
}

async function renderSettings() {
  render(
    <MemoryRouter>
      <AuthProvider>
        <ToastProvider>
          <Settings />
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
  await screen.findByRole("heading", { name: "Ana" });
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  restore();
  setToken(null);
  vi.unstubAllGlobals();
});

/**
 * Pair-wise set over role x health x calendar x data (48 combinations).
 * Every pair of values from two different parameters appears at least once
 * (checked in the first test below), in 12 cases.
 */
const CASES: [Role, Health, Calendar, Data][] = [
  ["normal", "not_connected", "has", "loading"],
  ["root", "connected", "has", "loading"],
  ["root", "reconnect_required", "none", "loading"],
  ["root", "not_connected", "none", "empty"],
  ["normal", "connected", "has", "empty"],
  ["normal", "reconnect_required", "has", "empty"],
  ["root", "not_connected", "none", "error"],
  ["normal", "connected", "none", "error"],
  ["normal", "reconnect_required", "has", "error"],
  ["normal", "not_connected", "none", "ok"],
  ["root", "connected", "none", "ok"],
  ["root", "reconnect_required", "has", "ok"],
];

describe("Settings pair-wise test design", () => {
  it("covers every pair of parameter values", () => {
    const values = [
      ["normal", "root"],
      ["not_connected", "connected", "reconnect_required"],
      ["has", "none"],
      ["loading", "empty", "error", "ok"],
    ];
    const seen = new Set(
      CASES.flatMap((c) =>
        c.flatMap((a, i) =>
          c.slice(i + 1).map((b, j) => `${i}:${a}|${i + 1 + j}:${b}`),
        ),
      ),
    );
    for (let i = 0; i < values.length; i++)
      for (let j = i + 1; j < values.length; j++)
        for (const a of values[i])
          for (const b of values[j])
            expect(seen).toContain(`${i}:${a}|${j}:${b}`);
  });
});

describe.each(CASES)(
  "Settings as %s, health %s, calendar %s, data %s",
  (role, health, calendar, data) => {
    it("shows exactly what that combination is allowed to see", async () => {
      backend({ user: user(role, calendar), health, data });
      await renderSettings();

      // Role: oracle is which sections the user sees.
      const root = role === "root";
      expect(!!screen.queryByText("Administrador")).toBe(root);
      expect(
        !!screen.queryByRole("heading", { name: "Panel de administración" }),
      ).toBe(root);
      expect(
        !!screen.queryByRole("heading", { name: "Solicitudes de ejercicio" }),
      ).toBe(!root);
      expect(!!screen.queryByRole("heading", { name: "Enviar feedback" })).toBe(
        !root,
      );

      // Consents are for every role.
      expect(
        screen.getByRole("heading", { name: "Privacidad y permisos" }),
      ).toBeTruthy();

      // Health connection card.
      const healthText = {
        not_connected: "Vincular Google Health",
        connected: "Servicio Conectado",
        reconnect_required: "Reconectar con Google Health",
      }[health];
      await screen.findByText(healthText);

      // Calendar: history sync needs a configured calendar.
      const sync = screen.getByRole("button", {
        name: /Sincronizar Histórico/,
      });
      expect((sync as HTMLButtonElement).disabled).toBe(calendar === "none");

      // Calendar list data state.
      switch (data) {
        case "loading":
          expect(screen.queryByText("Seleccionar Calendario")).toBeNull();
          expect(screen.queryByText("Mi calendario")).toBeNull();
          expect(
            screen.queryByText("Error al cargar los calendarios"),
          ).toBeNull();
          break;
        case "empty":
          await screen.findByText("Seleccionar Calendario");
          expect(
            screen.queryByText("Error al cargar los calendarios"),
          ).toBeNull();
          break;
        case "error":
          await screen.findByText("Error al cargar los calendarios");
          expect(
            screen.getByRole("button", { name: "Reintentar" }),
          ).toBeTruthy();
          expect(screen.queryByText("Seleccionar Calendario")).toBeNull();
          break;
        case "ok":
          await screen.findByText("Mi calendario");
          break;
      }
    });
  },
);

describe("Settings is_root contract", () => {
  it("treats only the backend value 1 (integer) as root", async () => {
    // schemas.User.is_root is `int` (0 regular, 1 root) in gymhub-backend.
    backend({
      user: user("normal", "has", true),
      health: "not_connected",
      data: "ok",
    });
    await renderSettings();
    expect(screen.queryByText("Administrador")).toBeNull();
    expect(
      screen.queryByRole("heading", { name: "Panel de administración" }),
    ).toBeNull();
    expect(
      screen.getByRole("heading", { name: "Enviar feedback" }),
    ).toBeTruthy();
  });
});

describe("Settings calendar error", () => {
  it("retries the calendar request and recovers", async () => {
    let failing = true;
    backend({
      user: user("normal", "has"),
      health: "not_connected",
      data: "ok",
      calendarsFail: () => failing,
    });
    await renderSettings();
    await screen.findByText("Error al cargar los calendarios");

    failing = false;
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));

    await screen.findByText("Mi calendario");
    await waitFor(() =>
      expect(screen.queryByText("Error al cargar los calendarios")).toBeNull(),
    );
  });
});
