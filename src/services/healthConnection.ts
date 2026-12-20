import api from "./api";

export interface HealthConnectionStatus {
  provider: string;
  connected: boolean;
  reconnect_required: boolean;
  has_location_scope: boolean;
  missing_scopes: string[];
}

export const healthConnectionService = {
  getStatus: async (): Promise<HealthConnectionStatus> => {
    const res = await api.get<HealthConnectionStatus>("/auth/health/status");
    return res.data;
  },

  /** Consent URL; also used to grant scopes that were added later. */
  getAuthUrl: async (): Promise<{ url: string }> => {
    const res = await api.get<{ url: string }>("/auth/health");
    return res.data;
  },

  disconnect: async (): Promise<{ message: string }> => {
    const res = await api.delete<{ message: string }>("/auth/health");
    return res.data;
  },
};
