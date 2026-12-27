import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import UnreadLines from "./UnreadLines";

describe("UnreadLines", () => {
  it("lists each line with its session, and can be closed", () => {
    const onClose = vi.fn();
    render(
      <UnreadLines
        lines={[{ title: "Pecho", date: "2026-12-20", line: "Press ??" }]}
        onClose={onClose}
      />,
    );
    screen.getByText("Press ??");
    screen.getByText(/Pecho/);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("shows nothing when every line was read", () => {
    render(<UnreadLines lines={[]} onClose={vi.fn()} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
