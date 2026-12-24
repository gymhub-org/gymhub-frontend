import React from "react";
import { Link } from "react-router-dom";
import { useT } from "../../i18n/I18nContext";
import { legalDocument, type LegalKind } from "../../i18n/legal";

const LINK_CLASS = "text-blue-400 hover:underline";
const INLINE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;

/** Renders `**bold**` and `[label](url)` inside a legal sentence. */
const renderInline = (text: string): React.ReactNode[] => {
  const nodes: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    const start = m.index ?? 0;
    if (start > last) nodes.push(text.slice(last, start));
    if (m[1] !== undefined) {
      nodes.push(
        <strong key={start} className="text-white">
          {m[1]}
        </strong>,
      );
    } else if (m[3].startsWith("/")) {
      nodes.push(
        <Link key={start} to={m[3]} className={LINK_CLASS}>
          {m[2]}
        </Link>,
      );
    } else {
      nodes.push(
        <a
          key={start}
          href={m[3]}
          className={LINK_CLASS}
          {...(m[3].startsWith("http")
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          {m[2]}
        </a>,
      );
    }
    last = start + m[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
};

/** A whole legal page (privacy policy or terms) in the user's language. */
const LegalPage: React.FC<{ kind: LegalKind }> = ({ kind }) => {
  const { t, locale } = useT();
  const doc = legalDocument(locale, kind);
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 px-6 py-12">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/login"
          className="text-sm text-neutral-400 hover:text-white mb-8 inline-block"
        >
          ← {t("common.back")}
        </Link>

        <h1 className="text-3xl font-bold mb-2">{doc.title}</h1>
        <p className="text-neutral-400 text-sm mb-2">{doc.updated}</p>
        {doc.translationNote && (
          <p
            role="note"
            className="text-neutral-400 text-sm italic mb-10 border-l-2 border-neutral-700 pl-3"
          >
            {doc.translationNote}
          </p>
        )}
        {!doc.translationNote && <div className="mb-8" />}

        <section className="space-y-8 text-neutral-300 leading-relaxed">
          {doc.sections.map((section) => (
            <div key={section.heading}>
              <h2 className="text-xl font-semibold text-white mb-3">
                {section.heading}
              </h2>
              {section.blocks.map((block, i) =>
                "p" in block ? (
                  <p key={i}>{renderInline(block.p)}</p>
                ) : (
                  <ul key={i} className="list-disc list-inside space-y-2">
                    {block.ul.map((item) => (
                      <li key={item}>{renderInline(item)}</li>
                    ))}
                  </ul>
                ),
              )}
            </div>
          ))}
        </section>
      </div>
    </div>
  );
};

export default LegalPage;
