import type { MessageKey } from "./locales/es";
import es from "./locales/es";
import {
  FALLBACK_LOCALE,
  getLocale,
  isLocale,
  LOCALES,
  type Locale,
} from "./registry";

export type { MessageKey, Locale };
export { FALLBACK_LOCALE, isLocale };

/** The locale to render with: the profile's when supported, else Spanish. */
export const resolveLocale = (value: unknown): Locale =>
  isLocale(value) ? value : FALLBACK_LOCALE;

/**
 * The language for screens with no profile (login, legal pages): the first of
 * the browser's languages that the app supports (`tr-TR` matches `tr`), English
 * when none does, Spanish when the browser reports nothing.
 */
export const detectBrowserLocale = (
  languages: readonly string[] | undefined = typeof navigator === "undefined"
    ? undefined
    : navigator.languages?.length
      ? navigator.languages
      : [navigator.language],
): Locale => {
  const preferred = languages?.filter(Boolean) ?? [];
  if (preferred.length === 0) return FALLBACK_LOCALE;
  for (const language of preferred) {
    const primary = language.toLowerCase().split("-")[0];
    const match = LOCALES.find((code) => code === primary);
    if (match) return match;
  }
  return isLocale("en") ? "en" : FALLBACK_LOCALE;
};

export type Vars = Record<string, string | number>;

/** Signature of `useT().t`, for plain functions that need to translate. */
export type Translate = (key: MessageKey, vars?: Vars) => string;

/**
 * Looks `key` up in the locale's messages, then in the Spanish one, then returns
 * the key itself so a missing translation is visible instead of blank.
 * `{name}` placeholders are replaced from `vars`.
 */
export function translate(locale: Locale, key: MessageKey, vars?: Vars) {
  const template: string =
    getLocale(locale).messages[key] ?? es.messages[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in vars ? String(vars[name]) : whole,
  );
}

/** Spanish translator: the default for plain functions called without a `t`. */
export const translateEs: Translate = (key, vars) => translate("es", key, vars);
