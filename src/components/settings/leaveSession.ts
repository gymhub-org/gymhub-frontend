import { setToken } from "../../services/tokenStore";

/** A full load of the sign-in page: no token or cached data survives it. */
export function leaveSession() {
  setToken(null);
  window.location.assign("/login");
}
