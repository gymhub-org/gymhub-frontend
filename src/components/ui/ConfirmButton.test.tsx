import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StaticI18nProvider } from "../../i18n/I18nContext";
import ConfirmButton from "./ConfirmButton";

const setup = (onConfirm: () => void | boolean | Promise<void | boolean>) =>
  render(
    <StaticI18nProvider locale="en">
      <ConfirmButton message="Sure?" onConfirm={onConfirm} triggerClassName="">
        Unlink
      </ConfirmButton>
    </StaticI18nProvider>,
  );

describe("ConfirmButton", () => {
  it("needs a second press and runs nothing on cancel", () => {
    const onConfirm = vi.fn();
    setup(onConfirm);
    fireEvent.click(screen.getByText("Unlink"));
    screen.getByText("Sure?");
    fireEvent.click(screen.getByText("Cancel"));
    expect(onConfirm).not.toHaveBeenCalled();
    screen.getByText("Unlink");
  });

  it("runs the action on confirm and goes back to the trigger", async () => {
    const onConfirm = vi.fn();
    setup(onConfirm);
    fireEvent.click(screen.getByText("Unlink"));
    fireEvent.click(screen.getByText("Confirm"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await waitFor(() => screen.getByText("Unlink"));
  });

  it("keeps the question open when the action resolves false", async () => {
    const onConfirm = vi.fn().mockResolvedValue(false);
    setup(onConfirm);
    fireEvent.click(screen.getByText("Unlink"));
    fireEvent.click(screen.getByText("Confirm"));
    await waitFor(() => expect(onConfirm).toHaveBeenCalled());
    screen.getByText("Sure?");
  });
});
