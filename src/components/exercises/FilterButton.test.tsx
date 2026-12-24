import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import FilterButton from "./FilterButton";

describe("FilterButton", () => {
  it("shows a name with its first letter capitalized and no CSS shouting", () => {
    render(<FilterButton label="pecho" active={false} onClick={() => {}} />);
    const button = screen.getByRole("button", { name: "Pecho" });
    expect(button.className).not.toMatch(/\buppercase\b|capitalize/);
  });
});
