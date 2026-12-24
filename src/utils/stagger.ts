/** Groups/cards past these indexes appear together with the last staggered one. */
const MAX_STAGGERED_GROUPS = 6;
const MAX_STAGGERED_CARDS = 10;
const GROUP_STEP = 0.05;
const CARD_STEP = 0.02;

/** Entry delay of a muscle group block; never grows past a fraction of a second. */
export function groupDelay(groupIdx: number, reduced = false): number {
  if (reduced) return 0;
  return Math.min(groupIdx, MAX_STAGGERED_GROUPS - 1) * GROUP_STEP;
}

/**
 * Entry delay of an exercise card inside its group. Only the first cards are
 * staggered: a cumulative delay would make the last of ~700 cards appear
 * seconds late.
 */
export function cardDelay(
  groupIdx: number,
  cardIdx: number,
  reduced = false,
): number {
  if (reduced) return 0;
  return (
    groupDelay(groupIdx) +
    Math.min(cardIdx, MAX_STAGGERED_CARDS - 1) * CARD_STEP
  );
}
