import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Exercises from "./Exercises";
import { ToastProvider } from "../context/ToastContext";
import { installFakeHttp } from "../test/fakeHttp";

let restore = () => {};
afterEach(() => restore());

const renderPage = () =>
  render(
    <MemoryRouter>
      <ToastProvider>
        <Exercises />
      </ToastProvider>
    </MemoryRouter>,
  );

describe("Exercises page states", () => {
  it("shows the empty state (not an error) when there are no exercises", async () => {
    const http = installFakeHttp(() => ({ status: 200, data: [] }));
    restore = http.restore;
    renderPage();
    await screen.findByText("Sin ejercicios");
    expect(screen.queryByText("Reintentar")).toBeNull();
  });

  it("shows an error with retry (not the empty state) when the load fails", async () => {
    let failing = true;
    const http = installFakeHttp((req) =>
      req.url === "/exercises" && failing
        ? { status: 500 }
        : { status: 200, data: [] },
    );
    restore = http.restore;
    renderPage();

    await screen.findByText("No se pudieron cargar los datos");
    expect(screen.queryByText("Sin ejercicios")).toBeNull();

    failing = false;
    fireEvent.click(screen.getByText("Reintentar"));

    await screen.findByText("Sin ejercicios");
    expect(screen.queryByText("No se pudieron cargar los datos")).toBeNull();
  });
});

describe("Exercises page library search", () => {
  it("opens a search over the whole catalog on demand", async () => {
    const http = installFakeHttp((req) =>
      req.url === "/exercises/search"
        ? {
            status: 200,
            data: {
              items: [
                {
                  id: "e1",
                  name: "Squat",
                  display_name: "Sentadilla",
                  muscle_id: "m1",
                  status: "active",
                },
              ],
              total: 1,
              limit: 20,
              offset: 0,
            },
          }
        : { status: 200, data: [] },
    );
    restore = http.restore;
    renderPage();
    await screen.findByText("Sin ejercicios");
    expect(http.requests.some((r) => r.url === "/exercises/search")).toBe(
      false,
    );

    fireEvent.click(screen.getByText("Buscar en la biblioteca"));

    await screen.findByText("Sentadilla");
    expect(screen.getByLabelText("Buscar ejercicio")).toBeTruthy();
  });
});
