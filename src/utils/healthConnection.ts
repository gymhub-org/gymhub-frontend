import type { User } from "../services/auth";

export type HealthConnectionState =
  "connected" | "reconnect_required" | "not_connected";

/** Derives the health connection state from the `/auth/me` flags. */
export function getHealthConnectionState(
  user:
    | Pick<User, "health_connected" | "health_reconnect_required">
    | null
    | undefined,
): HealthConnectionState {
  if (user?.health_connected) return "connected";
  if (user?.health_reconnect_required) return "reconnect_required";
  return "not_connected";
}
