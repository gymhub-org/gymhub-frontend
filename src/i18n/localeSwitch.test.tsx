import { afterEach, describe, expect, it } from "vitest";
import { act, render, renderHook, waitFor } from "@testing-library/react";
import React, { useState } from "react";
import { StaticI18nProvider } from "./I18nContext";
import { ToastProvider } from "../context/ToastContext";
import { AuthProvider } from "../context/AuthContext";
import { installFakeHttp } from "../test/fakeHttp";
import type { Locale } from "../services/auth";
import RequestExerciseCTA from "../components/exercises/RequestExerciseCTA";
import { useGoogleCalendars } from "../components/settings/hooks/useGoogleCalendars";

let restore = () => {};
afterEach(() => restore());

let setLocaleFromTest: (l: Locale) => void = () => {};
const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocale] = useState<Locale>("es");
  setLocaleFromTest = setLocale;
  return (
    <AuthProvider>
      <StaticI18nProvider locale={locale}>
        <ToastProvider>{children}</ToastProvider>
      </StaticI18nProvider>
    </AuthProvider>
  );
};

describe("screens that stay mounted when the language changes", () => {
  it("RequestExerciseCTA refetches the muscle names", async () => {
    const http = installFakeHttp(() => ({ status: 200, data: [] }));
    restore = http.restore;
    render(
      <Wrapper>
        <RequestExerciseCTA />
      </Wrapper>,
    );
    await waitFor(() =>
      expect(http.requests.filter((r) => r.url === "/muscles")).toHaveLength(1),
    );

    act(() => setLocaleFromTest("en"));

    await waitFor(() =>
      expect(http.requests.filter((r) => r.url === "/muscles")).toHaveLength(2),
    );
  });

  it("useGoogleCalendars shows its error in the current language", async () => {
    const http = installFakeHttp(() => ({ status: 400, data: {} }));
    restore = http.restore;
    const { result } = renderHook(() => useGoogleCalendars(), {
      wrapper: Wrapper,
    });
    await waitFor(() => expect(result.current.error).toBeTruthy(), {
      timeout: 8000,
    });
    const spanish = result.current.error;

    act(() => setLocaleFromTest("en"));

    await waitFor(() => expect(result.current.error).not.toBe(spanish));
  }, 15000);
});
