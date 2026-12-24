import type { MessageKey } from "../i18n";

export const PERIOD_OPTIONS = [
  { value: "7", labelKey: "period.week" },
  { value: "30", labelKey: "period.month" },
  { value: "180", labelKey: "period.halfYear" },
  { value: "365", labelKey: "period.year" },
  { value: "36500", labelKey: "period.all" },
] as const satisfies readonly { value: string; labelKey: MessageKey }[];

export type PeriodValue = (typeof PERIOD_OPTIONS)[number]["value"];

export const GLOBAL_PERIODS = [
  { value: "7", labelKey: "period.week" },
  { value: "30", labelKey: "period.month" },
  { value: "90", labelKey: "period.quarter" },
  { value: "180", labelKey: "period.semester" },
  { value: "365", labelKey: "period.year" },
] as const satisfies readonly { value: string; labelKey: MessageKey }[];

export type GlobalPeriodValue = (typeof GLOBAL_PERIODS)[number]["value"];
