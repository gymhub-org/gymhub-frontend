import { getLocale } from "./registry";
import type { LegalDocument, LegalKind } from "./legalTypes";

export type {
  LegalBlock,
  LegalDocument,
  LegalKind,
  LegalSection,
} from "./legalTypes";

/**
 * The legal text in `locale`. The English text is the authoritative one, so it
 * is also what a language without its own legal text shows.
 */
export const legalDocument = (locale: string, kind: LegalKind): LegalDocument =>
  (getLocale(locale).legal ?? getLocale("en").legal!)[kind];
