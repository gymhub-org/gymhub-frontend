import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import WelcomeConsent from "./WelcomeConsent";
import ConsentsSection from "../settings/ConsentsSection";
import VideoPreview from "../VideoPreview";
import { ToastProvider } from "../../context/ToastContext";
import { installFakeHttp } from "../../test/fakeHttp";

vi.mock("../../context/AuthContext", () => ({
  useAuth: () => ({ user: { id: "u1" } }),
}));

let restore = () => {};
beforeEach(() => localStorage.clear());
afterEach(() => restore());

function backend(decidedAt: string | null = null) {
  const http = installFakeHttp((req) => {
    if (req.url !== "/users/me/consents") return { status: 200, data: {} };
    return {
      status: 200,
      data: {
        consents: ["health_sync", "ai_chat", "ai_health_data"].map(
          (purpose) => ({
            purpose,
            current_version: "1",
            granted: false,
            granted_version: null,
            granted_at: null,
            withdrawn_at: decidedAt,
          }),
        ),
      },
    };
  });
  restore = http.restore;
  return {
    http,
    puts: () =>
      http.requests.filter((r) => r.method === "put").map((r) => r.url),
  };
}

const wrap = (ui: React.ReactElement) =>
  render(<ToastProvider>{ui}</ToastProvider>);
const box = (name: RegExp) =>
  screen.getByRole("checkbox", { name }) as HTMLInputElement;
const next = () => screen.getByRole("button", { name: "Continuar" });
const video = <VideoPreview videoId="abc" number={1} title="Video" />;

describe("WelcomeConsent", () => {
  it("holds back what comes after until the screen is closed", async () => {
    backend();
    wrap(<WelcomeConsent after={<p>tutorial</p>} />);
    await screen.findByRole("button", { name: "Continuar" });
    expect(screen.queryByText("tutorial")).toBeNull();
    fireEvent.click(next());
    expect(await screen.findByText("tutorial")).toBeTruthy();
  });

  it("asks everything once, nothing ticked, and accepts nothing by default", async () => {
    const { puts } = backend();
    const view = wrap(<WelcomeConsent />);
    await screen.findByRole("dialog");
    for (const checkbox of screen.getAllByRole("checkbox"))
      expect((checkbox as HTMLInputElement).checked).toBe(false);
    fireEvent.click(next());
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(puts()).toEqual([]);

    view.unmount();
    wrap(<WelcomeConsent />);
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("grants only what is ticked, and the assistant needs the age", async () => {
    const { puts } = backend();
    wrap(<WelcomeConsent />);
    await screen.findByRole("dialog");
    expect(box(/Datos de salud en el asistente/).disabled).toBe(true);
    fireEvent.click(box(/Asistente de IA/));
    expect((next() as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(box(/18 años/));
    fireEvent.click(next());
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(puts()).toEqual(["/users/me/consents/ai_chat"]);
  });

  it("is not shown to someone who already decided", async () => {
    backend("2026-12-01T00:00:00Z");
    wrap(<WelcomeConsent />);
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("lets videos load without a click once accepted, until withdrawn", async () => {
    backend();
    const view = wrap(<WelcomeConsent />);
    await screen.findByRole("dialog");
    fireEvent.click(box(/YouTube/));
    fireEvent.click(next());
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    view.unmount();

    wrap(
      <>
        {video}
        <ConsentsSection />
      </>,
    );
    const src = document.querySelector("iframe")!.getAttribute("src")!;
    expect(src).toContain("youtube-nocookie.com/embed/abc");
    expect(src).not.toContain("autoplay");

    fireEvent.click(
      await screen.findByRole("button", { name: "Retirar los videos" }),
    );
    await waitFor(() => expect(document.querySelector("iframe")).toBeNull());
  });
});
