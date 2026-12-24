import { describe, expect, it } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { installFakeHttp } from "../../../test/fakeHttp";
import { useHealthData } from "./useHealthData";

describe("useHealthData initial state", () => {
  it("is loading on the very first render when there is data to load", async () => {
    const { restore } = installFakeHttp(() => ({ status: 500 }));
    const { result } = renderHook(() => useHealthData(true));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.error).toBe(true), {
      timeout: 5000,
    });
    restore();
  });

  it("is not loading when there is no health data to fetch", () => {
    const { restore } = installFakeHttp(() => ({ status: 404 }));
    const { result } = renderHook(() => useHealthData(false));
    expect(result.current.loading).toBe(false);
    restore();
  });
});
