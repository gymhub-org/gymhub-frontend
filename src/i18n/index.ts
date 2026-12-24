import { en } from "./en";
import { es, type MessageKey } from "./es";
import type { Locale } from "../services/auth";

export type { MessageKey };

export const FALLBACK_LOCALE: Locale = "es";

const bundles: Record<Locale, Partial<Record<MessageKey, string>>> = {
  es,
  en,
};

export const isLocale = (value: unknown): value is Locale =>
  value === "es" || value === "en";

/** The locale to render with: the profile's when supported, else Spanish. */
export const resolveLocale = (value: unknown): Locale =>
  isLocale(value) ? value : FALLBACK_LOCALE;

/**
 * The language for screens with no profile (login, legal pages): the browser's
 * first supported language, Spanish for es*, English for anything else.
 */
export const detectBrowserLocale = (
  languages: readonly string[] | undefined = typeof navigator === "undefined"
    ? undefined
    : navigator.languages?.length
      ? navigator.languages
      : [navigator.language],
): Locale => {
  const first = languages?.find(Boolean)?.toLowerCase();
  if (!first) return FALLBACK_LOCALE;
  return first.startsWith("es") ? "es" : "en";
};

export type Vars = Record<string, string | number>;

/** Signature of `useT().t`, for plain functions that need to translate. */
export type Translate = (key: MessageKey, vars?: Vars) => string;

/**
 * Looks `key` up in the locale's bundle, then in the Spanish one, then returns
 * the key itself so a missing translation is visible instead of blank.
 * `{name}` placeholders are replaced from `vars`.
 */
export function translate(locale: Locale, key: MessageKey, vars?: Vars) {
  const template: string = bundles[locale][key] ?? es[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in vars ? String(vars[name]) : whole,
  );
}

/** Spanish translator: the default for plain functions called without a `t`. */
export const translateEs: Translate = (key, vars) => translate("es", key, vars);
