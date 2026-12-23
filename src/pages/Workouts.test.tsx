import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Workouts from "./Workouts";
import { ToastProvider } from "../context/ToastContext";
import { installFakeHttp } from "../test/fakeHttp";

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
    expect(http.requests.filter((r) => r.url === "/workouts")).toHaveLength(2);
  });
});
