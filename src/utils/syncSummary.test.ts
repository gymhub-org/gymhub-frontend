import { describe, expect, it } from "vitest";
import { translate } from "../i18n";
import type {
  HealthBulkSyncResponse,
  HealthCreateMissingResponse,
} from "../services/workout";
import { calendarImportSummary, healthSyncSummary } from "./syncSummary";

const base = {
  outcome: "success" as const,
  correlation_id: "x",
  issues: [],
  failed: 0,
};
const bulk = (
  extra: Partial<HealthBulkSyncResponse>,
): HealthBulkSyncResponse => ({
  ...base,
  synced: 0,
  not_found: 0,
  total: 0,
  ...extra,
});
const created = (n: number, failed = 0): HealthCreateMissingResponse => ({
  ...base,
  created: n,
  failed,
  created_activities: [],
});

describe.each([
  [
    "es",
    "Sincronización de salud: 2 emparejado(s), 1 actualizado(s) en Calendar, 1 sin coincidencia.",
  ],
  ["en", "Health sync: 2 matched, 1 updated in Calendar, 1 without a match."],
] as const)("sync summaries in %s", (locale, expected) => {
  const t = (
    key: Parameters<typeof translate>[1],
    vars?: Record<string, string | number>,
  ) => translate(locale, key, vars);

  it("builds the health sync text from counts", () => {
    expect(
      healthSyncSummary(
        bulk({ synced: 2, calendar_updated: 1, not_found: 1 }),
        null,
        t,
      ),
    ).toBe(expected);
  });

  it("is empty when nothing happened, so the caller shows its own text", () => {
    expect(healthSyncSummary(bulk({}), created(0), t)).toBe("");
  });

  it("never shows text from the server", () => {
    const text = healthSyncSummary(
      {
        ...bulk({ synced: 1 }),
        message: "Sincronización de salud: 1 emparejado(s).",
      },
      created(2, 1),
      t,
    );
    expect(text).toContain(
      locale === "es" ? "2 actividad(es) añadida(s)" : "2 activity(ies) added",
    );
    expect(text).toContain(locale === "es" ? "1 con error" : "1 failed");
  });

  it("builds the calendar import text from counts", () => {
    const text = calendarImportSummary(
      { sync_type: "incremental", processed: 4, deleted: 1 },
      t,
    );
    expect(text).toContain("(incremental)");
    expect(text).toContain(locale === "es" ? "huérfanos" : "orphaned");
  });
});
