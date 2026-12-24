import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import LanguageSection from "./LanguageSection";
import { AuthProvider } from "../../context/AuthContext";
import { ToastProvider, useToast } from "../../context/ToastContext";
import { installFakeHttp } from "../../test/fakeHttp";
import type { Locale, User } from "../../services/auth";

// The app renders toasts in the layout; tests render them here.
const Toasts = () => {
  const { toasts } = useToast();
  return (
    <ul>
      {toasts.map((t) => (
        <li key={t.id}>{t.message}</li>
      ))}
    </ul>
  );
};

let restore = () => {};
afterEach(() => restore());

const user = (locale: Locale | null): User => ({
  id: "u1",
  email: "ana@example.com",
  name: "Ana",
  is_root: 0,
  has_calendar: false,
  health_connected: false,
  health_reconnect_required: false,
  locale,
});

function setup(opts: { locale: Locale | null; putFails?: boolean }) {
  let stored = opts.locale;
  const http = installFakeHttp((req) => {
    if (req.url === "/auth/refresh" || req.url === "/auth/me") {
      const body = user(stored);
      return {
        status: 200,
        data:
          req.url === "/auth/me"
            ? body
            : { access_token: "t", token_type: "bearer", user: body },
      };
    }
    if (req.url === "/users/me/locale") {
      if (opts.putFails) return { status: 500 };
      stored = (req.body as { locale: Locale }).locale;
      return { status: 200, data: { locale: stored } };
    }
    return { status: 200, data: [] };
  });
  restore = http.restore;
  render(
    <AuthProvider>
      <ToastProvider>
        <LanguageSection />
        <Toasts />
      </ToastProvider>
    </AuthProvider>,
  );
  return http;
}

describe("LanguageSection", () => {
  it("saves the chosen language and reads it back from the profile", async () => {
    const http = setup({ locale: "es" });
    const select = (await screen.findByLabelText(
      "Idioma",
    )) as HTMLSelectElement;
    await waitFor(() => expect(select.value).toBe("es"));

    fireEvent.change(select, { target: { value: "en" } });

    await screen.findByText("Idioma actualizado");
    const put = http.requests.find((r) => r.method === "put");
    expect(put?.url).toBe("/users/me/locale");
    expect(put?.body).toEqual({ locale: "en" });
    await waitFor(() => expect(select.value).toBe("en"));
  });

  it("asks to choose a language while none is stored", async () => {
    setup({ locale: null });
    const select = (await screen.findByLabelText(
      "Idioma",
    )) as HTMLSelectElement;
    expect(select.value).toBe("");
    expect(screen.getByText("Elegir idioma")).toBeTruthy();
  });

  it("keeps the stored language and reports an error when saving fails", async () => {
    setup({ locale: "es", putFails: true });
    const select = (await screen.findByLabelText(
      "Idioma",
    )) as HTMLSelectElement;
    await waitFor(() => expect(select.value).toBe("es"));
    fireEvent.change(select, { target: { value: "en" } });
    await screen.findByText("Error al guardar el idioma");
    await waitFor(() => expect(select.value).toBe("es"));
  });
});
