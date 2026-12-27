import { es as dateFns } from "date-fns/locale/es";
import { defineLocale } from "../defineLocale";
import { EMAIL, type LegalDocument, type LegalKind } from "../legalTypes";

/**
 * Spanish bundle: the reference language and the fallback for every missing
 * key. Keys are `area.name`; `{name}` marks a value filled in at runtime.
 */
const messages = {
  "common.search": "Buscar…",
  "common.noResults": "Sin resultados",
  "common.retry": "Reintentar",
  "common.musclesLoadError": "No se pudieron cargar los músculos",
  "consent.welcome.title": "Antes de empezar",
  "consent.welcome.intro": "Todo es opcional y puedes cambiarlo en Ajustes.",
  "consent.welcome.continue": "Continuar",
  "consent.videos.name": "Videos de YouTube",
  "consent.videos.body":
    "Los videos de los ejercicios se cargan al abrirlos y YouTube recibe tu dirección IP. Sin esto, se cargan solo cuando pulsas reproducir.",
  "consent.videos.allow": "Permitir los videos",
  "consent.videos.withdraw": "Retirar los videos",
  "consent.section": "Privacidad y permisos",
  "consent.accept": "Permitir",
  "consent.decline": "Ahora no",
  "consent.withdraw": "Retirar",
  "consent.review": "Revisar el permiso",
  "consent.allowedOn": "Permitido el {date}",
  "consent.notAllowed": "Sin permitir",
  "consent.loadError": "No se pudieron cargar tus permisos",
  "consent.saveError": "No se pudo guardar el permiso",
  "consent.withdrawError": "No se pudo retirar el permiso",
  "consent.privacyLink": "Política de privacidad",
  "consent.age": "Tengo 18 años o más",
  "consent.health_sync.name": "Sincronizar Google Health",
  "consent.health_sync.title": "Permitir la sincronización con Google Health",
  "consent.health_sync.imports":
    "GymHub importa de Google Health tus sesiones de ejercicio, actividad diaria (pasos, pisos, distancia, calorías y minutos activos), frecuencia cardíaca, sueño y, al abrir una actividad, su ruta GPS.",
  "consent.health_sync.use":
    "Se usa para mostrarte tus datos y analíticas de salud y para completar tus entrenamientos.",
  "consent.health_sync.undo":
    "Puedes retirar este permiso en Ajustes o desconectar Google Health. Lo ya importado se conserva hasta que lo elimines o nos pidas eliminarlo.",
  "consent.health_sync.withdraw":
    "¿Dejar de sincronizar? Lo ya importado se conserva.",
  "consent.health_sync.paused":
    "La sincronización de salud está en pausa hasta que la permitas.",
  "consent.ai_chat.name": "Asistente de IA",
  "consent.ai_chat.title": "Antes de usar el asistente",
  "consent.ai_chat.sent":
    "El asistente funciona con Google Gemini. Cada mensaje se envía a Google junto con tus mensajes anteriores, tu nombre y tus datos de entrenamiento.",
  "consent.ai_chat.advice":
    "Sus respuestas pueden ser erróneas y no son consejo médico.",
  "consent.ai_chat.undo":
    "Puedes retirar este permiso en Ajustes. El resto de GymHub funciona sin él.",
  "consent.ai_chat.withdraw": "¿Retirar el permiso del asistente?",
  "consent.ai_health_data.name": "Datos de salud en el asistente",
  "consent.ai_health_data.title":
    "Permitir que el asistente use tus datos de salud",
  "consent.ai_health_data.optional":
    "Opcional: que el asistente use mis datos de salud",
  "consent.ai_health_data.body":
    "Google Gemini recibe además tu peso, grasa corporal, sueño, frecuencia cardíaca, calorías y datos de Google Health, y el asistente puede guardar y usar memorias sobre ti. Sin este permiso solo trabaja con tus datos de entrenamiento.",
  "consent.ai_health_data.withdraw":
    "¿Dejar de compartir datos de salud con el asistente?",
  "common.cancel": "Cancelar",
  "common.save": "Guardar",

  "nav.openMenu": "Abrir menú",
  "nav.analytics": "Análisis",
  "nav.calendar": "Calendario",
  "nav.history": "Historial",
  "nav.exercises": "Ejercicios",
  "nav.health": "Salud",

  "data.title": "Tus datos",
  "data.export.text": "Todo lo que guardamos de ti, en un archivo JSON.",
  "data.export.action": "Descargar mis datos",
  "data.export.error": "No se pudieron descargar tus datos",
  "data.calendar.text":
    "Dejar de sincronizar con Google Calendar. Los eventos siguen en tu calendario.",
  "data.calendar.action": "Desconectar Google Calendar",
  "data.calendar.confirm": "¿Desconectar Google Calendar?",
  "data.calendar.done": "Google Calendar desconectado",
  "data.calendar.error": "No se pudo desconectar Google Calendar",
  "data.health.text":
    "Desconectar Google Health y borrar lo importado. Los entrenamientos y el peso se conservan.",
  "data.health.action": "Borrar datos de Google Health",
  "data.health.confirm": "¿Borrar los datos importados? No se puede deshacer.",
  "data.health.done": "Datos de Google Health borrados",
  "data.health.error": "No se pudieron borrar los datos de salud",
  "data.stillListed":
    "Google puede seguir mostrando el acceso. Puedes quitarlo en los permisos de tu cuenta de Google.",
  "data.sessions.text":
    "Cerrar sesión en todos tus dispositivos, también en este.",
  "data.sessions.action": "Cerrar todas las sesiones",
  "data.sessions.confirm": "¿Cerrar la sesión en todos los dispositivos?",
  "data.sessions.error": "No se pudieron cerrar las sesiones",
  "data.delete.text": "Eliminar tu cuenta y tus datos.",
  "data.delete.action": "Eliminar cuenta",
  "data.delete.title": "Eliminar tu cuenta",
  "data.delete.goes":
    "Se eliminan tu cuenta, entrenamientos, registros de peso, datos de salud, conversaciones, memorias y permisos, y se desconecta Google. No se puede deshacer.",
  "data.delete.stays":
    "Los eventos de tu Google Calendar se quedan salvo que pidas borrarlos, el catálogo de ejercicios compartido no cambia y las copias de seguridad guardan los datos hasta que rotan.",
  "data.delete.exportFirst": "Descargar mis datos antes",
  "data.delete.events":
    "Borrar también los eventos que GymHub creó en mi calendario",
  "data.delete.word": "ELIMINAR",
  "data.delete.type": "Escribe {word} para confirmar",
  "data.delete.confirm": "Eliminar mi cuenta",
  "data.delete.error": "No se pudo eliminar la cuenta",
  "data.delete.left":
    "Tu cuenta se eliminó, pero {count} eventos siguen en tu calendario. Bórralos a mano.",
  "data.delete.leave": "Salir",
  "data.calendarHealth.label":
    "Escribir mis métricas de salud en los eventos de Calendar",
  "data.calendarHealth.remove": "Quitar de eventos anteriores",
  "data.calendarHealth.found": "Hay métricas en {count} eventos. ¿Quitarlas?",
  "data.calendarHealth.none": "Ningún evento tiene métricas de salud",
  "data.calendarHealth.cleaned": "Métricas quitadas de tus eventos",
  "data.calendarHealth.failed":
    "No se pudieron limpiar {count} eventos. Inténtalo de nuevo.",
  "data.calendarHealth.error": "No se pudo completar la acción",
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
  "settings.calendar.created": "Calendario creado y configurado",
  "settings.calendar.configured": "Calendario configurado correctamente",
  "settings.calendar.configureError": "Error al configurar el calendario",
  "settings.calendar.syncHistory": "Sincronizar Histórico",
  "settings.calendar.syncDone": "Sincronización completada",
  "settings.calendar.syncError": "Error en la sincronización.",
  "settings.calendar.connect": "Conectar Google Calendar",
  "settings.calendar.accessMissing":
    "Faltan permisos de Calendar. Vuelve a conectar y acéptalos todos.",
  "settings.calendar.wrongAccount":
    "Esa no es la cuenta de Google con la que iniciaste sesión. Conecta con la misma.",
  "settings.calendar.connectError": "No se pudo conectar Google Calendar",

  "language.label": "Idioma",
  "language.choose": "Elegir idioma",
  "language.saved": "Idioma actualizado",
  "language.error": "Error al guardar el idioma",

  "pending.tab": "Pendientes",
  "pending.loading": "Cargando pendientes…",
  "pending.empty": "No hay ejercicios pendientes de mapear.",
  "pending.errorTitle": "No se pudieron cargar los pendientes",
  "pending.summary": "{muscle} · {sets} sets · {users} usuarios",
  "calendar.noGroup": "Sin grupo",
  "calendar.timeUpdated": "Horario actualizado",
  "calendar.timeUpdateError": "No se pudo guardar el horario",
  "calendar.timeInvalidRange":
    "La hora de fin debe ser posterior a la de inicio",
  "health.page.synced": "Datos sincronizados correctamente",
  "analytics.frequency.other": "Otro",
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

  "exercise.detail.instructions": "Instrucciones",
  "exercise.detail.noInstructions":
    "Este ejercicio aún no tiene instrucciones.",
  "exercise.detail.loadError": "No se pudo cargar el detalle del ejercicio",

  "exercise.info.level": "Nivel",
  "exercise.info.equipment": "Material",
  "exercise.info.mechanic": "Mecánica",
  "exercise.info.force": "Fuerza",
  "exercise.info.category": "Categoría",

  "exercise.value.level.beginner": "Principiante",
  "exercise.value.level.intermediate": "Intermedio",
  "exercise.value.level.expert": "Experto",
  "exercise.value.equipment.barbell": "Barra",
  "exercise.value.equipment.dumbbell": "Mancuerna",
  "exercise.value.equipment.cable": "Polea",
  "exercise.value.equipment.machine": "Máquina",
  "exercise.value.equipment.kettlebells": "Kettlebell",
  "exercise.value.equipment.body_only": "Peso corporal",
  "exercise.value.equipment.bands": "Bandas",
  "exercise.value.equipment.e_z_curl_bar": "Barra Z",
  "exercise.value.equipment.exercise_ball": "Fitball",
  "exercise.value.equipment.foam_roll": "Rodillo",
  "exercise.value.equipment.medicine_ball": "Balón medicinal",
  "exercise.value.equipment.other": "Otro",
  "exercise.value.mechanic.compound": "Compuesto",
  "exercise.value.mechanic.isolation": "Aislado",
  "exercise.value.force.push": "Empuje",
  "exercise.value.force.pull": "Tirón",
  "exercise.value.force.static": "Estático",
  "exercise.value.category.strength": "Fuerza",
  "exercise.value.category.powerlifting": "Powerlifting",
  "exercise.value.category.olympic_weightlifting": "Halterofilia",
  "exercise.value.category.strongman": "Strongman",
  "exercise.value.category.cardio": "Cardio",
  "exercise.value.category.stretching": "Estiramientos",
  "exercise.value.category.plyometrics": "Pliometría",

  "exercise.tracking.weight_reps": "Peso × reps",
  "exercise.tracking.reps": "Reps",
  "exercise.tracking.duration": "Duración",
  "exercise.tracking.weight_duration": "Peso × duración",
  "exercise.tracking.cardio": "Cardio",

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

  // Shared
  "common.loading": "Cargando…",
  "onboarding.step": "Ir al paso {n}",
  "chat.card.plan.add": "Añadir a mi plan",
  "chat.card.plan.adding": "Añadiendo…",
  "chat.card.plan.edit": "Cambiar",
  "chat.card.plan.editPrefix": "Cambia el plan: ",
  "chat.card.plan.discard": "Descartar",
  "chat.card.plan.open": "Ver la semana en el calendario",
  "chat.card.plan.added": "Plan añadido",
  "chat.card.plan.addedOn": "Añadido el {date}",
  "chat.card.plan.synced": "Sincronizado con Google Calendar",
  "chat.card.plan.count": "{n} ejercicios",
  "chat.card.plan.countOne": "1 ejercicio",
  "chat.card.plan.replaced": "Sustituido por un plan más nuevo",
  "chat.card.plan.past": "Estas fechas ya pasaron",
  "chat.card.plan.error": "No se pudo añadir el plan",
  "chat.card.plan.calendarFailed":
    "Las sesiones están guardadas, pero no llegaron a Google Calendar: {list}",
  "calendar.tick.done": "Marcar {name} como hecho",
  "calendar.tick.error": "No se pudo guardar",
  "calendar.notes.label": "Notas",
  "calendar.notes.add": "Añadir nota",
  "calendar.notes.edit": "Editar nota",
  "common.close": "Cerrar",
  "common.delete": "Eliminar",
  "common.edit": "Editar",
  "common.previous": "Anterior",
  "common.back": "Volver",
  "common.retrying": "Reintentando…",
  "errorState.title": "No se pudieron cargar los datos",
  "errorState.message":
    "Ha ocurrido un problema al conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.",
  "period.week": "Semana",
  "period.month": "Mes",
  "period.quarter": "Trimestre",
  "period.halfYear": "Medio año",
  "period.semester": "Semestre",
  "period.year": "Año",
  "period.all": "Todo",
  "wakeup.title": "Iniciando servidor…",
  "wakeup.message":
    "El servidor todavía no responde. GymHub sigue intentando conectarse.",

  // Analytics: frequency
  "analytics.frequency.title": "Análisis de Frecuencia",
  "analytics.frequency.subtitle": "Distribución de entrenamiento",
  "analytics.frequency.byMuscle": "Músculo",
  "analytics.frequency.byExercise": "Ejercicio",
  "analytics.frequency.error": "Error al cargar la frecuencia de ejercicios.",
  "analytics.frequency.empty": "Sin ejercicios registrados en este período.",
  "analytics.frequency.byMuscleGroup": "Por Grupo Muscular",
  "analytics.frequency.byExerciseTable": "Por Ejercicio",
  "analytics.frequency.volumeMetrics": "Métricas de Volumen",
  "analytics.frequency.colExercise": "Ejercicio",
  "analytics.frequency.colSets": "Sets Totales",

  // Analytics: weight progress and KPIs
  "analytics.evolution.title": "Evolución",
  "analytics.evolution.pick": "Elige un músculo o ejercicio",
  "analytics.evolution.muscle": "Músculo",
  "analytics.evolution.exercise": "Ejercicio",
  "analytics.evolution.volume": "Volumen",
  "analytics.evolution.share": "Peso en el volumen total",
  "analytics.evolution.best": "Mejor marca",
  "analytics.evolution.record": "Récord del periodo",
  "analytics.evolution.average": "Media",
  "analytics.evolution.change": "De la primera a la última",
  "analytics.evolution.sessionsCount": "{count} sesiones",
  "analytics.health.title": "Entrenamiento y salud",
  "analytics.health.weight": "Peso",
  "analytics.health.bodyFat": "Grasa",
  "analytics.health.sleep": "Sueño",
  "analytics.health.restingHr": "FC reposo",
  "analytics.health.steps": "Pasos",
  "analytics.health.average": "Media semanal",
  "analytics.health.correlation": "Correlación con el volumen",
  "analytics.health.empty":
    "Sin datos de esta métrica en el periodo seleccionado.",
  "analytics.health.error": "No se pudieron cargar los datos de salud.",
  "analytics.weight.title": "Rendimiento de Cargas",
  "analytics.weight.subtitle": "Progreso temporal por ejercicio",
  "analytics.weight.noExercises": "Ningún ejercicio entrenado en este periodo.",
  "analytics.weight.select": "Seleccionar ejercicio",
  "analytics.weight.pick": "Selecciona un ejercicio para ver su progreso.",
  "analytics.weight.error": "Error al cargar los datos.",
  "analytics.weight.empty":
    "No hay datos para este ejercicio en el período seleccionado.",
  "analytics.kpi.sets": "Series",
  "analytics.kpi.reps": "Repeticiones",
  "analytics.kpi.setsPerSession": "Series por sesión",
  "analytics.kpi.volumePerSession": "Volumen por sesión",
  "analytics.kpi.time": "Tiempo de trabajo",
  "analytics.noPrevious": "No hay datos del periodo anterior para comparar",
  "analytics.noPreviousShort": "Sin datos previos",
  "analytics.distribution.title": "Distribución por ejercicio",
  "analytics.distribution.empty": "Sin ejercicios en este periodo",
  "analytics.kpi.workouts": "Entrenamientos",
  "analytics.kpi.volume": "Volumen Total",
  "analytics.kpi.duration": "Duración Media",
  "analytics.kpi.records": "Récords",
  "analytics.kpi.prevPeriod": "{count} período anterior",
  "analytics.kpi.totalInPeriod": "total en el período",
  "analytics.kpi.kgMoved": "kg totales movidos",
  "analytics.kpi.perSession": "por sesión",
  "analytics.kpi.newMaxes": "nuevos máximos este período",

  // Analytics: charts and page
  "analytics.volume.title": "Volumen por Sesión",
  "analytics.volume.subtitle": "Carga total acumulada por entrenamiento (kg)",
  "analytics.volume.legacyNote":
    "Línea punteada: estimación anterior, no comparable",
  "analytics.weekShort": "S{n}",
  "analytics.average": "Media",
  "analytics.volume.empty": "Sin datos de volumen en este período",
  "analytics.weekly.title": "Frecuencia Semanal",
  "analytics.weekly.subtitle": "Entrenamientos por semana",
  "analytics.weekly.empty": "Sin entrenamientos en este período",
  "analytics.weekly.tooltip": "{count} entrenos",
  "analytics.duration.title": "Duración de Sesiones",
  "analytics.duration.subtitle": "Distribución por rango de tiempo",
  "analytics.duration.sessions": "Sesiones",
  "analytics.duration.empty": "Sin datos de duración en este período",
  "analytics.duration.tooltipOne": "{count} sesión ({pct}%)",
  "analytics.duration.tooltipMany": "{count} sesiones ({pct}%)",
  "analytics.balance.title": "Balance Muscular",
  "analytics.balance.subtitle": "Volumen semanal por grupo muscular (kg)",
  "analytics.balance.empty": "Sin datos en este período",
  "analytics.page.title": "Análisis de Rendimiento",
  "analytics.page.subtitle": "Inteligencia de entrenamiento basada en datos",
  "analytics.page.sectionError": "No se pudo cargar esta sección",
  "analytics.page.loadError":
    "No se pudieron cargar tus analíticas. Comprueba tu conexión e inténtalo de nuevo.",
  "analytics.page.trends": "Tendencias",
  "analytics.page.composition": "Composición y consistencia",

  // Health
  "health.activity.empty": "Sin datos de actividad en el período seleccionado.",
  "health.activity.title": "Actividad Física",

  // Health
  "health.sleep.empty": "Sin datos de sueño en el período seleccionado.",
  "health.sleep.title": "Sueño",

  // Health
  "health.distribution.title": "Distribución de actividad",
  "health.distribution.subtitle": "% del tiempo registrado por intensidad",
  "health.distribution.sedentary": "Sedentario",
  "health.distribution.light": "Ligero",
  "health.distribution.moderate": "Moderado",
  "health.distribution.intense": "Intenso",

  // Health
  "health.calories.title": "Calorías quemadas y FC en reposo",
  "health.calories.subtitle":
    "Una FC en reposo más baja a lo largo del tiempo indica mejor forma cardiovascular",
  "health.calories.name": "Calorías",
  "health.calories.restingHr": "FC reposo",

  // Health
  "health.notConnected.reconnectTitle": "Reconecta Google Health",
  "health.notConnected.title": "Google Health no conectado",
  "health.notConnected.reconnectBody":
    "Tu conexión anterior ya no es válida. Vuelve a conectar Google Health para ver tus datos de salud.",
  "health.notConnected.body":
    "Conecta Google Health para ver tus datos de salud.",
  "health.notConnected.reconnectCta": "Reconectar en Ajustes →",
  "health.notConnected.cta": "Ir a Ajustes →",

  // Health
  "health.sync.updating": "Actualizando…",
  "health.sync.noData":
    "Sin datos — pulsa Sincronizar para importar el historial completo",

  // Health: sync
  "health.sync.last": "Último sueño: {sleep} · Última actividad: {activity}",

  // Health
  "health.efficiency.title": "Distribución de eficiencia",
  "health.efficiency.subtitle": "¿Qué tan consistente es tu sueño?",
  "health.efficiency.nights": "Noches",

  // Health
  "health.kpi.vsPrev": "vs período ant.",
  "health.kpi.steps": "Pasos / día",
  "health.kpi.calories": "Calorías / día",
  "health.kpi.efficiency": "Efic. sueño",
  "health.kpi.excellent": "Excelente",
  "health.kpi.acceptable": "Aceptable",
  "health.kpi.improvable": "Mejorable",
  "health.kpi.hours": "Horas de sueño",
  "health.kpi.goalReached": "Objetivo cumplido",

  // Health: KPI vars
  "health.kpi.max": "Máx: {value}",
  "health.kpi.missing": "Falta {hours}h",

  // Health sleep
  "health.sleep.deep": "Profundo",
  "health.sleep.rem": "REM",
  "health.sleep.light": "Ligero",
  "health.sleep.wake": "Despierto",

  // Health sleep
  "health.sleep.lastNight": "Última noche registrada",
  "health.sleep.total": "Total",
  "health.sleep.efficiency": "Eficiencia",
  "health.sleep.inBed": "En cama",

  // Health sleep
  "health.stages.title": "Composición de fases de sueño por noche",
  "health.stages.subtitle":
    "REM y sueño profundo son los más restauradores — cuánto más, mejor",

  // Health sleep
  "health.trend.title": "Duración y eficiencia del sueño",
  "health.trend.hours": "Horas",

  // Health sleep
  "health.trend.efficiencyValue": "{value}% eficiencia",

  // Health sleep
  "health.steps.title": "Pasos diarios",
  "health.steps.name": "Pasos",

  // Health sleep
  "health.steps.periodAverage": "Media del período",
  "health.steps.perDay": "{value} pasos/día",
  "health.steps.dashedLine": "línea punteada = media",
  "health.steps.tooltip": "{value} pasos",

  // Health: weight
  "health.weight.bmi.under": "Bajo peso",
  "health.weight.bmi.normal": "Normal",
  "health.weight.bmi.over": "Sobrepeso",
  "health.weight.bmi.obese": "Obesidad",
  "health.weight.subtitle": "Registro manual · últimos {days} días",
  "health.weight.deltaPeriod": "{delta} {unit} en el período",

  // Health: weight
  "health.weight.addHeight": "Añade tu altura en Ajustes",
  "health.weight.fat": "% Grasa",
  "health.weight.weight": "Peso",
  "health.weight.chartSubtitleFat": "Peso (kg) · % grasa corporal",
  "health.weight.chartSubtitle": "Peso en kilogramos",

  // Health: weight
  "health.weight.invalid": "Peso inválido",
  "health.weight.fatInvalid": "% grasa inválido (1–70)",
  "health.weight.saveError": "Error al guardar el peso",
  "health.weight.saved": "Peso guardado",
  "health.weight.title": "Peso corporal",
  "health.weight.add": "Añadir",
  "health.weight.date": "Fecha",
  "health.weight.weightKg": "Peso (kg)",
  "health.weight.fatOptional": "% Grasa (opcional)",
  "health.weight.loadError": "No se pudieron cargar los registros de peso",
  "health.weight.emptyTitle": "Sin registros aún",
  "health.weight.emptyBody": "Añade tu primer peso con el botón de arriba.",
  "health.weight.current": "Peso actual",
  "health.weight.bodyFat": "Grasa corporal",
  "health.weight.bmi": "IMC",
  "health.weight.leanMass": "Masa magra",
  "health.weight.trend": "Evolución del peso",

  // Health connection errors (reason codes)
  "healthError.ACCESS_DENIED":
    "Cancelaste la autorización, así que no se conectó Google Health. Puedes volver a intentarlo cuando quieras.",
  "healthError.SCOPES_MISSING":
    "Faltan permisos obligatorios. Al conectar, deja marcadas todas las casillas de acceso a tus datos de salud.",
  "healthError.GOOGLE_HEALTH_ACCOUNT_NOT_LINKED":
    "Esa cuenta de Google no tiene un perfil de Google Health vinculado. Prueba con la cuenta donde usas tu dispositivo.",
  "healthError.GOOGLE_HEALTH_REAUTH_REQUIRED":
    "La autorización caducó o fue revocada. Vuelve a conectar Google Health para continuar.",
  "healthError.GOOGLE_HEALTH_SCOPE_MISSING":
    "Falta un permiso necesario en tu cuenta. Vuelve a conectar y acepta todos los permisos solicitados.",
  "healthError.GOOGLE_HEALTH_API_DISABLED":
    "La API de Google Health no está activada en el proyecto de la app. No es un problema de tu cuenta: avisa al administrador.",
  "healthError.GOOGLE_HEALTH_RATE_LIMITED":
    "Google Health recibió demasiadas peticiones. Espera unos minutos e inténtalo de nuevo.",
  "healthError.GOOGLE_HEALTH_UNAVAILABLE":
    "Google Health no está disponible temporalmente. Inténtalo de nuevo más tarde.",
  "healthError.GOOGLE_HEALTH_REJECTED":
    "Google Health rechazó la solicitud. Inténtalo de nuevo; si persiste, vuelve a conectar la cuenta.",
  "healthError.GOOGLE_HEALTH_RESPONSE_INVALID":
    "Google Health devolvió una respuesta inesperada. Inténtalo de nuevo más tarde.",
  "healthError.fallback":
    "No se pudo conectar Google Health. Inténtalo de nuevo.",
  "sync.reference": "Referencia: {id}",
  "sync.databasePersistence":
    "GymHub no pudo guardar los datos sincronizados. No se aplicaron los cambios pendientes.",
  "sync.healthReconnect":
    "Google Health necesita volver a conectarse desde Ajustes.",
  "sync.healthAuthUnavailable":
    "La autenticación de Google Health no está disponible temporalmente. Inténtalo de nuevo más tarde.",
  "sync.calendarReconnect": "Google Calendar necesita volver a conectarse.",
  "sync.calendarUnavailable":
    "Google Calendar no está disponible temporalmente. Inténtalo de nuevo más tarde.",
  "sync.healthNotLinked":
    "Esa cuenta de Google no tiene un perfil de Google Health vinculado.",
  "sync.healthRateLimited":
    "Se alcanzó el límite de peticiones de Google Health. Algunos datos quedaron pendientes. Espera unos minutos y sincroniza de nuevo.",
  "sync.healthUnavailable":
    "Google Health no está disponible temporalmente. Inténtalo de nuevo más tarde.",
  "sync.processing":
    "GymHub no pudo procesar o asociar algunas actividades de salud.",
  "sync.httpRequest":
    "No se pudo comunicar con GymHub. Comprueba tu conexión e inténtalo de nuevo.",
  "sync.ui": "La interfaz no pudo completar la sincronización.",

  // Health result pages
  "healthResult.connected": "Google Health conectado",
  "healthResult.connectedBody":
    "Tus datos de salud empezarán a sincronizarse al abrir el panel de salud.",
  "healthResult.goHealth": "Ir a Salud →",
  "healthResult.failed": "No se pudo conectar Google Health",
  "healthResult.backSettings": "Volver a Ajustes →",

  // Health page
  "health.page.title": "Salud",
  "health.page.subtitle": "Sueño · Actividad · Frecuencia cardíaca",
  "health.page.empty": "Sin datos en este período",
  "health.page.importHistory": "Importa tu historial completo de salud",
  "health.page.widen": "Prueba a ampliar el período de tiempo.",
  "health.page.syncing": "Sincronizando…",
  "health.page.syncNow": "Sincronizar ahora",
  "health.page.syncError": "Error al sincronizar datos de salud",
  "health.page.loadError":
    "No se pudieron cargar tus datos de salud. Comprueba tu conexión e inténtalo de nuevo.",

  // Calendar
  "calendar.weekday.mon": "Lun",
  "calendar.weekday.tue": "Mar",
  "calendar.weekday.wed": "Mié",
  "calendar.weekday.thu": "Jue",
  "calendar.weekday.fri": "Vie",
  "calendar.weekday.sat": "Sáb",
  "calendar.weekday.sun": "Dom",

  // Calendar
  "calendar.title": "Calendario",
  "calendar.header.uploadCardio":
    "Subir cardio de Google Health a Google Calendar",
  "calendar.header.newEvent": "Nuevo evento futuro",
  "calendar.header.sync": "Sincronizar con Google Calendar y Google Health",
  "calendar.header.today": "Hoy",

  // Calendar
  "calendar.legend.withHealth": "Con datos de salud",
  "calendar.legend.withoutHealth": "Sin datos de salud",
  "calendar.legend.planned": "Planeado",
  "calendar.legend.cardio": "Cardio",

  // Calendar
  "calendar.cardio.title": "Subir cardio a Google Calendar",
  "calendar.cardio.subtitle": "Actividades de salud sin evento en Calendar",
  "calendar.cardio.loadError": "Error al cargar las actividades",
  "calendar.cardio.emptyTitle":
    "No hay actividades de cardio pendientes de subir",
  "calendar.cardio.emptyBody":
    "Todas tus actividades de salud ya tienen evento en Google Calendar, o no tienes actividades de cardio registradas.",
  "calendar.unread.title": "{n} línea(s) sin leer",
  "calendar.unread.body":
    "No se importaron. Corrige el evento en Google Calendar y vuelve a sincronizar.",
  "calendar.pending.title": "Importar de Google Health",
  "calendar.pending.period": "Periodo",
  "calendar.pending.lastDays": "Últimos {n} días",
  "calendar.pending.empty": "No hay actividades por importar en este periodo",
  "calendar.pending.confirm": "Importar {n}",
  "calendar.pending.done": "{n} actividad(es) importada(s)",
  "calendar.pending.skipped": "{n} ya no estaban pendientes y no se importaron",
  "calendar.pending.error": "No se pudieron importar las actividades",
  "calendar.write.failed":
    "La sesión se guardó, pero no llegó a Google Calendar.",
  "calendar.syncDone": "Sincronización completada",
  "calendar.cardio.uploaded": "Subidas",
  "calendar.cardio.failed": "Fallidas",
  "calendar.cardio.alreadyUploaded": "Ya subidas",

  // Calendar
  "calendar.cardio.uploading": "Subiendo…",

  // Calendar
  "calendar.cardio.selectAll": "Seleccionar todo ({count})",
  "calendar.cardio.uploadOne": "Subir {count} actividad",
  "calendar.cardio.uploadMany": "Subir {count} actividades",
  "calendar.cardio.uploadSelected": "Subir seleccionadas",

  // Calendar day detail
  "calendar.grid.planDay": "Planificar una sesión el {date}",
  "calendar.grid.emptyMonth":
    "Sin sesiones este mes. Toca un día para planificar una.",
  "calendar.header.lastSynced": "Última sincronización: {date}",
  "calendar.grid.openDay": "Abrir el {date}: {count} sesiones",
  "calendar.day.session": "Sesión",
  "calendar.day.sourceCalendar": "Calendario",
  "calendar.day.sourceHealth": "Salud",
  "calendar.day.editExercises": "Editar ejercicios",
  "calendar.day.saveTime": "Guardar hora",
  "calendar.day.editTime": "Editar horario",
  "calendar.day.deleteTitle": "¿Eliminar esta sesión?",
  "calendar.day.deleteBody": "También se borrará el evento de Google Calendar.",
  "calendar.day.start": "Inicio",
  "calendar.day.end": "Fin",
  "calendar.day.nextDay": "Termina al día siguiente",
  "calendar.day.muscleGroups": "Grupos musculares",

  // Calendar workouts
  "calendar.workout.zones": "Zonas activas · {total} min",
  "calendar.workout.fatBurn": "Quema grasa · {min}m",
  "calendar.workout.cardioZone": "Cardio · {min}m",
  "calendar.workout.peak": "Pico · {min}m",
  "calendar.workout.durShort": "dur.",
  "calendar.workout.elevation": "m desnivel",
  "calendar.workout.noneDone": "Sin ejercicios completados",
  "calendar.workout.planned": "Sesión planeada",
  "calendar.workout.nonePlanned": "Sin ejercicios planeados",
  "calendar.edit.completed": "Completado",
  "calendar.edit.removeSet": "Quitar serie",
  "calendar.edit.addSet": "serie",
  "calendar.edit.fillIn": "Completa los datos de {name}",
  "calendar.edit.updated": "Sesión actualizada",
  "calendar.edit.error": "Error al guardar los cambios",
  "calendar.route.none": "Sin ruta GPS para esta actividad",
  "calendar.route.error": "No se pudo cargar la ruta",
  "calendar.route.loading": "Cargando ruta…",

  // Set fields
  "set.field.reps": "Reps",
  "set.field.weight": "Peso (kg)",
  "set.field.duration": "Duración (s)",
  "set.field.distance": "Distancia (m)",

  // Calendar page
  "calendar.deleted": "Evento eliminado",
  "calendar.deleteError": "No se pudo eliminar el evento",
  "calendar.loadError":
    "No se pudieron cargar tus entrenamientos. Comprueba tu conexión e inténtalo de nuevo.",

  // Calendar page
  "calendar.phase.calendar": "Calendario",
  "calendar.phase.health": "Salud",
  "calendar.phase.newActivities": "Act. nuevas",
  "calendar.created.many": "{count} sesiones planificadas correctamente",
  "calendar.created.one": "Evento creado correctamente",

  // Calendar: create event
  "calendar.split.backBiceps": "Espalda - Bíceps",
  "calendar.split.chestShouldersTriceps": "Pecho - Hombros - Tríceps",
  "calendar.split.legsAbs": "Pierna - Abdominales",
  "calendar.split.shouldersTriceps": "Hombros - Tríceps",
  "calendar.split.chestAbs": "Pecho - Abdominales",
  "calendar.split.legs": "Pierna",
  "calendar.create.pickMuscle": "Selecciona al menos un grupo muscular",
  "calendar.create.endAfterStart":
    "La hora de fin debe ser posterior al inicio",
  "calendar.create.splitDays": "Split {n} días",

  // Calendar: create event
  "calendar.create.planWeek": "Planificar semana",
  "calendar.create.create": "Crear evento",

  // Calendar: create event
  "calendar.create.selectDate": "Seleccionar fecha",
  "calendar.create.noMuscles": "Todavía no hay grupos musculares",
  "calendar.create.loadingMuscles": "Cargando grupos musculares…",
  "calendar.create.date": "Fecha",
  "calendar.create.splitType": "Tipo de split",
  "calendar.create.startTime": "Hora inicio",
  "calendar.create.title": "Nuevo Evento",
  "calendar.create.subtitle": "Planificación futura",
  "calendar.create.single": "Evento único",
  "calendar.create.weekly": "Planificación semanal",
  "calendar.create.error": "Error al crear los eventos",

  // Units
  "unit.kg": "kg",
  "unit.reps": "reps",
  "unit.seconds": "seg",
  "unit.minutes": "min",

  // Exercise modal
  "exercise.modal.playVideo": "Reproducir video {n}",
  "exercise.modal.playNotice":
    "Al reproducirlo, YouTube recibe tu dirección IP.",
  "exercise.modal.videoTitle": "{name} vídeo {n}",
  "exercise.modal.watchOnYoutube": "Ver video {n} en YouTube",
  "exercise.modal.mediaError": "Error al cargar los recursos multimedia",
  "exercise.modal.noMedia": "No hay media disponible para este ejercicio",

  // Exercises page
  "exercises.countOne": "{count} ejercicio",
  "exercises.countMany": "{count} ejercicios",

  // Exercises page
  "exercises.subtitle":
    "Biblioteca de ejercicios con récords personales y recursos multimedia",
  "exercises.all": "Todos",
  "exercises.emptyTitle": "Sin ejercicios",
  "exercises.emptyBody":
    "Sincroniza tus entrenamientos desde Google Calendar para ver tu biblioteca de ejercicios.",
  "exercises.noRecord": "Sin récord",

  // Exercise request CTA
  "exercises.cta.title": "¿No encuentras tu ejercicio?",
  "exercises.cta.body": "Solicítalo y el administrador lo añadirá al catálogo",
  "exercises.cta.exercise": "Solicitar ejercicio",
  "exercises.cta.muscle": "Solicitar músculo",

  // Exercise data
  "exercises.refreshError": "Error al actualizar los ejercicios",

  // Workouts
  "workouts.loadOlder": "Ver sesiones anteriores",
  "workouts.olderError": "No se pudieron cargar las sesiones anteriores",
  "workouts.page": "Página {current} de {total}",
  "workouts.mode.or": "O",
  "workouts.mode.and": "Y",
  "workouts.today": "Hoy",
  "workouts.tomorrow": "Mañana",
  "workouts.exerciseCount": "{count} ejercicios",
  "workouts.zones": "Zonas activas ({total} min)",
  "workouts.zoneFatBurnTitle": "Quema de grasa: {min} min",
  "workouts.zoneCardioTitle": "Cardio: {min} min",
  "workouts.zonePeakTitle": "Pico: {min} min",
  "workouts.zoneFat": "Grasa {min}m",
  "workouts.zoneCardio": "Cardio {min}m",
  "workouts.zonePeak": "Pico {min}m",

  // Workouts page
  "nav.workouts": "Entrenamientos",
  "workouts.subtitle":
    "Historial de sesiones — sincronizado desde Google Calendar",
  "workouts.from": "Desde",
  "workouts.to": "Hasta",
  "workouts.invalidRange": "La fecha final es anterior a la inicial",
  "workouts.filters": "Filtros",
  "workouts.clear": "Limpiar",
  "workouts.byMuscle": "Por músculo",
  "workouts.emptyTitle": "Sin entrenamientos",
  "workouts.emptyBody":
    "Sincroniza tus sesiones desde Google Calendar en Ajustes.",
  "workouts.goSettings": "Ir a Ajustes",
  "workouts.noResults": "Sin resultados",
  "workouts.noMatch": "Ningún entrenamiento coincide con los filtros activos.",
  "workouts.clearFilters": "Limpiar filtros",
  "workouts.upcoming": "Próximos",

  // Workout health metrics
  "workouts.metric.duration": "Duración",
  "workouts.metric.calories": "Calorías",
  "workouts.metric.avgHr": "FC Media",
  "workouts.metric.distance": "Distancia",

  // Workout card
  "workouts.defaultTitle": "Entrenamiento",
  "workouts.exercisesWord": "ejercicios",

  // Settings: create calendar
  "settings.createCalendar.nameRequired":
    "Escribe un nombre para el calendario",
  "settings.createCalendar.error":
    "No se pudo crear el calendario. Inténtalo de nuevo.",
  "settings.createCalendar.open": "Crear calendario nuevo",
  "settings.createCalendar.name": "Nombre del calendario",
  "common.create": "Crear",

  // Settings: feedback
  "settings.feedback.tooShort": "El mensaje debe tener al menos 5 caracteres",
  "settings.feedback.thanksToast": "¡Gracias por tu feedback!",
  "settings.feedback.error": "Error al enviar el feedback",
  "settings.feedback.title": "Enviar feedback",
  "settings.feedback.subtitle":
    "Sugerencias, errores o mejoras que quieras comunicar",
  "settings.feedback.thanks": "¡Gracias por tu mensaje!",
  "settings.feedback.thanksBody": "Tu feedback ayuda a mejorar GymHub.",
  "settings.feedback.another": "Enviar otro",
  "settings.feedback.rating": "Valoración (opcional)",
  "settings.feedback.message": "Mensaje *",
  "settings.feedback.placeholder": "Escribe tu sugerencia o comentario…",

  // Settings: feedback
  "settings.feedback.stars": "{count} estrellas",

  // Settings: data reset
  "settings.reset.reformatted":
    "Calendario actualizado: {updated} eventos reformateados",
  "settings.reset.reformattedFailed":
    "Calendario actualizado: {updated} eventos reformateados, {failed} fallidos",

  // Settings: data reset
  "settings.reset.reformatTitle": "Reformatear Google Calendar",
  "settings.reset.reformatBody":
    "Aplica migraciones de BD y reescribe la descripción de todos los eventos del calendario con el formato actual.",
  "settings.reset.reformatConfirm":
    "Esto reescribe en Google Calendar la descripción de todos tus eventos. ¿Reformatear el calendario?",
  "settings.reset.reformatting": "Reformateando...",
  "settings.reset.reformat": "Reformatear calendario",
  "settings.reset.reformatError": "Error al reformatear el calendario",

  // Common
  "common.confirm": "Confirmar",

  // Login
  "login.authError": "Error al autenticar con Google. Revisa tu conexión.",
  "login.googleError":
    "Error en el inicio de sesión de Google. Inténtalo de nuevo.",
  "login.popupBlocked":
    "El navegador bloqueó la ventana de Google. Vuelve a pulsar el botón.",
  "login.feature.sync": "Sync con Google Calendar",
  "login.feature.analytics": "Analíticas en Tiempo Real",
  "login.feature.health": "Integración con Google Health",
  "login.tagline": "Inteligencia de entrenamiento avanzada",
  "login.signingIn": "Iniciando Sesión...",
  "login.signIn": "Entrar con Google",
  "login.protocol": "Protocolo v2.0 • 2026",
  "login.privacy": "Política de privacidad",
  "login.terms": "Términos del servicio",

  // Exercise requests
  "exercises.request.sent": "Solicitud enviada correctamente",

  // Exercise requests
  "exercises.request.sending": "Enviando...",
  "exercises.request.submit": "Enviar solicitud",

  // Exercise requests
  "common.select": "Seleccionar",
  "exercises.request.error": "Error al enviar la solicitud",
  "exercises.request.muscleGroup": "Grupo muscular",
  "exercises.request.exerciseName": "Nombre del ejercicio",
  "exercises.request.exercisePlaceholder": "ej. Press de banca",
  "exercises.request.muscleTitle": "Solicitar músculo con ejercicio",
  "exercises.request.muscleName": "Nombre del grupo muscular",
  "exercises.request.musclePlaceholder": "ej. Antebrazos",
  "exercises.request.firstExercise": "Primer ejercicio",
  "exercises.request.firstPlaceholder": "ej. Curl de muñeca",

  // Admin: feedback
  "admin.feedback.error": "Error al cargar el feedback.",
  "admin.feedback.empty": "Aún no hay feedback de usuarios.",
  "admin.feedback.noName": "Sin nombre",

  // Settings: health connection
  "settings.healthConn.connectError": "Error al conectar Google Health",
  "settings.healthConn.disconnected":
    "Google Health desconectado correctamente",
  "settings.healthConn.disconnectError": "Error al desconectar Google Health",
  "settings.healthConn.subtitle": "FC, calorías, sueño y minutos de actividad",
  "settings.healthConn.active": "Activo",
  "settings.healthConn.checkError": "No se pudo comprobar la conexión",
  "settings.healthConn.reconnectTitle": "Necesitas volver a conectar tu cuenta",
  "settings.healthConn.none": "Sin dispositivos conectados",
  "settings.healthConn.reconnectBody":
    "La conexión anterior dejó de estar disponible. Conecta Google Health para seguir sincronizando; tus datos anteriores se conservan.",
  "settings.healthConn.reconnect": "Reconectar con Google Health",
  "settings.healthConn.link": "Vincular Google Health",
  "settings.healthConn.incomplete": "Permisos incompletos",
  "settings.healthConn.connected": "Servicio Conectado",
  "settings.healthConn.missingPerms": "Falta aceptar algunos permisos",
  "settings.healthConn.syncActive": "Sincronización biométrica activa",
  "settings.healthConn.grantPerms": "Conceder permisos",
  "settings.healthConn.grant": "Conceder",
  "settings.healthConn.confirmDisconnect":
    "¿Desconectar? Los datos ya sincronizados se conservan.",
  "settings.healthConn.unlink": "Desvincular Dispositivo",

  // Settings: health connection
  "settings.healthConn.noLocation":
    "Sin permiso de ubicación no se mostrarán las rutas GPS de tus entrenos.",

  // Settings: exercise requests
  "settings.requests.newMuscle": "Nuevo grupo: {name}",
  "settings.requests.muscle": "Músculo: {name}",
  "settings.requests.rejected": "Denegadas ({count})",
  "settings.requests.approved": "Aprobadas ({count})",

  // Settings: exercise requests
  "settings.requests.updated": "Solicitud actualizada",
  "settings.requests.updateError": "Error al actualizar la solicitud",
  "common.saving": "Guardando...",
  "settings.requests.confirmDelete": "¿Eliminar esta solicitud pendiente?",
  "settings.requests.deleted": "Solicitud eliminada",
  "settings.requests.deleteError": "Error al eliminar la solicitud",
  "settings.requests.title": "Solicitudes de ejercicio",
  "settings.requests.subtitle":
    "Propón nuevos ejercicios o grupos musculares al administrador",
  "settings.requests.musclesError":
    "Error cargando músculos — el servidor está arrancando",
  "settings.requests.loadError": "Error cargando solicitudes",
  "settings.requests.pendingHeader": "Pendientes",
  "settings.requests.pending": "Pendiente",
  "settings.requests.editName": "Editar nombre",
  "settings.requests.rejectedOne": "Denegada",
  "settings.requests.approvedOne": "Aprobada",

  // Admin panel
  "admin.requests.muscle": "Músculo: {name}",
  "admin.requests.newMuscle": "Nuevo músculo: {name}",
  "admin.requests.reason": "Razón: {reason}",
  "admin.filter.pending": "Pendientes",
  "admin.filter.approved": "Aprobadas",
  "admin.filter.rejected": "Rechazadas",

  // Admin panel
  "admin.tab.library": "Biblioteca",
  "admin.tab.standardize": "Estandarizar",
  "admin.tab.requests": "Solicitudes",
  "admin.tab.data": "Datos",
  "admin.tab.feedback": "Feedback",

  // Admin panel
  "admin.selectMuscle": "Seleccionar músculo",
  "admin.editError": "Error al editar la solicitud",
  "admin.editBeforeApprove": "Editar antes de aprobar",
  "admin.approved": "Solicitud aprobada",
  "admin.approveError": "Error al aprobar",
  "admin.rejected": "Solicitud rechazada",
  "admin.rejectError": "Error al rechazar",
  "admin.requests.loadError": "No se pudieron cargar las solicitudes",
  "admin.requests.empty": "Sin solicitudes",
  "admin.reasonPlaceholder": "Razón (opcional)",
  "admin.approve": "Aprobar",
  "admin.reject": "Rechazar",
  "admin.title": "Panel de administración",
  "admin.subtitle": "Gestión de biblioteca, estandarización y datos",

  // Onboarding
  "onboarding.analytics.description":
    "KPIs del período: entrenamientos, volumen, duración y récords. Los gráficos muestran frecuencia semanal, volumen por sesión y progreso de cargas.",
  "onboarding.analytics.label": "Análisis",
  "onboarding.analytics.title": "Dashboard de Analíticas",
  "onboarding.calendar.description":
    "Sincroniza con Google Calendar. Usa ↺ para sincronizar, + para crear eventos futuros y ↑ para subir cardio de Google Health a Calendar.",
  "onboarding.calendar.label": "Calendario",
  "onboarding.calendar.title": "Calendario de Entrenamiento",
  "onboarding.done.description":
    "Empieza conectando Google Calendar y Google Health desde Ajustes. El tutorial está siempre disponible allí si lo necesitas.",
  "onboarding.done.label": "¡Listo!",
  "onboarding.done.title": "¡Ya conoces GymHub!",
  "onboarding.exercises.description":
    "Ejercicios organizados por músculo con tus récords personales. Pulsa cualquier card para ver vídeos de YouTube e imágenes de referencia.",
  "onboarding.exercises.label": "Ejercicios",
  "onboarding.exercises.title": "Biblioteca de Ejercicios",
  "onboarding.health.description":
    "Conecta Google Health desde Ajustes para ver pasos, frecuencia cardíaca, sueño, calorías y zonas activas en un único panel.",
  "onboarding.health.label": "Salud",
  "onboarding.health.title": "Métricas de Salud",
  "onboarding.history.description":
    "Todos tus entrenos, pasados y futuros. Filtra por músculo o por datos de salud. Pulsa cualquier ejercicio para abrir su ficha multimedia.",
  "onboarding.history.label": "Historial",
  "onboarding.history.title": "Historial de Entrenamientos",
  "onboarding.profile.description":
    "Añade tu altura en Ajustes para que GymChat pueda darte recomendaciones más precisas sobre cargas y progreso. Es opcional — puedes saltarte este paso.",
  "onboarding.profile.label": "Perfil",
  "onboarding.profile.title": "Completa tu perfil",
  "onboarding.welcome.description":
    "Este tutorial te guiará por las secciones principales. Pulsa Siguiente o los tabs para navegar.",
  "onboarding.welcome.label": "Inicio",
  "onboarding.welcome.title": "¡Bienvenido a GymHub!",

  // Onboarding
  "onboarding.start": "¡Empezar!",
  "common.next": "Siguiente",

  // Chat
  "chat.error.noSession": "Sesión no iniciada. Por favor inicia sesión.",
  "chat.error.noMessage": "No hay mensaje para enviar.",
  "chat.error.connect": "No se pudo conectar con GymChat.",
  "chat.error.connectionLost":
    "Se perdió la conexión con GymChat. Inténtalo de nuevo.",
  "chat.error.http": "Error del servidor ({status})",
  "chat.error.unknown": "Error desconocido",
  "chat.error.assistant": "No se pudo conectar con el asistente IA.",
  "chat.card.fallbackTitle": "Contenido",
  "chat.card.pr.previous": "Anterior: {value}, {date}",
  "chat.card.summary.open": "Abrir entrenamiento",
  "chat.card.summary.record": "Récord",
  "chat.card.unsupported": "Para ver este contenido hay que actualizar la app.",
  "chat.status.reading_data": "Revisando tus datos…",
  "chat.status.building_chart": "Preparando el gráfico…",
  "chat.status.building_plan": "Preparando el plan…",
  "chat.card.chart.empty": "Sin datos en este periodo",
  "chat.card.chart.error": "No se pudo cargar el gráfico.",
  "chat.card.chart.viewTable": "Ver como tabla",
  "chat.card.chart.hideTable": "Ocultar tabla",
  "chat.card.chart.asOf": "Datos a {date}",
  "chat.card.chart.col.date": "Fecha",
  "chat.card.chart.col.week": "Semana",
  "chat.card.chart.col.volume": "Volumen (kg)",
  "chat.card.chart.col.muscle": "Músculo",
  "chat.card.chart.col.count": "Entrenamientos",
  "chat.card.chart.col.duration": "Duración (min)",
  "chat.card.chart.col.value": "Valor",
  "chat.card.chart.col.unit": "Unidad",
  "chat.card.chart.col.efficiency": "Eficiencia (%)",
  "chat.unlimited": "Sin límite",
  "chat.subtitle": "Asistente de fitness",
  "chat.memory.aria": "Memoria del asistente",
  "chat.memory.proposal": "¿Quieres que lo recuerde?",
  "chat.memory.accept": "Recordar",
  "chat.memory.reject": "No",
  "chat.memory.title": "Memoria",
  "chat.clearConfirm": "¿Borrar todo el historial?",
  "chat.clearError": "No se pudo borrar el historial",
  "chat.memory.deleteConfirm": "¿Borrar este recuerdo?",
  "chat.memory.deleteError": "No se pudo borrar el recuerdo",
  "chat.clear": "Borrar historial",
  "chat.close": "Cerrar asistente",
  "chat.memory.add": "Añadir",
  "chat.memory.keyPlaceholder": "Clave (ej: objetivo)",
  "chat.memory.valuePlaceholder": "Valor (ej: ganar masa muscular)",
  "chat.memory.saveError": "No se pudo guardar el recuerdo",
  "chat.memory.empty": "Sin recuerdos guardados aún",
  "chat.memory.edit": "Editar recuerdo: {key}",
  "chat.memory.delete": "Borrar recuerdo: {key}",
  "chat.startFailed": "No se pudo iniciar el asistente",
  "chat.startFailedBody":
    "GymChat no responde tras {seconds}s. El servicio puede estar caído o reiniciándose. Inténtalo de nuevo en unos segundos.",
  "chat.starting": "Iniciando asistente…",
  "chat.startingBody":
    "El servidor del asistente todavía no responde. GymChat sigue intentando conectarse.",
  "chat.greeting": "Hola, {name}",
  "chat.emptyHint":
    "Pregúntame por tus entrenamientos, récords o salud, o pídeme un gráfico o un plan semanal.",
  "chat.limitReached": "Límite alcanzado",
  "chat.limitUsed": "Has usado {used}/{limit} consultas.",
  "chat.limitAvailable": "Disponible en {time}.",
  "chat.placeholder": "Escribe un mensaje...",
  "chat.send": "Enviar mensaje",
  "chat.example.month": "¿Cuántos entrenos hice este mes?",
  "chat.example.record": "¿Cuál es mi récord en press banca?",
  "chat.example.cardio": "Sube los cardios pendientes de Google Health",
  "chat.example.neglected": "¿Qué músculos tengo descuidados?",

  // Layout
  "layout.openAssistant": "Abrir asistente IA",
  "settings.calendarsError": "Error al cargar los calendarios",

  // Standardize exercises
  "standardize.search": "Buscar en {muscle}…",
  "standardize.selected": "Seleccionados ({count})",
  "standardize.merge": "Unificar ({count})",
  "standardize.pickTwo": "Selecciona al menos 2 ejercicios",
  "standardize.needName": "Escribe el nombre canónico",
  "standardize.error": "Error al estandarizar",
  "standardize.loadError": "No se pudieron cargar los ejercicios",
  "standardize.noMatches": "Sin coincidencias",
  "standardize.noExercises": "Sin ejercicios",
  "standardize.hint":
    "Haz clic en dos o más ejercicios equivalentes para unificarlos",
  "standardize.mixedMuscles": "Ejercicios de grupos musculares distintos",
  "standardize.canonicalName": "Nombre canónico",
  "standardize.canonicalPlaceholder": "ej: press de banca",
  "standardize.title": "Estandarizar ejercicios",
  "standardize.subtitle":
    "Selecciona ejercicios equivalentes y unifícalos bajo un nombre canónico",

  // Exercise search
  "exercises.search.placeholder": "Buscar ejercicio por nombre…",
  "exercises.search.label": "Buscar ejercicio",
  "exercises.search.clear": "Borrar búsqueda",
  "exercises.search.muscleFilter": "Filtrar por músculo",
  "exercises.search.error": "No se pudo buscar en el catálogo",
  "exercises.search.empty": "Ningún ejercicio coincide con tu búsqueda",
  "exercises.search.count": "{shown} de {total}",
  "exercises.search.more": "Ver más",
  "exercises.search.alias": "también «{name}»",
  "exercises.search.add": "Añadir ejercicio",
  "exercises.search.library": "Biblioteca de ejercicios",
  "exercises.search.libraryHint":
    "Busca en todo el catálogo, también en inglés",

  // Admin catalog
  "admin.catalog.hint":
    "Catálogo de solo lectura. Los ejercicios nuevos llegan por solicitudes; los duplicados se unifican en «Estandarizar» y «Pendientes».",

  // Exercises page
  "exercises.other": "Otros",
  "exercises.search.toggle": "Buscar en la biblioteca",

  // Sync summaries (built from the counts the backend returns)
  "calendar.sync.matched": "{n} emparejado(s)",
  "calendar.sync.calendarUpdated": "{n} actualizado(s) en Calendar",
  "calendar.sync.rematched": "{n} re-emparejado(s) (datos nuevos)",
  "calendar.sync.notFound": "{n} sin coincidencia",
  "calendar.sync.failed": "{n} con error",
  "calendar.sync.pending": "{n} pendientes (límite de peticiones)",
  "calendar.sync.added": "{n} actividad(es) añadida(s) al calendario",
  "calendar.sync.healthSummary": "Sincronización de salud: {parts}.",
  "calendar.sync.activitiesSummary":
    "Sincronización de actividades de salud: {parts}.",
  "calendar.import.full":
    "Se sincronizaron {n} entrenamientos desde Google Calendar (completa).",
  "calendar.import.incremental":
    "Se sincronizaron {n} entrenamientos desde Google Calendar (incremental).",
  "calendar.import.deleted": "({n} entrenamientos huérfanos eliminados)",
  "calendar.import.kept":
    "({n} se dejaron sin cambios: líneas de ejercicio no reconocidas en el evento)",
  "standardize.merged":
    "Se unificaron {merged} ejercicios en «{name}». Se actualizaron {workouts} entrenamientos.",
} as const;

export type MessageKey = keyof typeof messages;

const legal: Record<LegalKind, LegalDocument> = {
  privacy: {
    title: "Política de privacidad",
    updated: "Última actualización: 27 de diciembre de 2026",
    translationNote: "Esta es una traducción del texto en inglés.",
    sections: [
      {
        heading: "1. Introducción",
        blocks: [
          {
            p: `GymHub es una plataforma personal de fitness para registrar y planificar entrenamientos, ver analíticas y conversar con un asistente de IA. GymHub decide cómo se usan los datos descritos aquí. Contacto: ${EMAIL}`,
          },
        ],
      },
      {
        heading: "2. Datos que recopilamos",
        blocks: [
          {
            ul: [
              "**Cuenta de Google**: tu nombre, correo electrónico, foto de perfil e identificador de la cuenta, obtenidos al iniciar sesión.",
              "**Lo que introduces**: tu altura, idioma, registros de peso y grasa corporal, entrenamientos (ejercicios, series, repeticiones, pesos y horas), sesiones planificadas, notas de las sesiones, comentarios y solicitudes de ejercicios.",
              "**Google Calendar** (opcional): el acceso se pide solo cuando lo conectas. GymHub lista tus calendarios, puede crear uno, importa entrenamientos desde los eventos del calendario elegido (el principal si no eliges ninguno) y crea, edita y elimina en él eventos de entrenamiento. Los datos de salud de una sesión solo se escriben en esos eventos si lo activas en Ajustes.",
              "**Google Health** (opcional): sesiones de ejercicio, actividad diaria (pasos, pisos, distancia, calorías y minutos activos), frecuencia cardíaca y sueño. Las rutas GPS se piden a Google Health para dibujar el mapa cuando abres una actividad, y GymHub no las guarda.",
              "**Asistente de IA** (opcional): tus mensajes y sus respuestas, los datos sobre ti que confirmas que puede guardar («memorias») y cuándo enviaste mensajes, para aplicar el límite de uso.",
              "**Datos técnicos**: una cookie de sesión, preferencias guardadas en tu navegador y registros del servidor, que pueden incluir tu correo.",
            ],
          },
        ],
      },
      {
        heading: "3. Para qué los usamos y con qué base legal",
        blocks: [
          {
            ul: [
              "Para gestionar tu cuenta, tus entrenamientos y tus analíticas: es necesario para prestar el servicio que pides.",
              "Para conectar Google Calendar y Google Health y para usar el asistente: tu consentimiento, que das al autorizar a Google y dentro de la app, y que puedes retirar.",
              "Para mantener el servicio seguro, limitar abusos y corregir errores: nuestro interés legítimo.",
              "No vendemos tus datos ni los usamos para publicidad.",
            ],
          },
        ],
      },
      {
        heading: "4. Asistente de IA",
        blocks: [
          {
            p: "El asistente funciona con Google Gemini y es para mayores de 18 años. Cuando envías un mensaje, GymHub envía a Google tu mensaje, la conversación reciente, tu nombre y tus datos de entrenamiento. Tu altura, peso, grasa corporal, sueño, frecuencia cardíaca, calorías, datos de Google Health y memorias guardadas solo se envían si además permites los datos de salud en el asistente.",
          },
          {
            p: "Puede proponer una memoria, por ejemplo un objetivo o una limitación: solo se guarda si la confirmas. Un plan propuesto se añade a tu calendario solo cuando pulsas el botón. Puedes borrar el historial y eliminar memorias desde el chat.",
          },
          {
            p: "Sus respuestas se generan automáticamente, pueden ser erróneas y no son consejo médico.",
          },
        ],
      },
      {
        heading: "5. Quién recibe tus datos",
        blocks: [
          {
            p: "Usamos estos proveedores, que pueden tratar datos fuera de tu país, incluso fuera del Espacio Económico Europeo:",
          },
          {
            ul: [
              "**Google**: inicio de sesión, Google Calendar, Google Health y el modelo Gemini del asistente.",
              "**Oracle Cloud**: aloja el servidor y la base de datos.",
              "**Cloudflare**: el tráfico entre tu navegador y el servidor pasa por él.",
              "**Backblaze B2**: guarda copias de seguridad de la base de datos fuera del servidor.",
              "**Contenido que tu navegador carga directamente**, con lo que el proveedor ve tu dirección IP: Google (inicio de sesión y recursos de la página, tu foto de perfil), YouTube (videos de ejercicios, cuando pulsas reproducir o si permites que se carguen), OpenStreetMap (teselas del mapa de la zona de una ruta) y los alojamientos de algunas imágenes de ejercicios.",
            ],
          },
          {
            p: "Los administradores de GymHub pueden leer los comentarios y solicitudes de ejercicios que envías, junto con quién los envió.",
          },
        ],
      },
      {
        heading: "6. Almacenamiento y seguridad",
        blocks: [
          {
            p: "Tus datos se guardan en una base de datos PostgreSQL en un servidor virtual de Oracle Cloud. Los tokens de acceso a Google Health y Google Calendar se guardan cifrados.",
          },
        ],
      },
      {
        heading:
          "7. Política de datos de usuario de los servicios de API de Google",
        blocks: [
          {
            p: "El uso que GymHub hace de la información recibida de las API de Google cumple la [Política de datos de usuario de los servicios de API de Google](https://developers.google.com/terms/api-services-user-data-policy), incluidos los requisitos de uso limitado.",
          },
        ],
      },
      {
        heading: "8. Tus opciones y derechos",
        blocks: [
          {
            ul: [
              "En la app puedes retirar cada permiso, eliminar entrenamientos y registros de peso, borrar el historial del chat, eliminar memorias y desconectar Google Calendar o Google Health. Al desconectar se conservan los datos ya sincronizados.",
              "En Ajustes también puedes descargar tus datos, eliminar lo importado de Google Health y cerrar la sesión en todos los dispositivos.",
              "En Ajustes puedes eliminar tu cuenta. Los eventos de tu Google Calendar se quedan, salvo que pidas borrarlos.",
              "Puedes pedir acceder a tus datos, corregirlos, eliminarlos, limitar su uso o recibir una copia, oponerte a su tratamiento y retirar tu consentimiento. También puedes reclamar ante tu autoridad de protección de datos.",
            ],
          },
        ],
      },
      {
        heading: "9. Conservación de los datos",
        blocks: [
          {
            p: "Los mensajes con el asistente de IA, los tuyos y sus respuestas, se eliminan 12 meses después de enviarse, junto con el registro de cuándo los enviaste. Los demás datos se conservan hasta que los eliminas o nos pides eliminarlos. Las copias de seguridad conservan los datos eliminados hasta que rotan. La cookie de sesión caduca a los 30 días. Los eventos escritos en tu Google Calendar permanecen en tu cuenta de Google.",
          },
        ],
      },
      {
        heading: "10. Contacto",
        blocks: [
          {
            p: `Para cualquier pregunta o solicitud sobre privacidad, escríbenos a: ${EMAIL}`,
          },
        ],
      },
    ],
  },
  terms: {
    title: "Términos del servicio",
    updated: "Última actualización: 27 de diciembre de 2026",
    translationNote: "Esta es una traducción del texto en inglés.",
    sections: [
      {
        heading: "1. Aceptación de los términos",
        blocks: [
          {
            p: "Al acceder o usar GymHub («el Servicio») aceptas estos Términos del servicio. Si no estás de acuerdo, no uses el Servicio.",
          },
        ],
      },
      {
        heading: "2. Descripción del servicio",
        blocks: [
          {
            p: "GymHub es una plataforma personal de seguimiento de fitness que permite registrar y planificar entrenamientos, ver analíticas, usar un asistente de IA y sincronizar con Google Calendar, donde también escribe, y con Google Health. El Servicio es gratuito, para uso personal y no comercial.",
          },
        ],
      },
      {
        heading: "3. Cuentas de usuario",
        blocks: [
          {
            ul: [
              "Debes iniciar sesión con una cuenta de Google válida. Eres responsable de mantener la seguridad de tu cuenta.",
              "Te comprometes a no usar el Servicio con fines ilícitos ni de forma que pueda perjudicar a otras personas.",
            ],
          },
        ],
      },
      {
        heading: "4. Integraciones de terceros",
        blocks: [
          {
            p: "El Servicio se integra con Google Calendar, Google Health y Google Gemini. El uso de esas integraciones se rige además por los Términos del servicio y las Políticas de privacidad de Google. GymHub no está afiliado a Google LLC.",
          },
        ],
      },
      {
        heading: "5. Asistente de IA",
        blocks: [
          {
            p: "Las respuestas del asistente las genera automáticamente Google Gemini. Pueden ser erróneas o incompletas y no son consejo médico, nutricional ni de entrenamiento de un profesional. Revísalas antes de actuar y consulta a un profesional ante dolor, lesiones o problemas de salud. El número de mensajes puede estar limitado.",
          },
        ],
      },
      {
        heading: "6. Datos y privacidad",
        blocks: [
          {
            p: "El uso del Servicio se rige además por nuestra [Política de privacidad](/privacy), que se incorpora a estos Términos por referencia.",
          },
        ],
      },
      {
        heading: "7. Exclusión de garantías",
        blocks: [
          {
            p: "El Servicio se ofrece «tal cual», sin garantías de ningún tipo, expresas o implícitas. No garantizamos que funcione sin interrupciones ni errores, ni que sea seguro. Los datos de fitness de la app son solo informativos y no constituyen consejo médico.",
          },
        ],
      },
      {
        heading: "8. Limitación de responsabilidad",
        blocks: [
          {
            p: "En la máxima medida permitida por la ley, GymHub y su desarrollador no responderán de daños indirectos, incidentales o consecuentes derivados del uso del Servicio.",
          },
        ],
      },
      {
        heading: "9. Cambios en los términos",
        blocks: [
          {
            p: "Podemos actualizar estos Términos. Seguir usando el Servicio tras publicarse los cambios supone aceptarlos.",
          },
        ],
      },
      {
        heading: "10. Contacto",
        blocks: [
          {
            p: `¿Preguntas sobre estos Términos? Escríbenos a: ${EMAIL}`,
          },
        ],
      },
    ],
  },
};

export default defineLocale({
  code: "es",
  nativeName: "Español",
  intlTag: "es-ES",
  dateFns,
  messages,
  legal,
});
