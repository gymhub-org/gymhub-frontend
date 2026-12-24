import { describe, expect, it } from "vitest";
import { translate } from "../../i18n";
import { makeFormatters } from "../../i18n/format";
import { formatSleepTooltip } from "./SleepTrendChart";

describe("formatSleepTooltip", () => {
  it.each(["es", "en"] as const)(
    "shows hours with an h suffix in %s, not as a percentage",
    (locale) => {
      const t = (key: Parameters<typeof translate>[1]) =>
        translate(locale, key);
      const { decimal } = makeFormatters(locale);
      const hours = t("health.trend.hours");

      expect(formatSleepTooltip(7.2, hours, t, decimal)).toEqual([
        locale === "es" ? "7,2h" : "7.2h",
        hours,
      ]);
      expect(
        formatSleepTooltip(91, t("health.sleep.efficiency"), t, decimal),
      ).toEqual(["91%", t("health.sleep.efficiency")]);
    },
  );
});
