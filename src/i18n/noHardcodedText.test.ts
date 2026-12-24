import ts from "typescript";
import { describe, expect, it } from "vitest";
import { ALLOWED_FILES, ALLOWED_TEXTS } from "./hardcodedTextAllowlist";

/** Every non-test source file of `src/`, as raw text keyed by its path. */
const FILES: Record<string, string> = Object.fromEntries(
  Object.entries(
    import.meta.glob("../**/*.{ts,tsx}", {
      query: "?raw",
      import: "default",
      eager: true,
    }) as Record<string, string>,
  )
    .filter(([path]) => path.startsWith("../")) // "./x" is src/i18n itself
    .map(([path, text]) => [path.replace(/^\.\.\//, ""), text] as const)
    .filter(
      ([path]) =>
        !/\.test\.tsx?$/.test(path) &&
        !path.startsWith("test/") &&
        !path.startsWith("i18n/"),
    ),
);

/** Attributes whose string value is read by the user or a screen reader. */
const TEXT_ATTRIBUTES = new Set([
  "aria-label",
  "aria-description",
  "title",
  "placeholder",
  "alt",
  "label",
]);
/** Object properties that hold display text (labels, titles, messages...). */
const TEXT_PROPERTIES = new Set([
  "label",
  "title",
  "subtitle",
  "description",
  "placeholder",
  "tooltip",
  "heading",
  "message",
  "text",
  "hint",
  "emptyText",
  "ariaLabel",
  "sub",
  "subValue",
  "caption",
  "summary",
  "cta",
  "body",
  "question",
  "answer",
  "empty",
  "error",
  "success",
  "emptyMessage",
  "errorMessage",
  "buttonLabel",
]);
/** Calls whose first argument is shown to the user. */
const TEXT_CALL =
  /^(addToast|alert|set\w*(Error|Message|Msg|Phase|Status|Text|Title|Label|Notice|Feedback))$/;
/** Product names that are written the same in every language. */
const BRANDS =
  /Google Calendar|Google Health|Google|GymHub|GymChat|YouTube|Render|Fitbit|Gym|Hub/g;
/** Units and symbols that read the same in every language. */
const NEUTRAL_WORDS = new Set([
  "error",
  "success",
  "info",
  "warning",
  "kg",
  "kcal",
  "km",
  "cm",
  "min",
  "bpm",
  "reps",
  "lbs",
  "ms",
  "px",
  "am",
  "pm",
  "id",
  "ok",
  "gymhub",
  "google",
  "fitbit",
  "youtube",
  "gps",
  "csv",
  "json",
]);

/** True when `text` holds a real word (not just units, digits or symbols). */
function hasWords(text: string): boolean {
  // A message key (`nav.history`) or an ALL_CAPS identifier is not prose.
  if (/^[a-z][A-Za-z0-9]*(\.[A-Za-z0-9_]+)+\.?$/.test(text.trim()))
    return false;
  text = text.replace(BRANDS, " ").replace(/\b[A-Z][A-Z0-9_]{2,}\b/g, " ");
  const words = text.match(/\p{L}{2,}/gu) ?? [];
  return words.some((w) => !NEUTRAL_WORDS.has(w.toLowerCase()));
}

/** Spanish function words: two of them in one literal means a Spanish sentence. */
const SPANISH_WORDS = new Set(
  "de del la el los las para por con sin que una tu tus este esta hay más se su al aún ya y en o".split(
    " ",
  ),
);
/** True when a string literal reads as Spanish prose (accents or stop words). */
function looksSpanish(text: string): boolean {
  if (/[áéíóúñÁÉÍÓÚÑ¿¡]/.test(text)) return true;
  const hits = new Set(
    (text.toLowerCase().match(/\p{L}+/gu) ?? []).filter((w) =>
      SPANISH_WORDS.has(w),
    ),
  );
  return hits.size >= 2;
}

export interface Finding {
  file: string;
  line: number;
  text: string;
}

export function scan(rel: string, text: string): Finding[] {
  if (ALLOWED_FILES.has(rel)) return [];
  const source = ts.createSourceFile(
    rel,
    text,
    ts.ScriptTarget.Latest,
    true,
    rel.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const found: Finding[] = [];
  const report = (node: ts.Node, raw: string) => {
    const text = raw.replace(/\s+/g, " ").trim();
    if (!hasWords(text) || ALLOWED_TEXTS.has(`${rel}::${text}`)) return;
    const { line } = source.getLineAndCharacterOfPosition(node.getStart());
    found.push({ file: rel, line: line + 1, text });
  };
  const COMPARISONS = new Set([
    ts.SyntaxKind.EqualsEqualsToken,
    ts.SyntaxKind.EqualsEqualsEqualsToken,
    ts.SyntaxKind.ExclamationEqualsToken,
    ts.SyntaxKind.ExclamationEqualsEqualsToken,
  ]);
  /** A literal that is compared, used as a key or passed to a function is not display text. */
  const isDisplayContext = (n: ts.Node) => {
    const p = n.parent;
    if (!p) return true;
    if (ts.isCallExpression(p) || ts.isNewExpression(p)) return false;
    if (ts.isElementAccessExpression(p) || ts.isCaseClause(p)) return false;
    if (ts.isBinaryExpression(p) && COMPARISONS.has(p.operatorToken.kind))
      return false;
    return true;
  };
  /**
   * A capitalized phrase used as a value that ends up on screen (a ternary
   * branch, a `??` / `||` fallback, a returned value): `x ?? "Sin grupo"`.
   * Lower-case words are usually codes and keys, so they are not flagged.
   */
  const isProseValue = (n: ts.Node): boolean => {
    const text = (n as ts.StringLiteralLike).text.trim();
    if (!/^[A-ZÁÉÍÓÚÑ][\p{L}]+(?: [\p{L}]+)*$/u.test(text)) return false;
    const p = n.parent;
    if (!p) return false;
    if (ts.isConditionalExpression(p)) return p.condition !== n;
    if (ts.isBinaryExpression(p))
      return (
        p.right === n &&
        [
          ts.SyntaxKind.QuestionQuestionToken,
          ts.SyntaxKind.BarBarToken,
        ].includes(p.operatorToken.kind)
      );
    return ts.isReturnStatement(p);
  };
  const seen = new Set<number>();
  const literalsIn = (
    node: ts.Node,
    visit: (n: ts.Node, t: string) => void,
  ) => {
    const emit = (n: ts.Node, t: string) => {
      if (seen.has(n.pos) || !isDisplayContext(n)) return;
      seen.add(n.pos);
      visit(n, t);
    };
    const walk = (n: ts.Node) => {
      // JSX nested inside an expression is visited on its own.
      if (
        ts.isJsxElement(n) ||
        ts.isJsxSelfClosingElement(n) ||
        ts.isJsxFragment(n)
      )
        return;
      if (ts.isStringLiteralLike(n)) emit(n, n.text);
      else if (ts.isTemplateExpression(n)) {
        emit(n, n.head.text);
        n.templateSpans.forEach((sp) => {
          emit(sp, sp.literal.text);
          walk(sp.expression);
        });
        return;
      }
      ts.forEachChild(n, walk);
    };
    walk(node);
  };

  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node)) report(node, node.text);
    else if (ts.isJsxExpression(node) && node.expression) {
      // Text inside `{...}` in children, e.g. {ok ? "Yes" : "No"}.
      if (!ts.isJsxAttribute(node.parent)) {
        literalsIn(node.expression, (n, t) => report(n, t));
      }
    } else if (ts.isJsxAttribute(node)) {
      const name = node.name.getText();
      const init = node.initializer;
      if (TEXT_ATTRIBUTES.has(name) && init) {
        if (ts.isStringLiteral(init)) report(init, init.text);
        else if (ts.isJsxExpression(init) && init.expression)
          literalsIn(init.expression, (n, t) => report(n, t));
      }
    } else if (
      ts.isPropertyAssignment(node) &&
      TEXT_PROPERTIES.has(node.name.getText())
    ) {
      literalsIn(node.initializer, (n, t) => report(n, t));
    } else if (
      ts.isCallExpression(node) &&
      TEXT_CALL.test(node.expression.getText().split(".").pop() ?? "") &&
      node.arguments[0]
    ) {
      // A text-showing call (`addToast("…")`): even a bare literal argument is
      // user-visible, unlike an argument of any other call.
      const arg = node.arguments[0];
      // `setStatus("loading")` passes a state code, not prose: prose starts with a
      // capital or has several words.
      if (ts.isStringLiteralLike(arg)) {
        if (/^[A-ZÁÉÍÓÚÑ¿¡]|\s/.test(arg.text.trim())) report(arg, arg.text);
      } else literalsIn(arg, (n, t) => report(n, t));
    } else if (ts.isStringLiteralLike(node) && isProseValue(node)) {
      report(node, node.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  // Safety net: any literal anywhere that reads as Spanish prose.
  const spanish = (node: ts.Node) => {
    if (
      ts.isStringLiteralLike(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node)
    ) {
      const text = "text" in node ? String(node.text) : "";
      const { line } = source.getLineAndCharacterOfPosition(node.getStart());
      const clean = text.replace(/\s+/g, " ").trim();
      if (
        looksSpanish(text) &&
        !ALLOWED_TEXTS.has(`${rel}::${clean}`) &&
        !found.some((f) => f.line === line + 1 && f.text === clean)
      )
        found.push({ file: rel, line: line + 1, text: clean });
    }
    ts.forEachChild(node, spanish);
  };
  spanish(source);
  return found;
}

describe("no hard-coded user-visible text", () => {
  it("renders every string through the i18n bundles", async () => {
    const findings = Object.entries(FILES).flatMap(([rel, text]) =>
      scan(rel, text),
    );
    const dump = import.meta.env.VITE_DUMP_FINDINGS;
    if (dump) {
      const fsName = "fs";
      const fs = await import(/* @vite-ignore */ fsName);
      fs.writeFileSync(
        dump,
        findings.map((f) => `${f.file}:${f.line}: ${f.text}`).join("\n"),
      );
    }
    expect(
      findings.map((f) => `${f.file}:${f.line}: ${f.text}`),
      "Move these strings into src/i18n/es.ts and en.ts (or allowlist them with a reason)",
    ).toEqual([]);
  });

  it("does not hard-code a date-fns locale or a locale string outside i18n", () => {
    const offenders = Object.entries(FILES)
      .filter(([rel]) => !ALLOWED_FILES.has(rel))
      .filter(
        ([, text]) =>
          /from\s+["']date-fns\/locale["']/.test(text) ||
          /toLocale(Date|Time)String\(|toLocaleString\(\s*["'`]/.test(text),
      )
      .map(([rel]) => rel);
    expect(offenders).toEqual([]);
  });

  describe("scan rules", () => {
    const texts = (code: string) => scan("x.tsx", code).map((f) => f.text);

    it("catches a bare literal passed to a text-showing call", () => {
      expect(texts('addToast("Horario actualizado", "success");')).toEqual([
        "Horario actualizado",
      ]);
      expect(texts('addToast(t("a.b"), "success");')).toEqual([]);
    });

    it("does not flag state codes passed to the same kind of call", () => {
      expect(texts('setStatus("loading");')).toEqual([]);
    });

    it("catches a capitalized fallback phrase used as a value", () => {
      expect(texts('const g = muscle ?? "Sin grupo";')).toEqual(["Sin grupo"]);
      expect(texts('const g = ok ? "Otro" : name;')).toEqual(["Otro"]);
      expect(texts('const g = () => { return "Sin datos"; };')).toEqual([
        "Sin datos",
      ]);
    });

    it("ignores lower-case codes and comparisons", () => {
      expect(texts('const g = kind ?? "primary";')).toEqual([]);
      expect(texts('if (kind === "Cardio") run();')).toEqual([]);
    });
  });
});
