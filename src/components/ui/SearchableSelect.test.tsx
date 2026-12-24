import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import SearchableSelect, { normalizeText } from "./SearchableSelect";

const options = [
  { value: "1", label: "Tríceps", hint: "Arm" },
  { value: "2", label: "Press banca", hint: "Chest" },
  { value: "3", label: "Press militar", hint: "Shoulders" },
];

const setup = (onChange = vi.fn()) => {
  render(
    <SearchableSelect
      options={options}
      value="2"
      onChange={onChange}
      label="Pick"
      searchPlaceholder="Search"
      emptyText="No results"
    />,
  );
  return onChange;
};

describe("SearchableSelect", () => {
  it("normalizes accents and case", () => {
    expect(normalizeText("Tríceps")).toBe("triceps");
  });

  it("shows the selected label and opens a listbox", () => {
    setup();
    const trigger = screen.getByRole("combobox", { name: "Pick" });
    expect(trigger.textContent).toContain("Press banca");
    fireEvent.click(trigger);
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });

  it("filters ignoring accents and reports an empty result", () => {
    setup();
    fireEvent.click(screen.getByRole("combobox"));
    const input = screen.getByRole("searchbox");
    fireEvent.change(input, { target: { value: "TRICEPS" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.change(input, { target: { value: "zzz" } });
    expect(screen.queryByRole("option")).toBeNull();
    expect(screen.getByText("No results")).toBeTruthy();
  });

  it("selects with the keyboard", () => {
    const onChange = setup();
    fireEvent.click(screen.getByRole("combobox"));
    const input = screen.getByRole("searchbox");
    fireEvent.change(input, { target: { value: "press" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("3");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("closes on Escape without changing", () => {
    const onChange = setup();
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.keyDown(screen.getByRole("searchbox"), { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });
});
