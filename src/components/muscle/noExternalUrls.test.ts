import { describe, expect, it } from "vitest";

/**
 * Spec 2.10: the body figure is bundled at build time and never fetched from
 * a CDN or any URL at runtime. Scans our source and the library's code.
 */
const ours = import.meta.glob("./*.{ts,tsx}", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
const library = import.meta.glob(
  "/node_modules/react-muscle-highlighter/dist/esm/**/*.js",
  { query: "?raw", import: "default", eager: true },
) as Record<string, string>;

// The SVG namespace is an identifier, not a request.
const EXTERNAL_URL = /(https?:)?\/\/(?!www\.w3\.org)[a-z0-9.-]+\.[a-z]{2,}/gi;

const withoutTests = Object.entries(ours).filter(
  ([name]) => !name.endsWith(".test.ts") && !name.endsWith(".test.tsx"),
);

describe("body figure has no external URLs", () => {
  it("finds the sources it is supposed to scan", () => {
    expect(withoutTests.length).toBeGreaterThanOrEqual(2);
    expect(Object.keys(library).length).toBeGreaterThan(3);
  });

  it.each(withoutTests)("%s", (_name, source) => {
    expect(source.match(EXTERNAL_URL) ?? []).toEqual([]);
  });

  it("the library code requests nothing and embeds no URL", () => {
    for (const [name, source] of Object.entries(library)) {
      expect(source.match(EXTERNAL_URL) ?? [], name).toEqual([]);
      expect(source, name).not.toMatch(
        /\bfetch\s*\(|XMLHttpRequest|new Image\(/,
      );
    }
  });
});
