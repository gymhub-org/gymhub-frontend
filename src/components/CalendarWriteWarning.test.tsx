import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import CalendarWriteWarning from "./CalendarWriteWarning";
import { reportCalendarWriteFailed } from "../services/calendarWrite";

describe("CalendarWriteWarning", () => {
  it("stays until the retry works", async () => {
    render(<CalendarWriteWarning />);
    expect(screen.queryByRole("alert")).toBeNull();
    const retry = vi.fn().mockResolvedValueOnce(false).mockResolvedValue(true);
    act(() => reportCalendarWriteFailed(retry));
    const button = () => screen.getByRole("button", { name: "Reintentar" });
    await act(async () => void fireEvent.click(button()));
    screen.getByRole("alert");
    await act(async () => void fireEvent.click(button()));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(retry).toHaveBeenCalledTimes(2);
  });
});
