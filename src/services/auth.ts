import api from "./api";
import { LOCALES, type Locale } from "../i18n/registry";

export interface User {
  id: string;
  email: string;
  name: string;
  picture_url?: string;
  is_root: number;
  has_calendar: boolean;
  /** True only when Google Health is linked. */
  health_connected: boolean;
  /** True for users with legacy tokens only, who must reconnect through Google Health. */
  health_reconnect_required: boolean;
  height_cm?: number | null;
  /** Write health figures into Calendar events; off by default. */
  calendar_health_metrics?: boolean;
  /** Chosen language; null until the user picks one. */
  locale?: Locale | null;
}

export { LOCALES, type Locale };

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export const authService = {
  loginWithGoogle: async (code: string): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/google", { code });
    return response.data;
  },
  /** Grants Calendar to the signed-in user; the API refuses another Google account. */
  connectCalendar: async (code: string): Promise<User> => {
    const response = await api.post<User>("/auth/calendar", { code });
    return response.data;
  },
  refreshSession: async (): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/refresh");
    return response.data;
  },
  serverLogout: async (): Promise<void> => {
    await api.post("/auth/logout");
  },
  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<User>("/auth/me");
    return response.data;
  },
  setLocale: async (locale: Locale): Promise<{ locale: Locale }> => {
    const response = await api.put<{ locale: Locale }>("/users/me/locale", {
      locale,
    });
    return response.data;
  },
  updateProfile: async (data: { height_cm?: number }): Promise<User> => {
    const response = await api.put<User>("/auth/me", data);
    return response.data;
  },
};
