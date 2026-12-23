import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "./AuthContext";
import { getToken, setToken } from "../services/tokenStore";
import { installFakeHttp } from "../test/fakeHttp";
import type { User } from "../services/auth";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
const user: User = {
  id: "u1",
  email: "a@b.c",
  name: "Ana",
  is_root: 0,
  has_calendar: true,
  health_connected: false,
  health_reconnect_required: false,
};

let restore = () => {};
afterEach(() => {
  restore();
  setToken(null);
});

type Auth = ReturnType<typeof useAuth>;
function mount() {
  const ref: { current: Auth | null } = { current: null };
  const Probe = () => {
    ref.current = useAuth();
    return (
      <div>
        {ref.current.loading ? "loading" : (ref.current.user?.name ?? "anon")}
      </div>
    );
  };
  const view = render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  );
  return { view, auth: () => ref.current! };
}

const session = { access_token: "tok", token_type: "bearer", user };

describe("AuthProvider", () => {
  it("restores the session on mount", async () => {
    const http = installFakeHttp((req) =>
      req.url === "/auth/refresh"
        ? { status: 200, data: session }
        : { status: 200 },
    );
    restore = http.restore;
    const { view } = mount();
    await view.findByText("Ana");
    expect(getToken()).toBe("tok");
  });

  it("stays logged out (not stuck loading) when there is no session", async () => {
    const http = installFakeHttp(() => ({ status: 401 }));
    restore = http.restore;
    const { view } = mount();
    await view.findByText("anon");
    expect(getToken()).toBeNull();
  });

  it("logout clears token and user even when the server logout fails", async () => {
    const http = installFakeHttp((req) => {
      if (req.url === "/auth/refresh") return { status: 200, data: session };
      if (req.url === "/auth/logout") return { status: 500 };
      return { status: 200 };
    });
    restore = http.restore;
    const { view, auth } = mount();
    await view.findByText("Ana");

    await act(async () => {
      await auth().logout();
    });

    await view.findByText("anon");
    expect(getToken()).toBeNull();
  });

  it("refreshUser failure has fully logged the user out when it resolves", async () => {
    const http = installFakeHttp(async (req) => {
      if (req.url === "/auth/refresh") return { status: 200, data: session };
      if (req.url === "/auth/me") return { status: 500 };
      if (req.url === "/auth/logout") {
        await delay(30);
        return { status: 200 };
      }
      return { status: 200 };
    });
    restore = http.restore;
    const { view, auth } = mount();
    await view.findByText("Ana");

    await act(async () => {
      await auth().refreshUser();
    });

    // No waiting: the awaited call itself must have completed the logout.
    expect(getToken()).toBeNull();
    expect(view.queryByText("Ana")).toBeNull();
    await waitFor(() => expect(view.getByText("anon")).toBeTruthy());
  });
});

describe("useAuth", () => {
  it("throws outside an AuthProvider instead of returning undefined", () => {
    const Bare = () => {
      useAuth();
      return null;
    };
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Bare />)).toThrow(
      "useAuth must be used within an AuthProvider",
    );
    spy.mockRestore();
  });
});
