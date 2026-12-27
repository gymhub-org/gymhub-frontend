import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ImportActivitiesDialog from "./ImportActivitiesDialog";
import { ToastProvider } from "../../../context/ToastContext";
import { installFakeHttp } from "../../../test/fakeHttp";

let restore = () => {};
afterEach(() => restore());

const activity = (log_id: string, activity_name: string) => ({
  log_id,
  activity_name,
  start_time: "2026-12-20T09:00:00",
  duration_min: 45,
});

function open(pending: unknown[] | "error") {
  const http = installFakeHttp((req) => {
    if (req.url === "/workouts/health-pending")
      return pending === "error"
        ? { status: 500 }
        : { status: 200, data: pending };
    return {
      status: 200,
      data: {
        created: 1,
        created_activities: [],
        failed: 0,
        outcome: "success",
        correlation_id: "00000000-0000-4000-8000-000000000000",
        issues: [],
        skipped_ids: [],
      },
    };
  });
  restore = http.restore;
  const onImported = vi.fn();
  render(
    <ToastProvider>
      <ImportActivitiesDialog onClose={vi.fn()} onImported={onImported} />
    </ToastProvider>,
  );
  return { http, onImported };
}

describe("ImportActivitiesDialog", () => {
  it("creates only the activities left ticked, in the chosen period", async () => {
    const { http, onImported } = open([
      activity("a", "Carrera"),
      activity("b", "Paseo"),
    ]);
    fireEvent.click(await screen.findByRole("checkbox", { name: /Paseo/ }));
    fireEvent.click(screen.getByRole("button", { name: "Importar 1" }));
    await waitFor(() => expect(onImported).toHaveBeenCalled());
    const post = http.requests.find((r) => r.method === "post")!;
    expect(post.url).toContain("days=30");
    expect(post.body).toEqual({ external_ids: ["a"] });
  });

  it("looks further back when another period is chosen", async () => {
    const { http } = open([]);
    await screen.findByText("No hay actividades por importar en este periodo");
    fireEvent.change(screen.getByLabelText("Periodo"), {
      target: { value: "90" },
    });
    await waitFor(() =>
      expect(http.requests.map((r) => r.params)).toContainEqual({ days: 90 }),
    );
  });

  it("shows an error with retry when the list cannot be read", async () => {
    open("error");
    await screen.findByText("No se pudieron cargar los datos");
    screen.getByRole("button", { name: "Reintentar" });
  });
});
