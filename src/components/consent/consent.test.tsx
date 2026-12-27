import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ConsentForm from "./ConsentForm";
import ConsentsSection from "../settings/ConsentsSection";
import HealthConnectionSection from "../settings/HealthConnectionSection";
import ChatPanel from "../chat/ChatPanel";
import { ToastProvider } from "../../context/ToastContext";
import { installFakeHttp, type RecordedRequest } from "../../test/fakeHttp";

vi.mock("../../context/AuthContext", async (original) => ({
  ...(await original<typeof import("../../context/AuthContext")>()),
  useAuth: () => ({ refreshUser: vi.fn() }),
}));

let restore = () => {};
afterEach(() => {
  restore();
  vi.unstubAllGlobals();
});

const PURPOSES = ["health_sync", "ai_chat", "ai_health_data"];

/** Fake consents API that remembers what was granted and withdrawn. */
function fakeConsents(initial: string[] = []) {
  const granted = new Set(initial);
  const state = (purpose: string) => ({
    purpose,
    current_version: "1",
    granted: granted.has(purpose),
    granted_version: granted.has(purpose) ? "1" : null,
    granted_at: granted.has(purpose) ? "2026-12-27T10:00:00Z" : null,
    withdrawn_at: null,
  });
  const http = installFakeHttp((req) => {
    if (req.url === "/users/me/consents")
      return { status: 200, data: { consents: PURPOSES.map(state) } };
    const purpose = req.url.split("/users/me/consents/")[1];
    if (purpose) {
      if (req.method === "put") granted.add(purpose);
      else granted.delete(purpose);
      return { status: 200, data: state(purpose) };
    }
    if (req.url === "/auth/health/status")
      return {
        status: 200,
        data: {
          provider: "google_health",
          connected: false,
          reconnect_required: false,
          has_location_scope: false,
          missing_scopes: [],
        },
      };
    if (req.url === "/auth/health")
      return { status: 200, data: { url: "#consent" } };
    return { status: 200, data: {} };
  });
  restore = http.restore;
  return http;
}

const writes = (requests: RecordedRequest[]) =>
  requests
    .filter((r) => r.method === "put" || r.method === "delete")
    .map((r) => `${r.method} ${r.url}`);

const wrap = (ui: React.ReactElement) =>
  render(<ToastProvider>{ui}</ToastProvider>);

const box = (name: RegExp) =>
  screen.getByRole("checkbox", { name }) as HTMLInputElement;
const button = (name: string) =>
  screen.getByRole("button", { name }) as HTMLButtonElement;

describe("ConsentForm for the assistant", () => {
  it("starts unticked and cannot be accepted without the age confirmation", async () => {
    const http = fakeConsents();
    const onDone = vi.fn();
    wrap(
      <ConsentForm purpose="ai_chat" onDone={onDone} onDecline={() => {}} />,
    );
    expect(box(/18 años o más/).checked).toBe(false);
    expect(box(/datos de salud/).checked).toBe(false);
    expect(button("Permitir").disabled).toBe(true);

    fireEvent.click(box(/18 años o más/));
    fireEvent.click(button("Permitir"));

    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(writes(http.requests)).toEqual(["put /users/me/consents/ai_chat"]);
    expect(http.requests[0].body).toEqual({ version: "1" });
  });

  it("also records the health data consent only when ticked", async () => {
    const http = fakeConsents();
    const onDone = vi.fn();
    wrap(
      <ConsentForm purpose="ai_chat" onDone={onDone} onDecline={() => {}} />,
    );
    fireEvent.click(box(/18 años o más/));
    fireEvent.click(box(/datos de salud/));
    fireEvent.click(button("Permitir"));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(writes(http.requests)).toEqual([
      "put /users/me/consents/ai_health_data",
      "put /users/me/consents/ai_chat",
    ]);
  });

  it("records nothing when declined", () => {
    const http = fakeConsents();
    const onDecline = vi.fn();
    wrap(
      <ConsentForm purpose="ai_chat" onDone={() => {}} onDecline={onDecline} />,
    );
    fireEvent.click(button("Ahora no"));
    expect(onDecline).toHaveBeenCalled();
    expect(http.requests).toEqual([]);
  });
});

describe("Google Health connection", () => {
  it("asks for consent before starting the Google flow", async () => {
    const http = fakeConsents();
    wrap(<HealthConnectionSection />);
    fireEvent.click(await screen.findByRole("button", { name: /Vincular/ }));
    await screen.findByRole("dialog");
    expect(http.requests.some((r) => r.url === "/auth/health")).toBe(false);

    fireEvent.click(button("Permitir"));
    await waitFor(() =>
      expect(http.requests.some((r) => r.url === "/auth/health")).toBe(true),
    );
    expect(writes(http.requests)).toEqual([
      "put /users/me/consents/health_sync",
    ]);
  });
});

describe("Consents in Settings", () => {
  it("shows each consent and withdraws one after confirming", async () => {
    const http = fakeConsents(["health_sync"]);
    wrap(<ConsentsSection />);
    fireEvent.click(await screen.findByRole("button", { name: "Retirar" }));
    fireEvent.click(button("Confirmar"));
    await waitFor(() =>
      expect(writes(http.requests)).toEqual([
        "delete /users/me/consents/health_sync",
      ]),
    );
    await waitFor(() =>
      expect(screen.getAllByRole("button", { name: "Permitir" })).toHaveLength(
        3,
      ),
    );
  });

  it("offers a retry when the consents cannot be loaded", async () => {
    const http = installFakeHttp(() => ({ status: 500 }));
    restore = http.restore;
    wrap(<ConsentsSection />);
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(button("Reintentar")).toBeTruthy();
  });
});

describe("Assistant panel", () => {
  it("does not reach the assistant's data without consent", async () => {
    Element.prototype.scrollIntoView = () => {};
    const fetched: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        fetched.push(url);
        return { ok: true, status: 200, json: async () => [] };
      }),
    );
    fakeConsents();
    wrap(<ChatPanel open onClose={() => {}} />);
    await screen.findByRole("checkbox", { name: /18 años o más/ });
    expect(fetched.filter((url) => !url.endsWith("/health"))).toEqual([]);
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).disabled).toBe(
      true,
    );
  });
});
