import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import MemoryProposal from "./MemoryProposal";
import { saveMemoryItem } from "../../services/chat";

vi.mock("../../services/chat", () => ({ saveMemoryItem: vi.fn() }));
afterEach(() => vi.clearAllMocks());

const memory = { key: "lesion", value: "rodilla izquierda" };
const open = () => {
  const onDone = vi.fn();
  render(<MemoryProposal memory={memory} onDone={onDone} />);
  return onDone;
};

describe("MemoryProposal", () => {
  it("stores the fact only when accepted", async () => {
    vi.mocked(saveMemoryItem).mockResolvedValue(undefined as never);
    const onDone = open();
    expect(saveMemoryItem).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Recordar" }));
    await waitFor(() => expect(onDone).toHaveBeenCalledWith(true));
    expect(saveMemoryItem).toHaveBeenCalledWith("lesion", "rodilla izquierda");
  });

  it("calls nothing when rejected", () => {
    const onDone = open();
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    expect(onDone).toHaveBeenCalledWith(false);
    expect(saveMemoryItem).not.toHaveBeenCalled();
  });

  it("keeps the proposal and says so when saving fails", async () => {
    vi.mocked(saveMemoryItem).mockRejectedValue(new Error("down"));
    const onDone = open();
    fireEvent.click(screen.getByRole("button", { name: "Recordar" }));
    await screen.findByRole("alert");
    expect(onDone).not.toHaveBeenCalled();
  });
});
