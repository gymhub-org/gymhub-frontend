import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import api from "./api";
import { getToken, setToken } from "./tokenStore";
import { installFakeHttp, type RecordedRequest } from "../test/fakeHttp";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
const refreshCalls = (reqs: RecordedRequest[]) =>
  reqs.filter((r) => r.url === "/auth/refresh");

let restore = () => {};
beforeEach(() => setToken("old"));
afterEach(() => {
  restore();
  setToken(null);
});

describe("api request interceptor", () => {
  it("sends the bearer token when there is one and omits it otherwise", async () => {
    const http = installFakeHttp(() => ({ status: 200, data: {} }));
    restore = http.restore;
    await api.get("/a");
    setToken(null);
    await api.get("/b");
    expect(http.requests.map((r) => r.authorization)).toEqual([
      "Bearer old",
      undefined,
    ]);
  });
});

describe("api 401 interceptor", () => {
  const server = (opts: { refreshOk: boolean; alwaysUnauthorized?: boolean }) =>
    installFakeHttp(async (req) => {
      if (req.url === "/auth/refresh") {
        await delay(10);
        return opts.refreshOk
          ? { status: 200, data: { access_token: "new" } }
          : { status: 401 };
      }
      if (opts.alwaysUnauthorized) return { status: 401 };
      return req.authorization === "Bearer new"
        ? { status: 200, data: { ok: req.url } }
        : { status: 401 };
    });

  it("refreshes once, retries with the new token and returns the data", async () => {
    const http = server({ refreshOk: true });
    restore = http.restore;
    const res = await api.get("/x");
    expect(res.data).toEqual({ ok: "/x" });
    expect(refreshCalls(http.requests)).toHaveLength(1);
    expect(http.requests.at(-1)?.authorization).toBe("Bearer new");
    expect(getToken()).toBe("new");
  });

  it("sends exactly one /auth/refresh for concurrent 401s and retries all of them", async () => {
    const http = server({ refreshOk: true });
    restore = http.restore;
    const results = await Promise.all([
      api.get("/a"),
      api.get("/b"),
      api.get("/c"),
    ]);
    expect(results.map((r) => r.data.ok)).toEqual(["/a", "/b", "/c"]);
    expect(refreshCalls(http.requests)).toHaveLength(1);
  });

  it("rejects every queued request when the refresh fails", async () => {
    const http = server({ refreshOk: false });
    restore = http.restore;
    const outcomes = await Promise.allSettled([
      api.get("/a"),
      api.get("/b"),
      api.get("/c"),
    ]);
    expect(outcomes.map((o) => o.status)).toEqual([
      "rejected",
      "rejected",
      "rejected",
    ]);
    expect(refreshCalls(http.requests)).toHaveLength(1);
    expect(getToken()).toBeNull();
  });

  it("does not refresh again when a retried request gets 401 again", async () => {
    const http = server({ refreshOk: true, alwaysUnauthorized: true });
    restore = http.restore;
    const outcomes = await Promise.allSettled([
      api.get("/a"),
      api.get("/b"),
      api.get("/c"),
    ]);
    expect(outcomes.every((o) => o.status === "rejected")).toBe(true);
    expect(refreshCalls(http.requests)).toHaveLength(1);
    // 3 originals + 1 refresh + 3 retries, nothing more (no loop)
    expect(http.requests).toHaveLength(7);
  });

  it("lets non-401 errors through untouched", async () => {
    const http = installFakeHttp(() => ({ status: 500 }));
    restore = http.restore;
    await expect(api.get("/x")).rejects.toMatchObject({
      response: { status: 500 },
    });
    expect(refreshCalls(http.requests)).toHaveLength(0);
  });

  it("does not try to refresh when /auth/refresh itself returns 401", async () => {
    const http = installFakeHttp(() => ({ status: 401 }));
    restore = http.restore;
    await expect(api.post("/auth/refresh")).rejects.toMatchObject({
      response: { status: 401 },
    });
    expect(refreshCalls(http.requests)).toHaveLength(1);
  });
});

describe("api 401 interceptor and navigation", () => {
  const unauthorizedUnlessNew = (refreshOk: boolean) =>
    installFakeHttp((req) => {
      if (req.url === "/auth/refresh")
        return refreshOk
          ? { status: 200, data: { access_token: "new" } }
          : { status: 401 };
      return req.authorization === "Bearer new"
        ? { status: 200, data: {} }
        : { status: 401 };
    });

  const stubLocation = (pathname: string) => {
    const loc = { pathname, href: pathname };
    vi.stubGlobal("location", loc);
    return loc;
  };

  afterEach(() => vi.unstubAllGlobals());

  it("redirects to /login, clears the token and rejects the original when the refresh fails", async () => {
    const loc = stubLocation("/workouts");
    const http = unauthorizedUnlessNew(false);
    restore = http.restore;

    await expect(api.get("/x")).rejects.toMatchObject({
      response: { status: 401 },
    });

    expect(loc.href).toBe("/login");
    expect(getToken()).toBeNull();
  });

  it("does not redirect when the refresh succeeds", async () => {
    const loc = stubLocation("/workouts");
    const http = unauthorizedUnlessNew(true);
    restore = http.restore;

    await api.get("/x");

    expect(loc.href).toBe("/workouts");
  });

  it("does not refresh or redirect on a 401 while the user is on /login", async () => {
    const loc = stubLocation("/login");
    const http = unauthorizedUnlessNew(true);
    restore = http.restore;

    await expect(api.get("/x")).rejects.toMatchObject({
      response: { status: 401 },
    });

    expect(refreshCalls(http.requests)).toHaveLength(0);
    expect(http.requests).toHaveLength(1);
    expect(loc.href).toBe("/login");
    expect(getToken()).toBe("old");
  });

  it("retries the original request once, with the refreshed Bearer header", async () => {
    stubLocation("/workouts");
    const http = unauthorizedUnlessNew(true);
    restore = http.restore;

    await api.get("/x");

    expect(
      http.requests.map((r) => `${r.method} ${r.url} ${r.authorization}`),
    ).toEqual([
      "get /x Bearer old",
      "post /auth/refresh Bearer old",
      "get /x Bearer new",
    ]);
  });

  it.each([403, 404, 422, 500])(
    "passes a %i through without refresh or redirect",
    async (status) => {
      const loc = stubLocation("/workouts");
      const http = installFakeHttp(() => ({ status }));
      restore = http.restore;

      await expect(api.get("/x")).rejects.toMatchObject({
        response: { status },
      });

      expect(http.requests).toHaveLength(1);
      expect(loc.href).toBe("/workouts");
      expect(getToken()).toBe("old");
    },
  );
});
