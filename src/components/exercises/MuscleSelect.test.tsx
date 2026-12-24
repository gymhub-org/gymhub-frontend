import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import MuscleSelect from "./MuscleSelect";
import { StaticI18nProvider } from "../../i18n/I18nContext";

const muscles = [
  { id: "m1", name: "pecho" },
  { id: "m2", name: "espalda" },
] as never[];

const show = (value: string, onChange = vi.fn(), placeholder?: string) => {
  render(
    <StaticI18nProvider locale="es">
      <MuscleSelect
        muscles={muscles}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </StaticI18nProvider>,
  );
  return onChange;
};

describe("MuscleSelect", () => {
  it("shows the placeholder, then picks a muscle and closes", () => {
    const onChange = show("", vi.fn(), "Elige");
    fireEvent.click(screen.getByRole("button", { name: /Elige/ }));
    fireEvent.click(screen.getByRole("button", { name: "Espalda" }));
    expect(onChange).toHaveBeenCalledWith("m2");
  });

  it("shows the selected muscle name on the trigger", () => {
    show("m1");
    expect(screen.getByRole("button", { name: /Pecho/ })).toBeTruthy();
  });
});

describe("MuscleSelect names", () => {
  const localized = [
    { id: "m1", name: "pecho", display_name: "chest" },
    { id: "m2", name: "espalda", display_name: "back" },
  ] as never[];

  it("lists and shows the muscle in the UI language, not the stored name", () => {
    render(
      <StaticI18nProvider locale="en">
        <MuscleSelect muscles={localized} value="m1" onChange={vi.fn()} />
      </StaticI18nProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Chest/ }));
    screen.getByRole("button", { name: "Back" });
    expect(screen.queryByText("pecho")).toBeNull();
    expect(screen.queryByText("espalda")).toBeNull();
  });
});
