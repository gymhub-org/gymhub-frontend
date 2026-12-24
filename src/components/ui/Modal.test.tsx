import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import Modal from "./Modal";

const Demo: React.FC<{
  onClose: () => void;
  onInnerClose?: () => void;
  showInner?: boolean;
}> = ({ onClose, onInnerClose = () => {}, showInner = false }) => (
  <div>
    <button>opener</button>
    <Modal onClose={onClose} labelledBy="t1" panelClassName="p">
      <h2 id="t1">Day</h2>
      <button>first</button>
      <button>last</button>
    </Modal>
    {showInner && (
      <Modal
        onClose={onInnerClose}
        layer="stacked"
        ariaLabel="Sheet"
        panelClassName="p"
      >
        <button>inner</button>
      </Modal>
    )}
  </div>
);

describe("Modal", () => {
  it("is a named, modal dialog and focuses its first control", () => {
    render(<Demo onClose={() => {}} />);
    const dialog = screen.getByRole("dialog", { name: "Day" });
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(document.activeElement).toBe(screen.getByText("first"));
  });

  it("closes on Escape and on a backdrop click", () => {
    const onClose = vi.fn();
    render(<Demo onClose={onClose} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(document.querySelector(".backdrop-blur-sm")!);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("keeps Tab inside the dialog, wrapping both ways", () => {
    render(<Demo onClose={() => {}} />);
    screen.getByText("last").focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(screen.getByText("first"));
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(screen.getByText("last"));
  });

  it("only the topmost of stacked dialogs reacts to Escape", () => {
    const outer = vi.fn();
    const inner = vi.fn();
    render(<Demo onClose={outer} onInnerClose={inner} showInner />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
  });

  it("returns the focus to what had it before opening", () => {
    const { rerender } = render(<button>opener</button>);
    screen.getByText("opener").focus();
    rerender(
      <>
        <button>opener</button>
        <Modal onClose={() => {}} ariaLabel="x" panelClassName="p">
          <button>in</button>
        </Modal>
      </>,
    );
    expect(document.activeElement).toBe(screen.getByText("in"));
    rerender(<button>opener</button>);
    expect(document.activeElement).toBe(screen.getByText("opener"));
  });
});
