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
