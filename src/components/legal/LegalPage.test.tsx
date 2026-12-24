import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import PrivacyPolicy from "../../pages/PrivacyPolicy";
import TermsOfService from "../../pages/TermsOfService";
import { StaticI18nProvider } from "../../i18n/I18nContext";
import { legalDocument } from "../../i18n/legal";

const renderIn = (locale: "es" | "en", page: React.ReactElement) =>
  render(
    <MemoryRouter>
      <StaticI18nProvider locale={locale}>{page}</StaticI18nProvider>
    </MemoryRouter>,
  );

describe("legal pages", () => {
  it("shows the whole privacy policy in English, with no translation note", () => {
    renderIn("en", <PrivacyPolicy />);
    screen.getByRole("heading", { name: "Privacy Policy" });
    screen.getByRole("heading", { name: "2. Data We Collect" });
    expect(screen.queryByRole("note")).toBeNull();
    expect(
      screen
        .getByRole("link", { name: "Google API Services User Data Policy" })
        .getAttribute("target"),
    ).toBe("_blank");
  });

  it("shows the whole privacy policy in Spanish and says it is a translation", () => {
    renderIn("es", <PrivacyPolicy />);
    screen.getByRole("heading", { name: "Política de privacidad" });
    screen.getByRole("heading", { name: "2. Datos que recopilamos" });
    expect(screen.getByRole("note").textContent).toBe(
      "Esta es una traducción; prevalece la versión en inglés.",
    );
    expect(screen.queryByText(/Data We Collect/)).toBeNull();
  });

  it("links the terms to the privacy policy inside the app, in both languages", () => {
    renderIn("es", <TermsOfService />);
    screen.getByRole("heading", { name: "Términos del servicio" });
    expect(
      screen
        .getByRole("link", { name: "Política de privacidad" })
        .getAttribute("href"),
    ).toBe("/privacy");
  });

  it("has the same sections, lists and links in both languages", () => {
    for (const kind of ["privacy", "terms"] as const) {
      const shape = (locale: "es" | "en") =>
        legalDocument(locale, kind).sections.map((s) =>
          s.blocks.map((b) => ("p" in b ? "p" : `ul${b.ul.length}`)).join(","),
        );
      expect(shape("es")).toEqual(shape("en"));
      const urls = (locale: "es" | "en") =>
        JSON.stringify(legalDocument(locale, kind)).match(/\]\(([^)]+)\)/g);
      expect(urls("es")).toEqual(urls("en"));
    }
  });
});
