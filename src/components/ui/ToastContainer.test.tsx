import { describe, expect, it } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { StaticI18nProvider } from "../../i18n/I18nContext";
import { ToastProvider, useToast } from "../../context/ToastContext";
import ToastContainer from "./ToastContainer";

const Fire: React.FC = () => {
  const { addToast } = useToast();
  return <button onClick={() => addToast("Guardado", "success")}>fire</button>;
};

describe("ToastContainer", () => {
  it("announces toasts politely, sits above the chat button and can be dismissed by name", async () => {
    render(
      <StaticI18nProvider locale="es">
        <ToastProvider>
          <Fire />
          <ToastContainer />
        </ToastProvider>
      </StaticI18nProvider>,
    );
    await act(async () => screen.getByText("fire").click());
    const region = screen.getByRole("status");
    expect(region.getAttribute("aria-live")).toBe("polite");
    expect(region.className).toContain("bottom-24");
    screen.getByText("Guardado");
    screen.getByRole("button", { name: "Cerrar" });
  });
});
