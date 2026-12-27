/**
 * Runtime guard for the cards the AI service sends (spec chat-generative-ui 3.2 and 3.4).
 *
 * A card is `{id, kind, version, data}`. The envelope is always checked; the `data` of a *known* kind at a
 * *supported* version is checked by that kind's guard. Cards are untrusted input: one that does not pass is
 * dropped (never thrown), and an unknown kind or a newer version is kept so the renderer can show a safe
 * fallback instead of hiding it.
 */

import { isChartData } from "./chartData";
import {
  isPrData,
  isQuickRepliesData,
  isWorkoutSummaryData,
} from "./smallData";
import { isWeeklyPlanData } from "./planData";

export const MAX_CARDS_PER_MESSAGE = 4;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_KIND_LENGTH = 40;

export interface ChatCard {
  id: string;
  kind: string;
  version: number;
  created_at?: string;
  data: Record<string, unknown>;
  /** Set by the backend on a plan that was already added. */
  state?: { applied: boolean; workout_ids?: string[]; applied_at?: string };
}

export interface CardKindSpec {
  /** Highest `version` this build can render. */
  maxVersion: number;
  /** Does `data` have the shape this kind needs? */
  guard: (data: unknown) => boolean;
}

export type CardKinds = Record<string, CardKindSpec>;

/** Kinds this build understands. Each one is added with its component (see CardRenderer). */
export const CARD_KINDS: CardKinds = {
  chart: { maxVersion: 1, guard: isChartData },
  pr: { maxVersion: 1, guard: isPrData },
  workout_summary: { maxVersion: 1, guard: isWorkoutSummaryData },
  quick_replies: { maxVersion: 1, guard: isQuickRepliesData },
  weekly_plan: { maxVersion: 1, guard: isWeeklyPlanData },
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** The valid card, or `null` when it must be dropped. */
export function parseCard(
  raw: unknown,
  kinds: CardKinds = CARD_KINDS,
): ChatCard | null {
  if (!isRecord(raw)) return null;
  const { id, kind, version, created_at, data, state } = raw;
  if (typeof id !== "string" || !UUID.test(id)) return null;
  if (
    typeof kind !== "string" ||
    kind.length === 0 ||
    kind.length > MAX_KIND_LENGTH
  )
    return null;
  if (typeof version !== "number" || !Number.isInteger(version) || version < 1)
    return null;
  if (!isRecord(data)) return null;

  const spec = Object.hasOwn(kinds, kind) ? kinds[kind] : undefined;
  if (spec && version <= spec.maxVersion && !spec.guard(data)) return null;

  return {
    id,
    kind,
    version,
    data,
    ...(typeof created_at === "string" ? { created_at } : {}),
    ...(kind === "weekly_plan" && isRecord(state) && state.applied === true
      ? {
          state: {
            applied: true,
            ...(typeof state.applied_at === "string"
              ? { applied_at: state.applied_at }
              : {}),
          },
        }
      : {}),
  };
}

/** The valid cards of a list (at most four); anything that is not a list gives `[]`. */
export function parseCards(
  raw: unknown,
  kinds: CardKinds = CARD_KINDS,
): ChatCard[] {
  if (!Array.isArray(raw)) return [];
  const cards: ChatCard[] = [];
  for (const item of raw) {
    const card = parseCard(item, kinds);
    if (card) cards.push(card);
    if (cards.length === MAX_CARDS_PER_MESSAGE) break;
  }
  return cards;
}
