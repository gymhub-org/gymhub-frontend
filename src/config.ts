/**
 * Runtime configuration.
 *
 * Values come from `window.__ENV__` (written by `public/env.js`, rendered at container start in
 * production) and fall back to the Vite build-time variables so `npm run dev` keeps working.
 * Only public values belong here: everything in this module is visible to the browser.
 */

export interface RuntimeEnv {
  BACKEND_URL?: string;
  /** @deprecated Use BACKEND_URL. */
  API_URL?: string;
  AI_URL?: string;
  GOOGLE_CLIENT_ID?: string;
}

declare global {
  interface Window {
    __ENV__?: RuntimeEnv;
  }
}

export interface AppConfig {
  apiUrl: string;
  aiUrl: string;
  googleClientId: string;
}

const DEFAULT_API_URL = "http://localhost:8000";
const DEFAULT_AI_URL = "http://localhost:8001";

const pick = (...candidates: Array<string | undefined>): string =>
  candidates
    .find((value) => typeof value === "string" && value.trim() !== "")
    ?.trim() ?? "";

const stripTrailingSlash = (url: string): string => url.replace(/\/+$/, "");

export function resolveConfig(
  runtime: RuntimeEnv | undefined = typeof window === "undefined"
    ? undefined
    : window.__ENV__,
  buildTime: Record<string, string | undefined> = import.meta.env,
): AppConfig {
  return {
    apiUrl: stripTrailingSlash(
      pick(
        runtime?.BACKEND_URL,
        runtime?.API_URL,
        buildTime.VITE_BACKEND_URL,
        buildTime.VITE_API_URL,
        DEFAULT_API_URL,
      ),
    ),
    aiUrl: stripTrailingSlash(
      pick(runtime?.AI_URL, buildTime.VITE_AI_URL, DEFAULT_AI_URL),
    ),
    googleClientId: pick(
      runtime?.GOOGLE_CLIENT_ID,
      buildTime.VITE_GOOGLE_CLIENT_ID,
    ),
  };
}

export const config: AppConfig = resolveConfig();
