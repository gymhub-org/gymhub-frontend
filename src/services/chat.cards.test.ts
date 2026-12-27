import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getHistory, streamChat } from "./chat";
import { setToken } from "./tokenStore";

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

const UUID = "6f1c0a52-0000-4000-8000-000000000001";
const card = (over: Record<string, unknown> = {}) => ({
  id: UUID,
  kind: "demo",
  version: 1,
  created_at: "2026-12-24T10:00:00Z",
  data: { name: "Bench press" },
  ...over,
});

/** A streaming `fetch` answer made of SSE `data:` lines. */
const sse = (...events: unknown[]) => {
  const bytes = new TextEncoder().encode(
    events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join(""),
  );
  let sent = false;
  return {
    ok: true,
    body: {
      getReader: () => ({
        read: async () =>
          sent
            ? { done: true, value: undefined }
            : ((sent = true), { done: false, value: bytes }),
      }),
    },
  };
};

const collect = async () => {
  const events = [];
  for await (const e of streamChat([{ role: "user", content: "hi" }]))
    events.push(e);
  return events;
};

describe("streamChat cards and status", () => {
  it("passes status and card events through, in order", async () => {
    fetchMock.mockResolvedValue(
      sse(
        { type: "thinking" },
        { type: "status", code: "building_chart" },
        { type: "card", card: card() },
        { type: "text", text: "hola" },
        { type: "done" },
      ),
    );
    const events = await collect();
    expect(events.map((e) => e.type)).toEqual([
      "thinking",
      "status",
      "card",
      "text",
      "done",
    ]);
    expect(events[1].code).toBe("building_chart");
    expect(events[2].card).toEqual(card());
  });

  it("skips a malformed card without throwing and still ends on done", async () => {
    fetchMock.mockResolvedValue(
      sse(
        { type: "card", card: { kind: "demo" } },
        { type: "card", card: "nope" },
        { type: "text", text: "hola" },
        { type: "done" },
      ),
    );
    const events = await collect();
    expect(events.map((e) => e.type)).toEqual(["text", "done"]);
  });

  it("keeps a card of an unknown kind (it renders a safe fallback)", async () => {
    fetchMock.mockResolvedValue(
      sse({ type: "card", card: card({ kind: "hologram" }) }, { type: "done" }),
    );
    const events = await collect();
    expect(events[0].card?.kind).toBe("hologram");
  });

  it("drops cards beyond four per turn", async () => {
    fetchMock.mockResolvedValue(
      sse(
        ...Array.from({ length: 5 }, () => ({ type: "card", card: card() })),
        { type: "done" },
      ),
    );
    const events = await collect();
    expect(events.filter((e) => e.type === "card")).toHaveLength(4);
  });
});

describe("getHistory with cards", () => {
  it("returns the cards of assistant messages and leaves the rest untouched", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => [
        { role: "user", content: "hi" },
        { role: "assistant", content: "look", cards: [card(), { bad: 1 }] },
      ],
    });
    const history = await getHistory();
    expect(history[0]).toEqual({ role: "user", content: "hi" });
    expect(history[1].cards).toEqual([card()]);
  });
});
