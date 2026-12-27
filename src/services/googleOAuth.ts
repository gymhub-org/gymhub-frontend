/**
 * Google Identity Services, loaded only when the user starts a Google flow so that opening
 * the app sends nothing to Google.
 */
import { config } from "../config";

const GIS_SRC = "https://accounts.google.com/gsi/client";

/**
 * What GymHub does with Google Calendar: read and write events, list the calendars to
 * choose from, and create its own. Narrower than the full `auth/calendar` scope.
 */
export const CALENDAR_SCOPES = [
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/calendar.calendarlist.readonly",
  "https://www.googleapis.com/auth/calendar.app.created",
].join(" ");

export interface GoogleCode {
  code: string;
  /** Space-separated scopes the user actually granted. */
  scope: string;
}

/** `reason`: Google's error type (`popup_closed`, `access_denied`…) or `script_failed`. */
export class GoogleAuthError extends Error {
  readonly reason: string;

  constructor(reason: string) {
    super(`Google authorization failed: ${reason}`);
    this.name = "GoogleAuthError";
    this.reason = reason;
  }

  /** The user closed the popup: nothing to report. */
  get dismissed() {
    return this.reason === "popup_closed";
  }

  get popupBlocked() {
    return this.reason === "popup_failed_to_open";
  }
}

const gis = () => (window as any).google?.accounts?.oauth2;

let loading: Promise<void> | null = null;

function loadGis(): Promise<void> {
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = GIS_SRC;
    script.async = true;
    const done = (ok: boolean) => {
      loading = null;
      if (ok && gis()) return resolve();
      script.remove();
      reject(new GoogleAuthError("script_failed"));
    };
    script.addEventListener("load", () => done(true));
    script.addEventListener("error", () => done(false));
    document.head.appendChild(script);
  });
  return loading;
}

/**
 * Opens Google's consent popup and resolves with an authorization code. Call it directly
 * from a click handler: once the script is loaded the popup opens in the same tick. On the
 * first use the script has to load first; if a browser then blocks the popup
 * (`popup_failed_to_open`), the next click opens it.
 */
export function requestGoogleCode(options: {
  scope: string;
  loginHint?: string;
}): Promise<GoogleCode> {
  const open = () =>
    new Promise<GoogleCode>((resolve, reject) => {
      gis()
        .initCodeClient({
          client_id: config.googleClientId,
          scope: options.scope,
          // Keeps what was granted before, so signing in again does not drop Calendar.
          include_granted_scopes: true,
          login_hint: options.loginHint,
          ux_mode: "popup",
          callback: (response: GoogleCode & { error?: string }) =>
            response.error
              ? reject(new GoogleAuthError(response.error))
              : resolve(response),
          error_callback: (error: { type: string }) =>
            reject(new GoogleAuthError(error.type)),
        })
        .requestCode();
    });
  return gis() ? open() : loadGis().then(open);
}
