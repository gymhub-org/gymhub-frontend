import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axe from "axe-core";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Analytics from "./pages/Analytics";
import Calendar from "./pages/Calendar";
import Workouts from "./pages/Workouts";
import Exercises from "./pages/Exercises";
import HealthPage from "./pages/HealthPage";
import Settings from "./pages/Settings";
import { installFakeHttp } from "./test/fakeHttp";

/**
 * Automated accessibility check of the main screens with an account that has no
 * data. Contrast cannot be computed in jsdom: `contrast.test.ts` covers it.
 */
let restore = () => {};
const user = { id: "u", name: "Ada", email: "a@x.test" };
beforeAll(() => {
  restore = installFakeHttp((req) => ({
    status: 200,
    data:
      req.url === "/auth/refresh"
        ? { access_token: "t", user }
        : req.url === "/auth/me"
          ? user
          : [],
  })).restore;
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) }),
  );
});
afterAll(() => {
  restore();
  vi.unstubAllGlobals();
});

const SCREENS = {
  login: Login,
  analytics: Analytics,
  calendar: Calendar,
  workouts: Workouts,
  exercises: Exercises,
  health: HealthPage,
  settings: Settings,
};

describe("main screens have no accessibility violations", () => {
  it.each(Object.entries(SCREENS))("%s", async (_name, Screen) => {
    const { container } = render(
      <MemoryRouter>
        <AuthProvider>
          <ToastProvider>
            <Layout>
              <Screen />
            </Layout>
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>,
    );
    await waitFor(() =>
      expect(container.querySelector("[aria-busy='true']")).toBeNull(),
    );
    const { violations } = await axe.run(container, {
      rules: {
        "color-contrast": { enabled: false },
        // Page-level landmarks are the shell's job in index.html.
        region: { enabled: false },
      },
    });
    expect(
      violations.map(
        (v) =>
          `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 120)).join(" | ")}`,
      ),
    ).toEqual([]);
  });
});
