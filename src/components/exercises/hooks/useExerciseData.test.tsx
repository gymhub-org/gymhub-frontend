import { describe, expect, it } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { StaticI18nProvider } from "../../../i18n/I18nContext";
import { ToastProvider } from "../../../context/ToastContext";
import { installFakeHttp } from "../../../test/fakeHttp";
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
