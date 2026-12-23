import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import NotConnectedState from "./NotConnectedState";

const renderState = (reconnectRequired?: boolean) =>
  render(
    <MemoryRouter>
      <NotConnectedState reconnectRequired={reconnectRequired} />
    </MemoryRouter>,
  );

describe("NotConnectedState", () => {
  it("prompts to connect when Google Health is not linked", () => {
    renderState();
    expect(screen.getByText("Google Health no conectado")).toBeTruthy();
    expect(screen.getByText("Ir a Ajustes →")).toBeTruthy();
  });

  it("prompts to reconnect when a reconnection is required", () => {
    renderState(true);
    expect(screen.getByText("Reconecta Google Health")).toBeTruthy();
    expect(screen.getByText("Reconectar en Ajustes →")).toBeTruthy();
  });
});
