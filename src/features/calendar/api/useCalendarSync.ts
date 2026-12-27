import { isConsentRequired } from "../../../services/consents";
import {
  calendarImportSummary,
  healthSyncSummary,
} from "../../../utils/syncSummary";
import { useEffect, useRef, useState } from "react";
import { useToast } from "../../../context/ToastContext";
import { useT } from "../../../i18n/I18nContext";
import {
  workoutService,
  type Workout,
  type UnreadLine,
} from "../../../services/workout";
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
  const [unreadLines, setUnreadLines] = useState<UnreadLine[]>([]);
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
    // Refused for lack of consent: not a failure, the person has not said yes.
    let needsConsent = false;
    const report = (syncError: unknown) => {
      if (isConsentRequired(syncError, "health_sync")) needsConsent = true;
      else diagnostics.push(normalizeSyncError(syncError, correlationId));
    };
    let bulkResult: Awaited<
      ReturnType<typeof workoutService.syncHealthBulk>
    > | null = null;
    let createResult: Awaited<
      ReturnType<typeof workoutService.syncHealthCreate>
    > | null = null;
    let importResult: Awaited<
      ReturnType<typeof workoutService.syncAllFromCalendar>
    > | null = null;
    setIsSyncing(true);
    try {
      // Step 1: pull calendar events into DB
      setSyncPhase(t("calendar.phase.calendar"));
      try {
        importResult = await workoutService.syncAllFromCalendar(correlationId);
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
        report(syncError);
      }
      // Step 3: create standalone workouts for health activities not yet in DB
      setSyncPhase(t("calendar.phase.newActivities"));
      try {
        createResult = await workoutService.syncHealthCreate(correlationId);
        if (createResult.outcome === "partial") {
          diagnostics.push(...partialDiagnostics(createResult));
        }
      } catch (syncError) {
        report(syncError);
      }
      try {
        await fetchWorkouts({ propagateError: true });
      } catch (refreshError) {
        diagnostics.push(normalizeSyncError(refreshError, correlationId));
      }

      if (!mounted.current || syncSequence.current !== operationId) return;
      setUnreadLines(importResult?.unread_lines ?? []);
      const primaryDiagnostic = prioritizeDiagnostics(diagnostics);
      // What the import brought in, when the server counted it.
      const imported =
        importResult?.processed === undefined
          ? ""
          : calendarImportSummary(importResult, t);
      if (primaryDiagnostic) {
        addToast(syncDiagnosticMessage(primaryDiagnostic, t), "error", 10000);
        if (imported) addToast(imported, "info", 10000);
      } else {
        // Built from the counts, in the UI language (not the backend's text).
        const displayMsg =
          [imported, healthSyncSummary(bulkResult, createResult, t)]
            .filter(Boolean)
            .join(" ") || t("calendar.syncDone");
        addToast(displayMsg, "success");
        if (needsConsent)
          addToast(t("consent.health_sync.paused"), "info", 8000);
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

  const dismissUnreadLines = () => setUnreadLines([]);

  return {
    isSyncing,
    syncPhase,
    handleSync,
    unreadLines,
    dismissUnreadLines,
  };
}
