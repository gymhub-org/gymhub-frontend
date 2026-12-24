import { translateEs, type MessageKey, type Translate } from "../i18n";

/**
 * Maps the reason codes the backend sends to `/health-error?reason=<CODE>`
 * to message keys. The raw reason is never rendered: unknown or malformed
 * values fall back to a generic message.
 */
export const HEALTH_ERROR_KEYS: Record<string, MessageKey> = {
  ACCESS_DENIED: "healthError.ACCESS_DENIED",
  SCOPES_MISSING: "healthError.SCOPES_MISSING",
  GOOGLE_HEALTH_ACCOUNT_NOT_LINKED:
    "healthError.GOOGLE_HEALTH_ACCOUNT_NOT_LINKED",
  GOOGLE_HEALTH_REAUTH_REQUIRED: "healthError.GOOGLE_HEALTH_REAUTH_REQUIRED",
  GOOGLE_HEALTH_SCOPE_MISSING: "healthError.GOOGLE_HEALTH_SCOPE_MISSING",
  GOOGLE_HEALTH_API_DISABLED: "healthError.GOOGLE_HEALTH_API_DISABLED",
  GOOGLE_HEALTH_RATE_LIMITED: "healthError.GOOGLE_HEALTH_RATE_LIMITED",
  GOOGLE_HEALTH_UNAVAILABLE: "healthError.GOOGLE_HEALTH_UNAVAILABLE",
  GOOGLE_HEALTH_REJECTED: "healthError.GOOGLE_HEALTH_REJECTED",
  GOOGLE_HEALTH_RESPONSE_INVALID: "healthError.GOOGLE_HEALTH_RESPONSE_INVALID",
};

export const HEALTH_ERROR_FALLBACK_KEY: MessageKey = "healthError.fallback";

export function healthErrorMessage(
  reason: string | null,
  t: Translate = translateEs,
): string {
  if (reason && Object.hasOwn(HEALTH_ERROR_KEYS, reason)) {
    return t(HEALTH_ERROR_KEYS[reason]);
  }
  return t(HEALTH_ERROR_FALLBACK_KEY);
}
