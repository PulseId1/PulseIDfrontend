import type { BilingualEntity, Language } from "./types";

const PLACEHOLDER_VALUES = new Set(["string", "ff", "null", "undefined"]);

/**
 * Checks whether a string from the backend contains real displayable text
 * rather than Swagger placeholder values ("string", "ff", whitespace).
 */
export function isMeaningfulText(value?: string | null): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return !PLACEHOLDER_VALUES.has(trimmed.toLowerCase());
}

/**
 * Picks the localized display text from a bilingual backend DTO without ever
 * modifying or inventing backend values or changing submitted record IDs.
 */
export function getLocalizedName(
  entity: BilingualEntity | string | null | undefined,
  lang: Language,
  fallback = "",
): string {
  if (!entity) return fallback;
  if (typeof entity === "string") {
    return isMeaningfulText(entity) ? entity.trim() : fallback;
  }

  const arCandidate =
    [entity.nameAr, entity.fullNameAr, entity.patientNameAr, entity.titleAr].find(
      isMeaningfulText,
    ) ?? null;

  const enCandidate =
    [entity.nameEn, entity.fullName, entity.patientName, entity.titleEn].find(
      isMeaningfulText,
    ) ?? null;

  if (lang === "ar") {
    return arCandidate?.trim() ?? enCandidate?.trim() ?? fallback;
  }
  return enCandidate?.trim() ?? arCandidate?.trim() ?? fallback;
}

/**
 * Picks explicitly paired bilingual fields cleanly.
 */
export function pickLocalizedText(
  enValue: string | null | undefined,
  arValue: string | null | undefined,
  lang: Language,
  fallback = "",
): string {
  const validEn = isMeaningfulText(enValue) ? enValue.trim() : null;
  const validAr = isMeaningfulText(arValue) ? arValue.trim() : null;

  if (lang === "ar") {
    return validAr ?? validEn ?? fallback;
  }
  return validEn ?? validAr ?? fallback;
}

/**
 * Locale tags for formatting dates and numbers.
 * Uses `ar-EG-u-nu-latn` in Arabic mode so dates, weekdays, and AM/PM render in
 * Modern Standard Arabic while numerals, decimals, dosages, and IDs stay crisp
 * and unambiguous in clinical contexts.
 */
export function getLocaleTag(lang: Language): string {
  return lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB";
}

export function formatNumber(
  value: number | null | undefined,
  lang: Language,
  options?: Intl.NumberFormatOptions,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "—";
  }
  try {
    return new Intl.NumberFormat(getLocaleTag(lang), options).format(value);
  } catch {
    return String(value);
  }
}

export function formatDate(
  input: Date | string | number | null | undefined,
  lang: Language,
  options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
  },
): string {
  if (input === null || input === undefined || input === "") return "—";
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return typeof input === "string" ? input : "—";
  }
  try {
    return new Intl.DateTimeFormat(getLocaleTag(lang), options).format(date);
  } catch {
    return date.toISOString().split("T")[0] ?? "—";
  }
}

export function formatTime(
  input: Date | string | number | null | undefined,
  lang: Language,
  options: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
  },
): string {
  if (input === null || input === undefined || input === "") return "—";
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return typeof input === "string" ? input : "—";
  }
  try {
    return new Intl.DateTimeFormat(getLocaleTag(lang), options).format(date);
  } catch {
    return date.toTimeString().slice(0, 5);
  }
}

export function formatDateTime(
  input: Date | string | number | null | undefined,
  lang: Language,
): string {
  return formatDate(input, lang, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatRelativeAgeYears(
  years: number | null | undefined,
  lang: Language,
): string {
  if (years === null || years === undefined || Number.isNaN(years)) {
    return "—";
  }
  if (lang === "ar") {
    if (years === 1) return "سنة واحدة";
    if (years === 2) return "سنتان";
    if (years >= 3 && years <= 10) return `${years} سنوات`;
    return `${years} سنة`;
  }
  return `${years} yrs`;
}

/**
 * Translates common gender strings or numeric IDs safely for display only.
 * Submitted IDs/values to API endpoints must never use this function.
 */
export function localizeGender(
  gender: string | number | null | undefined,
  lang: Language,
): string {
  if (gender === null || gender === undefined || gender === "") return "—";
  if (gender === 1 || String(gender).toLowerCase() === "male") {
    return lang === "ar" ? "ذكر" : "Male";
  }
  if (gender === 2 || String(gender).toLowerCase() === "female") {
    return lang === "ar" ? "أنثى" : "Female";
  }
  const normalized = String(gender).trim();
  if (normalized === "ذكر" || normalized === "أنثى") {
    if (lang === "en") return normalized === "ذكر" ? "Male" : "Female";
    return normalized;
  }
  return normalized;
}

/**
 * Formats blood group codes cleanly (e.g. `O+` / `موجب O`) while keeping medical
 * symbol accuracy intact.
 */
export function localizeBloodType(
  raw: string | null | undefined,
  lang: Language,
): string {
  if (!isMeaningfulText(raw)) return "—";
  const cleaned = raw.trim();
  if (lang === "en") return cleaned;

  const map: Record<string, string> = {
    "o+": "O+",
    "o+ (positive)": "O+",
    "o-": "O-",
    "o- (negative)": "O-",
    "a+": "A+",
    "a+ (positive)": "A+",
    "a-": "A-",
    "a- (negative)": "A-",
    "b+": "B+",
    "b+ (positive)": "B+",
    "b-": "B-",
    "b- (negative)": "B-",
    "ab+": "AB+",
    "ab+ (positive)": "AB+",
    "ab-": "AB-",
    "ab- (negative)": "AB-",
  };
  return map[cleaned.toLowerCase()] ?? cleaned;
}

/**
 * Interpolates `{key}` placeholders inside translation templates cleanly.
 */
export function interpolate(
  template: string,
  params?: Record<string, string | number | null | undefined>,
): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const val = params[key];
    return val === null || val === undefined ? "" : String(val);
  });
}

export interface PluralForms {
  readonly enOne: string;
  readonly enOther: string;
  readonly arZero?: string;
  readonly arOne: string;
  readonly arTwo?: string;
  readonly arFew?: string;
  readonly arOther: string;
}

/**
 * Formats a count with grammatically accurate English and Arabic pluralization.
 * Uses Western digits (`ar-EG-u-nu-latn`) consistent with PulseID clinical UI.
 */
export function formatPluralCount(
  count: number,
  lang: Language,
  forms: PluralForms,
): string {
  const safe = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  if (lang === "ar") {
    if (safe === 0 && forms.arZero) return forms.arZero;
    if (safe === 1) return forms.arOne;
    if (safe === 2 && forms.arTwo) return forms.arTwo;
    const mod100 = safe % 100;
    if (mod100 >= 3 && mod100 <= 10 && forms.arFew) {
      return `${safe} ${forms.arFew}`;
    }
    return `${safe} ${forms.arOther}`;
  }
  return `${safe} ${safe === 1 ? forms.enOne : forms.enOther}`;
}

/**
 * Extracts 1-2 uppercase initials for neutral avatar fallbacks.
 */
export function getInitials(name?: string | null, fallback = "PT"): string {
  if (!name || !name.trim()) return fallback;
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase() || fallback;
}
