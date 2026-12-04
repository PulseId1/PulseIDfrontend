import { authAr, authEn } from "./dictionaries/auth";
import { commonAr, commonEn } from "./dictionaries/common";
import { doctorAr, doctorEn } from "./dictionaries/doctor";
import { landingAr, landingEn } from "./dictionaries/landing";
import { legalAr, legalEn } from "./dictionaries/legal";
import { patientAr, patientEn } from "./dictionaries/patient";
import { pharmacistAr, pharmacistEn } from "./dictionaries/pharmacist";
import {
  DEFAULT_LANGUAGE,
  type Direction,
  type Language,
  type WidenStrings,
} from "./types";

export const dictionaries = {
  en: {
    common: commonEn,
    legal: legalEn,
    landing: landingEn,
    auth: authEn,
    patient: patientEn,
    doctor: doctorEn,
    pharmacist: pharmacistEn,
  },
  ar: {
    common: commonAr,
    legal: legalAr,
    landing: landingAr,
    auth: authAr,
    patient: patientAr,
    doctor: doctorAr,
    pharmacist: pharmacistAr,
  },
} as const;

export type AppDictionary = WidenStrings<(typeof dictionaries)["en"]>;

export function getDictionary(lang: Language): AppDictionary {
  return dictionaries[lang] ?? dictionaries[DEFAULT_LANGUAGE];
}

export function getDirection(lang: Language): Direction {
  return lang === "ar" ? "rtl" : "ltr";
}

export function isValidLanguage(value: unknown): value is Language {
  return value === "en" || value === "ar";
}

export * from "./types";
export * from "./glossary";
export * from "./formatters";
