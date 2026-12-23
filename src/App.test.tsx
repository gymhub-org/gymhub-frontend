import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AppRoutes } from "./App";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { setToken } from "./services/tokenStore";
import { installFakeHttp } from "./test/fakeHttp";
import type { User } from "./services/auth";

const baseUser: User = {
  id: "u1",
  email: "ana@example.com",
  name: "Ana",
  is_root: 0,
  has_calendar: true,
  health_connected: false,
  health_reconnect_required: false,
};

type Session = { user: User } | "none";

let restore = () => {};

function backend(session: Session, refreshGate?: Promise<void>) {
  const http = installFakeHttp(async (req) => {
    if (req.url === "/auth/refresh") {
      if (refreshGate) await refreshGate;
      return session === "none"
        ? { status: 401 }
        : {
            status: 200,
            data: {
              access_token: "tok",
              token_type: "bearer",
              user: session.user,
            },
          };
    }
    if (req.url === "/workouts/calendars")
      return { status: 200, data: [{ id: "cal-1", summary: "Mi calendario" }] };
    return { status: 200, data: [] };
  });
  restore = http.restore;
  return http;
}

const Where = () => {
  const loc = useLocation();
  return <div data-testid="where">{loc.pathname}</div>;
};

function renderAt(path: string) {
  return render(
    <GoogleOAuthProvider clientId="test-client">
      <AuthProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={[path]}>
            <AppRoutes />
            <Where />
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>
    </GoogleOAuthProvider>,
  );
}

const where = () => screen.getByTestId("where").textContent;

beforeEach(() => {
  // Layout polls the AI health endpoint with fetch (network boundary).
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("{}", { status: 503 })),
  );
});
afterEach(() => {
  restore();
  setToken(null);
  vi.unstubAllGlobals();
});

describe("ProtectedRoute", () => {
  it("shows the spinner while the session loads, without redirecting", async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    backend({ user: baseUser }, gate);

    renderAt("/health-success");

    expect(screen.getByText("Cargando…")).toBeTruthy();
    expect(where()).toBe("/health-success");
    expect(screen.queryByText("Entrar con Google")).toBeNull();

    release();
    await screen.findByText("Google Health conectado");
    expect(where()).toBe("/health-success");
  });

  it("sends an anonymous visitor to /login", async () => {
    backend("none");
    renderAt("/health-success");
    await screen.findByText("Entrar con Google");
    expect(where()).toBe("/login");
    expect(screen.queryByText("Google Health conectado")).toBeNull();
  });

  it("shows the calendar setup instead of the page when the user has no calendar", async () => {
    backend({ user: { ...baseUser, has_calendar: false } });
    renderAt("/health-success");
    await screen.findByText("Mi calendario");
    expect(screen.getByText(/Selecciona tu calendario/)).toBeTruthy();
    expect(screen.queryByText("Google Health conectado")).toBeNull();
    expect(screen.queryByText("Historial")).toBeNull();
  });

  it("renders the layout (navigation) around the page for a ready user", async () => {
    backend({ user: baseUser });
    renderAt("/health-success");
    await screen.findByText("Google Health conectado");
    expect(screen.getByRole("link", { name: /Historial/ })).toBeTruthy();
    expect(where()).toBe("/health-success");
  });
});

describe("AppRoutes", () => {
  it("redirects an unknown route to / (then to /login when anonymous)", async () => {
    backend("none");
    renderAt("/does-not-exist");
    await screen.findByText("Entrar con Google");
    expect(where()).toBe("/login");
  });

  it("redirects an unknown route to / for a logged-in user", async () => {
    backend({ user: baseUser });
    renderAt("/does-not-exist");
    await waitFor(() => expect(where()).toBe("/"));
    await screen.findByRole("link", { name: /Historial/ });
  });

  it("keeps the public pages reachable without a session", async () => {
    backend("none");
    renderAt("/privacy");
    await waitFor(() => expect(where()).toBe("/privacy"));
  });
});
