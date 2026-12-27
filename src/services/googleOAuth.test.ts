import { afterEach, describe, expect, it, vi } from "vitest";
import { CALENDAR_SCOPES, requestGoogleCode } from "./googleOAuth";

vi.mock("../config", () => ({ config: { googleClientId: "client-1" } }));

const scripts = () =>
  document.querySelectorAll<HTMLScriptElement>(
    "script[src='https://accounts.google.com/gsi/client']",
  );

/** Installs a fake Google Identity Services that answers with `answer`. */
const installGis = (answer: (options: any) => void) => {
  const initCodeClient = vi.fn((options: any) => ({
    requestCode: () => answer(options),
  }));
  (window as any).google = { accounts: { oauth2: { initCodeClient } } };
  return initCodeClient;
};

afterEach(() => {
  delete (window as any).google;
  scripts().forEach((s) => s.remove());
});

describe("requestGoogleCode", () => {
  it("loads the Google script only when a code is requested", async () => {
    expect(scripts()).toHaveLength(0);
    const request = requestGoogleCode({ scope: "openid email profile" });
    expect(scripts()).toHaveLength(1);

    installGis((options) => options.callback({ code: "abc", scope: "openid" }));
    scripts()[0].dispatchEvent(new Event("load"));

    await expect(request).resolves.toEqual({ code: "abc", scope: "openid" });
  });

  it("opens the popup synchronously when the script is already there", () => {
    const answer = vi.fn();
    const init = installGis(answer);
    void requestGoogleCode({ scope: "openid", loginHint: "ana@example.com" });
    // Same tick as the click: browsers block popups opened later.
    expect(answer).toHaveBeenCalled();
    expect(init.mock.calls[0][0]).toMatchObject({
      client_id: "client-1",
      scope: "openid",
      include_granted_scopes: true,
      login_hint: "ana@example.com",
    });
  });

  it("reports why Google did not answer with a code", async () => {
    installGis((options) =>
      options.error_callback({ type: "popup_failed_to_open" }),
    );
    await expect(requestGoogleCode({ scope: "openid" })).rejects.toMatchObject({
      reason: "popup_failed_to_open",
    });
  });

  it("can load the script again after it failed", async () => {
    const first = requestGoogleCode({ scope: "openid" });
    scripts()[0].dispatchEvent(new Event("error"));
    await expect(first).rejects.toMatchObject({ reason: "script_failed" });
    expect(scripts()).toHaveLength(0);

    void requestGoogleCode({ scope: "openid" });
    expect(scripts()).toHaveLength(1);
  });

  it("asks for events and the calendar list, not for full Calendar access", () => {
    expect(CALENDAR_SCOPES.split(" ")).toEqual([
      "https://www.googleapis.com/auth/calendar.events",
      "https://www.googleapis.com/auth/calendar.calendarlist.readonly",
      "https://www.googleapis.com/auth/calendar.app.created",
    ]);
  });
});
