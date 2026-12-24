import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, renderHook, screen } from "@testing-library/react";
import { MotionConfig } from "framer-motion";
import AnimatedNumber from "./AnimatedNumber";
import Reveal from "./Reveal";
import ProgressBar from "./ProgressBar";
import { useChartAnimation } from "../../hooks/useMotion";

const withMotion =
  (reducedMotion: "always" | "never") =>
  ({ children }: { children: React.ReactNode }) => (
    <MotionConfig reducedMotion={reducedMotion}>{children}</MotionConfig>
  );

describe("AnimatedNumber", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const shown = () => screen.getByText(/\d/, { selector: "[aria-hidden]" });

  it("eases up from zero and ends on exactly the value", () => {
    render(
      <AnimatedNumber value={12580} format={(n) => `${Math.round(n)}kg`} />,
      {
        wrapper: withMotion("never"),
      },
    );
    expect(shown().textContent).toBe("0kg");
    act(() => {
      vi.advanceTimersByTime(300);
    });
    const mid = Number(shown().textContent!.replace("kg", ""));
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(12580);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(shown().textContent).toBe("12580kg");
  });

  it("always exposes the final value to assistive tech and tests", () => {
    render(<AnimatedNumber value={42} />, { wrapper: withMotion("never") });
    expect(screen.getByLabelText("42").getAttribute("data-value")).toBe("42");
  });

  it("starts from the previous value when it changes", () => {
    const { rerender } = render(<AnimatedNumber value={10} />, {
      wrapper: withMotion("never"),
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(shown().textContent).toBe("10");
    rerender(<AnimatedNumber value={20} />);
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(Number(shown().textContent)).toBeGreaterThanOrEqual(10);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(shown().textContent).toBe("20");
  });

  it("shows the value at once under reduced motion", () => {
    render(<AnimatedNumber value={77} />, { wrapper: withMotion("always") });
    expect(shown().textContent).toBe("77");
  });
});

describe("useChartAnimation", () => {
  it("animates charts normally", () => {
    const { result } = renderHook(() => useChartAnimation(), {
      wrapper: withMotion("never"),
    });
    expect(result.current.isAnimationActive).toBe(true);
    expect(result.current.animationDuration).toBeLessThanOrEqual(800);
  });

  it("turns chart animation off under reduced motion", () => {
    const { result } = renderHook(() => useChartAnimation(), {
      wrapper: withMotion("always"),
    });
    expect(result.current.isAnimationActive).toBe(false);
  });

  it("returns the same props between renders, so the chart is not re-animated", () => {
    const { result, rerender } = renderHook(() => useChartAnimation(), {
      wrapper: withMotion("never"),
    });
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});

describe("Reveal and ProgressBar", () => {
  it("keeps the content in the DOM from the first frame (never delays data)", () => {
    const { rerender } = render(
      <Reveal loading>
        <p>skeleton</p>
      </Reveal>,
      { wrapper: withMotion("never") },
    );
    screen.getByText("skeleton");
    rerender(
      <Reveal loading={false}>
        <p>content</p>
      </Reveal>,
    );
    screen.getByText("content");
  });

  it("renders a bar at its final width under reduced motion", () => {
    const { container } = render(<ProgressBar percent={40} />, {
      wrapper: withMotion("always"),
    });
    expect((container.firstChild as HTMLElement).style.width).toBe("40%");
  });
});
