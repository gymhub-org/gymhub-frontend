import React, { createContext, useCallback, useContext, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import type { Locale } from "../services/auth";
import { setApiLocale } from "../services/localeStore";
import {
  FALLBACK_LOCALE,
  resolveLocale,
  translate,
  type MessageKey,
  type Vars,
} from "./index";
import { makeFormatters, type Formatters } from "./format";

interface I18n extends Formatters {
  locale: Locale;
  t: (key: MessageKey, vars?: Vars) => string;
}

const make = (locale: Locale): I18n => ({
  ...makeFormatters(locale),
  locale,
  t: (key, vars) => translate(locale, key, vars),
});

// Without a provider (isolated components, tests) everything renders in Spanish.
const I18nContext = createContext<I18n>(make(FALLBACK_LOCALE));

/**
 * Provides the active language: the user's profile `locale` (so changing it in
 * Settings switches the UI right away), Spanish when none is chosen.
 */
export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const active = resolveLocale(user?.locale);
  // Set while rendering (not in an effect): children fetch in their own effects,
  // which run before this component's, and must already send the right language.
  setApiLocale(active);
  const t = useCallback<I18n["t"]>(
    (key, vars) => translate(active, key, vars),
    [active],
  );
  const value = useMemo(
    () => ({ ...makeFormatters(active), locale: active, t }),
    [active, t],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

/** Forces a language without an auth context (tests, previews). */
export const StaticI18nProvider: React.FC<{
  children: React.ReactNode;
  locale: Locale;
}> = ({ children, locale }) => (
  <I18nContext.Provider value={make(locale)}>{children}</I18nContext.Provider>
);

export const useT = (): I18n => useContext(I18nContext);
