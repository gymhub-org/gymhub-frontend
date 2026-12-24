import React, { useMemo, useState } from "react";
import {
  FigureBody,
  PRIMARY_STYLE,
  SECONDARY_STYLE,
  buildFigureData,
  type FigureSize,
  type FigureView,
} from "./muscleFigureMap";

const DEFAULT_LABELS: Record<string, string> = {
  chest: "chest",
  shoulders: "shoulders",
  triceps: "triceps",
  biceps: "biceps",
  back: "back",
  abs: "abs",
  glutes: "glutes",
  hamstrings: "hamstrings",
  quadriceps: "quadriceps",
  calves: "calves",
  cardio: "cardio",
};

export interface FigureText {
  primary: string;
  secondary: string;
  front: string;
  back: string;
  viewGroup: string;
  none: string;
}

const ENGLISH_TEXT: FigureText = {
  primary: "Primary",
  secondary: "Secondary",
  front: "Front",
  back: "Back",
  viewGroup: "Figure view",
  none: "No muscles",
};

interface Props {
  /** Static texts; English by default. */
  text?: FigureText;
  /** Muscle slugs worked as the main target. */
  primary: string[];
  /** Muscle slugs worked as support; a slug that is also primary is ignored. */
  secondary?: string[];
  /** Names to show per slug (translated); falls back to the slug. */
  labels?: Record<string, string>;
  initialView?: FigureView;
  size?: FigureSize;
}

const unique = (items: string[]) => [...new Set(items)];

/**
 * Body figure with the worked muscles highlighted. Colour is never the only
 * channel: the muscles are always listed in text and the wrapper carries the
 * same sentence as `aria-label`; the drawing itself is hidden from readers.
 */
const MuscleFigure: React.FC<Props> = ({
  primary,
  secondary = [],
  labels = {},
  initialView = "front",
  size = "md",
  text = ENGLISH_TEXT,
}) => {
  const [view, setView] = useState<FigureView>(initialView);

  const primaryList = useMemo(() => unique(primary), [primary]);
  const secondaryList = useMemo(
    () => unique(secondary).filter((m) => !primaryList.includes(m)),
    [secondary, primaryList],
  );
  const data = useMemo(
    () => buildFigureData(primaryList, secondaryList),
    [primaryList, secondaryList],
  );

  const name = (slug: string) => labels[slug] ?? DEFAULT_LABELS[slug] ?? slug;
  const names = (slugs: string[]) => slugs.map(name).join(", ");
  const sentence = [
    primaryList.length > 0 ? `${text.primary}: ${names(primaryList)}.` : null,
    secondaryList.length > 0
      ? `${text.secondary}: ${names(secondaryList)}.`
      : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        role="img"
        aria-label={sentence || text.none}
        data-testid="muscle-figure"
      >
        <div aria-hidden="true">
          <FigureBody data={data} view={view} size={size} />
        </div>
      </div>

      <div role="group" aria-label={text.viewGroup} className="flex gap-1.5">
        {(["front", "back"] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-colors ${
              view === v
                ? "bg-primary/20 border-primary/40 text-white"
                : "bg-white/5 border-white/10 text-slate-500 hover:text-white"
            }`}
          >
            {v === "front" ? text.front : text.back}
          </button>
        ))}
      </div>

      <div className="text-xs text-slate-400 space-y-1 text-center">
        {primaryList.length > 0 && (
          <p className="flex items-center justify-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block w-3 h-3 rounded-sm"
              style={{
                background: PRIMARY_STYLE.fill,
                border: `${PRIMARY_STYLE.strokeWidth}px solid ${PRIMARY_STYLE.stroke}`,
              }}
            />
            <span>
              {text.primary}: {names(primaryList)}
            </span>
          </p>
        )}
        {secondaryList.length > 0 && (
          <p className="flex items-center justify-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block w-3 h-3 rounded-sm"
              style={{
                background: SECONDARY_STYLE.fill,
                border: `${SECONDARY_STYLE.strokeWidth}px solid ${SECONDARY_STYLE.stroke}`,
              }}
            />
            <span>
              {text.secondary}: {names(secondaryList)}
            </span>
          </p>
        )}
      </div>
    </div>
  );
};

export default MuscleFigure;
