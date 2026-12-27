import { enUS as dateFns } from "date-fns/locale/en-US";
import { defineLocale } from "../defineLocale";
import { EMAIL, type LegalDocument, type LegalKind } from "../legalTypes";
import type { MessageKey } from "./es";

/** English bundle. A key that is missing here falls back to Spanish. */
const messages: Partial<Record<MessageKey, string>> = {
  "common.search": "Search…",
  "common.noResults": "No results",
  "common.retry": "Retry",
  "common.musclesLoadError": "Could not load muscles",
  "consent.welcome.title": "Before you start",
  "consent.welcome.intro":
    "Everything is optional and you can change it in Settings.",
  "consent.welcome.continue": "Continue",
  "consent.videos.name": "YouTube videos",
  "consent.videos.body":
    "Exercise videos load when you open them and YouTube receives your IP address. Without this, they load only when you press play.",
  "consent.videos.allow": "Allow videos",
  "consent.videos.withdraw": "Stop loading videos",
  "consent.section": "Privacy and permissions",
  "consent.accept": "Allow",
  "consent.decline": "Not now",
  "consent.withdraw": "Withdraw",
  "consent.review": "Review the permission",
  "consent.allowedOn": "Allowed on {date}",
  "consent.notAllowed": "Not allowed",
  "consent.loadError": "Could not load your permissions",
  "consent.saveError": "Could not save the permission",
  "consent.withdrawError": "Could not withdraw the permission",
  "consent.privacyLink": "Privacy Policy",
  "consent.age": "I am 18 or older",
  "consent.health_sync.name": "Sync Google Health",
  "consent.health_sync.title": "Allow Google Health sync",
  "consent.health_sync.imports":
    "GymHub imports from Google Health your exercise sessions, daily activity (steps, floors, distance, calories and active minutes), heart rate, sleep and, when you open an activity, its GPS route.",
  "consent.health_sync.use":
    "It is used to show you your health data and analytics and to complete your workouts.",
  "consent.health_sync.undo":
    "You can withdraw this in Settings or disconnect Google Health. What was already imported is kept until you delete it or ask us to.",
  "consent.health_sync.withdraw":
    "Stop syncing? What was already imported is kept.",
  "consent.health_sync.paused": "Health sync is paused until you allow it.",
  "consent.ai_chat.name": "AI assistant",
  "consent.ai_chat.title": "Before you use the assistant",
  "consent.ai_chat.sent":
    "The assistant runs on Google Gemini. Each message is sent to Google with your earlier messages, your name and your training data.",
  "consent.ai_chat.advice":
    "Its answers can be wrong and are not medical advice.",
  "consent.ai_chat.undo":
    "You can withdraw this in Settings. The rest of GymHub works without it.",
  "consent.ai_chat.withdraw": "Withdraw the assistant's permission?",
  "consent.ai_health_data.name": "Health data in the assistant",
  "consent.ai_health_data.title": "Let the assistant use your health data",
  "consent.ai_health_data.optional":
    "Optional: let the assistant use my health data",
  "consent.ai_health_data.body":
    "Google Gemini also receives your weight, body fat, sleep, heart rate, calories and Google Health data, and the assistant can save and use memories about you. Without it, it only works with your training data.",
  "consent.ai_health_data.withdraw":
    "Stop sharing health data with the assistant?",
  "common.cancel": "Cancel",
  "common.save": "Save",

  "nav.openMenu": "Open menu",
  "nav.analytics": "Analytics",
  "nav.calendar": "Calendar",
  "nav.history": "History",
  "nav.exercises": "Exercises",
  "nav.health": "Health",

  "data.title": "Your data",
  "data.export.text": "Everything we keep about you, in a JSON file.",
  "data.export.action": "Download my data",
  "data.export.error": "Could not download your data",
  "data.calendar.text":
    "Stop syncing with Google Calendar. The events stay in your calendar.",
  "data.calendar.action": "Disconnect Google Calendar",
  "data.calendar.confirm": "Disconnect Google Calendar?",
  "data.calendar.done": "Google Calendar disconnected",
  "data.calendar.error": "Could not disconnect Google Calendar",
  "data.health.text":
    "Disconnect Google Health and delete what was imported. Workouts and weight records are kept.",
  "data.health.action": "Delete Google Health data",
  "data.health.confirm": "Delete the imported data? This cannot be undone.",
  "data.health.done": "Google Health data deleted",
  "data.health.error": "Could not delete the health data",
  "data.stillListed":
    "Google may still list the access. You can remove it in your Google account permissions.",
  "data.sessions.text": "Sign out on every device, including this one.",
  "data.sessions.action": "Sign out everywhere",
  "data.sessions.confirm": "Sign out on every device?",
  "data.sessions.error": "Could not sign out everywhere",
  "data.delete.text": "Delete your account and your data.",
  "data.delete.action": "Delete account",
  "data.delete.title": "Delete your account",
  "data.delete.goes":
    "Your account, workouts, weight records, health data, conversations, memories and permissions are deleted, and Google is disconnected. This cannot be undone.",
  "data.delete.stays":
    "Events in your Google Calendar stay unless you ask to delete them, the shared exercise catalog does not change, and backups keep the data until they rotate.",
  "data.delete.exportFirst": "Download my data first",
  "data.delete.events": "Also delete the events GymHub created in my calendar",
  "data.delete.word": "DELETE",
  "data.delete.type": "Type {word} to confirm",
  "data.delete.confirm": "Delete my account",
  "data.delete.error": "Could not delete the account",
  "data.delete.left":
    "Your account was deleted, but {count} events are still in your calendar. Delete them by hand.",
  "data.delete.leave": "Leave",
  "data.calendarHealth.label": "Write my health metrics into Calendar events",
  "data.calendarHealth.remove": "Remove from past events",
  "data.calendarHealth.found": "{count} events hold metrics. Remove them?",
  "data.calendarHealth.none": "No event holds health metrics",
  "data.calendarHealth.cleaned": "Metrics removed from your events",
  "data.calendarHealth.failed":
    "{count} events could not be cleaned. Try again.",
  "data.calendarHealth.error": "Could not complete the action",
  "settings.title": "Settings",
  "settings.subtitle": "Account and integrations",
  "settings.admin": "Administrator",
  "settings.logout": "Log out",
  "settings.height.placeholder": "Height",
  "settings.height.invalid": "Invalid height (50–300 cm)",
  "settings.height.saved": "Height updated",
  "settings.height.error": "Could not save the height",
  "settings.calendar.description": "Optional: sync workouts with your calendar",
  "settings.calendar.withoutIt": "You can log workouts without connecting it.",
  "settings.calendar.active": "Active calendar",
  "settings.calendar.select": "Select calendar",
  "settings.calendar.created": "Calendar created and set up",
  "settings.calendar.configured": "Calendar configured",
  "settings.calendar.configureError": "Could not configure the calendar",
  "settings.calendar.syncHistory": "Sync history",
  "settings.calendar.syncDone": "Sync completed",
  "settings.calendar.syncError": "Sync failed.",
  "settings.calendar.connect": "Connect Google Calendar",
  "settings.calendar.accessMissing":
    "Calendar permissions are missing. Connect again and accept all of them.",
  "settings.calendar.wrongAccount":
    "That is not the Google account you signed in with. Connect with the same one.",
  "settings.calendar.connectError": "Could not connect Google Calendar",

  "language.label": "Language",
  "language.choose": "Choose language",
  "language.saved": "Language updated",
  "language.error": "Could not save the language",

  "pending.tab": "Pending",
  "pending.loading": "Loading pending exercises…",
  "pending.empty": "No exercises are waiting to be mapped.",
  "pending.errorTitle": "Could not load the pending exercises",
  "pending.summary": "{muscle} · {sets} sets · {users} users",
  "calendar.noGroup": "No group",
  "calendar.timeUpdated": "Time updated",
  "calendar.timeUpdateError": "Could not save the time",
  "calendar.timeInvalidRange": "The end time must be after the start time",
  "health.page.synced": "Data synced successfully",
  "analytics.frequency.other": "Other",
  "pending.noMuscle": "No group",
  "pending.approve": "Approve",
  "pending.approved": '"{name}" approved',
  "pending.approveError": "Could not approve the exercise",
  "pending.merge": "Merge",
  "pending.mergeInto": "Merge {name} into",
  "pending.mergePick": "Choose an exercise…",
  "pending.mergeConfirm": "Confirm merge",
  "pending.merged": '"{name}" merged into "{target}"',
  "pending.mergeError": "Could not merge the exercise",
  "pending.targetsLoading": "Loading exercises…",
  "pending.targetsError": "Could not load the exercises",
  "pending.targetsEmpty": "There are no exercises in this group to merge into.",

  "figure.primary": "Primary",
  "figure.secondary": "Secondary",
  "figure.front": "Front",
  "figure.back": "Back",
  "figure.view": "Figure view",
  "figure.none": "No muscles",

  "exercise.detail.instructions": "Instructions",
  "exercise.detail.noInstructions": "This exercise has no instructions yet.",
  "exercise.detail.loadError": "Could not load the exercise details",

  "exercise.info.level": "Level",
  "exercise.info.equipment": "Equipment",
  "exercise.info.mechanic": "Mechanic",
  "exercise.info.force": "Force",
  "exercise.info.category": "Category",

  "exercise.value.level.beginner": "Beginner",
  "exercise.value.level.intermediate": "Intermediate",
  "exercise.value.level.expert": "Expert",
  "exercise.value.equipment.barbell": "Barbell",
  "exercise.value.equipment.dumbbell": "Dumbbell",
  "exercise.value.equipment.cable": "Cable",
  "exercise.value.equipment.machine": "Machine",
  "exercise.value.equipment.kettlebells": "Kettlebell",
  "exercise.value.equipment.body_only": "Body only",
  "exercise.value.equipment.bands": "Bands",
  "exercise.value.equipment.e_z_curl_bar": "EZ bar",
  "exercise.value.equipment.exercise_ball": "Exercise ball",
  "exercise.value.equipment.foam_roll": "Foam roll",
  "exercise.value.equipment.medicine_ball": "Medicine ball",
  "exercise.value.equipment.other": "Other",
  "exercise.value.mechanic.compound": "Compound",
  "exercise.value.mechanic.isolation": "Isolation",
  "exercise.value.force.push": "Push",
  "exercise.value.force.pull": "Pull",
  "exercise.value.force.static": "Static",
  "exercise.value.category.strength": "Strength",
  "exercise.value.category.powerlifting": "Powerlifting",
  "exercise.value.category.olympic_weightlifting": "Olympic weightlifting",
  "exercise.value.category.strongman": "Strongman",
  "exercise.value.category.cardio": "Cardio",
  "exercise.value.category.stretching": "Stretching",
  "exercise.value.category.plyometrics": "Plyometrics",

  "exercise.tracking.weight_reps": "Weight × reps",
  "exercise.tracking.reps": "Reps",
  "exercise.tracking.duration": "Duration",
  "exercise.tracking.weight_duration": "Weight × duration",
  "exercise.tracking.cardio": "Cardio",

  "muscle.chest": "chest",
  "muscle.shoulders": "shoulders",
  "muscle.triceps": "triceps",
  "muscle.biceps": "biceps",
  "muscle.back": "back",
  "muscle.abs": "abs",
  "muscle.glutes": "glutes",
  "muscle.hamstrings": "hamstrings",
  "muscle.quadriceps": "quadriceps",
  "muscle.calves": "calves",
  "muscle.cardio": "cardio",

  // Shared
  "common.loading": "Loading…",
  "onboarding.step": "Go to step {n}",
  "chat.card.plan.add": "Add to my plan",
  "chat.card.plan.adding": "Adding…",
  "chat.card.plan.edit": "Change",
  "chat.card.plan.editPrefix": "Change the plan: ",
  "chat.card.plan.discard": "Discard",
  "chat.card.plan.open": "See the week in the calendar",
  "chat.card.plan.added": "Plan added",
  "chat.card.plan.addedOn": "Added on {date}",
  "chat.card.plan.synced": "Synced to Google Calendar",
  "chat.card.plan.count": "{n} exercises",
  "chat.card.plan.countOne": "1 exercise",
  "chat.card.plan.replaced": "Replaced by a newer plan",
  "chat.card.plan.past": "These dates have passed",
  "chat.card.plan.error": "The plan could not be added",
  "chat.card.plan.calendarFailed":
    "The sessions are saved, but did not reach Google Calendar: {list}",
  "calendar.tick.done": "Mark {name} as done",
  "calendar.tick.error": "It could not be saved",
  "calendar.notes.label": "Notes",
  "calendar.notes.add": "Add a note",
  "calendar.notes.edit": "Edit note",
  "common.close": "Close",
  "common.delete": "Delete",
  "common.edit": "Edit",
  "common.previous": "Previous",
  "common.back": "Back",
  "common.retrying": "Retrying…",
  "errorState.title": "Could not load the data",
  "errorState.message":
    "There was a problem reaching the server. Check your connection and try again.",
  "period.week": "Week",
  "period.month": "Month",
  "period.quarter": "Quarter",
  "period.halfYear": "Half year",
  "period.semester": "Semester",
  "period.year": "Year",
  "period.all": "All",
  "wakeup.title": "Starting server…",
  "wakeup.message":
    "The server is not responding yet. GymHub keeps trying to connect.",

  // Analytics: frequency
  "analytics.frequency.title": "Frequency Analysis",
  "analytics.frequency.subtitle": "Training distribution",
  "analytics.frequency.byMuscle": "Muscle",
  "analytics.frequency.byExercise": "Exercise",
  "analytics.frequency.error": "Could not load the exercise frequency.",
  "analytics.frequency.empty": "No exercises logged in this period.",
  "analytics.frequency.byMuscleGroup": "By Muscle Group",
  "analytics.frequency.byExerciseTable": "By Exercise",
  "analytics.frequency.volumeMetrics": "Volume Metrics",
  "analytics.frequency.colExercise": "Exercise",
  "analytics.frequency.colSets": "Total Sets",

  // Analytics: weight progress and KPIs
  "analytics.evolution.title": "Evolution",
  "analytics.evolution.pick": "Pick a muscle or exercise",
  "analytics.evolution.muscle": "Muscle",
  "analytics.evolution.exercise": "Exercise",
  "analytics.evolution.volume": "Volume",
  "analytics.evolution.share": "Share of total volume",
  "analytics.evolution.best": "Best",
  "analytics.evolution.record": "Best of the period",
  "analytics.evolution.average": "Average",
  "analytics.evolution.change": "First to last",
  "analytics.evolution.sessionsCount": "{count} sessions",
  "analytics.health.title": "Training and health",
  "analytics.health.weight": "Weight",
  "analytics.health.bodyFat": "Body fat",
  "analytics.health.sleep": "Sleep",
  "analytics.health.restingHr": "Resting HR",
  "analytics.health.steps": "Steps",
  "analytics.health.average": "Weekly average",
  "analytics.health.correlation": "Correlation with volume",
  "analytics.health.empty": "No data for this metric in the selected period.",
  "analytics.health.error": "Could not load the health data.",
  "analytics.weight.title": "Load Performance",
  "analytics.weight.subtitle": "Progress over time per exercise",
  "analytics.weight.noExercises": "No exercises trained in this period.",
  "analytics.weight.select": "Select exercise",
  "analytics.weight.pick": "Select an exercise to see its progress.",
  "analytics.weight.error": "Could not load the data.",
  "analytics.weight.empty": "No data for this exercise in the selected period.",
  "analytics.kpi.sets": "Sets",
  "analytics.kpi.reps": "Reps",
  "analytics.kpi.setsPerSession": "Sets per session",
  "analytics.kpi.volumePerSession": "Volume per session",
  "analytics.kpi.time": "Time under work",
  "analytics.noPrevious": "No data from the previous period to compare with",
  "analytics.noPreviousShort": "No previous data",
  "analytics.distribution.title": "Sets by exercise",
  "analytics.distribution.empty": "No exercises in this period",
  "analytics.kpi.workouts": "Workouts",
  "analytics.kpi.volume": "Total Volume",
  "analytics.kpi.duration": "Average Duration",
  "analytics.kpi.records": "Records",
  "analytics.kpi.prevPeriod": "{count} previous period",
  "analytics.kpi.totalInPeriod": "total in the period",
  "analytics.kpi.kgMoved": "total kg moved",
  "analytics.kpi.perSession": "per session",
  "analytics.kpi.newMaxes": "new personal bests this period",

  // Analytics: charts and page
  "analytics.volume.title": "Volume per Session",
  "analytics.volume.subtitle": "Total load accumulated per workout (kg)",
  "analytics.volume.legacyNote":
    "Dotted line: earlier estimate, not comparable",
  "analytics.weekShort": "W{n}",
  "analytics.average": "Average",
  "analytics.volume.empty": "No volume data in this period",
  "analytics.weekly.title": "Weekly Frequency",
  "analytics.weekly.subtitle": "Workouts per week",
  "analytics.weekly.empty": "No workouts in this period",
  "analytics.weekly.tooltip": "{count} workouts",
  "analytics.duration.title": "Session Duration",
  "analytics.duration.subtitle": "Distribution by time range",
  "analytics.duration.sessions": "Sessions",
  "analytics.duration.empty": "No duration data in this period",
  "analytics.duration.tooltipOne": "{count} session ({pct}%)",
  "analytics.duration.tooltipMany": "{count} sessions ({pct}%)",
  "analytics.balance.title": "Muscle Balance",
  "analytics.balance.subtitle": "Weekly volume per muscle group (kg)",
  "analytics.balance.empty": "No data in this period",
  "analytics.page.title": "Performance Analysis",
  "analytics.page.subtitle": "Data-driven training intelligence",
  "analytics.page.sectionError": "Could not load this section",
  "analytics.page.loadError":
    "Could not load your analytics. Check your connection and try again.",
  "analytics.page.trends": "Trends",
  "analytics.page.composition": "Composition and consistency",

  // Health
  "health.activity.empty": "No activity data in the selected period.",
  "health.activity.title": "Physical Activity",

  // Health
  "health.sleep.empty": "No sleep data in the selected period.",
  "health.sleep.title": "Sleep",

  // Health
  "health.distribution.title": "Activity distribution",
  "health.distribution.subtitle": "% of recorded time by intensity",
  "health.distribution.sedentary": "Sedentary",
  "health.distribution.light": "Light",
  "health.distribution.moderate": "Moderate",
  "health.distribution.intense": "Intense",

  // Health
  "health.calories.title": "Calories burned and resting HR",
  "health.calories.subtitle":
    "A lower resting HR over time indicates better cardiovascular fitness",
  "health.calories.name": "Calories",
  "health.calories.restingHr": "Resting HR",

  // Health
  "health.notConnected.reconnectTitle": "Reconnect Google Health",
  "health.notConnected.title": "Google Health not connected",
  "health.notConnected.reconnectBody":
    "Your previous connection is no longer valid. Reconnect Google Health to see your health data.",
  "health.notConnected.body": "Connect Google Health to see your health data.",
  "health.notConnected.reconnectCta": "Reconnect in Settings →",
  "health.notConnected.cta": "Go to Settings →",

  // Health
  "health.sync.updating": "Updating…",
  "health.sync.noData": "No data — press Sync to import the full history",

  // Health: sync
  "health.sync.last": "Last sleep: {sleep} · Last activity: {activity}",

  // Health
  "health.efficiency.title": "Efficiency distribution",
  "health.efficiency.subtitle": "How consistent is your sleep?",
  "health.efficiency.nights": "Nights",

  // Health
  "health.kpi.vsPrev": "vs prev. period",
  "health.kpi.steps": "Steps / day",
  "health.kpi.calories": "Calories / day",
  "health.kpi.efficiency": "Sleep eff.",
  "health.kpi.excellent": "Excellent",
  "health.kpi.acceptable": "Acceptable",
  "health.kpi.improvable": "Needs work",
  "health.kpi.hours": "Sleep hours",
  "health.kpi.goalReached": "Goal reached",

  // Health: KPI vars
  "health.kpi.max": "Max: {value}",
  "health.kpi.missing": "{hours}h to go",

  // Health sleep
  "health.sleep.deep": "Deep",
  "health.sleep.rem": "REM",
  "health.sleep.light": "Light",
  "health.sleep.wake": "Awake",

  // Health sleep
  "health.sleep.lastNight": "Last recorded night",
  "health.sleep.total": "Total",
  "health.sleep.efficiency": "Efficiency",
  "health.sleep.inBed": "In bed",

  // Health sleep
  "health.stages.title": "Sleep stage composition per night",
  "health.stages.subtitle":
    "REM and deep sleep are the most restorative — the more, the better",

  // Health sleep
  "health.trend.title": "Sleep duration and efficiency",
  "health.trend.hours": "Hours",

  // Health sleep
  "health.trend.efficiencyValue": "{value}% efficiency",

  // Health sleep
  "health.steps.title": "Daily steps",
  "health.steps.name": "Steps",

  // Health sleep
  "health.steps.periodAverage": "Period average",
  "health.steps.perDay": "{value} steps/day",
  "health.steps.dashedLine": "dashed line = average",
  "health.steps.tooltip": "{value} steps",

  // Health: weight
  "health.weight.bmi.under": "Underweight",
  "health.weight.bmi.normal": "Normal",
  "health.weight.bmi.over": "Overweight",
  "health.weight.bmi.obese": "Obese",
  "health.weight.subtitle": "Manual log · last {days} days",
  "health.weight.deltaPeriod": "{delta} {unit} in the period",

  // Health: weight
  "health.weight.addHeight": "Add your height in Settings",
  "health.weight.fat": "% Fat",
  "health.weight.weight": "Weight",
  "health.weight.chartSubtitleFat": "Weight (kg) · body fat %",
  "health.weight.chartSubtitle": "Weight in kilograms",

  // Health: weight
  "health.weight.invalid": "Invalid weight",
  "health.weight.fatInvalid": "Invalid fat % (1–70)",
  "health.weight.saveError": "Could not save the weight",
  "health.weight.saved": "Weight saved",
  "health.weight.title": "Body weight",
  "health.weight.add": "Add",
  "health.weight.date": "Date",
  "health.weight.weightKg": "Weight (kg)",
  "health.weight.fatOptional": "Fat % (optional)",
  "health.weight.loadError": "Could not load the weight records",
  "health.weight.emptyTitle": "No records yet",
  "health.weight.emptyBody": "Add your first weight with the button above.",
  "health.weight.current": "Current weight",
  "health.weight.bodyFat": "Body fat",
  "health.weight.bmi": "BMI",
  "health.weight.leanMass": "Lean mass",
  "health.weight.trend": "Weight trend",

  // Health connection errors (reason codes)
  "healthError.ACCESS_DENIED":
    "You cancelled the authorization, so Google Health was not connected. You can try again whenever you like.",
  "healthError.SCOPES_MISSING":
    "Required permissions are missing. When connecting, leave all the health data access boxes checked.",
  "healthError.GOOGLE_HEALTH_ACCOUNT_NOT_LINKED":
    "That Google account has no linked Google Health profile. Try the account you use with your device.",
  "healthError.GOOGLE_HEALTH_REAUTH_REQUIRED":
    "The authorization expired or was revoked. Reconnect Google Health to continue.",
  "healthError.GOOGLE_HEALTH_SCOPE_MISSING":
    "A required permission is missing on your account. Reconnect and accept all requested permissions.",
  "healthError.GOOGLE_HEALTH_API_DISABLED":
    "The Google Health API is not enabled in the app's project. It is not an issue with your account: tell the administrator.",
  "healthError.GOOGLE_HEALTH_RATE_LIMITED":
    "Google Health received too many requests. Wait a few minutes and try again.",
  "healthError.GOOGLE_HEALTH_UNAVAILABLE":
    "Google Health is temporarily unavailable. Try again later.",
  "healthError.GOOGLE_HEALTH_REJECTED":
    "Google Health rejected the request. Try again; if it persists, reconnect the account.",
  "healthError.GOOGLE_HEALTH_RESPONSE_INVALID":
    "Google Health returned an unexpected response. Try again later.",
  "healthError.fallback": "Could not connect Google Health. Try again.",
  "sync.reference": "Reference: {id}",
  "sync.databasePersistence":
    "GymHub could not save the synced data. Pending changes were not applied.",
  "sync.healthReconnect":
    "Google Health needs to be reconnected from Settings.",
  "sync.healthAuthUnavailable":
    "Google Health authentication is temporarily unavailable. Try again later.",
  "sync.calendarReconnect": "Google Calendar needs to be reconnected.",
  "sync.calendarUnavailable":
    "Google Calendar is temporarily unavailable. Try again later.",
  "sync.healthNotLinked":
    "That Google account has no linked Google Health profile.",
  "sync.healthRateLimited":
    "The Google Health request limit was reached. Some data is still pending. Wait a few minutes and sync again.",
  "sync.healthUnavailable":
    "Google Health is temporarily unavailable. Try again later.",
  "sync.processing":
    "GymHub could not process or match some health activities.",
  "sync.httpRequest":
    "Could not reach GymHub. Check your connection and try again.",
  "sync.ui": "The interface could not complete the sync.",

  // Health result pages
  "healthResult.connected": "Google Health connected",
  "healthResult.connectedBody":
    "Your health data will start syncing when you open the health panel.",
  "healthResult.goHealth": "Go to Health →",
  "healthResult.failed": "Could not connect Google Health",
  "healthResult.backSettings": "Back to Settings →",

  // Health page
  "health.page.title": "Health",
  "health.page.subtitle": "Sleep · Activity · Heart rate",
  "health.page.empty": "No data in this period",
  "health.page.importHistory": "Import your full health history",
  "health.page.widen": "Try widening the time period.",
  "health.page.syncing": "Syncing…",
  "health.page.syncNow": "Sync now",
  "health.page.syncError": "Could not sync health data",
  "health.page.loadError":
    "Could not load your health data. Check your connection and try again.",

  // Calendar
  "calendar.weekday.mon": "Mon",
  "calendar.weekday.tue": "Tue",
  "calendar.weekday.wed": "Wed",
  "calendar.weekday.thu": "Thu",
  "calendar.weekday.fri": "Fri",
  "calendar.weekday.sat": "Sat",
  "calendar.weekday.sun": "Sun",

  // Calendar
  "calendar.title": "Calendar",
  "calendar.header.uploadCardio":
    "Upload Google Health cardio to Google Calendar",
  "calendar.header.newEvent": "New future event",
  "calendar.header.sync": "Sync with Google Calendar and Google Health",
  "calendar.header.today": "Today",

  // Calendar
  "calendar.legend.withHealth": "With health data",
  "calendar.legend.withoutHealth": "Without health data",
  "calendar.legend.planned": "Planned",
  "calendar.legend.cardio": "Cardio",

  // Calendar
  "calendar.cardio.title": "Upload cardio to Google Calendar",
  "calendar.cardio.subtitle": "Health activities without a Calendar event",
  "calendar.cardio.loadError": "Could not load the activities",
  "calendar.cardio.emptyTitle": "No cardio activities pending upload",
  "calendar.cardio.emptyBody":
    "All your health activities already have a Google Calendar event, or you have no cardio activities logged.",
  "calendar.unread.title": "{n} lines not read",
  "calendar.unread.body":
    "They were not imported. Fix the event in Google Calendar and sync again.",
  "calendar.pending.title": "Import from Google Health",
  "calendar.pending.period": "Period",
  "calendar.pending.lastDays": "Last {n} days",
  "calendar.pending.empty": "No activities to import in this period",
  "calendar.pending.confirm": "Import {n}",
  "calendar.pending.done": "{n} activities imported",
  "calendar.pending.skipped":
    "{n} were no longer pending and were not imported",
  "calendar.pending.error": "The activities could not be imported",
  "calendar.write.failed":
    "The session was saved, but it did not reach Google Calendar.",
  "calendar.syncDone": "Sync completed",
  "calendar.cardio.uploaded": "Uploaded",
  "calendar.cardio.failed": "Failed",
  "calendar.cardio.alreadyUploaded": "Already uploaded",

  // Calendar
  "calendar.cardio.uploading": "Uploading…",

  // Calendar
  "calendar.cardio.selectAll": "Select all ({count})",
  "calendar.cardio.uploadOne": "Upload {count} activity",
  "calendar.cardio.uploadMany": "Upload {count} activities",
  "calendar.cardio.uploadSelected": "Upload selected",

  // Calendar day detail
  "calendar.grid.planDay": "Plan a session on {date}",
  "calendar.grid.emptyMonth": "No sessions this month. Tap a day to plan one.",
  "calendar.header.lastSynced": "Last synced: {date}",
  "calendar.grid.openDay": "Open {date}: {count} sessions",
  "calendar.day.session": "Session",
  "calendar.day.sourceCalendar": "Calendar",
  "calendar.day.sourceHealth": "Health",
  "calendar.day.editExercises": "Edit exercises",
  "calendar.day.saveTime": "Save time",
  "calendar.day.editTime": "Edit time",
  "calendar.day.deleteTitle": "Delete this session?",
  "calendar.day.deleteBody": "The Google Calendar event will also be deleted.",
  "calendar.day.start": "Start",
  "calendar.day.end": "End",
  "calendar.day.nextDay": "Ends the next day",
  "calendar.day.muscleGroups": "Muscle groups",

  // Calendar workouts
  "calendar.workout.zones": "Active zones · {total} min",
  "calendar.workout.fatBurn": "Fat burn · {min}m",
  "calendar.workout.cardioZone": "Cardio · {min}m",
  "calendar.workout.peak": "Peak · {min}m",
  "calendar.workout.durShort": "dur.",
  "calendar.workout.elevation": "m elevation",
  "calendar.workout.noneDone": "No completed exercises",
  "calendar.workout.planned": "Planned session",
  "calendar.workout.nonePlanned": "No planned exercises",
  "calendar.edit.completed": "Completed",
  "calendar.edit.removeSet": "Remove set",
  "calendar.edit.addSet": "set",
  "calendar.edit.fillIn": "Fill in the details for {name}",
  "calendar.edit.updated": "Session updated",
  "calendar.edit.error": "Could not save the changes",
  "calendar.route.none": "No GPS route for this activity",
  "calendar.route.error": "Could not load the route",
  "calendar.route.loading": "Loading route…",

  // Set fields
  "set.field.reps": "Reps",
  "set.field.weight": "Weight (kg)",
  "set.field.duration": "Duration (s)",
  "set.field.distance": "Distance (m)",

  // Calendar page
  "calendar.deleted": "Event deleted",
  "calendar.deleteError": "Could not delete the event",
  "calendar.loadError":
    "Could not load your workouts. Check your connection and try again.",

  // Calendar page
  "calendar.phase.calendar": "Calendar",
  "calendar.phase.health": "Health",
  "calendar.phase.newActivities": "New activities",
  "calendar.created.many": "{count} sessions planned successfully",
  "calendar.created.one": "Event created successfully",

  // Calendar: create event
  "calendar.split.backBiceps": "Back - Biceps",
  "calendar.split.chestShouldersTriceps": "Chest - Shoulders - Triceps",
  "calendar.split.legsAbs": "Legs - Abs",
  "calendar.split.shouldersTriceps": "Shoulders - Triceps",
  "calendar.split.chestAbs": "Chest - Abs",
  "calendar.split.legs": "Legs",
  "calendar.create.pickMuscle": "Select at least one muscle group",
  "calendar.create.endAfterStart": "The end time must be after the start",
  "calendar.create.splitDays": "{n}-day split",

  // Calendar: create event
  "calendar.create.planWeek": "Plan week",
  "calendar.create.create": "Create event",

  // Calendar: create event
  "calendar.create.selectDate": "Select date",
  "calendar.create.noMuscles": "There are no muscle groups yet",
  "calendar.create.loadingMuscles": "Loading muscle groups…",
  "calendar.create.date": "Date",
  "calendar.create.splitType": "Split type",
  "calendar.create.startTime": "Start time",
  "calendar.create.title": "New Event",
  "calendar.create.subtitle": "Future planning",
  "calendar.create.single": "Single event",
  "calendar.create.weekly": "Weekly planning",
  "calendar.create.error": "Could not create the events",

  // Units
  "unit.kg": "kg",
  "unit.reps": "reps",
  "unit.seconds": "sec",
  "unit.minutes": "min",

  // Exercise modal
  "exercise.modal.playVideo": "Play video {n}",
  "exercise.modal.playNotice":
    "When you play it, YouTube receives your IP address.",
  "exercise.modal.videoTitle": "{name} video {n}",
  "exercise.modal.watchOnYoutube": "Watch video {n} on YouTube",
  "exercise.modal.mediaError": "Could not load the media",
  "exercise.modal.noMedia": "No media available for this exercise",

  // Exercises page
  "exercises.countOne": "{count} exercise",
  "exercises.countMany": "{count} exercises",

  // Exercises page
  "exercises.subtitle": "Exercise library with personal records and media",
  "exercises.all": "All",
  "exercises.emptyTitle": "No exercises",
  "exercises.emptyBody":
    "Sync your workouts from Google Calendar to see your exercise library.",
  "exercises.noRecord": "No record",

  // Exercise request CTA
  "exercises.cta.title": "Can't find your exercise?",
  "exercises.cta.body":
    "Request it and the administrator will add it to the catalog",
  "exercises.cta.exercise": "Request exercise",
  "exercises.cta.muscle": "Request muscle",

  // Exercise data
  "exercises.refreshError": "Could not refresh the exercises",

  // Workouts
  "workouts.loadOlder": "Show older sessions",
  "workouts.olderError": "Could not load older sessions",
  "workouts.page": "Page {current} of {total}",
  "workouts.mode.or": "OR",
  "workouts.mode.and": "AND",
  "workouts.today": "Today",
  "workouts.tomorrow": "Tomorrow",
  "workouts.exerciseCount": "{count} exercises",
  "workouts.zones": "Active zones ({total} min)",
  "workouts.zoneFatBurnTitle": "Fat burn: {min} min",
  "workouts.zoneCardioTitle": "Cardio: {min} min",
  "workouts.zonePeakTitle": "Peak: {min} min",
  "workouts.zoneFat": "Fat {min}m",
  "workouts.zoneCardio": "Cardio {min}m",
  "workouts.zonePeak": "Peak {min}m",

  // Workouts page
  "nav.workouts": "Workouts",
  "workouts.subtitle": "Session history — synced from Google Calendar",
  "workouts.from": "From",
  "workouts.to": "To",
  "workouts.invalidRange": "The end date is before the start date",
  "workouts.filters": "Filters",
  "workouts.clear": "Clear",
  "workouts.byMuscle": "By muscle",
  "workouts.emptyTitle": "No workouts",
  "workouts.emptyBody": "Sync your sessions from Google Calendar in Settings.",
  "workouts.goSettings": "Go to Settings",
  "workouts.noResults": "No results",
  "workouts.noMatch": "No workout matches the active filters.",
  "workouts.clearFilters": "Clear filters",
  "workouts.upcoming": "Upcoming",

  // Workout health metrics
  "workouts.metric.duration": "Duration",
  "workouts.metric.calories": "Calories",
  "workouts.metric.avgHr": "Avg HR",
  "workouts.metric.distance": "Distance",

  // Workout card
  "workouts.defaultTitle": "Workout",
  "workouts.exercisesWord": "exercises",

  // Settings: create calendar
  "settings.createCalendar.nameRequired": "Enter a name for the calendar",
  "settings.createCalendar.error": "Could not create the calendar. Try again.",
  "settings.createCalendar.open": "Create new calendar",
  "settings.createCalendar.name": "Calendar name",
  "common.create": "Create",

  // Settings: feedback
  "settings.feedback.tooShort":
    "The message must be at least 5 characters long",
  "settings.feedback.thanksToast": "Thanks for your feedback!",
  "settings.feedback.error": "Could not send the feedback",
  "settings.feedback.title": "Send feedback",
  "settings.feedback.subtitle":
    "Suggestions, bugs or improvements you want to share",
  "settings.feedback.thanks": "Thanks for your message!",
  "settings.feedback.thanksBody": "Your feedback helps improve GymHub.",
  "settings.feedback.another": "Send another",
  "settings.feedback.rating": "Rating (optional)",
  "settings.feedback.message": "Message *",
  "settings.feedback.placeholder": "Write your suggestion or comment…",

  // Settings: feedback
  "settings.feedback.stars": "{count} stars",

  // Settings: data reset
  "settings.reset.reformatted":
    "Calendar updated: {updated} events reformatted",
  "settings.reset.reformattedFailed":
    "Calendar updated: {updated} events reformatted, {failed} failed",

  // Settings: data reset
  "settings.reset.reformatTitle": "Reformat Google Calendar",
  "settings.reset.reformatBody":
    "Applies DB migrations and rewrites the description of every calendar event in the current format.",
  "settings.reset.reformatConfirm":
    "This rewrites the description of all your events in Google Calendar. Reformat the calendar?",
  "settings.reset.reformatting": "Reformatting...",
  "settings.reset.reformat": "Reformat calendar",
  "settings.reset.reformatError": "Could not reformat the calendar",

  // Common
  "common.confirm": "Confirm",

  // Login
  "login.authError":
    "Could not authenticate with Google. Check your connection.",
  "login.googleError": "Google sign-in failed. Try again.",
  "login.popupBlocked":
    "Your browser blocked the Google window. Press the button again.",
  "login.feature.sync": "Google Calendar sync",
  "login.feature.analytics": "Real-time analytics",
  "login.feature.health": "Google Health integration",
  "login.tagline": "Advanced training intelligence",
  "login.signingIn": "Signing in...",
  "login.signIn": "Sign in with Google",
  "login.protocol": "Protocol v2.0 • 2026",
  "login.privacy": "Privacy Policy",
  "login.terms": "Terms of Service",

  // Exercise requests
  "exercises.request.sent": "Request sent successfully",

  // Exercise requests
  "exercises.request.sending": "Sending...",
  "exercises.request.submit": "Send request",

  // Exercise requests
  "common.select": "Select",
  "exercises.request.error": "Could not send the request",
  "exercises.request.muscleGroup": "Muscle group",
  "exercises.request.exerciseName": "Exercise name",
  "exercises.request.exercisePlaceholder": "e.g. Bench press",
  "exercises.request.muscleTitle": "Request a muscle with an exercise",
  "exercises.request.muscleName": "Muscle group name",
  "exercises.request.musclePlaceholder": "e.g. Forearms",
  "exercises.request.firstExercise": "First exercise",
  "exercises.request.firstPlaceholder": "e.g. Wrist curl",

  // Admin: feedback
  "admin.feedback.error": "Could not load the feedback.",
  "admin.feedback.empty": "No user feedback yet.",
  "admin.feedback.noName": "No name",

  // Settings: health connection
  "settings.healthConn.connectError": "Could not connect Google Health",
  "settings.healthConn.disconnected": "Google Health disconnected successfully",
  "settings.healthConn.disconnectError": "Could not disconnect Google Health",
  "settings.healthConn.subtitle": "HR, calories, sleep and active minutes",
  "settings.healthConn.active": "Active",
  "settings.healthConn.checkError": "Could not check the connection",
  "settings.healthConn.reconnectTitle": "You need to reconnect your account",
  "settings.healthConn.none": "No connected devices",
  "settings.healthConn.reconnectBody":
    "The previous connection is no longer available. Connect Google Health to keep syncing; your earlier data is kept.",
  "settings.healthConn.reconnect": "Reconnect Google Health",
  "settings.healthConn.link": "Link Google Health",
  "settings.healthConn.incomplete": "Incomplete permissions",
  "settings.healthConn.connected": "Service connected",
  "settings.healthConn.missingPerms": "Some permissions are still missing",
  "settings.healthConn.syncActive": "Biometric sync active",
  "settings.healthConn.grantPerms": "Grant permissions",
  "settings.healthConn.grant": "Grant",
  "settings.healthConn.confirmDisconnect":
    "Disconnect? Data already synced is kept.",
  "settings.healthConn.unlink": "Unlink device",

  // Settings: health connection
  "settings.healthConn.noLocation":
    "Without location permission your workouts' GPS routes will not be shown.",

  // Settings: exercise requests
  "settings.requests.newMuscle": "New group: {name}",
  "settings.requests.muscle": "Muscle: {name}",
  "settings.requests.rejected": "Rejected ({count})",
  "settings.requests.approved": "Approved ({count})",

  // Settings: exercise requests
  "settings.requests.updated": "Request updated",
  "settings.requests.updateError": "Could not update the request",
  "common.saving": "Saving...",
  "settings.requests.confirmDelete": "Delete this pending request?",
  "settings.requests.deleted": "Request deleted",
  "settings.requests.deleteError": "Could not delete the request",
  "settings.requests.title": "Exercise requests",
  "settings.requests.subtitle":
    "Suggest new exercises or muscle groups to the administrator",
  "settings.requests.musclesError":
    "Could not load muscles — the server is starting up",
  "settings.requests.loadError": "Could not load requests",
  "settings.requests.pendingHeader": "Pending",
  "settings.requests.pending": "Pending",
  "settings.requests.editName": "Edit name",
  "settings.requests.rejectedOne": "Rejected",
  "settings.requests.approvedOne": "Approved",

  // Admin panel
  "admin.requests.muscle": "Muscle: {name}",
  "admin.requests.newMuscle": "New muscle: {name}",
  "admin.requests.reason": "Reason: {reason}",
  "admin.filter.pending": "Pending",
  "admin.filter.approved": "Approved",
  "admin.filter.rejected": "Rejected",

  // Admin panel
  "admin.tab.library": "Library",
  "admin.tab.standardize": "Standardize",
  "admin.tab.requests": "Requests",
  "admin.tab.data": "Data",
  "admin.tab.feedback": "Feedback",

  // Admin panel
  "admin.selectMuscle": "Select muscle",
  "admin.editError": "Could not edit the request",
  "admin.editBeforeApprove": "Edit before approving",
  "admin.approved": "Request approved",
  "admin.approveError": "Could not approve",
  "admin.rejected": "Request rejected",
  "admin.rejectError": "Could not reject",
  "admin.requests.loadError": "Could not load the requests",
  "admin.requests.empty": "No requests",
  "admin.reasonPlaceholder": "Reason (optional)",
  "admin.approve": "Approve",
  "admin.reject": "Reject",
  "admin.title": "Admin panel",
  "admin.subtitle": "Library, standardization and data management",

  // Onboarding
  "onboarding.analytics.description":
    "Period KPIs: workouts, volume, duration and records. The charts show weekly frequency, volume per session and load progress.",
  "onboarding.analytics.label": "Analytics",
  "onboarding.analytics.title": "Analytics dashboard",
  "onboarding.calendar.description":
    "Syncs with Google Calendar. Use ↺ to sync, + to create future events and ↑ to upload Google Health cardio to Calendar.",
  "onboarding.calendar.label": "Calendar",
  "onboarding.calendar.title": "Training calendar",
  "onboarding.done.description":
    "Start by connecting Google Calendar and Google Health from Settings. The tutorial is always available there if you need it.",
  "onboarding.done.label": "Done",
  "onboarding.done.title": "You now know GymHub!",
  "onboarding.exercises.description":
    "Exercises organized by muscle with your personal records. Tap any card to see YouTube videos and reference images.",
  "onboarding.exercises.label": "Exercises",
  "onboarding.exercises.title": "Exercise library",
  "onboarding.health.description":
    "Connect Google Health from Settings to see steps, heart rate, sleep, calories and active zones in a single dashboard.",
  "onboarding.health.label": "Health",
  "onboarding.health.title": "Health metrics",
  "onboarding.history.description":
    "All your workouts, past and upcoming. Filter by muscle or by health data. Tap any exercise to open its media sheet.",
  "onboarding.history.label": "History",
  "onboarding.history.title": "Workout history",
  "onboarding.profile.description":
    "Add your height in Settings so GymChat can give you more precise advice on loads and progress. It is optional — you can skip this step.",
  "onboarding.profile.label": "Profile",
  "onboarding.profile.title": "Complete your profile",
  "onboarding.welcome.description":
    "This tutorial walks you through the main sections. Press Next or the tabs to navigate.",
  "onboarding.welcome.label": "Start",
  "onboarding.welcome.title": "Welcome to GymHub!",

  // Onboarding
  "onboarding.start": "Get started!",
  "common.next": "Next",

  // Chat
  "chat.error.noSession": "You are not signed in. Please sign in.",
  "chat.error.noMessage": "There is no message to send.",
  "chat.error.connect": "Could not connect to GymChat.",
  "chat.error.connectionLost": "The connection to GymChat was lost. Try again.",
  "chat.error.http": "Server error ({status})",
  "chat.error.unknown": "Unknown error",
  "chat.error.assistant": "Could not connect to the AI assistant.",
  "chat.card.fallbackTitle": "Content",
  "chat.card.pr.previous": "Previous: {value}, {date}",
  "chat.card.summary.open": "Open workout",
  "chat.card.summary.record": "Record",
  "chat.card.unsupported": "This content needs an updated app.",
  "chat.status.reading_data": "Looking at your data…",
  "chat.status.building_chart": "Building the chart…",
  "chat.status.building_plan": "Building the plan…",
  "chat.card.chart.empty": "No data in this period",
  "chat.card.chart.error": "The chart could not be loaded.",
  "chat.card.chart.viewTable": "View as table",
  "chat.card.chart.hideTable": "Hide table",
  "chat.card.chart.asOf": "Data as of {date}",
  "chat.card.chart.col.date": "Date",
  "chat.card.chart.col.week": "Week",
  "chat.card.chart.col.volume": "Volume (kg)",
  "chat.card.chart.col.muscle": "Muscle",
  "chat.card.chart.col.count": "Workouts",
  "chat.card.chart.col.duration": "Duration (min)",
  "chat.card.chart.col.value": "Value",
  "chat.card.chart.col.unit": "Unit",
  "chat.card.chart.col.efficiency": "Efficiency (%)",
  "chat.unlimited": "No limit",
  "chat.subtitle": "Fitness assistant",
  "chat.memory.aria": "Assistant memory",
  "chat.memory.proposal": "Should I remember this?",
  "chat.memory.accept": "Remember",
  "chat.memory.reject": "No",
  "chat.memory.title": "Memory",
  "chat.clearConfirm": "Delete the whole history?",
  "chat.clearError": "Could not delete the history",
  "chat.memory.deleteConfirm": "Delete this memory?",
  "chat.memory.deleteError": "Could not delete the memory",
  "chat.clear": "Clear history",
  "chat.close": "Close assistant",
  "chat.memory.add": "Add",
  "chat.memory.keyPlaceholder": "Key (e.g. goal)",
  "chat.memory.valuePlaceholder": "Value (e.g. gain muscle mass)",
  "chat.memory.saveError": "Could not save the memory",
  "chat.memory.empty": "No saved memories yet",
  "chat.memory.edit": "Edit memory: {key}",
  "chat.memory.delete": "Delete memory: {key}",
  "chat.startFailed": "Could not start the assistant",
  "chat.startFailedBody":
    "GymChat has not responded after {seconds}s. The service may be down or restarting. Try again in a few seconds.",
  "chat.starting": "Starting the assistant…",
  "chat.startingBody":
    "The assistant server is not responding yet. GymChat keeps trying to connect.",
  "chat.greeting": "Hi, {name}",
  "chat.emptyHint":
    "Ask me about your workouts, records or health, or ask for a chart or a weekly plan.",
  "chat.limitReached": "Limit reached",
  "chat.limitUsed": "You have used {used}/{limit} queries.",
  "chat.limitAvailable": "Available in {time}.",
  "chat.placeholder": "Type a message...",
  "chat.send": "Send message",
  "chat.example.month": "How many workouts did I do this month?",
  "chat.example.record": "What is my bench press record?",
  "chat.example.cardio": "Upload my pending Google Health cardio",
  "chat.example.neglected": "Which muscles am I neglecting?",

  // Layout
  "layout.openAssistant": "Open the AI assistant",
  "settings.calendarsError": "Could not load the calendars",

  // Standardize exercises
  "standardize.search": "Search in {muscle}…",
  "standardize.selected": "Selected ({count})",
  "standardize.merge": "Merge ({count})",
  "standardize.pickTwo": "Select at least 2 exercises",
  "standardize.needName": "Enter the canonical name",
  "standardize.error": "Could not standardize",
  "standardize.loadError": "Could not load the exercises",
  "standardize.noMatches": "No matches",
  "standardize.noExercises": "No exercises",
  "standardize.hint": "Click two or more equivalent exercises to merge them",
  "standardize.mixedMuscles": "Exercises from different muscle groups",
  "standardize.canonicalName": "Canonical name",
  "standardize.canonicalPlaceholder": "e.g. bench press",
  "standardize.title": "Standardize exercises",
  "standardize.subtitle":
    "Select equivalent exercises and merge them under one canonical name",

  // Exercise search
  "exercises.search.placeholder": "Search an exercise by name…",
  "exercises.search.label": "Search exercise",
  "exercises.search.clear": "Clear search",
  "exercises.search.muscleFilter": "Filter by muscle",
  "exercises.search.error": "Could not search the catalog",
  "exercises.search.empty": "No exercise matches your search",
  "exercises.search.count": "{shown} of {total}",
  "exercises.search.more": "Show more",
  "exercises.search.alias": "also “{name}”",
  "exercises.search.add": "Add exercise",
  "exercises.search.library": "Exercise library",
  "exercises.search.libraryHint": "Search the whole catalog, in any language",

  // Admin catalog
  "admin.catalog.hint":
    "Read-only catalog. New exercises come in through requests; duplicates are merged from “Standardize” and “Pending”.",

  // Exercises page
  "exercises.other": "Other",
  "exercises.search.toggle": "Search the library",

  // Sync summaries (built from the counts the backend returns)
  "calendar.sync.matched": "{n} matched",
  "calendar.sync.calendarUpdated": "{n} updated in Calendar",
  "calendar.sync.rematched": "{n} re-matched (new data)",
  "calendar.sync.notFound": "{n} without a match",
  "calendar.sync.failed": "{n} failed",
  "calendar.sync.pending": "{n} pending (rate limit)",
  "calendar.sync.added": "{n} activity(ies) added to the calendar",
  "calendar.sync.healthSummary": "Health sync: {parts}.",
  "calendar.sync.activitiesSummary": "Health activity sync: {parts}.",
  "calendar.import.full": "Synced {n} workouts from Google Calendar (full).",
  "calendar.import.incremental":
    "Synced {n} workouts from Google Calendar (incremental).",
  "calendar.import.deleted": "({n} orphaned workouts deleted)",
  "calendar.import.kept":
    "({n} kept unchanged: unrecognised exercise lines in the event)",
  "standardize.merged":
    "Merged {merged} exercises into “{name}”. Updated {workouts} workouts.",
};

const legal: Record<LegalKind, LegalDocument> = {
  privacy: {
    title: "Privacy Policy",
    updated: "Last updated: December 27, 2026",
    sections: [
      {
        heading: "1. Introduction",
        blocks: [
          {
            p: `GymHub is a personal fitness platform to log and plan workouts, see training analytics and chat with an AI assistant. GymHub decides how the data described here is used. Contact: ${EMAIL}`,
          },
        ],
      },
      {
        heading: "2. Data We Collect",
        blocks: [
          {
            ul: [
              "**Google account**: your name, email address, profile picture and Google account identifier, obtained when you sign in.",
              "**What you enter**: your height, language, weight and body fat records, workouts (exercises, sets, repetitions, weights and times), planned sessions, session notes, feedback and exercise requests.",
              "**Google Calendar** (optional): access is asked only when you connect it. GymHub lists your calendars, can create one, imports workouts from the events of the selected calendar (your main calendar if you select none), and creates, edits and deletes workout events there. Health figures of a session are written into those events only if you turn that on in Settings.",
              "**Google Health** (optional): exercise sessions, daily activity (steps, floors, distance, calories and active minutes), heart rate and sleep. GPS routes are requested from Google Health to draw the map when you open an activity, and are not stored by GymHub.",
              "**AI assistant** (optional): your messages and its answers, the facts about you that you confirm it may keep (memories) and when you sent messages, to apply the usage limit.",
              "**Technical data**: a session cookie, preferences kept in your browser and server logs, which can include your email address.",
            ],
          },
        ],
      },
      {
        heading: "3. Why We Use It and on What Legal Basis",
        blocks: [
          {
            ul: [
              "To run your account, your workouts and your analytics: this is needed to provide the service you ask for.",
              "To connect Google Calendar and Google Health and to use the assistant: your consent, which you give by authorising Google and in the app, and can withdraw.",
              "To keep the service secure, limit abuse and fix errors: our legitimate interest.",
              "We do not sell your data or use it for advertising.",
            ],
          },
        ],
      },
      {
        heading: "4. AI Assistant",
        blocks: [
          {
            p: "The assistant runs on Google Gemini and is for people aged 18 or older. When you send a message, GymHub sends Google your message, the recent conversation, your name and your training data. Your height, weight, body fat, sleep, heart rate, calories, Google Health data and saved memories are sent only if you also allow health data in the assistant.",
          },
          {
            p: "It can propose a memory, for example a goal or a limitation: it is saved only if you confirm it. A proposed plan is added to your calendar only when you press the button. You can clear the chat history and delete memories from the chat.",
          },
          {
            p: "Its answers are generated automatically, can be wrong and are not medical advice.",
          },
        ],
      },
      {
        heading: "5. Who Receives Your Data",
        blocks: [
          {
            p: "We use these providers, which may process data outside your country, including outside the European Economic Area:",
          },
          {
            ul: [
              "**Google**: sign-in, Google Calendar, Google Health and the Gemini model of the assistant.",
              "**Oracle Cloud**: hosts the server and the database.",
              "**Cloudflare**: the traffic between your browser and the server passes through it.",
              "**Backblaze B2**: stores off-site backups of the database.",
              "**Content your browser loads directly**, which shows the provider your IP address: Google (sign-in and page resources, your profile picture), YouTube (exercise videos, when you press play or if you allow them to load), OpenStreetMap (map tiles of the area of a route) and the hosts of some exercise images.",
            ],
          },
          {
            p: "The administrators of GymHub can read the feedback and exercise requests you send, together with who sent them.",
          },
        ],
      },
      {
        heading: "6. Storage and Security",
        blocks: [
          {
            p: "Your data is stored in a PostgreSQL database on a virtual server on Oracle Cloud. The Google Health and Google Calendar access tokens are stored encrypted.",
          },
        ],
      },
      {
        heading: "7. Google API Services User Data Policy",
        blocks: [
          {
            p: "GymHub's use of information received from Google APIs adheres to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements.",
          },
        ],
      },
      {
        heading: "8. Your Choices and Rights",
        blocks: [
          {
            ul: [
              "In the app you can withdraw each permission, delete workouts and weight records, clear the chat history, delete memories and disconnect Google Calendar or Google Health. Disconnecting keeps the data already synced.",
              "In Settings you can also download your data, delete what was imported from Google Health and sign out on every device.",
              "In Settings you can delete your account. Events in your Google Calendar stay unless you ask to delete them.",
              "You can ask to access, correct, delete, restrict or receive a copy of your data, object to its use and withdraw your consent. You can also complain to your data protection authority.",
            ],
          },
        ],
      },
      {
        heading: "9. Data Retention",
        blocks: [
          {
            p: "Messages with the AI assistant, yours and its answers, are deleted 12 months after they are sent, together with the record of when you sent them. Other data is kept until you delete it or ask us to delete it. Database backups keep a copy of deleted data until they rotate. The session cookie expires after 30 days. Events written to your Google Calendar stay in your Google account.",
          },
        ],
      },
      {
        heading: "10. Contact",
        blocks: [
          {
            p: `For any privacy question or request, contact us at: ${EMAIL}`,
          },
        ],
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    updated: "Last updated: December 27, 2026",
    sections: [
      {
        heading: "1. Acceptance of Terms",
        blocks: [
          {
            p: 'By accessing or using GymHub ("the Service"), you agree to be bound by these Terms of Service. If you do not agree, do not use the Service.',
          },
        ],
      },
      {
        heading: "2. Description of Service",
        blocks: [
          {
            p: "GymHub is a personal fitness tracking platform that lets you log and plan workouts, view analytics, use an AI assistant, and sync with Google Calendar, where it also writes, and with Google Health. The Service is provided free of charge for personal, non-commercial use.",
          },
        ],
      },
      {
        heading: "3. User Accounts",
        blocks: [
          {
            ul: [
              "You must sign in with a valid Google account. You are responsible for maintaining the security of your account.",
              "You agree not to use the Service for any unlawful purpose or in a way that could harm others.",
            ],
          },
        ],
      },
      {
        heading: "4. Third-Party Integrations",
        blocks: [
          {
            p: "The Service integrates with Google Calendar, Google Health and Google Gemini. Your use of those integrations is also governed by Google's own Terms of Service and Privacy Policies. GymHub is not affiliated with Google LLC.",
          },
        ],
      },
      {
        heading: "5. AI Assistant",
        blocks: [
          {
            p: "The assistant's answers are generated automatically by Google Gemini. They can be wrong or incomplete and are not medical, nutritional or training advice from a professional. Check them before acting on them, and consult a professional about pain, injuries or health conditions. The number of messages can be limited.",
          },
        ],
      },
      {
        heading: "6. Data and Privacy",
        blocks: [
          {
            p: "Your use of the Service is also governed by our [Privacy Policy](/privacy), which is incorporated into these Terms by reference.",
          },
        ],
      },
      {
        heading: "7. Disclaimer of Warranties",
        blocks: [
          {
            p: 'The Service is provided "as is" without warranties of any kind, express or implied. We do not guarantee that the Service will be uninterrupted, error-free, or secure. Fitness data provided by the app is for informational purposes only and is not medical advice.',
          },
        ],
      },
      {
        heading: "8. Limitation of Liability",
        blocks: [
          {
            p: "To the maximum extent permitted by law, GymHub and its developer shall not be liable for any indirect, incidental, or consequential damages arising from your use of the Service.",
          },
        ],
      },
      {
        heading: "9. Changes to Terms",
        blocks: [
          {
            p: "We may update these Terms from time to time. Continued use of the Service after changes are posted constitutes acceptance of the updated Terms.",
          },
        ],
      },
      {
        heading: "10. Contact",
        blocks: [
          {
            p: `Questions about these Terms? Contact us at: ${EMAIL}`,
          },
        ],
      },
    ],
  },
};

export default defineLocale({
  code: "en",
  nativeName: "English",
  intlTag: "en-US",
  dateFns,
  messages,
  legal,
});
