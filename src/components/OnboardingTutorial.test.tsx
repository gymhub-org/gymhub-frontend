import { afterEach, describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { StaticI18nProvider } from "../i18n/I18nContext";
import OnboardingTutorial from "./OnboardingTutorial";

afterEach(() => localStorage.clear());

describe("OnboardingTutorial layout", () => {
  it("centres the card with a flex wrapper, not a half-screen offset", () => {
    const { container } = render(
      <MemoryRouter>
        <StaticI18nProvider locale="es">
          <OnboardingTutorial />
        </StaticI18nProvider>
      </MemoryRouter>,
    );
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper.className).toContain("inset-x-0");
    expect(wrapper.className).toContain("justify-center");
    expect(wrapper.className).not.toContain("left-1/2");
  });
});
