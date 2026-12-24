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
  "aria-valuetext",
  "aria-roledescription",
  "aria-placeholder",
  "unit",
]);
/** Chart series: their `name` is the legend/tooltip text. */
const SERIES_ELEMENTS = new Set(["Bar", "Line", "Area", "Radar", "Scatter"]);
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
  "unit",
  "helperText",
  "errorText",
  "successMessage",
  "emptyLabel",
  "loadingText",
]);
/** Calls whose first argument is shown to the user. */
const TEXT_CALL =
  /^(addToast|showToast|toast|notify|alert|confirm|prompt|set\w*(Error|Message|Msg|Phase|Status|Text|Title|Label|Notice|Feedback))$/;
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

/** Identifiers that usually hold a translated, displayed name. */
const DISPLAY_NAMES = new Set(["name", "label", "title", "text"]);
/** One-letter suffixes that read the same in every language (`7h`, `30m`). */
const UNIT_LETTERS = new Set(["h", "m", "s", "t", "k", "g", "x"]);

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

/** English function words: two of them in one literal means an English sentence. */
const ENGLISH_WORDS = new Set(
  "the to of is are and for with not your you this that has have been could please try again failed cannot could no or an a it was were from into when will be can".split(
    " ",
  ),
);
/**
 * True when a string literal reads as English prose: the safety net for text that
 * only exists in one language (`"Could not load data"`), like the Spanish one.
 */
function looksEnglish(text: string): boolean {
  // URLs, selectors and CSS class lists (`bg-gradient-to-br from-a to-b`) are not prose.
  if (/^(https?:|\/|\.|#|@)|\w-\w|[[\]()]/.test(text.trim())) return false;
  const words = text.toLowerCase().match(/\p{L}+/gu) ?? [];
  if (words.length < 3) return false;
  return new Set(words.filter((w) => ENGLISH_WORDS.has(w))).size >= 2;
}

/** True inside `console.log(...)` and friends: developer output, never shown to the user. */
function inConsoleCall(node: ts.Node): boolean {
  for (let n = node.parent; n; n = n.parent)
    if (ts.isCallExpression(n) && /^console\./.test(n.expression.getText()))
      return true;
  return false;
}

export interface Finding {
  file: string;
  line: number;
  text: string;
}

/**
 * Variables that hold a catalog Muscle/Exercise in JSX. Rendering their stored
 * `.name` shows the canonical (Spanish) name whatever the UI language is: the
 * text must go through `displayName(...)`.
 */
const CATALOG_ROWS = new Set([
  "m",
  "muscle",
  "exercise",
  "ex",
  "hit",
  "selected",
]);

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
  /**
   * A template literal returned or used as a value whose static text has a
   * letter that is not a unit: `S${n}` (a week label) or `Semana ${n}`.
   */
  const isTemplateProse = (n: ts.TemplateExpression): boolean => {
    const p = n.parent;
    if (
      !p ||
      !(
        ts.isReturnStatement(p) ||
        ts.isArrowFunction(p) ||
        ts.isConditionalExpression(p)
      )
    )
      return false;
    const fixed = [n.head.text, ...n.templateSpans.map((sp) => sp.literal.text)]
      .join(" ")
      .replace(BRANDS, " ");
    // Class-name templates are long; a label is a few characters.
    if (fixed.trim().length > 12 || /[-/:[]/.test(fixed)) return false;
    const letters = fixed.match(/\p{L}+/gu) ?? [];
    return letters.some(
      (w) => !NEUTRAL_WORDS.has(w.toLowerCase()) && !UNIT_LETTERS.has(w),
    );
  };
  const seen = new Set<number>();
  const literalsIn = (
    node: ts.Node,
    visit: (n: ts.Node, t: string) => void,
    ignoreContext = false,
  ) => {
    const emit = (n: ts.Node, t: string) => {
      if (seen.has(n.pos) || (!ignoreContext && !isDisplayContext(n))) return;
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
      const tag = ts.isJsxOpeningLikeElement(node.parent.parent)
        ? node.parent.parent.tagName.getText()
        : "";
      if (
        (TEXT_ATTRIBUTES.has(name) ||
          (name === "name" && SERIES_ELEMENTS.has(tag))) &&
        init
      ) {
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
    } else if (
      (ts.isNewExpression(node) ||
        (ts.isCallExpression(node) && node.expression.getText() === "Error")) &&
      node.expression.getText() === "Error" &&
      node.arguments?.[0]
    ) {
      // `new Error("…")`: the message reaches the UI when it is displayed
      // with `err.message`; throw a key instead and translate it there.
      literalsIn(node.arguments[0], (n, t) => report(n, t), true);
    } else if (
      ts.isBinaryExpression(node) &&
      COMPARISONS.has(node.operatorToken.kind)
    ) {
      // `name === "Horas"` tells a series apart by its translated name, which
      // breaks in the other language: compare against `t("…")` instead.
      const [l, r] = [node.left, node.right];
      const lit = ts.isStringLiteralLike(r)
        ? r
        : ts.isStringLiteralLike(l)
          ? l
          : null;
      const other = lit === r ? l : r;
      if (
        lit &&
        ts.isIdentifier(other) &&
        DISPLAY_NAMES.has(other.text) &&
        /^[A-ZÁÉÍÓÚÑ]/.test(lit.text.trim())
      )
        report(lit, lit.text);
    } else if (ts.isTemplateExpression(node) && isTemplateProse(node)) {
      // Not through `report`: a one-letter label (`S${n}`) has no "word".
      const { line } = source.getLineAndCharacterOfPosition(node.getStart());
      const text = node.getText();
      if (!ALLOWED_TEXTS.has(`${rel}::${text}`))
        found.push({ file: rel, line: line + 1, text });
    } else if (ts.isStringLiteralLike(node) && isProseValue(node)) {
      report(node, node.text);
    }
    if (ts.isJsxExpression(node) && node.expression) {
      // A catalog row's raw `.name` rendered as text (child or text attribute).
      const inText =
        !ts.isJsxAttribute(node.parent) || isTextAttribute(node.parent);
      const rawName = (n: ts.Node): void => {
        if (
          ts.isPropertyAccessExpression(n) &&
          n.name.text === "name" &&
          ts.isIdentifier(n.expression) &&
          CATALOG_ROWS.has(n.expression.text)
        ) {
          const { line } = source.getLineAndCharacterOfPosition(n.getStart());
          const text = n.getText();
          if (!ALLOWED_TEXTS.has(`${rel}::${text}`))
            found.push({ file: rel, line: line + 1, text });
        }
        if (ts.isCallExpression(n) && n.expression.getText() === "displayName")
          return;
        ts.forEachChild(n, rawName);
      };
      if (inText) rawName(node.expression);
    }
    ts.forEachChild(node, visit);
  };
  const isTextAttribute = (a: ts.Node) =>
    ts.isJsxAttribute(a) && TEXT_ATTRIBUTES.has(a.name.getText());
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
        (looksSpanish(text) || (looksEnglish(text) && !inConsoleCall(node))) &&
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
      "Move these strings into the files of src/i18n/locales/ (or allowlist them with a reason)",
    ).toEqual([]);
  });

  it("has no translator that silently defaults to Spanish", () => {
    const offenders = Object.entries(FILES)
      .filter(([, text]) => /=\s*translateEs\b/.test(text))
      .map(([rel]) => rel);
    expect(
      offenders,
      "Make `t` a required parameter: a missing one would show Spanish in English",
    ).toEqual([]);
  });

  it("formats words of a date (month, weekday, long forms) only through useT().date", () => {
    const offenders = Object.entries(FILES)
      .filter(
        ([rel, text]) =>
          rel !== "i18n/format.ts" && /from\s+["']date-fns["']/.test(text),
      )
      .filter(([, text]) =>
        /\bformat\([^)]*["'`][^"'`]*(MMM|EEE|PP|ppp?|LLL)/.test(text),
      )
      .map(([rel]) => rel);
    expect(
      offenders,
      "Use `date(value, pattern)` from useT() to get the locale",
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

    it("catches the English/Spanish text of a thrown Error", () => {
      expect(texts('throw new Error("Error al borrar historial");')).toEqual([
        "Error al borrar historial",
      ]);
      expect(texts("throw new Error(`Fallo ${status}`);")).toEqual(["Fallo"]);
    });

    it("catches a chart series name and the units/prompts of text-showing calls", () => {
      expect(texts('const a = <Bar dataKey="v" name="Horas" />;')).toEqual([
        "Horas",
      ]);
      expect(texts('const a = <Bar dataKey="v" name={t("a.b")} />;')).toEqual(
        [],
      );
      expect(texts('const a = <input name="Email" />;')).toEqual([]);
      expect(texts('window.confirm("Delete it?");')).toEqual(["Delete it?"]);
      expect(texts('confirm("Delete this workout?");')).toEqual([
        "Delete this workout?",
      ]);
    });

    it("catches an English sentence like a Spanish one", () => {
      expect(texts('const m = "Could not load the data";')).toEqual([
        "Could not load the data",
      ]);
      expect(texts('console.log("Failed to refresh the user");')).toEqual([]);
      expect(texts('const c = "bg-gradient-to-br from-a to-b";')).toEqual([]);
    });

    it("catches a series compared with a hard-coded display name", () => {
      expect(texts('if (name === "Horas") return 1;')).toEqual(["Horas"]);
      expect(texts('if (name === t("a.b")) return 1;')).toEqual([]);
      expect(texts('if (name === "horas") return 1;')).toEqual([]);
    });

    it("catches a returned template whose fixed text is a label", () => {
      expect(texts("const w = (n) => `S${n}`;")).toEqual(["`S${n}`"]);
      expect(texts("const w = (n) => `${n}kg`;")).toEqual([]);
      expect(texts("const w = (n) => `${n}h`;")).toEqual([]);
    });

    it("catches a catalog row's raw .name rendered instead of displayName", () => {
      expect(texts("const a = <b>{m.name}</b>;")).toEqual(["m.name"]);
      expect(texts("const a = <b>{capitalizeFirst(ex.name)}</b>;")).toEqual([
        "ex.name",
      ]);
      expect(texts("const a = <C label={map[m.id] ?? m.name} />;")).toEqual([
        "m.name",
      ]);
      expect(texts("const a = <b>{displayName(m)}</b>;")).toEqual([]);
      // Keys, handlers and non-text attributes may keep the canonical name.
      expect(
        texts("const a = <b key={m.name} onClick={() => f(m.name)} />;"),
      ).toEqual([]);
    });

    it("ignores lower-case codes and comparisons", () => {
      expect(texts('const g = kind ?? "primary";')).toEqual([]);
      expect(texts('if (kind === "Cardio") run();')).toEqual([]);
    });
  });
});
