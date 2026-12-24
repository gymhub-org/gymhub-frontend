import { useEffect, useRef, useState } from "react";
import { useToast } from "../../../context/ToastContext";
import { useT } from "../../../i18n/I18nContext";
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
        diagnostics.push(normalizeSyncError(syncError, correlationId));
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
        const errMsg = syncDiagnosticMessage(primaryDiagnostic, t);
        console.log("[Sync error]", {
          diagnostic: primaryDiagnostic,
          message: errMsg,
        });
        addToast(errMsg, "error", 10000);
      } else {
        // Prefer the backend's human-readable message when available
        const bulkMsg = bulkResult?.message;
        const createMsg = createResult?.message;
        let displayMsg = "";
        if (bulkMsg && createMsg) {
          displayMsg = `${bulkMsg} ${createMsg}`;
        } else if (bulkMsg) {
          displayMsg = bulkMsg;
        } else if (createMsg) {
          displayMsg = createMsg;
        } else {
          displayMsg = t("calendar.syncDone");
        }
        console.log("[Sync OK]", {
          message: displayMsg,
          bulk: bulkResult
            ? {
                outcome: bulkResult.outcome,
                synced: bulkResult.synced,
                not_found: bulkResult.not_found,
                total: bulkResult.total,
                message: bulkResult.message,
              }
            : null,
          createMissing: createResult
            ? {
                outcome: createResult.outcome,
                created: createResult.created,
                message: createResult.message,
              }
            : null,
        });
        addToast(displayMsg, "success");
      }
    } catch (uiError) {
      if (mounted.current && syncSequence.current === operationId) {
        const diagnostic = normalizeSyncError(uiError, correlationId);
        const errMsg = syncDiagnosticMessage(diagnostic, t);
        console.log("[Sync exception]", { diagnostic, message: errMsg });
        addToast(errMsg, "error", 10000);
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
