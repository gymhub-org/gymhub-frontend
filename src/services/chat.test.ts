import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ChatRequestError,
  deleteMemoryItem,
  getHistory,
  streamChat,
} from "./chat";
import { setApiLocale } from "./localeStore";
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
    const err = await deleteMemoryItem("m1").catch((e: unknown) => e);
    // A key, not English text: the UI translates it in the active language.
    expect(err).toBeInstanceOf(ChatRequestError);
    expect(err).toMatchObject({
      messageKey: "chat.error.http",
      vars: { status: 500 },
    });
  });
});

describe("language of the AI requests", () => {
  afterEach(() => setApiLocale("es"));

  it("sends Accept-Language on reads, writes and the chat stream", async () => {
    setApiLocale("en");
    fetchMock.mockResolvedValue({ ok: true, json: async () => [] });
    await getHistory();
    await deleteMemoryItem("m1");
    fetchMock.mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({}),
    });
    const events = [];
    for await (const e of streamChat([{ role: "user", content: "hi" }])) {
      events.push(e);
    }

    for (const [, init] of fetchMock.mock.calls) {
      expect(init.headers["Accept-Language"]).toBe("en");
    }
    // No server detail: a key plus the status, never a hard-coded English string.
    expect(events).toEqual([
      { type: "error", messageKey: "chat.error.http", status: 503 },
    ]);
  });
});
