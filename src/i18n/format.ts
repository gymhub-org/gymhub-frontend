import { format, formatDistanceToNow } from "date-fns";
import { getLocale, type Locale } from "./registry";

/** The only place that picks a date-fns locale or an Intl locale tag. */

export interface Formatters {
  /** date-fns `format` in the active language (`PPP`, `MMMM yyyy`, ...). */
  date: (date: Date | number, pattern: string) => string;
  /** "hace 3 días" / "3 days ago". */
  relative: (date: Date | number) => string;
  /** Number with the active language's separators. */
  number: (value: number, options?: Intl.NumberFormatOptions) => string;
  /** Fixed number of decimals with the active language's separators. */
  decimal: (value: number, digits?: number) => string;
  /** Lowercase by the active language's rules (Turkish `İ` → `i`, `I` → `ı`). */
  lower: (text: string) => string;
  /** `Date#toLocaleDateString` in the active language. */
  shortDate: (
    date: Date | number,
    options?: Intl.DateTimeFormatOptions,
  ) => string;
}

export function makeFormatters(locale: Locale): Formatters {
  const { dateFns: dfLocale, intlTag: tag } = getLocale(locale);
  return {
    date: (date, pattern) => format(date, pattern, { locale: dfLocale }),
    relative: (date) =>
      formatDistanceToNow(date, { locale: dfLocale, addSuffix: true }),
    number: (value, options) => value.toLocaleString(tag, options),
    decimal: (value, digits = 1) =>
      value.toLocaleString(tag, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }),
    lower: (text) => text.toLocaleLowerCase(tag),
    shortDate: (date, options) =>
      new Date(date).toLocaleDateString(tag, options),
  };
}
