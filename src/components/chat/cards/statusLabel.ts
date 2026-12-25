import type { MessageKey } from "../../../i18n";

const STATUS_KEYS: Record<string, MessageKey> = {
  reading_data: "chat.status.reading_data",
  building_chart: "chat.status.building_chart",
  building_plan: "chat.status.building_plan",
};

/** The label of a `status` code, or `null` for an unknown one (the plain dots are shown then). */
export function statusLabelKey(
  code: string | null | undefined,
): MessageKey | null {
  return code && Object.hasOwn(STATUS_KEYS, code) ? STATUS_KEYS[code] : null;
}
