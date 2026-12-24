import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { StaticI18nProvider } from "../../i18n/I18nContext";
import ErrorState from "./ErrorState";

const show = (ui: React.ReactElement) =>
  render(<StaticI18nProvider locale="en">{ui}</StaticI18nProvider>);

describe("ErrorState", () => {
  it("card: shows the title and retries on demand", () => {
    const onRetry = vi.fn();
    show(<ErrorState title="Boom" onRetry={onRetry} />);
    screen.getByText("Boom");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("inline: is a one-line alert with the same retry", () => {
    const onRetry = vi.fn();
    show(<ErrorState variant="inline" title="Partial" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("Partial");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("card: disables retry while retrying", () => {
    show(<ErrorState onRetry={() => {}} retrying />);
    expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(
      true,
    );
  });
});
