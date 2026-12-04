"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { dictionaries } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n/language-context";

type DictionaryTree = Record<string, unknown>;

function collectTranslations(
  english: DictionaryTree,
  arabic: DictionaryTree,
  englishToArabic: Map<string, string>,
  arabicToEnglish: Map<string, string>,
) {
  for (const [key, englishValue] of Object.entries(english)) {
    const arabicValue = arabic[key];
    if (typeof englishValue === "string" && typeof arabicValue === "string") {
      if (!englishToArabic.has(englishValue)) {
        englishToArabic.set(englishValue, arabicValue);
      }
      if (!arabicToEnglish.has(arabicValue)) {
        arabicToEnglish.set(arabicValue, englishValue);
      }
    } else if (
      englishValue &&
      arabicValue &&
      typeof englishValue === "object" &&
      typeof arabicValue === "object" &&
      !Array.isArray(englishValue) &&
      !Array.isArray(arabicValue)
    ) {
      collectTranslations(
        englishValue as DictionaryTree,
        arabicValue as DictionaryTree,
        englishToArabic,
        arabicToEnglish,
      );
    }
  }
}

export function DoctorLocalizationBridge({
  children,
}: {
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { language, dict } = useLanguage();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const englishToArabic = new Map<string, string>();
    const arabicToEnglish = new Map<string, string>();
    collectTranslations(
      {
        common: dictionaries.en.common,
        doctor: dictionaries.en.doctor,
      },
      {
        common: dict.common,
        doctor: dict.doctor,
      },
      englishToArabic,
      arabicToEnglish,
    );

    const copy = language === "ar" ? englishToArabic : arabicToEnglish;
    const templates = [...copy.entries()]
      .filter(([source]) => source.includes("{"))
      .map(([source, target]) => {
        const parameters: string[] = [];
        const pattern = source
          .split(/(\{\w+\})/)
          .map((part) => {
            const parameter = part.match(/^\{(\w+)\}$/);
            if (parameter) {
              parameters.push(parameter[1]);
              return "(.+?)";
            }
            return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          })
          .join("");
        return { pattern: new RegExp(`^${pattern}$`), parameters, target };
      });
    const translate = (value: string) => {
      const directTranslation = copy.get(value);
      if (directTranslation !== undefined) return directTranslation;
      for (const template of templates) {
        const match = template.pattern.exec(value);
        if (!match) continue;
        const values = new Map(
          template.parameters.map((parameter, index) => [
            parameter,
            match[index + 1],
          ]),
        );
        return template.target.replace(/\{(\w+)\}/g, (_, parameter: string) =>
          values.get(parameter) ?? "",
        );
      }
      return value;
    };
    document.title = translate(
      "PulseID Doctor Portal — Clinical Consultations & Patient Care",
    );
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        translate(
          "Authorized medical clinician dashboard for patient record lookups, electronic prescriptions, and clinical consultations.",
        ),
      );
    const translateText = (node: Node) => {
      if (
        node.nodeType !== Node.TEXT_NODE ||
        !node.nodeValue?.trim() ||
        node.parentElement?.closest(
          "script, style, noscript, input, textarea, [contenteditable='true']",
        )
      ) {
        return;
      }
      const value = node.nodeValue;
      const leadingWhitespace = value.match(/^\s*/)?.[0] ?? "";
      const trailingWhitespace = value.match(/\s*$/)?.[0] ?? "";
      const text = value.slice(
        leadingWhitespace.length,
        value.length - trailingWhitespace.length,
      );
      const translated = translate(text);
      if (translated !== text) {
        node.nodeValue = `${leadingWhitespace}${translated}${trailingWhitespace}`;
      }
    };
    const translateAttributes = (element: Element) => {
      for (const attribute of [
        "aria-label",
        "aria-description",
        "placeholder",
        "title",
        "alt",
      ]) {
        const value = element.getAttribute(attribute);
        if (value) {
          const translated = translate(value);
          if (translated !== value) element.setAttribute(attribute, translated);
        }
      }
    };
    const translateTree = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        translateText(node);
      } else if (node instanceof Element) {
        translateAttributes(node);
        node.childNodes.forEach(translateTree);
      }
    };

    translateTree(root);
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "attributes" && mutation.target instanceof Element) {
          translateAttributes(mutation.target);
        } else if (mutation.type === "characterData") {
          translateText(mutation.target);
        } else {
          mutation.addedNodes.forEach(translateTree);
        }
      }
    });
    observer.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        "aria-label",
        "aria-description",
        "placeholder",
        "title",
        "alt",
      ],
    });

    return () => observer.disconnect();
  }, [dict.common, dict.doctor, language]);

  return (
    <div ref={rootRef} className="contents">
      {children}
    </div>
  );
}
