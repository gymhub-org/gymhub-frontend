import type { Locale as DateFnsLocale } from "date-fns";
import type { LegalDocument, LegalKind } from "./legalTypes";
import type { MessageKey } from "./locales/es";

/**
 * Everything the app needs to support one language. Each file in
 * `src/i18n/locales/` default-exports one; the registry discovers them.
 */
export interface LocaleDefinition {
  /** Short code the backend and the profile store, e.g. `es`, `tr`. */
  code: string;
  /** The language's name in itself, shown in the language selector. */
  nativeName: string;
  /** BCP 47 tag for `Intl` and `toLocaleString`, e.g. `tr-TR`. */
  intlTag: string;
  /** The matching `date-fns/locale/*` object. */
  dateFns: DateFnsLocale;
  /** UI texts. A missing key falls back to Spanish, the reference language. */
  messages: Partial<Record<MessageKey, string>>;
  /** Privacy policy and terms. Missing: the English (authoritative) text. */
  legal?: Record<LegalKind, LegalDocument>;
}

/** Identity helper that type-checks a locale file. */
export const defineLocale = (definition: LocaleDefinition): LocaleDefinition =>
  definition;
