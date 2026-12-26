import { healthSyncSummary } from "../../../utils/syncSummary";
import { useEffect, useRef, useState } from "react";
import { useToast } from "../../../context/ToastContext";
import { useT } from "../../../i18n/I18nContext";
import { useAuth } from "../../../context/AuthContext";
import { workoutService, type Workout } from "../../../services/workout";
import {
  createCorrelationId,
  normalizeSyncError,
  prioritizeDiagnostics,
  syncDiagnosticMessage,
  type SyncDiagnostic,
} from "../../../services/syncDiagnostics";

type SyncResult = Awaited<
  ReturnType<
    | typeof workoutService.syncHealthBulk
    | typeof workoutService.syncHealthCreate
  >
>;

/** The issues of a partial health sync as diagnostics (a generic one when it lists none). */
function partialDiagnostics(result: SyncResult): SyncDiagnostic[] {
  const issues =
    result.issues.length > 0
      ? result.issues
      : [
          {
            stage: "processing" as const,
            code: "HEALTH_PROCESSING_FAILED",
            retryable: false,
          },
        ];
  return issues.map((issue) => ({
    stage: issue.stage,
    code: issue.code,
    retryable: issue.retryable,
    correlationId: result.correlation_id,
  }));
}

/**
 * The calendar "sync" button: pull Google Calendar events, attach health data
 * to existing workouts, create workouts for new health activities, reload the
 * list, then toast the outcome. One sync at a time; a result that arrives after
 * unmount or after a newer sync is dropped.
 */
export function useCalendarSync(
  fetchWorkouts: (options?: { propagateError?: boolean }) => Promise<Workout[]>,
) {
  const { t } = useT();
  const { addToast } = useToast();
  const { user } = useAuth();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncPhase, setSyncPhase] = useState("");
  const syncInFlight = useRef(false);
  const syncSequence = useRef(0);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const handleSync = async () => {
    if (syncInFlight.current) return;
    syncInFlight.current = true;
    const operationId = ++syncSequence.current;
    const correlationId = createCorrelationId();
    const diagnostics: SyncDiagnostic[] = [];
    let bulkResult: Awaited<
      ReturnType<typeof workoutService.syncHealthBulk>
    > | null = null;
    let createResult: Awaited<
      ReturnType<typeof workoutService.syncHealthCreate>
    > | null = null;
    setIsSyncing(true);
    try {
      // Step 1: pull calendar events into DB
      setSyncPhase(t("calendar.phase.calendar"));
      try {
        await workoutService.syncAllFromCalendar(correlationId);
      } catch (syncError) {
        const diagnostic = normalizeSyncError(syncError, correlationId);
        // Calendar is optional: without one, "not connected" is not a failure.
        const notConnected =
          !user?.has_calendar &&
          (diagnostic.code === "GOOGLE_CALENDAR_NOT_CONNECTED" ||
            diagnostic.code === "GOOGLE_CALENDAR_REAUTH_REQUIRED");
        if (!notConnected) diagnostics.push(diagnostic);
      }
      // Step 2: attach health data to existing gym workouts
      setSyncPhase(t("calendar.phase.health"));
      try {
        bulkResult = await workoutService.syncHealthBulk(correlationId);
        if (bulkResult.outcome === "partial") {
          diagnostics.push(...partialDiagnostics(bulkResult));
        }
      } catch (syncError) {
        diagnostics.push(normalizeSyncError(syncError, correlationId));
      }
      // Step 3: create standalone workouts for health activities not yet in DB
      setSyncPhase(t("calendar.phase.newActivities"));
      try {
        createResult = await workoutService.syncHealthCreate(correlationId);
        if (createResult.outcome === "partial") {
          diagnostics.push(...partialDiagnostics(createResult));
        }
      } catch (syncError) {
        diagnostics.push(normalizeSyncError(syncError, correlationId));
      }
      try {
        await fetchWorkouts({ propagateError: true });
      } catch (refreshError) {
        diagnostics.push(normalizeSyncError(refreshError, correlationId));
      }

      if (!mounted.current || syncSequence.current !== operationId) return;
      const primaryDiagnostic = prioritizeDiagnostics(diagnostics);
      if (primaryDiagnostic) {
        addToast(syncDiagnosticMessage(primaryDiagnostic, t), "error", 10000);
      } else {
        // Built from the counts, in the UI language (not the backend's text).
        const displayMsg =
          healthSyncSummary(bulkResult, createResult, t) ||
          t("calendar.syncDone");
        addToast(displayMsg, "success");
      }
    } catch (uiError) {
      if (mounted.current && syncSequence.current === operationId) {
        const diagnostic = normalizeSyncError(uiError, correlationId);
        addToast(syncDiagnosticMessage(diagnostic, t), "error", 10000);
      }
    } finally {
      if (syncSequence.current === operationId) {
        syncInFlight.current = false;
        if (mounted.current) {
          setIsSyncing(false);
          setSyncPhase("");
        }
      }
    }
  };

  return { isSyncing, syncPhase, handleSync };
}
