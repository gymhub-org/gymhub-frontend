/**
 * Maps the reason codes the backend sends to `/health-error?reason=<CODE>`
 * to user-facing messages. The raw reason is never rendered: unknown or
 * malformed values fall back to a generic message.
 */
export const HEALTH_ERROR_MESSAGES: Record<string, string> = {
  ACCESS_DENIED:
    "Cancelaste la autorización, así que no se conectó Google Health. Puedes volver a intentarlo cuando quieras.",
  SCOPES_MISSING:
    "Faltan permisos obligatorios. Al conectar, deja marcadas todas las casillas de acceso a tus datos de salud.",
  GOOGLE_HEALTH_ACCOUNT_NOT_LINKED:
    "Esa cuenta de Google no tiene un perfil de Google Health o Fitbit vinculado. Prueba con la cuenta donde usas tu dispositivo.",
  GOOGLE_HEALTH_REAUTH_REQUIRED:
    "La autorización caducó o fue revocada. Vuelve a conectar Google Health para continuar.",
  GOOGLE_HEALTH_SCOPE_MISSING:
    "Falta un permiso necesario en tu cuenta. Vuelve a conectar y acepta todos los permisos solicitados.",
  GOOGLE_HEALTH_API_DISABLED:
    "La API de Google Health no está activada en el proyecto de la app. No es un problema de tu cuenta: avisa al administrador.",
  GOOGLE_HEALTH_RATE_LIMITED:
    "Google Health recibió demasiadas peticiones. Espera unos minutos e inténtalo de nuevo.",
  GOOGLE_HEALTH_UNAVAILABLE:
    "Google Health no está disponible temporalmente. Inténtalo de nuevo más tarde.",
  GOOGLE_HEALTH_REJECTED:
    "Google Health rechazó la solicitud. Inténtalo de nuevo; si persiste, vuelve a conectar la cuenta.",
  GOOGLE_HEALTH_RESPONSE_INVALID:
    "Google Health devolvió una respuesta inesperada. Inténtalo de nuevo más tarde.",
};

export const HEALTH_ERROR_FALLBACK =
  "No se pudo conectar Google Health. Inténtalo de nuevo.";

export function healthErrorMessage(reason: string | null): string {
  if (reason && Object.hasOwn(HEALTH_ERROR_MESSAGES, reason)) {
    return HEALTH_ERROR_MESSAGES[reason];
  }
  return HEALTH_ERROR_FALLBACK;
}
