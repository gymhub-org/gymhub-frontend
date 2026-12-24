import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StaticI18nProvider } from "../../i18n/I18nContext";
import { ToastProvider } from "../../context/ToastContext";
import { workoutService } from "../../services/workout";
import DataResetPanel from "./DataResetPanel";

const setup = () =>
  render(
    <StaticI18nProvider locale="en">
      <ToastProvider>
        <DataResetPanel />
      </ToastProvider>
    </StaticI18nProvider>,
  );

describe("DataResetPanel", () => {
  afterEach(() => vi.restoreAllMocks());

  it("calls nothing until the reformat is confirmed", async () => {
    const reformat = vi
      .spyOn(workoutService, "reformatAll")
      .mockResolvedValue({ updated: 3, failed: 0 } as never);
    setup();

    fireEvent.click(screen.getByText("Reformat calendar"));
    screen.getByText(/rewrites the description of all your events/);
    expect(reformat).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText("Cancel"));
    expect(reformat).not.toHaveBeenCalled();
    screen.getByText("Reformat calendar");

    fireEvent.click(screen.getByText("Reformat calendar"));
    fireEvent.click(screen.getByText("Confirm"));
    await waitFor(() => expect(reformat).toHaveBeenCalledTimes(1));
    await waitFor(() => screen.getByText("Reformat calendar"));
  });

  it("goes back to the trigger when the reformat fails", async () => {
    const reformat = vi
      .spyOn(workoutService, "reformatAll")
      .mockRejectedValue(new Error("boom"));
    setup();

    fireEvent.click(screen.getByText("Reformat calendar"));
    fireEvent.click(screen.getByText("Confirm"));
    await waitFor(() => expect(reformat).toHaveBeenCalledTimes(1));
    await waitFor(() => screen.getByText("Reformat calendar"));
  });
});
