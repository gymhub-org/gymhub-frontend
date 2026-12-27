import type { ComponentType } from "react";
import CardFallback from "./CardFallback";
import ChartCard from "./ChartCard";
import PrCard from "./PrCard";
import QuickReplies from "./QuickReplies";
import WorkoutSummaryCard from "./WorkoutSummaryCard";
import WeeklyPlanCard from "./WeeklyPlanCard";
import { CARD_KINDS, type CardKinds, type ChatCard } from "./cardSchema";

export type CardView = ComponentType<{ card: ChatCard }>;

/** Component per kind. A kind is added here together with its guard in `CARD_KINDS`. */
export const CARD_VIEWS: Record<string, CardView> = {
  chart: ChartCard,
  pr: PrCard,
  workout_summary: WorkoutSummaryCard,
  quick_replies: QuickReplies,
  weekly_plan: WeeklyPlanCard,
};

interface CardRendererProps {
  card: ChatCard;
  kinds?: CardKinds;
  views?: Record<string, CardView>;
}

/** Picks the component of a card; unknown kind or newer version -> the safe fallback. */
const CardRenderer: React.FC<CardRendererProps> = ({
  card,
  kinds = CARD_KINDS,
  views = CARD_VIEWS,
}) => {
  const spec = Object.hasOwn(kinds, card.kind) ? kinds[card.kind] : undefined;
  const View = Object.hasOwn(views, card.kind) ? views[card.kind] : undefined;
  if (!spec || !View || card.version > spec.maxVersion) return <CardFallback />;
  return <View card={card} />;
};

export default CardRenderer;
