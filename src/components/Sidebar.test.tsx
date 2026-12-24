import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Sidebar from "./Sidebar";
import { AuthProvider } from "../context/AuthContext";
import { StaticI18nProvider } from "../i18n/I18nContext";
import type { Locale } from "../services/auth";

const renderSidebar = (locale: Locale) =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <StaticI18nProvider locale={locale}>
          <Sidebar isOpen={false} onClose={() => {}} />
        </StaticI18nProvider>
      </AuthProvider>
    </MemoryRouter>,
  );

describe("Sidebar navigation language", () => {
  it("shows the Spanish labels", () => {
    renderSidebar("es");
    for (const label of [
      "Análisis",
      "Calendario",
      "Historial",
      "Ejercicios",
      "Salud",
    ])
      expect(
        screen.getByRole("link", { name: new RegExp(label) }),
      ).toBeTruthy();
  });

  it("shows the English labels", () => {
    renderSidebar("en");
    for (const label of [
      "Analytics",
      "Calendar",
      "History",
      "Exercises",
      "Health",
    ])
      expect(
        screen.getByRole("link", { name: new RegExp(label) }),
      ).toBeTruthy();
    expect(screen.queryByRole("link", { name: /Historial/ })).toBeNull();
  });
});
