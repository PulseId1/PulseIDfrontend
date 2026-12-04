"use client";

import { useEffect } from "react";
import { useLanguage } from "@/lib/i18n/language-context";

export function PharmacistDocumentMetadata() {
  const { dict } = useLanguage();
  const { title, description } = dict.pharmacist.metadata;

  useEffect(() => {
    document.title = title;
    const descriptionTag = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    );
    if (descriptionTag) descriptionTag.content = description;
  }, [description, title]);

  return null;
}
