/**
 * PulseID Centralized API Client
 *
 * Implements typed, authenticated HTTP communication with the PulseID backend.
 * Base URL: NEXT_PUBLIC_API_BASE_URL (defaults to Cloud Run deployment)
 *
 * Key guarantees:
 * - Injects Authorization: Bearer <token> when authenticated.
 * - Injects lang: en header.
 * - Does not override Content-Type for FormData / multipart requests.
 * - Safely handles empty bodies, non-JSON error payloads, and network timeouts.
 * - Categorizes errors without silently falling back to fake/mock data.
 * - Distinguishes 500 server errors from 401 auth errors (backend bug: unauthenticated requests sometimes 500).
 */

import { BackendEnvelope } from "./types";

/**
 * Resolves the API Base URL.
 * Fails fast and clearly when NEXT_PUBLIC_API_BASE_URL is not set.
 * Silent fallback to production has been removed to prevent accidental data transmission.
 */
export function resolveApiBaseUrl(explicitUrl?: string): string {
  if (explicitUrl && explicitUrl.trim()) {
    return explicitUrl.replace(/\/+$/, "");
  }
  const envUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!envUrl || !envUrl.trim()) {
    throw new Error(
      "Configuration Error: NEXT_PUBLIC_API_BASE_URL is not set. " +
      "An explicit API base URL is required to prevent accidental data submission to an unintended environment. " +
      "Please set NEXT_PUBLIC_API_BASE_URL in your environment or .env.local file."
    );
  }
  const normalized = envUrl.replace(/\/+$/, "");
  if (
    typeof window !== "undefined" &&
    process.env.NEXT_PUBLIC_DISABLE_API_PROXY !== "true"
  ) {
    try {
      if (new URL(normalized).origin !== window.location.origin) {
        return "";
      }
    } catch {
      // Fall through to normalized URL
    }
  }
  return normalized;
}

export const AUTH_TOKEN_KEY = "pulseid_auth_token";
export const AUTH_REFRESH_TOKEN_KEY = "pulseid_auth_refresh_token";
export const AUTH_ROLE_KEY = "pulseid_auth_role";
export const AUTH_USER_ID_KEY = "pulseid_auth_user_id";
export const AUTH_USER_NAME_KEY = "pulseid_auth_user_name";
export const APP_MODE_KEY = "pulseid_app_mode";
export const DEMO_SESSION_KEY = "pulseid_demo_session";
// TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX
export const DEV_PREVIEW_SESSION_KEY = "pulseid_demo_dev_preview";
export const AUTH_UNAUTHORIZED_EVENT = "pulseid:auth-unauthorized";
export const AUTH_TOKEN_REFRESHED_EVENT = "pulseid:auth-token-refreshed";
export const AUTH_LOGOUT_BROADCAST_KEY = "pulseid_auth_logout_at";

/**
 * Broadcasts logout to sibling browser tabs without storing any tokens.
 */
export function broadcastAuthLogout(): void {
  if (typeof window === "undefined") return;
  try {
    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel("pulseid_auth");
      ch.postMessage({ type: "logout", at: Date.now() });
      ch.close();
    }
  } catch {
    // BroadcastChannel unavailable
  }
  try {
    window.localStorage.setItem(AUTH_LOGOUT_BROADCAST_KEY, String(Date.now()));
  } catch {
    // Storage unavailable
  }
}

export type AppMode = "demo" | "backend";

// Legacy keys for cleanup
const LEGACY_TOKEN_KEYS = ["pulseid_patient_token"];

/**
 * Purges all isolated demo session and fixture keys from browser storage.
 */
export function purgeAllDemoSessionData(): void {
  if (typeof window === "undefined") return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith("pulseid_demo_")) {
        keysToRemove.push(key);
      }
    }
    for (const key of keysToRemove) {
      localStorage.removeItem(key);
    }
  } catch {
    // Storage unavailable
  }
}

/**
 * Purges cached per-user UI preferences and leftover registration wizard state
 * so account switches never leak prior user flags.
 */
export function purgeUserSpecificCaches(): void {
  if (typeof window === "undefined") return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (
        key &&
        (key === "pulseid_patient_profile_completed" ||
          key.startsWith("pulseid_patient_profile_completed:") ||
          key.startsWith("pulseid_doctor_profile_") ||
          key === "pulseid_register_phone" ||
          key === "pulseid_register_role")
      ) {
        keysToRemove.push(key);
      }
    }
    for (const key of keysToRemove) {
      localStorage.removeItem(key);
    }
  } catch {
    // Storage unavailable
  }
}

/**
 * Builds a user-scoped storage key for per-user preferences.
 */
export function getScopedStorageKey(baseKey: string, userId?: string | null): string {
  const cleanId = userId?.trim();
  return cleanId ? `${baseKey}:${cleanId}` : baseKey;
}

/**
 * Returns explicit persisted application mode. Defaults strictly to "backend".
 */
export function getStoredAppMode(): AppMode {
  if (typeof window === "undefined") return "backend";
  try {
    const token = TokenStorage.get();
    if (token) return "backend";
    const explicitMode = localStorage.getItem(APP_MODE_KEY);
    if (explicitMode === "backend") return "backend";
    if (explicitMode === "demo") {
      const rawDemo = localStorage.getItem(DEMO_SESSION_KEY);
      if (rawDemo) {
        const parsed = JSON.parse(rawDemo) as { active?: boolean };
        if (parsed?.active) return "demo";
      }
      // TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX
      if (process.env.NODE_ENV === "development") {
        const rawPreview = localStorage.getItem(DEV_PREVIEW_SESSION_KEY);
        if (rawPreview) {
          const parsedPreview = JSON.parse(rawPreview) as { active?: boolean };
          if (parsedPreview?.active) return "demo";
        }
      }
      return "backend";
    }
    // Backwards-compatible check when an explicit demo session object is stored without token
    const rawDemo = localStorage.getItem(DEMO_SESSION_KEY);
    if (rawDemo) {
      const parsed = JSON.parse(rawDemo) as { active?: boolean };
      if (parsed?.active) return "demo";
    }
    // TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX
    if (process.env.NODE_ENV === "development") {
      const rawPreview = localStorage.getItem(DEV_PREVIEW_SESSION_KEY);
      if (rawPreview) {
        const parsedPreview = JSON.parse(rawPreview) as { active?: boolean };
        if (parsedPreview?.active) return "demo";
      }
    }
  } catch {
    // Ignore storage/parse errors and default to backend mode
  }
  return "backend";
}

export function setStoredAppMode(mode: AppMode): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(APP_MODE_KEY, mode);
    if (mode === "backend") {
      purgeAllDemoSessionData();
    }
  } catch {
    // Storage unavailable
  }
}

export function isDemoModeActive(): boolean {
  return getStoredAppMode() === "demo";
}

// TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX
export function isDevPreviewActive(): boolean {
  if (process.env.NODE_ENV !== "development") return false;
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem(DEV_PREVIEW_SESSION_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { active?: boolean };
    return Boolean(parsed?.active && getStoredAppMode() === "demo");
  } catch {
    return false;
  }
}

let inMemoryAuthToken: string | null = null;
let inMemoryRefreshToken: string | null = null;
let refreshInFlight: Promise<boolean> | null = null;

export const RefreshTokenStorage = {
  get(): string | null {
    if (inMemoryRefreshToken) return inMemoryRefreshToken;
    if (typeof window === "undefined") return null;
    try {
      const stored = window.sessionStorage.getItem(AUTH_REFRESH_TOKEN_KEY);
      if (stored && stored.trim()) {
        inMemoryRefreshToken = stored.trim();
        return inMemoryRefreshToken;
      }
      return null;
    } catch {
      return inMemoryRefreshToken;
    }
  },

  set(token: string | null): void {
    const clean = token && token.trim() ? token.trim() : null;
    inMemoryRefreshToken = clean;
    if (typeof window === "undefined") return;
    try {
      if (clean) {
        window.sessionStorage.setItem(AUTH_REFRESH_TOKEN_KEY, clean);
      } else {
        window.sessionStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
      }
      window.localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
    } catch {
      // Storage unavailable
    }
  },

  clear(): void {
    inMemoryRefreshToken = null;
    if (typeof window === "undefined") return;
    try {
      window.sessionStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
      window.localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
    } catch {
      // Storage unavailable
    }
  },
};

function isJwtExpired(token: string): boolean {
  const parts = token.trim().split(".");
  if (parts.length !== 3 || !parts[1]) return false; // Opaque non-JWT tokens remain supported
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const jsonStr =
      typeof window !== "undefined"
        ? atob(padded)
        : Buffer.from(padded, "base64").toString("utf8");
    const payload = JSON.parse(jsonStr) as { exp?: unknown };
    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Token Storage Helper
 * Provides tab-scoped, memory-first auth token access rather than persisting credentials in localStorage.
 *
 * Ground Rules:
 * - Primary store is in-memory + window.sessionStorage (automatically cleared on tab/browser close).
 * - Legacy localStorage token keys are migrated to sessionStorage or purged so tokens never remain on disk across sessions.
 * - Expired JWTs are rejected and cleared automatically; opaque non-JWT tokens remain supported.
 * - Legacy simulation/demo tokens are rejected by prefix and purged.
 */
function clearExpiredAccessTokenOnly(): void {
  inMemoryAuthToken = null;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
    for (const legacyKey of LEGACY_TOKEN_KEYS) {
      window.localStorage.removeItem(legacyKey);
      window.sessionStorage.removeItem(legacyKey);
    }
  } catch {
    // Storage unavailable
  }
}

export const TokenStorage = {
  get(): string | null {
    if (inMemoryAuthToken && !TokenStorage.isFakeToken(inMemoryAuthToken)) {
      if (isJwtExpired(inMemoryAuthToken)) {
        // Clear ONLY the expired access token so RefreshTokenStorage survives for automatic refresh
        clearExpiredAccessTokenOnly();
        return null;
      }
      return inMemoryAuthToken;
    }
    if (typeof window === "undefined") return null;
    try {
      const sessionToken = window.sessionStorage.getItem(AUTH_TOKEN_KEY);
      if (sessionToken && !TokenStorage.isFakeToken(sessionToken)) {
        if (isJwtExpired(sessionToken)) {
          clearExpiredAccessTokenOnly();
          return null;
        }
        inMemoryAuthToken = sessionToken;
        return sessionToken;
      }
      // Migrate any legacy persistent localStorage token into sessionStorage and purge localStorage
      const legacyLocal = window.localStorage.getItem(AUTH_TOKEN_KEY);
      if (legacyLocal) {
        window.localStorage.removeItem(AUTH_TOKEN_KEY);
        if (!TokenStorage.isFakeToken(legacyLocal) && !isJwtExpired(legacyLocal)) {
          window.sessionStorage.setItem(AUTH_TOKEN_KEY, legacyLocal);
          inMemoryAuthToken = legacyLocal;
          return legacyLocal;
        }
      }
      for (const legacyKey of LEGACY_TOKEN_KEYS) {
        const legacy = window.localStorage.getItem(legacyKey);
        if (legacy) {
          window.localStorage.removeItem(legacyKey);
          if (!TokenStorage.isFakeToken(legacy) && !isJwtExpired(legacy)) {
            window.sessionStorage.setItem(AUTH_TOKEN_KEY, legacy);
            inMemoryAuthToken = legacy;
            return legacy;
          }
        }
      }
      return null;
    } catch {
      return inMemoryAuthToken;
    }
  },

  set(token: string | null): void {
    if (typeof window === "undefined") {
      inMemoryAuthToken = token && !TokenStorage.isFakeToken(token) ? token : null;
      return;
    }
    try {
      // Never persist bearer tokens across browser sessions in localStorage
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
      for (const legacyKey of LEGACY_TOKEN_KEYS) {
        window.localStorage.removeItem(legacyKey);
      }

      if (token && !TokenStorage.isFakeToken(token) && !isJwtExpired(token)) {
        inMemoryAuthToken = token;
        window.sessionStorage.setItem(AUTH_TOKEN_KEY, token);
        window.localStorage.setItem(APP_MODE_KEY, "backend");
        purgeAllDemoSessionData();
      } else {
        inMemoryAuthToken = null;
        window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
      }
    } catch {
      // Storage unavailable (e.g. private mode quota)
    }
  },

  clear(): void {
    inMemoryAuthToken = null;
    RefreshTokenStorage.clear();
    if (typeof window === "undefined") return;
    try {
      window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
      window.sessionStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
      window.sessionStorage.removeItem(AUTH_ROLE_KEY);
      window.sessionStorage.removeItem(AUTH_USER_ID_KEY);
      window.sessionStorage.removeItem(AUTH_USER_NAME_KEY);
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
      window.localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
      window.localStorage.removeItem(AUTH_ROLE_KEY);
      window.localStorage.removeItem(AUTH_USER_ID_KEY);
      window.localStorage.removeItem(AUTH_USER_NAME_KEY);
      for (const legacyKey of LEGACY_TOKEN_KEYS) {
        window.localStorage.removeItem(legacyKey);
        window.sessionStorage.removeItem(legacyKey);
      }
    } catch {
      // Storage unavailable
    }
  },

  /**
   * Identifies fake/demo tokens generated by legacy simulations
   * so they are never converted into authenticated sessions.
   *
   * Any other non-empty string is treated as an opaque backend token.
   * Does NOT reject tokens based on structure or enforce JWT formatting.
   */
  isFakeToken(token: string): boolean {
    if (!token || typeof token !== "string" || !token.trim()) return true;
    const trimmed = token.trim();
    return (
      trimmed.startsWith("pulseid_jwt_demo_") ||
      trimmed.startsWith("pulseid_jwt_offline_") ||
      trimmed.startsWith("pulseid_token_local_") ||
      trimmed.startsWith("mock_jwt_token_") ||
      trimmed.startsWith("pulseid_token_") ||
      trimmed === "demo" ||
      trimmed === "offline"
    );
  },
};

/**
 * Categorized API Error Kinds
 */
export type ApiErrorKind =
  | "VALIDATION_ERROR"
  | "BUSINESS_ERROR"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "SERVER_ERROR"
  | "NETWORK_ERROR"
  | "TIMEOUT_ERROR";

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly statusCode?: number;
  readonly validationErrors?: Record<string, string[]>;
  readonly rawBody?: unknown;

  constructor(params: {
    message: string;
    kind: ApiErrorKind;
    statusCode?: number;
    validationErrors?: Record<string, string[]>;
    rawBody?: unknown;
  }) {
    super(params.message);
    this.name = "ApiError";
    this.kind = params.kind;
    this.statusCode = params.statusCode;
    this.validationErrors = params.validationErrors;
    this.rawBody = params.rawBody;
  }

  get isAuthError(): boolean {
    return this.kind === "UNAUTHENTICATED";
  }

  get isValidationError(): boolean {
    return this.kind === "VALIDATION_ERROR";
  }
}

export interface RequestOptions {
  headers?: Record<string, string>;
  signal?: AbortSignal;
  timeoutMs?: number;
  lang?: string;
  skipAuth?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  statusCode: number;
  validationErrors?: Record<string, string[]>;
}

const DEFAULT_TIMEOUT_MS = 15000;

export class ApiClient {
  private readonly explicitBaseUrl?: string;

  constructor(baseUrl?: string) {
    this.explicitBaseUrl = baseUrl ? baseUrl.replace(/\/+$/, "") : undefined;
  }

  getBaseUrl(): string {
    return resolveApiBaseUrl(this.explicitBaseUrl);
  }

  /**
   * Builds the absolute URL for a request path
   */
  buildUrl(path: string): string {
    const base = this.getBaseUrl();
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `${base}${cleanPath}`;
  }

  /**
   * Public single-flight refresh helper for session restoration on reload.
   */
  async refreshSession(): Promise<boolean> {
    return this.tryRefreshAccessToken();
  }

  /**
   * Attempts a single-flight access token refresh using RefreshTokenStorage.
   */
  private async tryRefreshAccessToken(): Promise<boolean> {
    if (isDemoModeActive()) return false;
    const refreshToken = RefreshTokenStorage.get();
    if (!refreshToken) return false;

    if (refreshInFlight) {
      return refreshInFlight;
    }

    refreshInFlight = (async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
      const langHeader =
        typeof window !== "undefined"
          ? localStorage.getItem("pulseid-language") === "ar" ||
            document.documentElement.lang === "ar"
            ? "ar"
            : "en"
          : "en";
      try {
        const res = await fetch(this.buildUrl("/api/v1/Users/RefreshToken"), {
          method: "POST",
          headers: { "Content-Type": "application/json", lang: langHeader },
          body: JSON.stringify({ refreshToken }),
          signal: controller.signal,
        });
        if (!res.ok) {
          if (res.status === 400 || res.status === 401) {
            RefreshTokenStorage.clear();
          }
          return false;
        }
        const json = (await res.json()) as {
          data?: { accessToken?: string; token?: string; refreshToken?: string };
          accessToken?: string;
          token?: string;
          refreshToken?: string;
        };
        const payload = json?.data ?? json;
        const nextAccess = payload?.accessToken || payload?.token;
        if (!nextAccess || TokenStorage.isFakeToken(nextAccess)) {
          RefreshTokenStorage.clear();
          return false;
        }
        TokenStorage.set(nextAccess);
        if (payload?.refreshToken) {
          RefreshTokenStorage.set(payload.refreshToken);
        }
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent(AUTH_TOKEN_REFRESHED_EVENT));
        }
        return true;
      } catch {
        return false;
      } finally {
        clearTimeout(timeoutId);
        refreshInFlight = null;
      }
    })();

    return refreshInFlight;
  }

  /**
   * Core request dispatcher with header injection, timeout, and response normalization.
   */
  async request<T>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    path: string,
    body?: unknown,
    options: RequestOptions & { _retriedAfterRefresh?: boolean } = {}
  ): Promise<ApiResponse<T>> {
    // TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX
    // Prevent preview or offline demo sessions from calling protected backend APIs
    if (!options.skipAuth && (isDevPreviewActive() || isDemoModeActive())) {
      throw new ApiError({
        message: "Blocked protected backend API call while in local preview mode.",
        kind: "UNAUTHENTICATED",
        statusCode: 401,
      });
    }

    const url = this.buildUrl(path);
    const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

    // Timeout & Cancellation
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    const onExternalAbort = () => controller.abort();

    if (options.signal) {
      if (options.signal.aborted) {
        clearTimeout(timeoutId);
        throw new DOMException("Aborted", "AbortError");
      }
      options.signal.addEventListener("abort", onExternalAbort, { once: true });
    }

    // Build Headers
    let resolvedLang = options.lang;
    if (!resolvedLang && typeof window !== "undefined") {
      try {
        const storedLang = window.localStorage.getItem("pulseid-language");
        if (storedLang === "ar" || storedLang === "en") {
          resolvedLang = storedLang;
        } else if (document.documentElement.lang === "ar") {
          resolvedLang = "ar";
        }
      } catch {
        // Fallback to default English when storage is unavailable
      }
    }
    const isRefreshEndpoint = path.toLowerCase().includes("/users/refreshtoken");

    // Proactive single-flight refresh if access token is missing/expired but a refresh token exists
    if (
      !options.skipAuth &&
      !isDemoModeActive() &&
      !isRefreshEndpoint &&
      !options._retriedAfterRefresh &&
      !TokenStorage.get() &&
      RefreshTokenStorage.get()
    ) {
      await this.tryRefreshAccessToken();
    }

    const sanitizedOptionsHeaders: Record<string, string> = { ...(options.headers || {}) };
    if (options._retriedAfterRefresh) {
      delete sanitizedOptionsHeaders["Authorization"];
      delete sanitizedOptionsHeaders["authorization"];
    }
    const headers: Record<string, string> = {
      lang: resolvedLang || "en",
      ...sanitizedOptionsHeaders,
    };

    // Inject Authorization header if token exists and skipAuth is not true
    if (!options.skipAuth) {
      const token = TokenStorage.get();
      if (token && !headers["Authorization"]) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    }

    // Prepare Body & Content-Type
    let requestBody: BodyInit | undefined = undefined;
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

    if (body !== undefined && body !== null) {
      if (isFormData) {
        requestBody = body as FormData;
        // Do NOT set Content-Type: browser sets multipart/form-data with boundary
      } else if (typeof body === "string") {
        requestBody = body;
        if (!headers["Content-Type"]) {
          headers["Content-Type"] = "application/json";
        }
      } else {
        requestBody = JSON.stringify(body);
        if (!headers["Content-Type"]) {
          headers["Content-Type"] = "application/json";
        }
      }
    }

    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers,
        body: requestBody,
        signal: controller.signal,
      });
    } catch (err: unknown) {
      clearTimeout(timeoutId);

      if (err instanceof DOMException && err.name === "AbortError") {
        if (options.signal?.aborted) {
          throw err;
        }
        throw new ApiError({
          message: `Request timed out after ${timeoutMs}ms`,
          kind: "TIMEOUT_ERROR",
        });
      }

      const errorMessage = err instanceof Error ? err.message : "Network connection failure";
      throw new ApiError({
        message: `Failed to connect to backend (${this.getBaseUrl()}): ${errorMessage}`,
        kind: "NETWORK_ERROR",
        rawBody: err,
      });
    } finally {
      clearTimeout(timeoutId);
      if (options.signal) {
        options.signal.removeEventListener("abort", onExternalAbort);
      }
    }

    // Read Response Text
    const rawText = await response.text();
    let parsedJson: unknown = null;
    if (rawText && rawText.trim().length > 0) {
      try {
        parsedJson = JSON.parse(rawText);
      } catch {
        // Non-JSON response (e.g. plain text error, HTML from gateway)
        parsedJson = null;
      }
    }

    // Process HTTP Errors (400+)
    if (!response.ok) {
      if (
        response.status === 401 &&
        !options.skipAuth &&
        !options._retriedAfterRefresh &&
        !isDemoModeActive() &&
        !path.toLowerCase().includes("/users/refreshtoken")
      ) {
        const refreshed = await this.tryRefreshAccessToken();
        if (refreshed) {
          return this.request<T>(method, path, body, {
            ...options,
            _retriedAfterRefresh: true,
          });
        }
      }
      this.handleHttpError(response.status, parsedJson, rawText, Boolean(options.skipAuth));
    }

    // Process Successful Response (200-299)
    return this.normalizeSuccessResponse<T>(response.status, parsedJson);
  }

  /**
   * Normalizes successful HTTP responses
   */
  private normalizeSuccessResponse<T>(status: number, json: unknown): ApiResponse<T> {
    if (json === null || json === undefined) {
      return {
        success: true,
        statusCode: status,
        data: undefined,
      };
    }

    // Check if response is wrapped in standard backend envelope: { code, data, ... }
    const envelope = json as BackendEnvelope<T>;
    if (typeof envelope === "object" && envelope !== null && "data" in envelope && envelope.data !== undefined) {
      return {
        success: true,
        statusCode: status,
        data: envelope.data as T,
      };
    }

    // Direct object or array response
    return {
      success: true,
      statusCode: status,
      data: json as T,
    };
  }

  /**
   * Maps HTTP error responses to typed ApiErrors
   */
  private handleHttpError(
    status: number,
    json: unknown,
    rawText: string,
    skipAuth: boolean = false
  ): never {
    const errorBody = (typeof json === "object" && json !== null ? json : {}) as Record<string, unknown>;

    // Case 1: Backend FailureResponse (errors: string[])
    if (Array.isArray(errorBody.errors)) {
      const list = errorBody.errors.filter(
        (item): item is string => typeof item === "string" && item.trim().length > 0
      );
      const message =
        (typeof errorBody.error === "string" && errorBody.error.trim()) ||
        (typeof errorBody.message === "string" && errorBody.message.trim()) ||
        list[0] ||
        (status === 400
          ? "One or more validation errors occurred."
          : `Request failed with status ${status}`);

      if (status === 401) {
        if (!skipAuth && !isDemoModeActive()) {
          TokenStorage.clear();
          setStoredAppMode("backend");
          if (typeof window !== "undefined") {
            window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
          }
        }
        throw new ApiError({
          message,
          kind: "UNAUTHENTICATED",
          statusCode: status,
          rawBody: json,
        });
      }

      const kind: ApiErrorKind =
        status === 400
          ? "VALIDATION_ERROR"
          : status === 403
          ? "FORBIDDEN"
          : status === 404
          ? "NOT_FOUND"
          : status >= 500
          ? "SERVER_ERROR"
          : "BUSINESS_ERROR";

      throw new ApiError({
        message,
        kind,
        statusCode: status,
        rawBody: json,
      });
    }

    // Case 2: ASP.NET Validation Error (400 with "errors" object: Record<string, string[]>)
    if (status === 400 && errorBody.errors && typeof errorBody.errors === "object") {
      const validationErrors = errorBody.errors as Record<string, string[]>;
      const firstKey = Object.keys(validationErrors)[0];
      const firstMessage = firstKey && Array.isArray(validationErrors[firstKey])
        ? validationErrors[firstKey][0]
        : undefined;
      const message =
        firstMessage ||
        (errorBody.title as string) ||
        (errorBody.error as string) ||
        "One or more validation errors occurred.";

      throw new ApiError({
        message,
        kind: "VALIDATION_ERROR",
        statusCode: status,
        validationErrors,
        rawBody: json,
      });
    }

    // Case 3: Business Error (e.g. 400 with { code: 404, error: "user not found" })
    if (status === 400 && (errorBody.error || errorBody.message)) {
      const message = (errorBody.error as string) || (errorBody.message as string);
      throw new ApiError({
        message,
        kind: "BUSINESS_ERROR",
        statusCode: status,
        rawBody: json,
      });
    }

    // Case 4: 401 Unauthenticated
    if (status === 401) {
      if (!skipAuth && !isDemoModeActive()) {
        TokenStorage.clear();
        setStoredAppMode("backend");
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
        }
      }
      const message =
        (typeof errorBody.error === "string" && errorBody.error.trim()) ||
        (typeof errorBody.message === "string" && errorBody.message.trim()) ||
        (skipAuth
          ? "Invalid credentials."
          : "Authentication required. Please sign in to continue.");
      throw new ApiError({
        message,
        kind: "UNAUTHENTICATED",
        statusCode: status,
        rawBody: json,
      });
    }

    // Case 4: 403 Forbidden
    if (status === 403) {
      const forbiddenMsg =
        (typeof errorBody.error === "string" && errorBody.error.trim()) ||
        (typeof errorBody.message === "string" && errorBody.message.trim()) ||
        "You do not have permission to access this healthcare resource.";
      throw new ApiError({
        message: forbiddenMsg,
        kind: "FORBIDDEN",
        statusCode: status,
        rawBody: json,
      });
    }

    // Case 5: 404 Not Found
    if (status === 404) {
      throw new ApiError({
        message: (errorBody.error as string) || "The requested resource was not found.",
        kind: "NOT_FOUND",
        statusCode: status,
        rawBody: json,
      });
    }

    // Case 6: 500 Server Error
    // NOTE: The backend returns 500 for some unauthenticated requests.
    // We treat it as SERVER_ERROR, not UNAUTHENTICATED.
    if (status >= 500) {
      const serverMessage =
        (errorBody.error as string) ||
        (errorBody.message as string) ||
        (rawText && rawText.length < 200 ? rawText : "Internal server error occurred on backend.");

      throw new ApiError({
        message: `Backend server error (${status}): ${serverMessage}`,
        kind: "SERVER_ERROR",
        statusCode: status,
        rawBody: json,
      });
    }

    // Default Fallback
    throw new ApiError({
      message: (errorBody.error as string) || (errorBody.message as string) || `Request failed with status ${status}`,
      kind: "BUSINESS_ERROR",
      statusCode: status,
      rawBody: json,
    });
  }

  // Convenience Methods
  async get<T>(path: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>("GET", path, undefined, options);
  }

  async post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>("POST", path, body, options);
  }

  async put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>("PUT", path, body, options);
  }

  async delete<T>(path: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>("DELETE", path, undefined, options);
  }

  /**
   * Fetches binary responses (attachments, verification documents) with auth/lang injection.
   */
  async getBlob(
    path: string,
    options: RequestOptions & { _retriedAfterRefresh?: boolean } = {}
  ): Promise<{ blob: Blob; contentType: string; fileName?: string }> {
    if (!options.skipAuth && (isDevPreviewActive() || isDemoModeActive())) {
      throw new ApiError({
        message: "Blocked protected backend file request while in local preview mode.",
        kind: "UNAUTHENTICATED",
        statusCode: 401,
      });
    }

    if (!options.skipAuth && !isDemoModeActive() && !options._retriedAfterRefresh && !TokenStorage.get() && RefreshTokenStorage.get()) {
      await this.tryRefreshAccessToken();
    }

    const url = this.buildUrl(path);
    const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    const onExternalAbort = () => controller.abort();
    if (options.signal) {
      if (options.signal.aborted) {
        clearTimeout(timeoutId);
        throw new DOMException("Aborted", "AbortError");
      }
      options.signal.addEventListener("abort", onExternalAbort, { once: true });
    }

    let resolvedLang = options.lang;
    if (!resolvedLang && typeof window !== "undefined") {
      try {
        const storedLang = window.localStorage.getItem("pulseid-language");
        if (storedLang === "ar" || storedLang === "en") resolvedLang = storedLang;
      } catch {
        // Ignore storage error
      }
    }

    const sanitizedOptionsHeaders: Record<string, string> = { ...(options.headers || {}) };
    if (options._retriedAfterRefresh) {
      delete sanitizedOptionsHeaders["Authorization"];
      delete sanitizedOptionsHeaders["authorization"];
    }
    const headers: Record<string, string> = {
      lang: resolvedLang || "en",
      ...sanitizedOptionsHeaders,
    };
    if (!options.skipAuth) {
      const token = TokenStorage.get();
      if (token && !headers["Authorization"]) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    }

    try {
      const response = await fetch(url, {
        method: "GET",
        headers,
        signal: controller.signal,
      });
      if (!response.ok) {
        if (
          response.status === 401 &&
          !options.skipAuth &&
          !options._retriedAfterRefresh &&
          !isDemoModeActive()
        ) {
          const refreshed = await this.tryRefreshAccessToken();
          if (refreshed) {
            return this.getBlob(path, { ...options, _retriedAfterRefresh: true });
          }
        }
        const rawText = await response.text();
        let parsedJson: unknown = null;
        try {
          parsedJson = rawText ? JSON.parse(rawText) : null;
        } catch {
          parsedJson = null;
        }
        this.handleHttpError(response.status, parsedJson, rawText, Boolean(options.skipAuth));
      }
      const blob = await response.blob();
      const contentType = response.headers.get("Content-Type") || blob.type || "application/octet-stream";
      const disposition = response.headers.get("Content-Disposition") || "";
      const fnMatch = disposition.match(/filename\*?=(?:UTF-8''|")?([^";]+)/i);
      const fileName = fnMatch ? decodeURIComponent(fnMatch[1].replace(/"/g, "").trim()) : undefined;
      return { blob, contentType, fileName };
    } finally {
      clearTimeout(timeoutId);
      if (options.signal) {
        options.signal.removeEventListener("abort", onExternalAbort);
      }
    }
  }
}

// Global Singleton Instance
export const apiClient = new ApiClient();
