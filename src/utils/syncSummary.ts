import type { Translate } from "../i18n";
import type {
  CalendarImportResponse,
  HealthBulkSyncResponse,
  HealthCreateMissingResponse,
} from "../services/workout";

const positive = (n: number | undefined): n is number => (n ?? 0) > 0;

/**
 * Text of a successful health sync, built from the counts the backend returns
 * so it is always in the UI language (the backend's own `message` is not shown).
 * Empty when there is nothing to report.
 */
export function healthSyncSummary(
  bulk: HealthBulkSyncResponse | null,
  created: HealthCreateMissingResponse | null,
  t: Translate,
): string {
  const text: string[] = [];
  const bulkParts: string[] = [];
  const add = (
    parts: string[],
    n: number | undefined,
    key: Parameters<Translate>[0],
  ) => {
    if (positive(n)) parts.push(t(key, { n }));
  };
  if (bulk) {
    add(bulkParts, bulk.synced, "calendar.sync.matched");
    if (positive(bulk.synced))
      add(bulkParts, bulk.calendar_updated, "calendar.sync.calendarUpdated");
    add(bulkParts, bulk.repaired, "calendar.sync.rematched");
    add(bulkParts, bulk.not_found, "calendar.sync.notFound");
    add(bulkParts, bulk.failed, "calendar.sync.failed");
    add(bulkParts, bulk.remaining, "calendar.sync.pending");
  }
  if (bulkParts.length)
    text.push(
      t("calendar.sync.healthSummary", { parts: bulkParts.join(", ") }),
    );
  const createdParts: string[] = [];
  if (created) {
    add(createdParts, created.created, "calendar.sync.added");
    add(createdParts, created.failed, "calendar.sync.failed");
  }
  if (createdParts.length)
    text.push(
      t("calendar.sync.activitiesSummary", { parts: createdParts.join(", ") }),
    );
  return text.join(" ");
}

/** Text of a calendar import (`/workouts/sync-all`) from its counts. */
export function calendarImportSummary(
  result: CalendarImportResponse,
  t: Translate,
): string {
  if (result.processed === undefined) return t("settings.calendar.syncDone");
  const pieces = [
    t(
      result.sync_type === "incremental"
        ? "calendar.import.incremental"
        : "calendar.import.full",
      { n: result.processed },
    ),
  ];
  if (positive(result.deleted))
    pieces.push(t("calendar.import.deleted", { n: result.deleted }));
  if (positive(result.kept_unchanged))
    pieces.push(t("calendar.import.kept", { n: result.kept_unchanged }));
  return pieces.join(" ");
}
