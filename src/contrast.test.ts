import { describe, expect, it } from "vitest";
// @ts-expect-error The app has no Node types; vitest runs this file in Node.
import { readFileSync } from "node:fs";

const css = readFileSync("src/index.css", "utf8");

/** WCAG 2.1 contrast of two `#rrggbb` colours. */
function ratio(a: string, b: string) {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const token = (name: string) => {
  const found = css.match(new RegExp(`--color-${name}: (#[0-9a-f]{6});`));
  if (!found) throw new Error(`missing colour ${name}`);
  return found[1];
};

/** The flat surfaces, and a card under the 10% white of hovers and inputs. */
const SURFACES = [
  token("background"),
  token("surface"),
  token("card"),
  "#262c3a",
];

const SOURCES = import.meta.glob("./**/*.{ts,tsx,css}", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const BANNED = [
  // Greys that do not reach 4.5:1 on the cards: use `text-muted` or `text-subtle`.
  /text-(slate|gray|zinc|neutral)-(500|600|700|800)/,
  // The same greys as chart label colours.
  /fill: "#(475569|64748b|334155)"/,
  // Placeholders are text too.
  /placeholder(-|:text-)(slate|gray)-(500|600|700)/,
  // Measured under 4.5:1 at 12px on a tinted card.
  /text-blue-400\/70|font-bold[^"]*\btext-accent\b|\btext-accent\b[^"]*font-bold/,
  // The same, when the size classes come from a variable.
  /\$\{lbl\} text-accent/,
  // White text needs the `-strong` background.
  /^(?=.*\btext-white\b).*(?<![-:\w])bg-(primary|danger|accent|secondary)(?![-/\w])/,
];

describe("text contrast", () => {
  it.each(["muted", "subtle"])("text-%s passes AA on every surface", (name) => {
    for (const surface of SURFACES)
      expect(ratio(token(name), surface)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["primary", "danger", "accent", "secondary"])(
    "white passes AA on bg-%s-strong",
    (name) => {
      expect(ratio("#ffffff", token(`${name}-strong`))).toBeGreaterThanOrEqual(
        4.5,
      );
    },
  );

  // Recharts paints a legend label in its series colour, which may be a dark fill.
  it("writes chart legends in a readable colour", () => {
    expect(css).toMatch(
      /\.recharts-legend-item-text \{\s*color: var\(--color-subtle\) !important;/,
    );
  });

  it("no file uses the colours that do not pass", () => {
    const found = Object.entries(SOURCES)
      .filter(([path]) => !path.includes(".test."))
      .flatMap(([path, text]) =>
        text
          .split("\n")
          .flatMap((line, i) =>
            BANNED.some((rule) => rule.test(line))
              ? [`${path}:${i + 1}: ${line.trim().slice(0, 90)}`]
              : [],
          ),
      );
    expect(found).toEqual([]);
  });
});
