import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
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
    expect(http.requests.filter((r) => r.url === "/workouts")).toHaveLength(2);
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
