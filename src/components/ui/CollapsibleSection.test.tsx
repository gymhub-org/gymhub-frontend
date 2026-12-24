import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import CollapsibleSection from "./CollapsibleSection";

describe("CollapsibleSection", () => {
  it("is closed by default and toggles its content", () => {
    render(
      <CollapsibleSection title="Rejected (2)">
        <p>hidden row</p>
      </CollapsibleSection>,
    );
    const toggle = screen.getByRole("button", { name: "Rejected (2)" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("hidden row")).toBeNull();

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    screen.getByText("hidden row");
  });

  it("can start open", () => {
    render(
      <CollapsibleSection title="Approved" defaultOpen>
        <p>visible row</p>
      </CollapsibleSection>,
    );
    screen.getByText("visible row");
  });
});
