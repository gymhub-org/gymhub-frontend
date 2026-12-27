import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ChatPanel from "./ChatPanel";
import { ToastProvider } from "../../context/ToastContext";
import ToastContainer from "../ui/ToastContainer";
import { setToken } from "../../services/tokenStore";

// These cases are about the panel itself: the assistant is already allowed.
vi.mock("../consent/useConsents", () => ({
  useConsents: () => ({
    load: { state: "ready", consents: [] },
    isGranted: () => true,
    reload: () => {},
  }),
}));

// The AI service is reached with fetch: that is the network boundary.
type Json = unknown;
const json = (status: number, body: Json) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

let chatReply = () => json(200, {});
let memoryPostReply = () => json(200, {});
let historyBody: unknown[] = [];
let historyDeleteReply = () => json(200, {});
let memoryBody: unknown[] = [];
let memoryDeleteReply = () => json(200, {});
const calls: { url: string; method: string; body?: string }[] = [];

beforeEach(() => {
  // jsdom does not implement scrollIntoView
  Element.prototype.scrollIntoView = () => {};
  setToken("tok");
  calls.length = 0;
  historyBody = [];
  historyDeleteReply = () => json(200, {});
  memoryBody = [];
  memoryDeleteReply = () => json(200, {});
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      const method = init?.method ?? "GET";
      calls.push({ url, method, body: init?.body as string | undefined });
      if (url.endsWith("/health")) return json(200, {});
      if (url.endsWith("/chat/history") && method === "DELETE")
        return historyDeleteReply();
      if (url.endsWith("/chat/history")) return json(200, historyBody);
      if (url.endsWith("/chat/usage"))
        return json(200, {
          used: 0,
          limit: 50,
          reset_at: null,
          is_root: false,
        });
      if (url.endsWith("/chat/memory") && method === "GET")
        return json(200, memoryBody);
      if (url.includes("/chat/memory/") && method === "DELETE")
        return memoryDeleteReply();
      if (url.endsWith("/chat/memory") && method === "POST")
        return memoryPostReply();
      if (url.endsWith("/chat") && method === "POST") return chatReply();
      return json(404, {});
    }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  setToken(null);
});

const renderPanel = async () => {
  render(
    <ToastProvider>
      <ChatPanel open onClose={() => {}} />
      <ToastContainer />
    </ToastProvider>,
  );
  const box = (await screen.findByPlaceholderText(
    "Escribe un mensaje...",
  )) as HTMLTextAreaElement;
  await waitFor(() => expect(box.disabled).toBe(false));
  return box;
};
const type = (box: HTMLTextAreaElement, text: string) =>
  fireEvent.change(box, { target: { value: text } });
const sendButton = () =>
  screen.getByLabelText("Enviar mensaje") as HTMLButtonElement;

describe("chat message length limit", () => {
  it("declares a 4000-character limit on the textarea", async () => {
    const box = await renderPanel();
    expect(box.maxLength).toBe(4000);
  });

  it("accepts 4000 characters and does not insert the 4001st", async () => {
    const box = await renderPanel();
    type(box, "a".repeat(4000));
    expect(box.value).toHaveLength(4000);
    type(box, "a".repeat(4001));
    expect(box.value).toHaveLength(4000);
  });

  it("shows the counter only from 3600 characters", async () => {
    const box = await renderPanel();
    type(box, "a".repeat(3599));
    expect(screen.queryByText(/\/4000/)).toBeNull();
    type(box, "a".repeat(3600));
    expect(screen.getByText("3600/4000")).toBeTruthy();
    type(box, "a".repeat(4000));
    expect(screen.getByText("4000/4000")).toBeTruthy();
  });

  it("disables send for an empty or whitespace-only message", async () => {
    const box = await renderPanel();
    expect(sendButton().disabled).toBe(true);
    type(box, "   \n  ");
    expect(sendButton().disabled).toBe(true);
    type(box, " hola ");
    expect(sendButton().disabled).toBe(false);
  });
});

describe("chat 422 from the server", () => {
  it("shows the server detail and keeps the typed text in the input", async () => {
    chatReply = () =>
      json(422, { detail: "El mensaje supera los 4000 caracteres" });
    const box = await renderPanel();
    type(box, "mensaje largo");
    fireEvent.click(sendButton());

    await screen.findByText("El mensaje supera los 4000 caracteres");
    expect(box.value).toBe("mensaje largo");
    // the rejected message is not left in the conversation
    expect(
      screen.queryAllByText("mensaje largo").filter((el) => el !== box),
    ).toHaveLength(0);
  });

  it("shows the messages of a FastAPI validation-error list", async () => {
    chatReply = () =>
      json(422, {
        detail: [
          {
            loc: ["body", "message"],
            msg: "String should have at least 1 character",
          },
        ],
      });
    const box = await renderPanel();
    type(box, "x");
    fireEvent.click(sendButton());

    await screen.findByText("String should have at least 1 character");
    expect(box.value).toBe("x");
  });
});

describe("chat memory form limits", () => {
  const openForm = async () => {
    await renderPanel();
    fireEvent.click(screen.getByLabelText("Memoria del asistente"));
    fireEvent.click(await screen.findByText("Añadir"));
    return {
      key: screen.getByPlaceholderText(/Clave/) as HTMLInputElement,
      value: screen.getByPlaceholderText(/Valor/) as HTMLInputElement,
    };
  };

  it("limits key to 100 and value to 500 characters", async () => {
    const { key, value } = await openForm();
    expect(key.maxLength).toBe(100);
    expect(value.maxLength).toBe(500);
    fireEvent.change(key, { target: { value: "k".repeat(101) } });
    fireEvent.change(value, { target: { value: "v".repeat(501) } });
    expect(key.value).toHaveLength(100);
    expect(value.value).toHaveLength(500);
  });

  it("shows the server detail and keeps the form when saving is rejected", async () => {
    memoryPostReply = () => json(422, { detail: "Valor demasiado largo" });
    const { key, value } = await openForm();
    fireEvent.change(key, { target: { value: "objetivo" } });
    fireEvent.change(value, { target: { value: "ganar masa" } });
    fireEvent.click(screen.getByText("Guardar"));

    await screen.findByText("Valor demasiado largo");
    expect(key.value).toBe("objetivo");
    expect(value.value).toBe("ganar masa");
  });
});

describe("destructive chat actions", () => {
  const withHistory = () => {
    historyBody = [{ role: "user", content: "mensaje viejo" }];
  };

  it("asks first, deletes on the backend and only then clears the view", async () => {
    withHistory();
    await renderPanel();
    await screen.findByText("mensaje viejo");
    fireEvent.click(screen.getByLabelText("Borrar historial"));
    expect(calls.some((c) => c.method === "DELETE")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() => expect(screen.queryByText("mensaje viejo")).toBeNull());
    expect(
      calls.some(
        (c) => c.method === "DELETE" && c.url.endsWith("/chat/history"),
      ),
    ).toBe(true);
  });

  it("keeps the history and tells the user when the backend refuses", async () => {
    withHistory();
    historyDeleteReply = () => json(500, {});
    await renderPanel();
    await screen.findByText("mensaje viejo");
    fireEvent.click(screen.getByLabelText("Borrar historial"));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await screen.findByText("No se pudo borrar el historial");
    screen.getByText("mensaje viejo");
  });

  it("keeps a memory and tells the user when deleting it fails", async () => {
    memoryBody = [{ id: "m1", key: "objetivo", value: "fuerza" }];
    memoryDeleteReply = () => json(500, {});
    await renderPanel();
    fireEvent.click(screen.getByLabelText("Memoria del asistente"));
    fireEvent.click(await screen.findByLabelText("Borrar recuerdo: objetivo"));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await screen.findByText("No se pudo borrar el recuerdo");
    screen.getByText("fuerza");
  });
});
