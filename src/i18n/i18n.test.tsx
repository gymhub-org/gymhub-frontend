import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { detectBrowserLocale, translate } from "./index";
import { makeFormatters } from "./format";
import enLocale from "./locales/en";
import esLocale from "./locales/es";
import { I18nProvider, useT } from "./I18nContext";
import { AuthProvider } from "../context/AuthContext";
import { ToastProvider } from "../context/ToastContext";
import LanguageSection from "../components/settings/LanguageSection";
import { installFakeHttp } from "../test/fakeHttp";
import type { User } from "../services/auth";

const en = enLocale.messages as Record<string, string>;
const es = esLocale.messages as Record<string, string>;

describe("translate", () => {
  it("returns the text of the requested language", () => {
    expect(translate("es", "nav.history")).toBe("Historial");
    expect(translate("en", "nav.history")).toBe("History");
  });

  it("falls back to Spanish when the key is missing in English", () => {
    const original = en["nav.history"];
    delete en["nav.history"];
    try {
      expect(translate("en", "nav.history")).toBe(es["nav.history"]);
    } finally {
      en["nav.history"] = original;
    }
  });

  it("shows the key itself when no bundle has it", () => {
    expect(translate("en", "no.such.key" as never)).toBe("no.such.key");
  });

  it("fills {placeholders} and keeps unknown ones visible", () => {
    expect(translate("en", "pending.approved", { name: "Fondos" })).toBe(
      '"Fondos" approved',
    );
    expect(translate("es", "pending.summary", { muscle: "pecho" })).toContain(
      "{sets}",
    );
  });

  it("has an English text for every Spanish key", () => {
    const missing = Object.keys(es).filter((k) => !(k in en));
    expect(missing).toEqual([]);
  });

  it("has no English text without a Spanish key", () => {
    const orphans = Object.keys(en).filter((k) => !(k in es));
    expect(orphans).toEqual([]);
  });

  it("uses the same {placeholders} in both languages", () => {
    const names = (text: string) =>
      [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    const mismatched = Object.keys(es).filter(
      (k) =>
        k in en &&
        JSON.stringify(names(es[k as keyof typeof es])) !==
          JSON.stringify(names((en as Record<string, string>)[k])),
    );
    expect(mismatched).toEqual([]);
  });
});

let restore = () => {};
afterEach(() => restore());

const user = (locale: unknown): User =>
  ({
    id: "u1",
    email: "ana@example.com",
    name: "Ana",
    is_root: 0,
    has_calendar: false,
    health_connected: false,
    health_reconnect_required: false,
    locale,
  }) as User;

function backend(initial: unknown) {
  let stored = initial;
  const http = installFakeHttp((req) => {
    if (req.url === "/auth/refresh")
      return {
        status: 200,
        data: { access_token: "t", token_type: "bearer", user: user(stored) },
      };
    if (req.url === "/auth/me") return { status: 200, data: user(stored) };
    if (req.url === "/users/me/locale") {
      stored = (req.body as { locale: string }).locale;
      return { status: 200, data: { locale: stored } };
    }
    return { status: 200, data: [] };
  });
  restore = http.restore;
}

const Probe = () => {
  const { t, locale } = useT();
  return (
    <p data-testid="probe">
      {locale}:{t("nav.history")}
    </p>
  );
};

const renderApp = () =>
  render(
    <AuthProvider>
      <I18nProvider>
        <ToastProvider>
          <Probe />
          <LanguageSection />
        </ToastProvider>
      </I18nProvider>
    </AuthProvider>,
  );

describe("I18nProvider", () => {
  it("takes the language from the profile locale", async () => {
    backend("en");
    renderApp();
    await waitFor(() =>
      expect(screen.getByTestId("probe").textContent).toBe("en:History"),
    );
  });

  it("uses Spanish when the profile has no locale or an unsupported one", async () => {
    backend(null);
    const first = renderApp();
    await screen.findByLabelText("Idioma");
    expect(screen.getByTestId("probe").textContent).toBe("es:Historial");
    first.unmount();
    restore();

    backend("fr");
    renderApp();
    await screen.findByLabelText("Idioma");
    expect(screen.getByTestId("probe").textContent).toBe("es:Historial");
  });

  it("switches the visible text as soon as the language is changed in Settings", async () => {
    backend("es");
    renderApp();
    const select = (await screen.findByLabelText(
      "Idioma",
    )) as HTMLSelectElement;
    expect(screen.getByTestId("probe").textContent).toBe("es:Historial");

    fireEvent.change(select, { target: { value: "en" } });

    await waitFor(() =>
      expect(screen.getByTestId("probe").textContent).toBe("en:History"),
    );
    expect(screen.getByLabelText("Language")).toBeTruthy();
    expect(screen.queryByLabelText("Idioma")).toBeNull();
  });

  it("sets <html lang> to the active language and follows a switch", async () => {
    backend("es");
    renderApp();
    const select = (await screen.findByLabelText(
      "Idioma",
    )) as HTMLSelectElement;
    expect(document.documentElement.lang).toBe("es");

    fireEvent.change(select, { target: { value: "en" } });

    await waitFor(() => expect(document.documentElement.lang).toBe("en"));
  });
});

describe("detectBrowserLocale", () => {
  it("matches the primary subtag against the discovered languages", () => {
    expect(detectBrowserLocale(["es-AR", "en"])).toBe("es");
    expect(detectBrowserLocale(["es"])).toBe("es");
    expect(detectBrowserLocale(["en-GB"])).toBe("en");
    expect(detectBrowserLocale(["EN-us"])).toBe("en");
  });

  it("takes the first supported language, skipping unsupported ones", () => {
    expect(detectBrowserLocale(["fr-FR", "es"])).toBe("es");
  });

  it("uses English when no browser language is supported", () => {
    expect(detectBrowserLocale(["fr-FR", "de"])).toBe("en");
  });

  it("falls back to Spanish when the browser reports nothing", () => {
    expect(detectBrowserLocale([])).toBe("es");
  });
});

describe("I18nProvider without a session", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("follows the browser language on logged-out screens", async () => {
    vi.stubGlobal("navigator", { languages: ["en-US"], language: "en-US" });
    const http = installFakeHttp(() => ({ status: 401, data: {} }));
    restore = http.restore;
    render(
      <AuthProvider>
        <I18nProvider>
          <Probe />
        </I18nProvider>
      </AuthProvider>,
    );
    await waitFor(() =>
      expect(screen.getByTestId("probe").textContent).toBe("en:History"),
    );
    expect(document.documentElement.lang).toBe("en");
  });
});

describe("makeFormatters().lower", () => {
  it("lowercases by the language's rules", () => {
    expect(makeFormatters("tr").lower("DİYET I")).toBe("diyet ı");
    expect(makeFormatters("en").lower("DIET I")).toBe("diet i");
  });
});
