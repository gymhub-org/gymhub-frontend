import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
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
const json = (status: number, body: unknown) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

type Role = "normal" | "root";
type Usage = "available" | "limit_reached" | "unavailable";

// Shapes of gymhub-ai `GET /chat/usage` (ai-server/chat.py): `is_root` is a
// boolean and `limit` is null for root users.
const usageReply = (role: Role, usage: Usage) => {
  if (usage === "unavailable") return json(500, {});
  const root = role === "root";
  const limit = root ? null : 50;
  const used = usage === "limit_reached" ? 50 : 3;
  return json(200, {
    used,
    limit,
    is_root: root,
    reset_at:
      usage === "limit_reached"
        ? new Date(Date.now() + 3600_000).toISOString()
        : null,
  });
};

let currentUsage: () => ReturnType<typeof json> = () => json(500, {});

beforeEach(() => {
  Element.prototype.scrollIntoView = () => {};
  setToken("tok");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url.endsWith("/health")) return json(200, {});
      if (url.endsWith("/chat/history")) return json(200, []);
      if (url.endsWith("/chat/usage")) return currentUsage();
      if (url.endsWith("/chat/memory")) return json(200, []);
      return json(404, {});
    }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  setToken(null);
});

const CASES: [Role, Usage][] = [
  ["normal", "available"],
  ["normal", "limit_reached"],
  ["normal", "unavailable"],
  ["root", "available"],
  ["root", "limit_reached"],
  ["root", "unavailable"],
];

describe.each(CASES)("ChatPanel as %s with usage %s", (role, usage) => {
  it("shows the right counter and blocks the input only when it should", async () => {
    currentUsage = () => usageReply(role, usage);
    render(
      <ToastProvider>
        <ChatPanel open onClose={() => {}} />
        <ToastContainer />
      </ToastProvider>,
    );

    const box = (await screen.findByPlaceholderText(
      /Escribe un mensaje|Límite/,
    )) as HTMLTextAreaElement;

    if (usage === "unavailable") {
      await screen.findByText("Asistente de fitness");
      expect(screen.queryByText("Sin límite")).toBeNull();
      await waitFor(() => expect(box.disabled).toBe(false));
      return;
    }

    if (role === "root") {
      await screen.findByText("Sin límite");
      expect(screen.queryByText(/\/50/)).toBeNull();
      expect(screen.queryByText("Límite alcanzado")).toBeNull();
      await waitFor(() => expect(box.disabled).toBe(false));
      return;
    }

    expect(screen.queryByText("Sin límite")).toBeNull();
    if (usage === "available") {
      await screen.findByText(/3\/50/);
      await waitFor(() => expect(box.disabled).toBe(false));
    } else {
      await screen.findByText("Límite alcanzado");
      expect((await screen.findAllByText(/50\/50/)).length).toBeGreaterThan(0);
      // The composer is replaced by the limit notice.
      expect(screen.queryByPlaceholderText("Escribe un mensaje...")).toBeNull();
    }
  });
});
