import type { Locale } from "./auth";

/**
 * The language of the UI as the HTTP client sees it. The i18n provider keeps it
 * in step with the active language so every request carries `Accept-Language`,
 * including the pre-auth ones (login) that have no user profile yet.
 */
let current: Locale = "es";

export const getApiLocale = (): Locale => current;

export const setApiLocale = (locale: Locale): void => {
  current = locale;
};
