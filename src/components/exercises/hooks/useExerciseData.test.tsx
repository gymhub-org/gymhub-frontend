import { describe, expect, it } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { StaticI18nProvider } from "../../../i18n/I18nContext";
import { ToastProvider } from "../../../context/ToastContext";
import { installFakeHttp } from "../../../test/fakeHttp";
import { exerciseService } from "../../../services/exercise";
import { useExerciseData } from "./useExerciseData";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <StaticI18nProvider locale="es">
    <ToastProvider>{children}</ToastProvider>
  </StaticI18nProvider>
);

const exercise = { id: "e1", name: "press banca", muscle_id: "m1" };

describe("useExerciseData", () => {
  it("still lists the exercises when the personal records fail", async () => {
    const { restore } = installFakeHttp((req) =>
      req.url === "/exercises"
        ? { status: 200, data: [exercise] }
        : { status: 500 },
    );
    const { result } = renderHook(() => useExerciseData(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false), {
      timeout: 8000,
    });
    expect(result.current.error).toBe(false);
    expect(result.current.exercises).toHaveLength(1);
    expect(result.current.prsMap).toEqual({});
    restore();
  }, 15000);

  it("is an error when the exercise catalog itself fails", async () => {
    const { restore } = installFakeHttp((req) =>
      req.url === "/exercises" ? { status: 500 } : { status: 200, data: [] },
    );
    const { result } = renderHook(() => useExerciseData(), { wrapper });
    await waitFor(() => expect(result.current.error).toBe(true), {
      timeout: 8000,
    });
    restore();
  }, 15000);
});

describe("useExerciseData caching", () => {
  const catalog = [{ id: "e1", name: "press banca", muscle_id: "m1" }];

  it("serves a revisit from the cache without asking the server again", async () => {
    const http = installFakeHttp((req) =>
      req.url === "/exercises"
        ? { status: 200, data: catalog }
        : { status: 200, data: [] },
    );
    const first = renderHook(() => useExerciseData(), { wrapper });
    await waitFor(() => expect(first.result.current.loading).toBe(false));
    first.unmount();
    const before = http.requests.length;

    const second = renderHook(() => useExerciseData(), { wrapper });
    expect(second.result.current.loading).toBe(false);
    expect(second.result.current.exercises).toHaveLength(1);
    expect(http.requests.length).toBe(before);
    http.restore();
  });

  it("does not refetch when the tab becomes visible again", async () => {
    const http = installFakeHttp(() => ({ status: 200, data: catalog }));
    const { result } = renderHook(() => useExerciseData(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    const before = http.requests.length;

    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new Event("focus"));
    await new Promise((r) => setTimeout(r, 30));
    expect(http.requests.length).toBe(before);
    http.restore();
  });

  it("keeps one cache entry per language", async () => {
    const http = installFakeHttp((req) => ({
      status: 200,
      data: req.url === "/exercises" ? catalog : [],
    }));
    const inLocale = (locale: "es" | "en") =>
      renderHook(() => useExerciseData(), {
        wrapper: ({ children }: { children: React.ReactNode }) => (
          <StaticI18nProvider locale={locale}>
            <ToastProvider>{children}</ToastProvider>
          </StaticI18nProvider>
        ),
      });
    const es = inLocale("es");
    await waitFor(() => expect(es.result.current.loading).toBe(false));
    const en = inLocale("en");
    // A different language is a different entry: it loads, it does not reuse es.
    expect(en.result.current.loading).toBe(true);
    await waitFor(() => expect(en.result.current.loading).toBe(false));
    http.restore();
  });

  it("refetches the catalog after a write invalidates it", async () => {
    const http = installFakeHttp((req) => {
      if (req.url === "/exercises/standardize")
        return { status: 200, data: { message: "ok" } };
      return { status: 200, data: req.url === "/exercises" ? catalog : [] };
    });
    const { result } = renderHook(() => useExerciseData(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    const catalogCalls = () =>
      http.requests.filter((r) => r.url === "/exercises").length;
    expect(catalogCalls()).toBe(1);

    await exerciseService.standardize({
      standard_name: "x",
      exercise_ids_to_merge: ["e1"],
      muscle_id: "m1",
    });
    await waitFor(() => expect(catalogCalls()).toBe(2));
    http.restore();
  });
});
