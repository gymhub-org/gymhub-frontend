import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import AdminPanel from "./AdminPanel";
import { ToastProvider } from "../../context/ToastContext";
import { installFakeHttp } from "../../test/fakeHttp";

let restore = () => {};
afterEach(() => restore());

const hit = {
  id: "e1",
  name: "Squat",
  display_name: "Sentadilla",
  muscle_id: "m1",
  status: "active",
};

const open = () => {
  const http = installFakeHttp((req) =>
    req.url === "/exercises/search"
      ? {
          status: 200,
          data: { items: [hit], total: 1, limit: 20, offset: 0 },
        }
      : { status: 200, data: [] },
  );
  restore = http.restore;
  render(
    <ToastProvider>
      <AdminPanel />
    </ToastProvider>,
  );
  return http;
};

describe("AdminPanel catalog review", () => {
  it("shows the catalog as a read-only search, with no manual create, rename or delete", async () => {
    open();
    await screen.findByText("Sentadilla");
    expect(screen.getByLabelText("Buscar ejercicio")).toBeTruthy();
    expect(screen.queryByText(/Nuevo grupo muscular/)).toBeNull();
    expect(screen.queryByText(/Añadir ejercicio/)).toBeNull();
    expect(screen.queryByRole("button", { name: /Eliminar/ })).toBeNull();
  });

  it("keeps requests, pending mapping and merge, and drops the database wipe", async () => {
    const http = open();
    for (const tab of ["Solicitudes", "Estandarizar", "Pendientes", "Datos"]) {
      expect(
        screen.getByRole("button", { name: new RegExp(tab) }),
      ).toBeTruthy();
    }

    fireEvent.click(screen.getByRole("button", { name: /Datos/ }));
    await screen.findByText("Reformatear calendario");
    expect(screen.queryByText(/Limpiar base de datos/)).toBeNull();
    expect(http.requests.some((r) => r.url === "/exercises/reset-all")).toBe(
      false,
    );
  });
});
