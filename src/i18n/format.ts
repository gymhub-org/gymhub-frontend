import { format, formatDistanceToNow } from "date-fns";
import { enUS, es } from "date-fns/locale";
import type { Locale as DateFnsLocale } from "date-fns";
import type { Locale } from "../services/auth";

/** The only place that picks a date-fns locale or an Intl locale tag. */
const DATE_FNS_LOCALES: Record<Locale, DateFnsLocale> = { es, en: enUS };
const INTL_TAGS: Record<Locale, string> = { es: "es-ES", en: "en-US" };

export interface Formatters {
  /** date-fns `format` in the active language (`PPP`, `MMMM yyyy`, ...). */
  date: (date: Date | number, pattern: string) => string;
  /** "hace 3 días" / "3 days ago". */
  relative: (date: Date | number) => string;
  /** Number with the active language's separators. */
  number: (value: number, options?: Intl.NumberFormatOptions) => string;
  /** `Date#toLocaleDateString` in the active language. */
  shortDate: (
    date: Date | number,
    options?: Intl.DateTimeFormatOptions,
  ) => string;
}

export function makeFormatters(locale: Locale): Formatters {
  const dfLocale = DATE_FNS_LOCALES[locale];
  const tag = INTL_TAGS[locale];
  return {
    date: (date, pattern) => format(date, pattern, { locale: dfLocale }),
    relative: (date) =>
      formatDistanceToNow(date, { locale: dfLocale, addSuffix: true }),
    number: (value, options) => value.toLocaleString(tag, options),
    shortDate: (date, options) =>
      new Date(date).toLocaleDateString(tag, options),
  };
}
