import { ApiError } from "@/lib/api/client";
import type { AuthDictionary } from "@/lib/i18n/dictionaries/auth";

type AuthErrorMessages = AuthDictionary["errorHandling"];

function getErrorMessage(error: unknown): string {
  if (typeof error === "string") return error.trim();
  if (error instanceof Error) return error.message.trim();
  return "";
}

function containsArabic(text: string): boolean {
  return /[\u0600-\u06ff]/u.test(text);
}

export function presentAuthError(
  error: unknown,
  language: "en" | "ar",
  messages: AuthErrorMessages
): string {
  const originalMessage = getErrorMessage(error);
  const normalized = originalMessage.toLowerCase();

  if (/object reference not set to an instance of an object/.test(normalized)) {
    return messages.accountBackendError;
  }

  if (language === "en") return originalMessage || messages.unknown;
  if (originalMessage && containsArabic(originalMessage)) return originalMessage;

  if (error instanceof ApiError) {
    switch (error.kind) {
      case "UNAUTHENTICATED":
      case "FORBIDDEN":
        return messages.authentication;
      case "SERVER_ERROR":
        return messages.server;
      case "NETWORK_ERROR":
        return messages.network;
      case "TIMEOUT_ERROR":
        return messages.timeout;
      case "VALIDATION_ERROR":
        return messages.validation;
    }
  }
  if (
    /authentication required|sign in to continue|no permission|not have permission|forbidden/.test(
      normalized
    )
  ) {
    return messages.authentication;
  }
  if (
    /backend server error|internal server error|returned no authentication token|otp email could not be sent|temporarily unavailable|service unavailable|\b503\b/.test(
      normalized
    )
  ) {
    return messages.server;
  }
  if (/failed to connect|network connection failure|network error/.test(normalized)) {
    return messages.network;
  }
  if (/request timed out|timeout|timed out/.test(normalized)) {
    return messages.timeout;
  }
  if (/validation errors occurred|one or more validation errors/.test(normalized)) {
    return messages.validation;
  }
  if (
    /invalid (username|user(name)? or password|credentials)|incorrect password|user not found|account not found/.test(
      normalized
    )
  ) {
    return messages.invalidCredentials;
  }
  if (
    /already registered|already exists|duplicate (email|phone|user)|phone number is already|email is already/.test(
      normalized
    )
  ) {
    return messages.accountExists;
  }

  if (originalMessage) {
    console.error("[PulseID auth] Untranslated backend error:", originalMessage);
  }
  return messages.unknown;
}
