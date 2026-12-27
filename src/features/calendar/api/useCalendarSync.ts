import { isConsentRequired } from "../../../services/consents";
import {
  calendarImportSummary,
  healthSyncSummary,
} from "../../../utils/syncSummary";
import { useEffect, useRef, useState } from "react";
import { useToast } from "../../../context/ToastContext";
import { useT } from "../../../i18n/I18nContext";
import { useAuth } from "../../../context/AuthContext";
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

type SyncResult = Awaited<ReturnType<typeof workoutService.syncHealthBulk>>;

const LAST_SYNCED_KEY = "gymhub.calendar.lastSynced";

const readLastSynced = (): Date | null => {
  const stored = localStorage.getItem(LAST_SYNCED_KEY);
  return stored ? new Date(stored) : null;
};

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
 * to existing workouts, check for new health activities (offered, never created
 * here), reload the
 * list, then toast the outcome. One sync at a time; a result that arrives after
 * unmount or after a newer sync is dropped.
 */
export function useCalendarSync(
  fetchWorkouts: (options?: { propagateError?: boolean }) => Promise<Workout[]>,
  /** New health activities are waiting for the person to choose them. */
  onPending?: () => void,
) {
  const { t } = useT();
  const { addToast } = useToast();
  const { user } = useAuth();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncPhase, setSyncPhase] = useState("");
  const [unreadLines, setUnreadLines] = useState<UnreadLine[]>([]);
  const [lastSynced, setLastSynced] = useState(readLastSynced);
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
    let hasPending = false;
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
        report(syncError);
      }
      // Step 3: nothing is created on its own; new activities are offered.
      setSyncPhase(t("calendar.phase.newActivities"));
      try {
        hasPending = (await workoutService.getHealthPending(30)).length > 0;
      } catch {
        // Without health consent or connection there is nothing to offer; the
        // previous step already reported a real failure.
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
        const now = new Date();
        localStorage.setItem(LAST_SYNCED_KEY, now.toISOString());
        setLastSynced(now);
        // Built from the counts, in the UI language (not the backend's text).
        const displayMsg =
          [imported, healthSyncSummary(bulkResult, null, t)]
            .filter(Boolean)
            .join(" ") || t("calendar.syncDone");
        addToast(displayMsg, "success");
        if (needsConsent)
          addToast(t("consent.health_sync.paused"), "info", 8000);
      }
      if (hasPending) onPending?.();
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
    lastSynced,
    handleSync,
    unreadLines,
    dismissUnreadLines,
  };
}
