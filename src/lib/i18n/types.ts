export type Language = "en" | "ar";

export type Direction = "ltr" | "rtl";

export const DEFAULT_LANGUAGE: Language = "en";

export const LANGUAGE_STORAGE_KEY = "pulseid-language";

/**
 * Recursively maps literal string properties to `string` while preserving
 * exact object keys and array item schemas so English and Arabic dictionaries
 * are strictly verified for structural parity at compile time.
 */
export type WidenStrings<T> = T extends string
  ? string
  : T extends ReadonlyArray<infer U>
    ? ReadonlyArray<WidenStrings<U>>
    : T extends Record<string, unknown>
      ? { readonly [K in keyof T]: WidenStrings<T[K]> }
      : T;

export interface BilingualEntity {
  readonly nameEn?: string | null;
  readonly nameAr?: string | null;
  readonly fullName?: string | null;
  readonly fullNameAr?: string | null;
  readonly patientName?: string | null;
  readonly patientNameAr?: string | null;
  readonly titleEn?: string | null;
  readonly titleAr?: string | null;
}

export type GlossaryCategory =
  | "roles"
  | "navigation"
  | "clinical"
  | "prescriptions"
  | "access"
  | "profile"
  | "status"
  | "auth";

export interface GlossaryEntry {
  readonly key: string;
  readonly category: GlossaryCategory;
  readonly en: string;
  readonly ar: string;
  readonly note?: string;
}
