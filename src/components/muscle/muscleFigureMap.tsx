/**
 * The only file that knows the body-figure library. It maps GymHub muscle
 * slugs to the library's part slugs and renders the library's body. To swap
 * the library (or use an own SVG) only this file changes.
 */
import React from "react";
import Body, {
  type ExtendedBodyPart,
  type Slug,
} from "react-muscle-highlighter";

export type FigureView = "front" | "back";

/** GymHub muscle groups that have a figure. `cardio` has none. */
export const FIGURE_MUSCLES = [
  "chest",
  "shoulders",
  "triceps",
  "biceps",
  "back",
  "abs",
  "glutes",
  "hamstrings",
  "quadriceps",
  "calves",
] as const;

export type FigureMuscle = (typeof FIGURE_MUSCLES)[number];

/** Library slugs drawn for each of our groups (spec 2.x, "Mapping of our groups"). */
export const FIGURE_PARTS: Record<FigureMuscle, readonly Slug[]> = {
  chest: ["chest"],
  shoulders: ["deltoids"],
  triceps: ["triceps"],
  biceps: ["biceps"],
  back: ["trapezius", "upper-back", "lower-back"],
  abs: ["abs", "obliques"],
  glutes: ["gluteal"],
  hamstrings: ["hamstring"],
  quadriceps: ["quadriceps"],
  calves: ["calves"],
};

export const isFigureMuscle = (slug: string): slug is FigureMuscle =>
  Object.prototype.hasOwnProperty.call(FIGURE_PARTS, slug);

/**
 * Primary: solid strong orange. Secondary: an opaque, clearly lighter orange.
 * (A translucent fill is not an option: over the library's dark body it reads
 * as plain grey, so secondary groups looked undrawn.)
 */
export const PRIMARY_STYLE = {
  fill: "#f97316",
  stroke: "#ffedd5",
  strokeWidth: 1,
};
export const SECONDARY_STYLE = {
  fill: "#fdba74",
  stroke: "#fed7aa",
  strokeWidth: 1,
};

/**
 * Library data for the given roles. A group that is primary is never also
 * drawn as secondary, and groups without a figure (e.g. cardio) are skipped.
 */
export function buildFigureData(
  primary: readonly string[],
  secondary: readonly string[],
): ExtendedBodyPart[] {
  const primarySet = new Set(primary.filter(isFigureMuscle));
  const secondarySet = new Set(
    secondary.filter(isFigureMuscle).filter((m) => !primarySet.has(m)),
  );
  const parts = new Map<Slug, ExtendedBodyPart>();
  const add = (muscles: Set<FigureMuscle>, style: typeof PRIMARY_STYLE) => {
    for (const muscle of muscles) {
      for (const slug of FIGURE_PARTS[muscle]) {
        if (!parts.has(slug)) parts.set(slug, { slug, styles: style });
      }
    }
  };
  add(primarySet, PRIMARY_STYLE);
  add(secondarySet, SECONDARY_STYLE);
  return [...parts.values()];
}

export const FIGURE_SCALES = { sm: 0.68, md: 0.8, lg: 1.15 } as const;
export type FigureSize = keyof typeof FIGURE_SCALES;

export const FigureBody: React.FC<{
  data: ExtendedBodyPart[];
  view: FigureView;
  size?: FigureSize;
}> = ({ data, view, size = "md" }) => (
  <Body
    data={data}
    side={view}
    gender="male"
    scale={FIGURE_SCALES[size]}
    border="none"
    defaultFill="#1e293b"
  />
);
