import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ExerciseRequestSection from "./ExerciseRequestSection";
import { ToastProvider } from "../../context/ToastContext";
import { installFakeHttp } from "../../test/fakeHttp";

let restore = () => {};
afterEach(() => restore());

const renderSection = () =>
  render(
    <ToastProvider>
      <ExerciseRequestSection />
    </ToastProvider>,
  );

const pendingRequest = {
  id: "r1",
  type: "exercise",
  status: "pending",
  exercise_name: "Press militar",
  muscle: { id: "m1", name: "hombro" },
};

describe("ExerciseRequestSection request list", () => {
  it("shows no error and no requests when the user has none", async () => {
    const http = installFakeHttp(() => ({ status: 200, data: [] }));
    restore = http.restore;
    renderSection();
    await screen.findByText("Solicitar ejercicio");
    expect(screen.queryByText(/Error cargando solicitudes/)).toBeNull();
    expect(screen.queryByText("Pendientes")).toBeNull();
  });

  it("shows an error with retry when the requests fail to load, then recovers", async () => {
    let failing = true;
    const http = installFakeHttp((req) => {
      if (req.url === "/exercise-requests/my") {
        return failing
          ? { status: 500 }
          : { status: 200, data: [pendingRequest] };
      }
      return { status: 200, data: [] };
    });
    restore = http.restore;
    renderSection();

    await screen.findByText(/Error cargando solicitudes/);
    expect(screen.queryByText("Press militar")).toBeNull();

    failing = false;
    fireEvent.click(screen.getByText("Reintentar"));

    await screen.findByText("Press militar");
    expect(screen.queryByText(/Error cargando solicitudes/)).toBeNull();
  });
});
