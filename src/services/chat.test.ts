import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { deleteMemoryItem } from "./chat";
import { setToken } from "./tokenStore";

// chat.ts talks to the AI service with fetch: that is the network boundary.
const fetchMock = vi.fn();
beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  setToken("tok");
});
afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  setToken(null);
});

describe("deleteMemoryItem", () => {
  it("sends an authenticated DELETE for the memory id", async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 204 });
    await deleteMemoryItem("m1");
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/chat\/memory\/m1$/);
    expect(init.method).toBe("DELETE");
    expect(init.headers.Authorization).toBe("Bearer tok");
  });

  it("rejects when the server answers with an error status", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    await expect(deleteMemoryItem("m1")).rejects.toThrow("HTTP 500");
  });
});
