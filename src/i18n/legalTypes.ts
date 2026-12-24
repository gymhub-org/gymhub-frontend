/**
 * Inline markup used in legal text: `**bold**` and `[label](url)`.
 * Paths starting with `/` are in-app links, anything else opens a new tab.
 */
export type LegalBlock = { p: string } | { ul: string[] };

export interface LegalSection {
  heading: string;
  blocks: LegalBlock[];
}

export interface LegalDocument {
  title: string;
  updated: string;
  /** Shown above the text on translations; absent on the authoritative version. */
  translationNote?: string;
  sections: LegalSection[];
}

export type LegalKind = "privacy" | "terms";

export const EMAIL =
  "[ivansevillano2005@gmail.com](mailto:ivansevillano2005@gmail.com)";
