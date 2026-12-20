import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { HealthError, HealthSuccess } from "./HealthResult";

const renderAt = (ui: React.ReactElement, url: string) =>
  render(<MemoryRouter initialEntries={[url]}>{ui}</MemoryRouter>);

describe("health result pages", () => {
  it("shows a human message for a known reason", () => {
    renderAt(<HealthError />, "/health-error?reason=ACCESS_DENIED");
    expect(screen.getByRole("alert").textContent).toContain(
      "Cancelaste la autorización",
    );
  });

  it("never renders an unknown or hostile reason", () => {
    const hostile = "<img src=x onerror=alert(1)>";
    const { container } = renderAt(
      <HealthError />,
      `/health-error?reason=${encodeURIComponent(hostile)}`,
    );
    expect(container.innerHTML).not.toContain("onerror");
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("alert").textContent).toContain(
      "No se pudo conectar Google Health",
    );
  });

  it("links the success page to the health dashboard", () => {
    renderAt(<HealthSuccess />, "/health-success");
    expect(screen.getByRole("link").getAttribute("href")).toBe("/salud");
  });
});
