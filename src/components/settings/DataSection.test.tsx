import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import DataSection from "./DataSection";
import CalendarHealthMetrics from "./CalendarHealthMetrics";
import { ToastProvider, useToast } from "../../context/ToastContext";
import { installFakeHttp, type RecordedRequest } from "../../test/fakeHttp";

let user: Record<string, unknown>;
const refreshUser = vi.fn();
vi.mock("../../context/AuthContext", () => ({
  useAuth: () => ({ user, refreshUser }),
}));

const assign = vi.fn();
let restore = () => {};
beforeEach(() => {
  user = { has_calendar: true, calendar_health_metrics: false };
  assign.mockClear();
  vi.stubGlobal("location", { ...window.location, assign });
});
afterEach(() => {
  restore();
  vi.unstubAllGlobals();
});

function backend(
  reply: (req: RecordedRequest) => { status: number; data?: unknown } = () => ({
    status: 200,
    data: {},
  }),
) {
  const http = installFakeHttp(reply);
  restore = http.restore;
  return http;
}

const Toasts = () => (
  <ul>
    {useToast().toasts.map((t) => (
      <li key={t.id}>{t.message}</li>
    ))}
  </ul>
);
const wrap = (ui: React.ReactElement) =>
  render(
    <ToastProvider>
      {ui}
      <Toasts />
    </ToastProvider>,
  );
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));
const button = (name: string) =>
  screen.getByRole("button", { name }) as HTMLButtonElement;

describe("Your data", () => {
  it("does nothing destructive with a single click", () => {
    const http = backend();
    wrap(<DataSection />);
    click("Desconectar Google Calendar");
    click("Borrar datos de Google Health");
    click("Cerrar todas las sesiones");
    click("Eliminar cuenta");
    expect(http.requests).toEqual([]);
  });

  it("downloads the export", async () => {
    const createObjectURL = vi.fn(() => "blob:x");
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL: vi.fn() });
    HTMLAnchorElement.prototype.click = vi.fn();
    const http = backend();
    wrap(<DataSection />);
    click("Descargar mis datos");
    await waitFor(() => expect(createObjectURL).toHaveBeenCalled());
    expect(http.requests[0].url).toBe("/users/me/export");
  });

  it("disconnects Calendar and says when Google still lists the access", async () => {
    const http = backend(() => ({
      status: 200,
      data: { revoked_at_google: false },
    }));
    wrap(<DataSection />);
    click("Desconectar Google Calendar");
    click("Confirmar");
    await screen.findByText(/permisos de tu cuenta de Google/);
    expect(http.requests[0]).toMatchObject({
      method: "delete",
      url: "/auth/calendar",
    });
    expect(refreshUser).toHaveBeenCalled();
  });

  it("does not offer to disconnect a Calendar that is not connected", () => {
    backend();
    user = { has_calendar: false };
    wrap(<DataSection />);
    expect(
      screen.queryByRole("button", { name: "Desconectar Google Calendar" }),
    ).toBeNull();
  });

  it("deletes the synced health data", async () => {
    const http = backend(() => ({
      status: 200,
      data: { revoked_at_google: true },
    }));
    wrap(<DataSection />);
    click("Borrar datos de Google Health");
    click("Confirmar");
    await waitFor(() => expect(http.requests).toHaveLength(1));
    expect(http.requests[0]).toMatchObject({
      method: "delete",
      url: "/auth/health",
      params: { delete_data: true },
    });
  });

  it("deletes the account only after the typed word, and ends the session", async () => {
    const http = backend(() => ({
      status: 200,
      data: { calendar_events: { deleted: 0, not_deleted: 0 } },
    }));
    wrap(<DataSection />);
    click("Eliminar cuenta");
    const confirm = () => button("Eliminar mi cuenta");
    expect(confirm().disabled).toBe(true);
    const calendarBox = screen.getByRole("checkbox") as HTMLInputElement;
    expect(calendarBox.checked).toBe(false);
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "eliminar" },
    });
    expect(confirm().disabled).toBe(true);
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "ELIMINAR" },
    });
    fireEvent.click(confirm());
    await waitFor(() => expect(assign).toHaveBeenCalledWith("/login"));
    expect(http.requests[0]).toMatchObject({
      method: "delete",
      url: "/users/me",
      body: { confirm: "DELETE", delete_calendar_events: false },
    });
  });

  it("says which events could not be deleted before leaving", async () => {
    backend(() => ({
      status: 200,
      data: { calendar_events: { deleted: 1, not_deleted: 3 } },
    }));
    wrap(<DataSection />);
    click("Eliminar cuenta");
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "ELIMINAR" },
    });
    click("Eliminar mi cuenta");
    await screen.findByText(/3 eventos/);
    expect(assign).not.toHaveBeenCalled();
    click("Salir");
    expect(assign).toHaveBeenCalledWith("/login");
  });

  it("keeps the session and reports a failed deletion", async () => {
    backend(() => ({ status: 500 }));
    wrap(<DataSection />);
    click("Eliminar cuenta");
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "ELIMINAR" },
    });
    click("Eliminar mi cuenta");
    await screen.findByText("No se pudo eliminar la cuenta");
    expect(assign).not.toHaveBeenCalled();
  });

  it("signs out everywhere", async () => {
    const http = backend();
    wrap(<DataSection />);
    click("Cerrar todas las sesiones");
    click("Confirmar");
    await waitFor(() => expect(assign).toHaveBeenCalledWith("/login"));
    expect(http.requests[0].url).toBe("/auth/logout-all");
  });
});

describe("Health metrics in Calendar", () => {
  it("is off until the person turns it on", async () => {
    const http = backend();
    wrap(<CalendarHealthMetrics />);
    const box = screen.getByRole("checkbox") as HTMLInputElement;
    expect(box.checked).toBe(false);
    fireEvent.click(box);
    await waitFor(() => expect(refreshUser).toHaveBeenCalled());
    expect(http.requests[0]).toMatchObject({
      method: "put",
      url: "/users/me/calendar-health-metrics",
      body: { calendar_health_metrics: true },
    });
  });

  it("counts the past events first and cleans them after confirming", async () => {
    const http = backend((req) => {
      const { dry_run } = req.body as { dry_run: boolean };
      return {
        status: 200,
        data: { found: 4, cleaned: dry_run ? 0 : 4, next_cursor: null },
      };
    });
    wrap(<CalendarHealthMetrics />);
    click("Quitar de eventos anteriores");
    await screen.findByText(/4 eventos/);
    expect(http.requests.map((r) => (r.body as any).dry_run)).toEqual([true]);
    click("Confirmar");
    await waitFor(() => expect(http.requests).toHaveLength(2));
    expect((http.requests[1].body as any).dry_run).toBe(false);
  });

  it("does not call it done when some events could not be cleaned", async () => {
    backend((req) => {
      const { dry_run } = req.body as { dry_run: boolean };
      return {
        status: 200,
        data: { found: 4, failed: dry_run ? 0 : 2, next_cursor: null },
      };
    });
    wrap(<CalendarHealthMetrics />);
    click("Quitar de eventos anteriores");
    await screen.findByText(/4 eventos/);
    click("Confirmar");
    await screen.findByText(/No se pudieron limpiar 2 eventos/);
    expect(screen.queryByText("Métricas quitadas de tus eventos")).toBeNull();
  });
});
