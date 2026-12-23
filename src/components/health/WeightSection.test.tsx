import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import WeightSection from "./WeightSection";
import { AuthProvider } from "../../context/AuthContext";
import { ToastProvider } from "../../context/ToastContext";
import { setToken } from "../../services/tokenStore";
import { installFakeHttp } from "../../test/fakeHttp";

let restore = () => {};
afterEach(() => {
  restore();
  setToken(null);
});

const entry = (id: string, date: string, kg: number) => ({
  id,
  date,
  weight_kg: kg,
  body_fat_pct: null,
  created_at: `${date}T08:00:00`,
});

function renderSection(weights: () => { status: number; data?: unknown }) {
  const http = installFakeHttp((req) => {
    if (req.url === "/auth/refresh")
      return {
        status: 200,
        data: { access_token: "t", token_type: "bearer", user: {} },
      };
    if (req.url.startsWith("/weight/")) return weights();
    return { status: 200, data: [] };
  });
  restore = http.restore;
  render(
    <AuthProvider>
      <ToastProvider>
        <WeightSection />
      </ToastProvider>
    </AuthProvider>,
  );
  return http;
}

describe("WeightSection load states", () => {
  it("shows the latest weight when there are entries", async () => {
    renderSection(() => ({
      status: 200,
      data: [entry("1", "2026-11-01", 82), entry("2", "2026-12-01", 80.5)],
    }));
    await screen.findByText("80.5 kg");
  });

  it("shows the empty message when there are no entries", async () => {
    renderSection(() => ({ status: 200, data: [] }));
    await screen.findByText("Sin registros aún");
    expect(screen.queryByText(/No se pudieron cargar/)).toBeNull();
  });

  it("shows an error with retry (not 'Sin registros') when loading fails, then recovers", async () => {
    let failing = true;
    renderSection(() =>
      failing
        ? { status: 500 }
        : { status: 200, data: [entry("2", "2026-12-01", 80.5)] },
    );

    await screen.findByText("No se pudieron cargar los registros de peso");
    expect(screen.queryByText("Sin registros aún")).toBeNull();

    failing = false;
    fireEvent.click(screen.getByRole("button", { name: /Reintentar/ }));
    await screen.findByText("80.5 kg");
  });
});
