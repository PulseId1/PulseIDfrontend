import {
  authAr,
  authEn,
  type AuthDictionary,
} from "../../../lib/i18n/dictionaries/auth";
import type { AuthLanguage } from "../types/auth";

export type AuthTranslations = AuthDictionary & {
  readonly errors: AuthDictionary["validation"];
};

function withLegacyErrorsAlias(dictionary: AuthDictionary): AuthTranslations {
  return {
    ...dictionary,
    errors: dictionary.validation,
  };
}

export const translations: Record<AuthLanguage, AuthTranslations> = {
  en: withLegacyErrorsAlias(authEn),
  ar: withLegacyErrorsAlias(authAr),
};

export function useTranslation(lang: AuthLanguage): AuthTranslations {
  return translations[lang] ?? translations.en;
}
