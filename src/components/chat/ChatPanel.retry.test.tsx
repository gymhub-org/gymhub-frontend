import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import MessageList from "./MessageList";

const base = {
  messages: [{ role: "user" as const, content: "Hola" }],
  loadingHistory: false,
  aiReady: true,
  aiWaking: false,
  aiFailed: false,
  aiElapsed: 0,
  onRetryWakeup: vi.fn(),
  onExample: vi.fn(),
  streaming: false,
  thinking: false,
  status: null,
  streamCards: [],
  streamingContent: "",
  proposals: [],
  onProposalDone: vi.fn(),
};

describe("MessageList", () => {
  it("offers to send the last message again after an error", () => {
    const onRetry = vi.fn();
    render(<MessageList {...base} errorMessage="Falló" onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("opens links of an answer in a new tab, safely", () => {
    render(
      <MessageList
        {...base}
        messages={[{ role: "assistant", content: "[guía](https://x.test)" }]}
        errorMessage={null}
      />,
    );
    const link = screen.getByRole("link", { name: "guía" });
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("greets the person by their first name", () => {
    render(
      <MessageList
        {...base}
        messages={[]}
        errorMessage={null}
        userName="Ada Lovelace"
      />,
    );
    screen.getByText("Hola, Ada");
  });
});
