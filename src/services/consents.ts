import axios from "axios";
import api from "./api";

export type ConsentPurpose = "health_sync" | "ai_chat" | "ai_health_data";

export const CONSENT_PURPOSES: ConsentPurpose[] = [
  "health_sync",
  "ai_chat",
  "ai_health_data",
];

/**
 * Version of the text each form shows. Raise it together with the text: the
 * server rejects (422) a version that is not the current one.
 */
const CONSENT_TEXT_VERSION: Record<ConsentPurpose, string> = {
  health_sync: "1",
  ai_chat: "1",
  ai_health_data: "1",
};

export interface Consent {
  purpose: ConsentPurpose;
  current_version: string;
  granted: boolean;
  granted_version: string | null;
  granted_at: string | null;
  withdrawn_at: string | null;
}

const listeners = new Set<() => void>();

/** Lets every mounted view reload after a consent is granted or withdrawn. */
export function subscribeConsents(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const changed = () => listeners.forEach((listener) => listener());

export const consentService = {
  list: async (): Promise<Consent[]> => {
    const res = await api.get<{ consents: Consent[] }>("/users/me/consents");
    // An answer without the list is a failure, never "nothing granted".
    if (!Array.isArray(res.data?.consents)) throw new Error();
    return res.data.consents;
  },

  grant: async (purpose: ConsentPurpose): Promise<void> => {
    await api.put(`/users/me/consents/${purpose}`, {
      version: CONSENT_TEXT_VERSION[purpose],
    });
    changed();
  },

  withdraw: async (purpose: ConsentPurpose): Promise<void> => {
    await api.delete(`/users/me/consents/${purpose}`);
    changed();
  },
};

/** True for the API's 403 `consent_required` of that purpose. */
export function isConsentRequired(
  error: unknown,
  purpose: ConsentPurpose,
): boolean {
  if (!axios.isAxiosError(error) || error.response?.status !== 403)
    return false;
  const detail = error.response.data?.detail;
  return detail?.code === "consent_required" && detail.purpose === purpose;
}
