import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { afterEach, test } from "node:test";
import { createRequire } from "node:module";
import ts from "typescript";

const localRequire = createRequire(import.meta.url);

localRequire.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
  module._compile(output, filename);
};

localRequire.extensions[".tsx"] = localRequire.extensions[".ts"];

const {
  dictionaries,
  getDirection,
  getDictionary,
  isValidLanguage,
  PULSEID_GLOSSARY,
} = localRequire("../src/lib/i18n/index.ts");
const { getLocalizedName } = localRequire("../src/lib/i18n/formatters.ts");
const { getStoredLanguage, persistLanguage } =
  localRequire("../src/lib/i18n/language-context.tsx");

const originalWindow = globalThis.window;
const originalDocument = globalThis.document;

const ACTIVE_PUBLIC_SOURCE_FILES = [
  "src/app/page.tsx",
  "src/app/about/page.tsx",
  "src/app/awards/page.tsx",
  "src/app/contact/page.tsx",
  "src/app/data-protection/page.tsx",
  "src/app/not-found.tsx",
  "src/app/privacy/page.tsx",
  "src/app/spark/page.tsx",
  "src/app/terms/page.tsx",
  "src/components/common/Footer.tsx",
  "src/components/common/Header.tsx",
  "src/components/common/HeroBackgroundSlider.tsx",
  "src/components/ui/bento-grid.tsx",
  "src/components/ui/interactive-hover-button.tsx",
  "src/components/ui/language-toggle.tsx",
  "src/components/ui/logo.tsx",
  "src/components/ui/ltr-text.tsx",
  "src/components/ui/theme-toggle.tsx",
  "src/features/legal/components/legal-views.tsx",
  "src/features/landing/components/challenges-section.tsx",
  "src/features/landing/components/connected-health-section.tsx",
  "src/features/landing/components/connects-everyone-section.tsx",
  "src/features/landing/components/cta-banner-section.tsx",
  "src/features/landing/components/faq-section.tsx",
  "src/features/landing/components/features-interactive-section.tsx",
  "src/features/landing/components/hero-section.tsx",
  "src/features/landing/components/how-it-works-section.tsx",
  "src/features/landing/components/landing-footer.tsx",
  "src/features/landing/components/navbar.tsx",
  "src/features/landing/components/team-section.tsx",
  "src/features/landing/components/interactive/alerts-tab.tsx",
  "src/features/landing/components/interactive/analytics-tab.tsx",
  "src/features/landing/components/interactive/biometric-tab.tsx",
  "src/features/landing/components/interactive/ecosystem-tab.tsx",
  "src/features/landing/components/interactive/emergency-tab.tsx",
  "src/features/landing/components/interactive/otc-tab.tsx",
  "src/features/landing/components/interactive/pulse-nlp-tab.tsx",
  "src/features/landing/components/interactive/pulse-record-tab.tsx",
  "src/features/landing/components/interactive/rag-system-tab.tsx",
];

afterEach(() => {
  if (originalWindow === undefined) delete globalThis.window;
  else globalThis.window = originalWindow;
  if (originalDocument === undefined) delete globalThis.document;
  else globalThis.document = originalDocument;
});

test("all dictionary entries are populated and glossary terms are unique", () => {
  for (const language of ["en", "ar"]) {
    const emptyEntries = collectEmptyStrings(dictionaries[language]);
    assert.deepEqual(emptyEntries, [], `${language} dictionary has empty translations`);
  }
  const untranslatedArabicEntries = collectUntranslatedArabicEntries(
    {
      common: dictionaries.en.common,
      legal: dictionaries.en.legal,
      auth: dictionaries.en.auth,
      patient: dictionaries.en.patient,
      doctor: dictionaries.en.doctor,
      pharmacist: dictionaries.en.pharmacist,
    },
    {
      common: dictionaries.ar.common,
      legal: dictionaries.ar.legal,
      auth: dictionaries.ar.auth,
      patient: dictionaries.ar.patient,
      doctor: dictionaries.ar.doctor,
      pharmacist: dictionaries.ar.pharmacist,
    },
  );
  assert.deepEqual(
    untranslatedArabicEntries,
    [],
    "Arabic dictionary contains untranslated English application text",
  );

  function collectHardcodedJsxText(sourceFile, node, findings = [], inCode = false) {
    const recordEnglishText = (text, sourceNode) => {
      const remaining = text
        .replace(
          // Brand names, clinical acronyms, standards, and units stay language-neutral.
          /\b(?:PulseID|Pulse ID|OTP|QR|API|FHIR|HL7|OCR|EHR|BMI|NLP|RAG|HIPAA|AES|GCM|TLS|HTTP|URL|ID|Rx|OTC|Facebook|LinkedIn|Instagram|mg|ml|kg|cm|BPM|mmHg|UTC|PDF|DICOM)\b/gi,
          "",
        )
        .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "")
        .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, " ")
        .replace(/&(?:[a-z]+|#\d+);/gi, " ")
        .replace(/\d+/g, "")
        .trim();
      if (/[A-Za-z]{2,}/.test(remaining)) {
        findings.push({
          line: sourceFile.getLineAndCharacterOfPosition(sourceNode.getStart(sourceFile)).line + 1,
          text,
        });
      }
    };
    const collectRenderedStrings = (expression, sourceNode) => {
      if (
        ts.isStringLiteral(expression) ||
        ts.isNoSubstitutionTemplateLiteral(expression)
      ) {
        recordEnglishText(expression.text, sourceNode);
      } else if (ts.isTemplateExpression(expression)) {
        recordEnglishText(expression.head.text, sourceNode);
        for (const span of expression.templateSpans) {
          recordEnglishText(span.literal.text, sourceNode);
        }
      } else if (ts.isConditionalExpression(expression)) {
        collectRenderedStrings(expression.whenTrue, sourceNode);
        collectRenderedStrings(expression.whenFalse, sourceNode);
      } else if (
        ts.isBinaryExpression(expression) &&
        [
          ts.SyntaxKind.PlusToken,
          ts.SyntaxKind.BarBarToken,
          ts.SyntaxKind.AmpersandAmpersandToken,
          ts.SyntaxKind.QuestionQuestionToken,
        ].includes(expression.operatorToken.kind)
      ) {
        collectRenderedStrings(expression.left, sourceNode);
        collectRenderedStrings(expression.right, sourceNode);
      } else if (ts.isArrayLiteralExpression(expression)) {
        for (const element of expression.elements) {
          collectRenderedStrings(element, sourceNode);
        }
      } else if (ts.isObjectLiteralExpression(expression)) {
        for (const property of expression.properties) {
          if (ts.isPropertyAssignment(property)) {
            collectRenderedStrings(property.initializer, sourceNode);
          }
        }
      } else if (ts.isParenthesizedExpression(expression)) {
        collectRenderedStrings(expression.expression, sourceNode);
      }
    };

    if (ts.isJsxAttribute(node)) {
      const attributeName = node.name.getText(sourceFile).toLowerCase();
      if (
        [
          "alt",
          "aria-label",
          "aria-description",
          "placeholder",
          "title",
          "label",
          "message",
          "description",
          "error",
          "success",
        ].includes(attributeName) &&
        node.initializer
      ) {
        if (ts.isStringLiteral(node.initializer)) {
          recordEnglishText(node.initializer.text, node);
        } else if (
          ts.isJsxExpression(node.initializer) &&
          node.initializer.expression
        ) {
          collectRenderedStrings(node.initializer.expression, node);
        }
      }
    }
    if (
      ts.isJsxExpression(node) &&
      node.expression &&
      !ts.isJsxAttribute(node.parent)
    ) {
      collectRenderedStrings(node.expression, node);
    }
    if (ts.isPropertyAssignment(node)) {
      const propertyName = node.name.getText(sourceFile).replace(/^["']|["']$/g, "");
      let ancestor = node.parent;
      let isMetadata = false;
      while (ancestor) {
        if (
          ts.isVariableDeclaration(ancestor) &&
          ancestor.name.getText(sourceFile) === "metadata"
        ) {
          isMetadata = true;
          break;
        }
        ancestor = ancestor.parent;
      }
      if (
        !isMetadata &&
        [
          "label",
          "description",
          "helperText",
          "emptyMessage",
          "loadingMessage",
          "errorMessage",
          "successMessage",
          "placeholder",
          "tooltip",
          "ariaLabel",
          "buttonText",
        ].includes(propertyName)
      ) {
        collectRenderedStrings(node.initializer, node);
      }
    }
    if (ts.isCallExpression(node)) {
      const callee = node.expression;
      const name = ts.isIdentifier(callee)
        ? callee.text
        : ts.isPropertyAccessExpression(callee)
          ? callee.name.text
          : "";
      const isConsoleLog =
        ts.isPropertyAccessExpression(callee) &&
        ts.isIdentifier(callee.expression) &&
        callee.expression.text === "console";
      if (
        !isConsoleLog &&
        [
          "setError",
          "setErrors",
          "setSuccess",
          "setMessage",
          "setValidationError",
          "setValidationErrors",
          "alert",
          "notify",
          "error",
          "success",
          "warning",
        ].includes(name) &&
        node.arguments[0]
      ) {
        collectRenderedStrings(node.arguments[0], node);
      }
    }
    if (ts.isJsxElement(node)) {
      const tagName = node.openingElement.tagName.getText(sourceFile).toLowerCase();
      if (tagName === "code" || tagName === "pre" || inCode) return findings;
      collectHardcodedJsxText(sourceFile, node.openingElement, findings);
      for (const child of node.children) {
        collectHardcodedJsxText(sourceFile, child, findings);
      }
      return findings;
    }
    if (ts.isJsxText(node)) {
      const text = node.text.replace(/\s+/g, " ").trim();
      recordEnglishText(text, node);
      return findings;
    }
    ts.forEachChild(node, (child) => {
      collectHardcodedJsxText(sourceFile, child, findings, inCode);
    });
    return findings;
  }

  // Audit the public routes and their mounted shared/landing components only.
  // Legacy exports (including TEAM_CATEGORIES in team-members.ts) are not rendered:
  // TeamSection uses dictionary founders, while hero-countdown, solutions, and mascot
  // are not mounted by any active public route.
  const sourceFiles = ACTIVE_PUBLIC_SOURCE_FILES.map((filename) =>
    path.resolve(filename),
  );
  const findings = sourceFiles.flatMap((filename) => {
    const sourceFile = ts.createSourceFile(
      filename,
      fs.readFileSync(filename, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      filename.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    );
    return collectHardcodedJsxText(sourceFile, sourceFile).map((finding) => ({
      file: path.relative(process.cwd(), filename),
      ...finding,
    }));
  });
  const findingsByFile = new Map();
  for (const finding of findings) {
    const fileFindings = findingsByFile.get(finding.file) ?? [];
    fileFindings.push({ line: finding.line, text: finding.text });
    findingsByFile.set(finding.file, fileFindings);
  }
  const summary = Object.fromEntries(
    [...findingsByFile.entries()].map(([file, fileFindings]) => [
      file,
      fileFindings.slice(0, 8),
    ]),
  );
  assert.equal(
    findings.length,
    0,
    `Untranslated application text (${findings.length} findings):\n${JSON.stringify(summary, null, 2)}`,
  );

  const glossaryKeys = PULSEID_GLOSSARY.map((entry) => entry.key);
  assert.equal(new Set(glossaryKeys).size, glossaryKeys.length);
  const glossaryTranslations = new Map();
  for (const entry of PULSEID_GLOSSARY) {
    assert.ok(entry.en.trim(), `Glossary entry ${entry.key} needs English text`);
    assert.ok(entry.ar.trim(), `Glossary entry ${entry.key} needs Arabic text`);
    const englishTerm = entry.en.trim().toLocaleLowerCase("en");
    const arabicTranslations = glossaryTranslations.get(englishTerm) ?? new Set();
    arabicTranslations.add(entry.ar.trim());
    glossaryTranslations.set(englishTerm, arabicTranslations);
  }
  for (const [englishTerm, arabicTranslations] of glossaryTranslations) {
    assert.equal(
      arabicTranslations.size,
      1,
      `Glossary term "${englishTerm}" has inconsistent Arabic translations`,
    );
  }
});

function collectShape(value, prefix = "") {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      collectShape(item, `${prefix}[${index}]`),
    );
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) =>
      collectShape(child, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [prefix];
}

function collectEmptyStrings(value, prefix = "") {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      collectEmptyStrings(item, `${prefix}[${index}]`),
    );
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) =>
      collectEmptyStrings(child, prefix ? `${prefix}.${key}` : key),
    );
  }
  return typeof value === "string" && !value.trim() ? [prefix] : [];
}

function collectUntranslatedArabicEntries(english, arabic, prefix = "") {
  if (typeof english === "string" && typeof arabic === "string") {
    if (
      /(?:Placeholder|Example|pharmacyEmail|email)$/i.test(prefix) ||
      /^common\.language\.(?:enName|toggleButtonAr|toggleButtonFullAr)$/.test(prefix) ||
      /^legal\.contact\.(?:hqLine1|emailPlaceholder)$/.test(prefix)
    ) {
      return [];
    }
    const remaining = english
      .replace(
        /\b(?:PulseID|Pulse ID|OTP|QR|API|FHIR|HL7|OCR|EHR|BMI|NLP|RAG|HIPAA|AES|TLS|HTTP|URL|ID|Rx|OTC|mg|ml|kg|cm|BPM|mmHg|UTC|PDF|DICOM)\b/gi,
        "",
      )
      .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, " ")
      .replace(/\d+/g, "")
      .trim();
    return english.trim() === arabic.trim() && /[A-Za-z]{2,}/.test(remaining)
      ? [prefix]
      : [];
  }
  if (Array.isArray(english) && Array.isArray(arabic)) {
    return english.flatMap((item, index) =>
      collectUntranslatedArabicEntries(item, arabic[index], `${prefix}[${index}]`),
    );
  }
  if (english && arabic && typeof english === "object" && typeof arabic === "object") {
    return Object.entries(english).flatMap(([key, value]) =>
      collectUntranslatedArabicEntries(
        value,
        arabic[key],
        prefix ? `${prefix}.${key}` : key,
      ),
    );
  }
  return [];
}

test("English and Arabic dictionaries have matching translation-key shapes", () => {
  assert.deepEqual(
    collectShape(dictionaries.en).sort(),
    collectShape(dictionaries.ar).sort(),
  );
});

test("language helpers accept only supported languages and select the correct direction", () => {
  assert.equal(isValidLanguage("en"), true);
  assert.equal(isValidLanguage("ar"), true);
  assert.equal(isValidLanguage("fr"), false);
  assert.equal(getDirection("en"), "ltr");
  assert.equal(getDirection("ar"), "rtl");
  assert.equal(getDictionary("ar").common.language.arName, "العربية");
});

test("localized backend reference labels prefer the selected language and fall back safely", () => {
  const state = { id: 8, nameEn: "Cairo", nameAr: "القاهرة" };
  assert.equal(getLocalizedName(state, "en"), "Cairo");
  assert.equal(getLocalizedName(state, "ar"), "القاهرة");
  assert.equal(getLocalizedName({ id: 9, nameEn: "Giza" }, "ar"), "Giza");
  assert.equal(getLocalizedName({ id: 10 }, "ar", "State 10"), "State 10");
});

test("language switching persists the selection and updates document language and direction", () => {
  const values = new Map([["pulseid-language", "en"]]);
  const root = { lang: "en", dir: "ltr", dataset: {} };
  const events = [];
  globalThis.document = { documentElement: root };
  globalThis.window = {
    localStorage: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    },
    dispatchEvent: (event) => events.push(event),
  };

  persistLanguage("ar");

  assert.equal(values.get("pulseid-language"), "ar");
  assert.equal(getStoredLanguage(), "ar");
  assert.equal(root.lang, "ar");
  assert.equal(root.dir, "rtl");
  assert.equal(root.dataset.lang, "ar");
  assert.equal(events.length, 1);
});
