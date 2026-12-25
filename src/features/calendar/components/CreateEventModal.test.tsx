import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import CreateEventModal from "./CreateEventModal";
import { StaticI18nProvider } from "../../../i18n/I18nContext";
import { ToastProvider } from "../../../context/ToastContext";
import { installFakeHttp } from "../../../test/fakeHttp";

let restore = () => {};
afterEach(() => restore());

const open = (onSubmit = vi.fn().mockResolvedValue(undefined)) => {
  restore = installFakeHttp((req) =>
    req.url === "/muscles"
      ? { status: 200, data: [{ id: "m1", name: "pecho" }] }
      : { status: 404 },
  ).restore;
  render(
    <StaticI18nProvider locale="es">
      <ToastProvider>
        <CreateEventModal isOpen onClose={() => {}} onSubmit={onSubmit} />
      </ToastProvider>
    </StaticI18nProvider>,
  );
  return onSubmit;
};

describe("CreateEventModal", () => {
  it("asks for a muscle group before creating a single event", async () => {
    const onSubmit = open();
    await screen.findByText("Pecho");
    fireEvent.click(screen.getByRole("button", { name: "Crear evento" }));
    await screen.findByText("Selecciona al menos un grupo muscular");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits a single event titled after the picked muscle", async () => {
    const onSubmit = open();
    fireEvent.click(await screen.findByText("Pecho"));
    fireEvent.click(screen.getByRole("button", { name: "Crear evento" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toEqual([
      expect.objectContaining({ title: "Pecho" }),
    ]);
  });

  it("plans the whole week with one event per split day", async () => {
    const onSubmit = open();
    fireEvent.click(await screen.findByText("Planificación semanal"));
    fireEvent.click(screen.getByRole("button", { name: /Crear|Planificar/ }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toHaveLength(3);
  });

  it("shows an error with retry when the muscle list fails, then recovers", async () => {
    let failing = true;
    restore = installFakeHttp((req) =>
      req.url !== "/muscles"
        ? { status: 404 }
        : failing
          ? { status: 500 }
          : { status: 200, data: [{ id: "m1", name: "pecho" }] },
    ).restore;
    render(
      <StaticI18nProvider locale="es">
        <ToastProvider>
          <CreateEventModal isOpen onClose={() => {}} onSubmit={vi.fn()} />
        </ToastProvider>
      </StaticI18nProvider>,
    );
    await screen.findByText(
      "No se pudieron cargar los músculos",
      {},
      { timeout: 5000 },
    );
    expect(screen.queryByText("Cargando grupos musculares…")).toBeNull();
    failing = false;
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    await screen.findByText("Pecho");
  });
});
