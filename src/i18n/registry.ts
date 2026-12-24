import type { LocaleDefinition } from "./defineLocale";

/** The language every missing text and unknown code falls back to. */
export const FALLBACK_LOCALE = "es";

/**
 * Every file in `./locales/` is a language. Adding one needs no other change:
 * the selector, the formatters, the browser detection and the validation all
 * read from here.
 */
const modules = import.meta.glob<{ default: LocaleDefinition }>(
  "./locales/*.ts",
  { eager: true },
);

const definitions = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => a.code.localeCompare(b.code));

const byCode = new Map(definitions.map((d) => [d.code, d]));

/** Language code, e.g. `es`. Any folder file's `code`, so not a closed union. */
export type Locale = string;

/** All discovered languages, sorted by code. */
export const LOCALE_DEFINITIONS: readonly LocaleDefinition[] = definitions;

export const LOCALES: readonly Locale[] = definitions.map((d) => d.code);

export const isLocale = (value: unknown): value is Locale =>
  typeof value === "string" && byCode.has(value);

/** The definition for `code`, or the fallback language's when unknown. */
export const getLocale = (code: string): LocaleDefinition =>
  byCode.get(code) ?? (byCode.get(FALLBACK_LOCALE) as LocaleDefinition);
