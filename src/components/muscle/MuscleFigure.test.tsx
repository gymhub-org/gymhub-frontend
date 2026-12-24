import { describe, expect, it } from "vitest";
import { fireEvent, render as rtlRender, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { StaticI18nProvider } from "../../i18n/I18nContext";
import MuscleFigure from "./MuscleFigure";
import {
  FIGURE_MUSCLES,
  FIGURE_PARTS,
  PRIMARY_STYLE,
  SECONDARY_STYLE,
  buildFigureData,
} from "./muscleFigureMap";

// The figure texts are asserted in English.
const render = (ui: ReactElement) =>
  rtlRender(<StaticI18nProvider locale="en">{ui}</StaticI18nProvider>);

describe("buildFigureData", () => {
  it.each(FIGURE_MUSCLES)("%s maps to its library slugs as primary", (m) => {
    const data = buildFigureData([m], []);
    expect(data.map((d) => d.slug).sort()).toEqual([...FIGURE_PARTS[m]].sort());
    expect(data.every((d) => d.styles === PRIMARY_STYLE)).toBe(true);
  });

  it.each(FIGURE_MUSCLES)("%s maps to its library slugs as secondary", (m) => {
    const data = buildFigureData([], [m]);
    expect(data.map((d) => d.slug).sort()).toEqual([...FIGURE_PARTS[m]].sort());
    expect(data.every((d) => d.styles === SECONDARY_STYLE)).toBe(true);
  });

  it("pins the agreed slugs", () => {
    expect(FIGURE_PARTS).toEqual({
      chest: ["chest"],
      shoulders: ["deltoids"],
      triceps: ["triceps"],
      biceps: ["biceps"],
      back: ["trapezius", "upper-back", "lower-back"],
      abs: ["abs", "obliques"],
      glutes: ["gluteal"],
      hamstrings: ["hamstring"],
      quadriceps: ["quadriceps"],
      calves: ["calves"],
    });
  });

  it("never draws a primary group as secondary", () => {
    const data = buildFigureData(["chest"], ["chest", "triceps"]);
    expect(data.find((d) => d.slug === "chest")?.styles).toBe(PRIMARY_STYLE);
    expect(data.find((d) => d.slug === "triceps")?.styles).toBe(
      SECONDARY_STYLE,
    );
    expect(data).toHaveLength(2);
  });

  it("skips groups without a figure", () => {
    expect(buildFigureData(["cardio"], ["cardio"])).toEqual([]);
  });
});

describe("MuscleFigure", () => {
  it("states the roles in an aria-label and a visible text list", () => {
    render(
      <MuscleFigure primary={["chest"]} secondary={["triceps", "shoulders"]} />,
    );
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Primary: chest. Secondary: triceps, shoulders.",
    );
    expect(screen.getByText("Primary: chest")).toBeTruthy();
    expect(screen.getByText("Secondary: triceps, shoulders")).toBeTruthy();
  });

  it("uses the translated labels when given", () => {
    render(<MuscleFigure primary={["chest"]} labels={{ chest: "pecho" }} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Primary: pecho.",
    );
  });

  it("hides the drawing from assistive technology", () => {
    render(<MuscleFigure primary={["chest"]} />);
    const hidden = screen.getByTestId("muscle-figure").firstElementChild!;
    expect(hidden.getAttribute("aria-hidden")).toBe("true");
    expect(hidden.querySelector("svg")).not.toBeNull();
  });

  it("paints the primary and secondary parts with their styles", () => {
    const { container } = render(
      <MuscleFigure primary={["chest"]} secondary={["biceps"]} />,
    );
    const fillOf = (id: string) =>
      container.querySelector(`[id="${id}"]`)?.getAttribute("fill");
    expect(fillOf("chest")).toBe(PRIMARY_STYLE.fill);
    expect(fillOf("biceps")).toBe(SECONDARY_STYLE.fill);
  });

  it("toggles front and back with aria-pressed", () => {
    const { container } = render(
      <MuscleFigure primary={["triceps"]} secondary={["chest"]} />,
    );
    const front = screen.getByRole("button", { name: "Front" });
    const back = screen.getByRole("button", { name: "Back" });
    expect(front.getAttribute("aria-pressed")).toBe("true");
    expect(back.getAttribute("aria-pressed")).toBe("false");
    expect(container.querySelector('[id="chest"]')).not.toBeNull();

    fireEvent.click(back);
    expect(front.getAttribute("aria-pressed")).toBe("false");
    expect(back.getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelector('[id="chest"]')).toBeNull();
    expect(container.querySelector('[id="triceps"]')).not.toBeNull();
  });

  it("does not list a primary group again as secondary", () => {
    render(<MuscleFigure primary={["chest"]} secondary={["chest"]} />);
    expect(screen.queryByText(/^Secondary/)).toBeNull();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Primary: chest.",
    );
  });
});
