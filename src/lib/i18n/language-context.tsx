"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
} from "react";
import {
  DEFAULT_LANGUAGE,
  getDictionary,
  getDirection,
  isValidLanguage,
  LANGUAGE_STORAGE_KEY,
  type AppDictionary,
  type Direction,
  type Language,
} from "./index";

export interface LanguageContextValue {
  language: Language;
  dir: Direction;
  isRtl: boolean;
  setLanguage: (next: Language) => void;
  toggleLanguage: () => void;
  dict: AppDictionary;
  mounted: boolean;
}

const DEFAULT_CONTEXT: LanguageContextValue = {
  language: DEFAULT_LANGUAGE,
  dir: "ltr",
  isRtl: false,
  setLanguage: () => {},
  toggleLanguage: () => {},
  dict: getDictionary(DEFAULT_LANGUAGE),
  mounted: false,
};

const LanguageContext = createContext<LanguageContextValue>(DEFAULT_CONTEXT);

const LANGUAGE_CHANGE_EVENT = "pulseid-language-change";

export function getStoredLanguage(): Language {
  if (typeof window === "undefined") {
    return DEFAULT_LANGUAGE;
  }

  try {
    const htmlLang = document.documentElement.lang;
    if (isValidLanguage(htmlLang)) return htmlLang;
  } catch {
    // Continue to local storage when the document is unavailable.
  }

  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isValidLanguage(stored)) return stored;
  } catch {
    // Ignore storage access failures in restricted environments.
  }

  return DEFAULT_LANGUAGE;
}

function subscribeToLanguage(onStoreChange: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== LANGUAGE_STORAGE_KEY && event.key !== null) return;
    const next = isValidLanguage(event.newValue)
      ? event.newValue
      : DEFAULT_LANGUAGE;
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors.
    }
    applyDocumentLanguage(next);
    onStoreChange();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(LANGUAGE_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(LANGUAGE_CHANGE_EVENT, onStoreChange);
  };
}

function subscribeToMount(): () => void {
  return () => {};
}

function getMountedSnapshot(): boolean {
  return true;
}

function getServerMountedSnapshot(): boolean {
  return false;
}

export function persistLanguage(next: Language): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
  } catch {
    // Ignore storage write errors while keeping the current page language active.
  }
  applyDocumentLanguage(next);
  window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
}

export function applyDocumentLanguage(lang: Language): void {
  if (typeof document === "undefined") return;
  const dir = getDirection(lang);
  const root = document.documentElement;
  root.lang = lang;
  root.dir = dir;
  root.dataset.lang = lang;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(
    subscribeToLanguage,
    getStoredLanguage,
    () => DEFAULT_LANGUAGE,
  );
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getMountedSnapshot,
    getServerMountedSnapshot,
  );

  const setLanguage = useCallback((next: Language) => {
    persistLanguage(next);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === "en" ? "ar" : "en");
  }, [language, setLanguage]);

  const dir = getDirection(language);
  const isRtl = language === "ar";
  const dict = getDictionary(language);

  return (
    <LanguageContext.Provider
      value={{
        language,
        dir,
        isRtl,
        setLanguage,
        toggleLanguage,
        dict,
        mounted,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
