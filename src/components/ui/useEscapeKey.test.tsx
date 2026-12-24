import { describe, expect, it, vi } from "vitest";
import { fireEvent, renderHook } from "@testing-library/react";
import { useEscapeKey } from "./useEscapeKey";

describe("useEscapeKey", () => {
  it("calls back on Escape only while active", () => {
    const onEscape = vi.fn();
    const { rerender } = renderHook(({ on }) => useEscapeKey(on, onEscape), {
      initialProps: { on: false },
    });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onEscape).not.toHaveBeenCalled();
    rerender({ on: true });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onEscape).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: "Enter" });
    expect(onEscape).toHaveBeenCalledTimes(1);
  });
});
