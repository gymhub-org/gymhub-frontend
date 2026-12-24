import { translateEs } from "../i18n";
import { describe, expect, it } from "vitest";
import {
  HEALTH_ERROR_FALLBACK_KEY,
  HEALTH_ERROR_KEYS,
  healthErrorMessage,
} from "./healthReasons";

describe("healthErrorMessage", () => {
  it("has a message for every documented reason code", () => {
    for (const code of [
      "ACCESS_DENIED",
      "SCOPES_MISSING",
      "GOOGLE_HEALTH_ACCOUNT_NOT_LINKED",
      "GOOGLE_HEALTH_REAUTH_REQUIRED",
      "GOOGLE_HEALTH_SCOPE_MISSING",
      "GOOGLE_HEALTH_API_DISABLED",
      "GOOGLE_HEALTH_RATE_LIMITED",
      "GOOGLE_HEALTH_UNAVAILABLE",
      "GOOGLE_HEALTH_REJECTED",
      "GOOGLE_HEALTH_RESPONSE_INVALID",
    ]) {
      expect(healthErrorMessage(code, translateEs)).toBe(
        translateEs(HEALTH_ERROR_KEYS[code]),
      );
    }
  });

  it("falls back for unknown, missing or hostile reasons without echoing them", () => {
    for (const reason of [
      null,
      "",
      "WHATEVER",
      "<img src=x onerror=alert(1)>",
      "toString",
    ]) {
      expect(healthErrorMessage(reason, translateEs)).toBe(
        translateEs(HEALTH_ERROR_FALLBACK_KEY),
      );
    }
  });
});
