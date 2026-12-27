import { describe, expect, it } from "vitest";
import { legalDocument, type LegalKind } from "./legal";
import { LOCALE_DEFINITIONS } from "./registry";

/** Section by section: the size of every block, so no language can drop an item. */
const shape = (locale: string, kind: LegalKind) =>
  legalDocument(locale, kind).sections.map((section) =>
    section.blocks.map((block) => ("ul" in block ? block.ul.length : "p")),
  );

const text = (locale: string, kind: LegalKind) =>
  JSON.stringify(legalDocument(locale, kind).sections);

describe.each(LOCALE_DEFINITIONS.map((d) => d.code))(
  "legal texts in %s",
  (locale) => {
    it.each(["privacy", "terms"] as const)(
      "have the same structure as the English %s",
      (kind) => expect(shape(locale, kind)).toEqual(shape("en", kind)),
    );

    it.each(["privacy", "terms"] as const)(
      "tell in the %s that the assistant is Google Gemini",
      (kind) => expect(text(locale, kind)).toContain("Gemini"),
    );

    it.each(["Cloudflare", "Backblaze B2"])("list %s as a recipient", (name) =>
      expect(text(locale, "privacy")).toContain(name),
    );

    it("delete assistant messages after 12 months", () => {
      // Section 9 of the privacy policy is the retention one.
      const retention = JSON.stringify(
        legalDocument(locale, "privacy").sections[8],
      );
      expect(retention).toMatch(/12 (months|meses|ay)\b/);
      expect(retention).not.toMatch(
        /no automatic expiry|no caducan|sona erme yoktur/i,
      );
    });

    it("state no prevailing language", () => {
      for (const kind of ["privacy", "terms"] as const) {
        expect(JSON.stringify(legalDocument(locale, kind))).not.toMatch(
          /prevails|prevalece|geçerlidir/i,
        );
      }
    });
  },
);
