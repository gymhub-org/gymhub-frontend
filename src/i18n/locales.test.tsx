import { afterEach, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { translate } from "./index";
import { legalDocument } from "./legal";
import esLocale from "./locales/es";
import { FALLBACK_LOCALE, LOCALE_DEFINITIONS, LOCALES } from "./registry";
import { I18nProvider } from "./I18nContext";
import { AuthProvider } from "../context/AuthContext";
import { ToastProvider } from "../context/ToastContext";
import LanguageSection from "../components/settings/LanguageSection";
import { installFakeHttp } from "../test/fakeHttp";

const placeholders = (text: string) =>
  [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("discovered locales", () => {
  it("always includes the Spanish reference and English", () => {
    expect(LOCALES).toContain(FALLBACK_LOCALE);
    expect(LOCALES).toContain("en");
  });

  it("has unique codes and a name and Intl tag for each", () => {
    expect(new Set(LOCALES).size).toBe(LOCALES.length);
    for (const d of LOCALE_DEFINITIONS) {
      expect(d.nativeName.length).toBeGreaterThan(0);
      expect(() => new Intl.Locale(d.intlTag)).not.toThrow();
      expect(d.intlTag.toLowerCase().startsWith(d.code)).toBe(true);
    }
  });

  describe.each(LOCALE_DEFINITIONS.map((d) => [d.code, d] as const))(
    "%s",
    (_code, d) => {
      it("only translates keys that exist in Spanish", () => {
        const orphans = Object.keys(d.messages).filter(
          (k) => !(k in esLocale.messages),
        );
        expect(orphans).toEqual([]);
      });

      it("uses the same {placeholders} as Spanish", () => {
        const es = esLocale.messages as Record<string, string>;
        const mismatched = Object.entries(d.messages).filter(
          ([k, text]) =>
            JSON.stringify(placeholders(text as string)) !==
            JSON.stringify(placeholders(es[k])),
        );
        expect(mismatched.map(([k]) => k)).toEqual([]);
      });

      it("has legal texts", () => {
        for (const kind of ["privacy", "terms"] as const) {
          expect(legalDocument(d.code, kind).sections.length).toBeGreaterThan(
            0,
          );
        }
      });
    },
  );
});

describe("missing keys", () => {
  it("falls back to Spanish for a key the language lacks", () => {
    const d = LOCALE_DEFINITIONS.find((x) => x.code === "en")!;
    const key = "nav.history";
    const original = d.messages[key];
    delete d.messages[key];
    try {
      expect(translate("en", key)).toBe(esLocale.messages[key]);
    } finally {
      d.messages[key] = original;
    }
  });

  it("uses Spanish for an unknown language code", () => {
    expect(translate("xx", "nav.history")).toBe(
      esLocale.messages["nav.history"],
    );
  });
});

describe("language selector", () => {
  let restore = () => {};
  afterEach(() => restore());

  it("lists every discovered language by its native name", async () => {
    const http = installFakeHttp((req) =>
      req.url === "/auth/refresh"
        ? {
            status: 200,
            data: {
              access_token: "t",
              token_type: "bearer",
              user: {
                id: "u1",
                email: "a@example.com",
                name: "A",
                is_root: 0,
                has_calendar: false,
                health_connected: false,
                health_reconnect_required: false,
                locale: "es",
              },
            },
          }
        : { status: 200, data: [] },
    );
    restore = http.restore;
    render(
      <AuthProvider>
        <I18nProvider>
          <ToastProvider>
            <LanguageSection />
          </ToastProvider>
        </I18nProvider>
      </AuthProvider>,
    );
    const select = await screen.findByLabelText("Idioma");
    const options = within(select).getAllByRole("option");
    expect(options.map((o) => (o as HTMLOptionElement).value)).toEqual([
      ...LOCALES,
    ]);
    expect(options.map((o) => o.textContent)).toEqual(
      LOCALE_DEFINITIONS.map((d) => d.nativeName),
    );
  });
});
