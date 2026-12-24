/**
 * Spanish bundle: the reference language and the fallback for every missing
 * key. Keys are `area.name`; `{name}` marks a value filled in at runtime.
 */
export const es = {
  "common.retry": "Reintentar",
  "common.cancel": "Cancelar",
  "common.save": "Guardar",

  "nav.openMenu": "Abrir menú",
  "nav.analytics": "Análisis",
  "nav.calendar": "Calendario",
  "nav.history": "Historial",
  "nav.exercises": "Ejercicios",
  "nav.health": "Salud",

  "settings.title": "Ajustes",
  "settings.subtitle": "Configuración de cuenta e integraciones",
  "settings.admin": "Administrador",
  "settings.logout": "Cerrar Sesión",
  "settings.height.placeholder": "Altura",
  "settings.height.invalid": "Altura inválida (50–300 cm)",
  "settings.height.saved": "Altura actualizada",
  "settings.height.error": "Error al guardar la altura",
  "settings.calendar.description":
    "Opcional: sincroniza entrenamientos con tu calendario",
  "settings.calendar.withoutIt":
    "Puedes registrar entrenamientos sin conectarlo.",
  "settings.calendar.active": "Calendario activo",
  "settings.calendar.select": "Seleccionar Calendario",
  "settings.calendar.configured": "Calendario configurado correctamente",
  "settings.calendar.configureError": "Error al configurar el calendario",
  "settings.calendar.syncHistory": "Sincronizar Histórico",
  "settings.calendar.syncDone": "Sincronización completada",
  "settings.calendar.syncError": "Error en la sincronización.",

  "language.label": "Idioma",
  "language.choose": "Elegir idioma",
  "language.saved": "Idioma actualizado",
  "language.error": "Error al guardar el idioma",

  "pending.tab": "Pendientes",
  "pending.loading": "Cargando pendientes…",
  "pending.empty": "No hay ejercicios pendientes de mapear.",
  "pending.errorTitle": "No se pudieron cargar los pendientes",
  "pending.summary": "{muscle} · {sets} sets · {users} usuarios",
  "pending.noMuscle": "Sin grupo",
  "pending.approve": "Aprobar",
  "pending.approved": '"{name}" aprobado',
  "pending.approveError": "No se pudo aprobar el ejercicio",
  "pending.merge": "Fusionar",
  "pending.mergeInto": "Fusionar {name} en",
  "pending.mergePick": "Elegir ejercicio…",
  "pending.mergeConfirm": "Confirmar fusión",
  "pending.merged": '"{name}" fusionado en "{target}"',
  "pending.mergeError": "No se pudo fusionar el ejercicio",
  "pending.targetsLoading": "Cargando ejercicios…",
  "pending.targetsError": "No se pudieron cargar los ejercicios",
  "pending.targetsEmpty":
    "No hay ejercicios en este grupo con los que fusionar.",

  "figure.primary": "Principal",
  "figure.secondary": "Secundario",
  "figure.front": "Frente",
  "figure.back": "Espalda",
  "figure.view": "Vista de la figura",
  "figure.none": "Sin músculos",

  "muscle.chest": "pecho",
  "muscle.shoulders": "hombros",
  "muscle.triceps": "tríceps",
  "muscle.biceps": "bíceps",
  "muscle.back": "espalda",
  "muscle.abs": "abdomen",
  "muscle.glutes": "glúteos",
  "muscle.hamstrings": "femorales",
  "muscle.quadriceps": "cuádriceps",
  "muscle.calves": "gemelos",
  "muscle.cardio": "cardio",
} as const;

export type MessageKey = keyof typeof es;
