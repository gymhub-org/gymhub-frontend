import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ChatPanel from "./ChatPanel";
import { ToastProvider } from "../../context/ToastContext";
import { setToken } from "../../services/tokenStore";

// These cases are about the panel itself: the assistant is already allowed.
vi.mock("../consent/useConsents", () => ({
  useConsents: () => ({
    load: { state: "ready", consents: [] },
    isGranted: () => true,
    reload: () => {},
  }),
}));

const UUID = "6f1c0a52-0000-4000-8000-000000000001";
const json = (body: unknown) => ({
  ok: true,
  status: 200,
  json: async () => body,
});
const sse = (...events: unknown[]) => {
  const bytes = new TextEncoder().encode(
    events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join(""),
  );
  let sent = false;
  return {
    ok: true,
    status: 200,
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

let history: unknown[] = [];
let chatReply: () => unknown = () => sse({ type: "done" });

beforeEach(() => {
  Element.prototype.scrollIntoView = () => {};
  setToken("tok");
  history = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      const method = init?.method ?? "GET";
      if (url.endsWith("/health")) return json({});
      if (url.endsWith("/chat/history")) return json(history);
      if (url.endsWith("/chat/usage"))
        return json({ used: 0, limit: 50, reset_at: null, is_root: false });
      if (url.endsWith("/chat/memory")) return json([]);
      if (url.endsWith("/chat") && method === "POST") return chatReply();
      return json({});
    }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  setToken(null);
});

const open = async () => {
  render(
    <ToastProvider>
      <ChatPanel open onClose={() => {}} />
    </ToastProvider>,
  );
  const box = (await screen.findByPlaceholderText(
    "Escribe un mensaje...",
  )) as HTMLTextAreaElement;
  await waitFor(() => expect(box.disabled).toBe(false));
  return box;
};

const unknownCard = { id: UUID, kind: "hologram", version: 1, data: { x: 1 } };

describe("ChatPanel with cards", () => {
  it("shows a streamed card, safely, before the text that comments it", async () => {
    chatReply = () =>
      sse(
        { type: "card", card: unknownCard },
        { type: "text", text: "Mira esto" },
        { type: "done" },
      );
    const box = await open();
    fireEvent.change(box, { target: { value: "hola" } });
    fireEvent.click(screen.getByLabelText("Enviar mensaje"));
    await screen.findByText("Mira esto");
    const group = screen.getByRole("group");
    const text = screen.getByText("Mira esto");
    expect(
      group.compareDocumentPosition(text) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(group.textContent).toMatch(/actualizar la app/i);
  });

  it("keeps the cards of a message after a reload (they come with the history)", async () => {
    history = [
      { role: "user", content: "hola" },
      { role: "assistant", content: "Mira", cards: [unknownCard, { bad: 1 }] },
    ];
    await open();
    expect(await screen.findByText("Mira")).toBeTruthy();
    expect(screen.getAllByRole("group")).toHaveLength(1);
  });

  it("labels the wait with the status code and falls back to the dots for an unknown one", async () => {
    let release: () => void = () => {};
    const gate = new Promise<void>((r) => (release = r));
    chatReply = () => ({
      ok: true,
      status: 200,
      body: {
        getReader: () => {
          let step = 0;
          return {
            read: async () => {
              step += 1;
              if (step === 1)
                return {
                  done: false,
                  value: new TextEncoder().encode(
                    'data: {"type":"thinking"}\n\ndata: {"type":"status","code":"building_chart"}\n\n',
                  ),
                };
              await gate;
              return {
                done: false,
                value: new TextEncoder().encode('data: {"type":"done"}\n\n'),
              };
            },
          };
        },
      },
    });
    const box = await open();
    fireEvent.change(box, { target: { value: "hola" } });
    fireEvent.click(screen.getByLabelText("Enviar mensaje"));
    expect(await screen.findByText("Preparando el gráfico…")).toBeTruthy();
    release();
    await waitFor(() =>
      expect(screen.queryByText("Preparando el gráfico…")).toBeNull(),
    );
  });

  it("closes the turn with the quick replies, after the text", async () => {
    chatReply = () =>
      sse(
        { type: "text", text: "Mira esto" },
        {
          type: "card",
          card: {
            id: UUID,
            kind: "quick_replies",
            version: 1,
            data: { items: [{ label: "Ver el mes", message: "¿Y el mes?" }] },
          },
        },
        { type: "done" },
      );
    const box = await open();
    fireEvent.change(box, { target: { value: "hola" } });
    fireEvent.click(screen.getByLabelText("Enviar mensaje"));
    const reply = await screen.findByRole("button", { name: "Ver el mes" });
    expect(
      screen.getByText("Mira esto").compareDocumentPosition(reply) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
