import { describe, expect, it } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { StaticI18nProvider } from "../../../i18n/I18nContext";
import { installFakeHttp } from "../../../test/fakeHttp";
import { useAnalyticsData } from "./useAnalyticsData";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <StaticI18nProvider locale="es">{children}</StaticI18nProvider>
);

const freq = [{ date: "2026-01-01", count: 3 }];

describe("useAnalyticsData partial failures", () => {
  it("flags only the failed section and clears its stale data on the next load", async () => {
    let frequencyFails = false;
    const { restore } = installFakeHttp((req) => {
      if (req.url === "/analytics/workout-frequency")
        return frequencyFails ? { status: 500 } : { status: 200, data: freq };
      return { status: 200, data: req.url === "/analytics/summary" ? {} : [] };
    });
    const { result } = renderHook(() => useAnalyticsData("30"), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.freqData).toEqual(freq);
    expect(result.current.failed.size).toBe(0);

    frequencyFails = true;
    act(() => result.current.reload());
    await waitFor(
      () => expect(result.current.failed.has("frequency")).toBe(true),
      {
        timeout: 8000,
      },
    );
    await waitFor(() => expect(result.current.loading).toBe(false), {
      timeout: 8000,
    });
    expect(result.current.freqData).toEqual([]);
    expect([...result.current.failed]).toEqual(["frequency"]);
    expect(result.current.error).toBe(false);
    restore();
  }, 20000);
});

describe("useAnalyticsData per-section loading", () => {
  const lift = {
    exercise_id: "e1",
    exercise_name: "press banca",
    exercise_display_name: "bench press",
    muscle_name: "pecho",
    muscle_display_name: "chest",
    max_value: 80,
    measurement: "kg",
    date: "2026-01-01",
  };

  it("shows each section as soon as its own request answers", async () => {
    let releaseVolume!: () => void;
    const volumeGate = new Promise<void>((r) => (releaseVolume = r));
    const { restore } = installFakeHttp(async (req) => {
      if (req.url === "/analytics/volume-trend") await volumeGate;
      return { status: 200, data: req.url === "/analytics/summary" ? {} : [] };
    });
    const { result } = renderHook(() => useAnalyticsData("30"), { wrapper });

    await waitFor(() =>
      expect(result.current.loadingSections.has("summary")).toBe(false),
    );
    // The slow section keeps its skeleton; the others are already done.
    expect(result.current.loadingSections.has("volume")).toBe(true);
    expect(result.current.loadingSections.has("frequency")).toBe(false);
    expect(result.current.loading).toBe(true);

    releaseVolume();
    await waitFor(() => expect(result.current.loading).toBe(false));
    restore();
  });

  it("feeds the weight dropdown from the user's records, not the catalog", async () => {
    const http = installFakeHttp((req) => ({
      status: 200,
      data:
        req.url === "/analytics/max-lifts"
          ? [lift]
          : req.url === "/analytics/summary"
            ? {}
            : [],
    }));
    const { result } = renderHook(() => useAnalyticsData("30"), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(http.requests.some((r) => r.url === "/exercises")).toBe(false);
    expect(result.current.exercises).toHaveLength(1);
    expect(result.current.exercises[0]).toMatchObject({
      id: "e1",
      display_name: "bench press",
      muscle: { display_name: "chest" },
    });
    http.restore();
  });

  it("changing the period reloads the charts and the picker options with the period", async () => {
    const http = installFakeHttp((req) => ({
      status: 200,
      data: req.url === "/analytics/summary" ? {} : [],
    }));
    const { result, rerender } = renderHook(
      ({ days }) => useAnalyticsData(days),
      { wrapper, initialProps: { days: "30" } },
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    const liftCalls = () =>
      http.requests.filter((r) => r.url === "/analytics/max-lifts").length;
    expect(liftCalls()).toBe(1);

    rerender({ days: "90" });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(liftCalls()).toBe(2);
    const periods = http.requests
      .filter((r) => r.url === "/analytics/max-lifts")
      .map((r) => r.params?.days);
    expect(periods).toEqual([30, 90]);
    expect(
      http.requests.filter((r) => r.url === "/analytics/summary"),
    ).toHaveLength(2);
    http.restore();
  });

  it("is an error only when every section fails", async () => {
    const { restore } = installFakeHttp(() => ({ status: 500 }));
    const { result } = renderHook(() => useAnalyticsData("30"), { wrapper });
    await waitFor(() => expect(result.current.error).toBe(true), {
      timeout: 15000,
    });
    restore();
  }, 20000);
});
