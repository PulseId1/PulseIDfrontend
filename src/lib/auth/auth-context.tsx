"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  apiClient,
  TokenStorage,
  RefreshTokenStorage,
  AUTH_ROLE_KEY,
  AUTH_USER_ID_KEY,
  AUTH_USER_NAME_KEY,
  APP_MODE_KEY,
  DEMO_SESSION_KEY as CLIENT_DEMO_SESSION_KEY,
  // TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX
  DEV_PREVIEW_SESSION_KEY,
  AUTH_UNAUTHORIZED_EVENT,
  AUTH_TOKEN_REFRESHED_EVENT,
  AUTH_LOGOUT_BROADCAST_KEY,
  broadcastAuthLogout,
  AppMode,
  getStoredAppMode,
  setStoredAppMode,
  purgeAllDemoSessionData,
  purgeUserSpecificCaches,
} from "@/lib/api/client";
import { AuthService, LoginCredentials, RoleType } from "@/lib/api/auth-service";
import { DemoService } from "@/lib/demo/demo-service";
import { DemoAccount, INITIAL_DEMO_ACCOUNTS } from "@/lib/demo/demo-data";
import { getDictionary } from "@/lib/i18n";
import { getStoredLanguage } from "@/lib/i18n/language-context";

const AUTH_USER_NAME_AR_KEY = "pulseid_auth_user_name_ar";

export type UserRole = RoleType;
export type { AppMode };

/**
 * 5-state authentication lifecycle model:
 * 1. initializing: Reading token from storage on initial mount.
 * 2. unauthenticated: No active session or token purged.
 * 3. authenticated-unverified: Token loaded from storage, not yet validated against backend.
 * 4. authenticated-verified: Session confirmed by live backend response.
 * 5. auth-error: Login failed or authentication rejected.
 */
export type AuthStatus =
  | "initializing"
  | "unauthenticated"
  | "authenticated-unverified"
  | "authenticated-verified"
  | "auth-error";

export const DEMO_SESSION_KEY = CLIENT_DEMO_SESSION_KEY;

export interface AuthState {
  token: string | null;
  userId: string | null;
  userName: string | null;
  userNameAr: string | null;
  userRole: UserRole | null;
  profileImageUrl: string | null;
  isProfileCompleted: boolean | null;
  isAuthenticated: boolean;
  isTokenVerified: boolean;
  isLoading: boolean;
  isLoggingOut: boolean;
  status: AuthStatus;
  error: string | null;
  mode: AppMode;
  authMode: "real" | "demo";
  isDemo: boolean;
  // TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX
  isDevPreview: boolean;
}

export interface AuthContextValue extends AuthState {
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; role?: UserRole; error?: string }>;
  loginDemo: (role: "patient" | "doctor" | "pharmacist", account?: DemoAccount) => void;
  // TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX
  enterDevPreview: (role: "patient" | "doctor" | "pharmacist") => void;
  enterBackendMode: () => void;
  logout: (redirectPath?: string | null) => void;
  clearError: () => void;
  setVerified: (verified: boolean) => void;
  getDashboardPath: () => string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function getDashboardPathForRole(role?: UserRole | null): string {
  if (role === "doctor") return "/doctor";
  if (role === "pharmacist") return "/pharmacist";
  return "/patient";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [userNameAr, setUserNameAr] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const [isProfileCompleted, setIsProfileCompleted] = useState<boolean | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isTokenVerified, setIsTokenVerified] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);
  const [status, setStatus] = useState<AuthStatus>("initializing");
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<AppMode>("backend");
  // TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX
  const [isDevPreview, setIsDevPreview] = useState<boolean>(false);

  const isDemo = mode === "demo";
  const authMode: "real" | "demo" = mode === "demo" ? "demo" : "real";

  /**
   * Deterministic Session Initialization & Unauthorized Event Handling
   * Reads persisted explicit mode ("demo" vs "backend") and storage on mount.
   *
   * Operational Rules:
   * - If a valid non-fake backend token exists, mode is strictly "backend" and any demo remnants are purged.
   * - Demo mode activates ONLY when explicitly stored as mode "demo" with an active demo session and NO backend token.
   * - Any 401 UNAUTHENTICATED event from backend API calls purges tokens and keeps mode strictly "backend" (never falls back to demo).
   */
  useEffect(() => {
    const syncUnauthenticatedBackend = () => {
      TokenStorage.clear();
      setStoredAppMode("backend");
      purgeUserSpecificCaches();
      setToken(null);
      setUserId(null);
      setUserName(null);
      setUserNameAr(null);
      setUserRole(null);
      setProfileImageUrl(null);
      setIsProfileCompleted(null);
      setIsAuthenticated(false);
      setIsTokenVerified(false);
      setMode("backend");
      setIsDevPreview(false);
      setStatus("unauthenticated");
      setError(getDictionary(getStoredLanguage()).common.errors.sessionExpired);
    };

    const syncTokenRefreshed = () => {
      const next = TokenStorage.get();
      if (next) {
        setToken(next);
        setIsAuthenticated(true);
        setMode("backend");
      }
    };

    const syncRemoteLogout = () => {
      TokenStorage.clear();
      setStoredAppMode("backend");
      purgeUserSpecificCaches();
      setToken(null);
      setUserId(null);
      setUserName(null);
      setUserNameAr(null);
      setUserRole(null);
      setProfileImageUrl(null);
      setIsProfileCompleted(null);
      setIsAuthenticated(false);
      setIsTokenVerified(false);
      setMode("backend");
      setIsDevPreview(false);
      setStatus("unauthenticated");
      setError(null);
    };

    const onStorageEvent = (e: StorageEvent) => {
      if (e.key === AUTH_LOGOUT_BROADCAST_KEY && e.newValue) {
        syncRemoteLogout();
      }
    };

    let authChannel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== "undefined") {
        authChannel = new BroadcastChannel("pulseid_auth");
        authChannel.onmessage = (event) => {
          if (event?.data?.type === "logout") {
            syncRemoteLogout();
          }
        };
      }
    } catch {
      authChannel = null;
    }

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, syncUnauthenticatedBackend);
    window.addEventListener(AUTH_TOKEN_REFRESHED_EVENT, syncTokenRefreshed);
    window.addEventListener("storage", onStorageEvent);

    let cancelledInit = false;

    const initTimer = setTimeout(() => {
      void (async () => {
      try {
        let storedToken = TokenStorage.get();
        const storedMode = getStoredAppMode();
        const hasRefreshToken = Boolean(RefreshTokenStorage.get());

        // Attempt automatic refresh on page reload when access token is missing/expired but refresh token exists
        if (storedMode === "backend" && !storedToken && hasRefreshToken) {
          const refreshed = await apiClient.refreshSession();
          if (cancelledInit) return;
          if (refreshed) {
            storedToken = TokenStorage.get();
          }
        }

        // 1. Explicit or token-backed Backend Mode (strictly takes precedence)
        if (storedMode === "backend" || (storedToken && !TokenStorage.isFakeToken(storedToken))) {
          setStoredAppMode("backend");
          const readMeta = (key: string): string | null => {
            try {
              const sVal = window.sessionStorage.getItem(key);
              if (sVal) return sVal;
              const lVal = window.localStorage.getItem(key);
              if (lVal) {
                window.sessionStorage.setItem(key, lVal);
                window.localStorage.removeItem(key);
                return lVal;
              }
            } catch {}
            return null;
          };
          const storedRole = (readMeta(AUTH_ROLE_KEY) as UserRole) || null;
          const storedUserId = readMeta(AUTH_USER_ID_KEY);
          const storedUserName = readMeta(AUTH_USER_NAME_KEY);

          if (storedToken && !TokenStorage.isFakeToken(storedToken)) {
            setToken(storedToken);
            setUserRole(storedRole);
            setUserId(storedUserId);
            setUserName(storedUserName);
            setUserNameAr(readMeta(AUTH_USER_NAME_AR_KEY));
            setIsAuthenticated(true);
            setIsTokenVerified(false);
            setMode("backend");
            setIsDevPreview(false);
            setStatus("authenticated-unverified");

            // Verify token & hydrate session profile via GET /api/v1/Users/Me
            AuthService.getMe()
              .then((me) => {
                if (!me.success) return;
                setIsTokenVerified(true);
                setStatus("authenticated-verified");
                if (me.role) {
                  setUserRole(me.role);
                  try {
                    window.sessionStorage.setItem(AUTH_ROLE_KEY, me.role);
                  } catch {}
                }
                const nextId = me.userId || me.user?.id;
                if (nextId) {
                  setUserId(nextId);
                  try {
                    window.sessionStorage.setItem(AUTH_USER_ID_KEY, nextId);
                  } catch {}
                }
                const nextName =
                  me.user?.nameEn || me.user?.nameAr || me.user?.userName || null;
                if (nextName) {
                  setUserName(nextName);
                  try {
                    window.sessionStorage.setItem(AUTH_USER_NAME_KEY, nextName);
                  } catch {}
                }
                if (me.user?.nameAr) {
                  setUserNameAr(me.user.nameAr);
                  try {
                    window.sessionStorage.setItem(AUTH_USER_NAME_AR_KEY, me.user.nameAr);
                  } catch {}
                }
                if (me.profileImageUrl !== undefined) {
                  setProfileImageUrl(me.profileImageUrl ?? null);
                }
                if (typeof me.isProfileCompleted === "boolean") {
                  setIsProfileCompleted(me.isProfileCompleted);
                }
              })
              .catch(() => {
                // Network errors leave session in authenticated-unverified state; 401 is handled by ApiClient
              });
          } else {
            TokenStorage.clear();
            setToken(null);
            setUserRole(null);
            setUserId(null);
            setUserName(null);
            setUserNameAr(null);
            setIsAuthenticated(false);
            setIsTokenVerified(false);
            setMode("backend");
            setIsDevPreview(false);
            setStatus("unauthenticated");
          }
          return;
        }

        // 2. Explicit isolated Demo Mode
        const demoSessionStr = localStorage.getItem(DEMO_SESSION_KEY);
        if (demoSessionStr) {
          try {
            const demo = JSON.parse(demoSessionStr);
            if (
              demo &&
              demo.active &&
              (demo.role === "patient" || demo.role === "doctor" || demo.role === "pharmacist")
            ) {
              TokenStorage.clear();
              localStorage.setItem(APP_MODE_KEY, "demo");
              setToken(null);
              setUserRole(demo.role);
              setUserId(demo.userId);
              setUserName(demo.name || null);
              setUserNameAr(demo.nameAr || null);
              setIsAuthenticated(true);
              setIsTokenVerified(true);
              setMode("demo");
              setIsDevPreview(false);
              setStatus("authenticated-verified");
              setIsLoading(false);
              if (demo.userId) {
                const found = DemoService.getAccounts().find((a) => a.id === demo.userId);
                if (found) {
                  DemoService.setActiveAccount(found);
                }
              }
              return;
            }
          } catch {}
        }

        // TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX
        // 3. Development-only local workspace preview (never restored in production builds)
        if (process.env.NODE_ENV === "development") {
          const devPreviewStr = localStorage.getItem(DEV_PREVIEW_SESSION_KEY);
          if (devPreviewStr) {
            try {
              const preview = JSON.parse(devPreviewStr);
              if (
                preview &&
                preview.active &&
                (preview.role === "patient" ||
                  preview.role === "doctor" ||
                  preview.role === "pharmacist")
              ) {
                TokenStorage.clear();
                localStorage.setItem(APP_MODE_KEY, "demo");
                setToken(null);
                setUserRole(preview.role);
                setUserId(preview.userId);
                setUserName(preview.name || null);
                setUserNameAr(preview.nameAr || null);
                setIsAuthenticated(false);
                setIsTokenVerified(false);
                setMode("demo");
                setIsDevPreview(true);
                setStatus("unauthenticated");
                setIsLoading(false);
                if (preview.userId) {
                  const found = DemoService.getAccounts().find((a) => a.id === preview.userId);
                  if (found) {
                    DemoService.setActiveAccount(found);
                  }
                }
                return;
              }
            } catch {}
          }
        }

        TokenStorage.clear();
        setStoredAppMode("backend");
        setToken(null);
        setUserRole(null);
        setUserId(null);
        setUserName(null);
        setUserNameAr(null);
        setIsAuthenticated(false);
        setIsTokenVerified(false);
        setMode("backend");
        setIsDevPreview(false);
        setStatus("unauthenticated");
      } catch {
        setToken(null);
        setIsAuthenticated(false);
        setIsTokenVerified(false);
        setMode("backend");
        setStatus("unauthenticated");
      } finally {
        if (!cancelledInit) {
          setIsLoading(false);
        }
      }
      })();
    }, 0);

    return () => {
      cancelledInit = true;
      clearTimeout(initTimer);
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, syncUnauthenticatedBackend);
      window.removeEventListener(AUTH_TOKEN_REFRESHED_EVENT, syncTokenRefreshed);
      window.removeEventListener("storage", onStorageEvent);
      try {
        authChannel?.close();
      } catch {}
    };
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const setVerified = useCallback((verified: boolean) => {
    setIsTokenVerified(verified);
    if (verified) {
      setStatus("authenticated-verified");
    }
  }, []);

  /**
   * Explicit Backend Mode Transition
   * Purges all demo session keys so live registration/login never sees demo data.
   */
  const enterBackendMode = useCallback(() => {
    setStoredAppMode("backend");
    purgeAllDemoSessionData();
    setMode("backend");
    setIsDevPreview(false);
    setError(null);
  }, []);

  // TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX
  /**
   * Local development-only workspace preview.
   * Reuses isolated synthetic DemoService fixtures without calling backend login
   * or fabricating any JWT token, cookie, or authenticated backend session.
   */
  const enterDevPreview = useCallback((role: "patient" | "doctor" | "pharmacist") => {
    if (process.env.NODE_ENV !== "development") return;

    TokenStorage.clear();
    purgeAllDemoSessionData();
    purgeUserSpecificCaches();

    const targetAccount =
      role === "doctor"
        ? INITIAL_DEMO_ACCOUNTS[1]
        : role === "pharmacist"
        ? INITIAL_DEMO_ACCOUNTS[2]
        : INITIAL_DEMO_ACCOUNTS[0];

    const previewSession = {
      active: true,
      role: targetAccount.role,
      userId: targetAccount.id,
      name: targetAccount.fullName,
      nameAr: targetAccount.fullNameAr,
      enteredAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(APP_MODE_KEY, "demo");
      localStorage.setItem(DEV_PREVIEW_SESSION_KEY, JSON.stringify(previewSession));
      DemoService.setActiveAccount(targetAccount);
    } catch {}

    setToken(null);
    setUserId(targetAccount.id);
    setUserName(targetAccount.fullName || null);
    setUserNameAr(targetAccount.fullNameAr || null);
    setUserRole(targetAccount.role as UserRole);
    setIsAuthenticated(false);
    setIsTokenVerified(false);
    setMode("demo");
    setIsDevPreview(true);
    setStatus("unauthenticated");
    setError(null);
    setIsLoading(false);
  }, []);

  /**
   * Explicit Demo Login Action
   * Activates an isolated demo session without sending credentials or tokens to the backend.
   */
  const loginDemo = useCallback((role: "patient" | "doctor" | "pharmacist", account?: DemoAccount) => {
    // Purge any real token and user caches so sessions are never mixed
    TokenStorage.clear();
    purgeAllDemoSessionData();
    purgeUserSpecificCaches();
    const targetAccount =
      account ||
      (role === "patient"
        ? INITIAL_DEMO_ACCOUNTS[0]
        : role === "doctor"
        ? INITIAL_DEMO_ACCOUNTS[1]
        : INITIAL_DEMO_ACCOUNTS[2]);
    const demoUserId = targetAccount.id;
    const demoRole = targetAccount.role;
    const demoSession = {
      active: true,
      role: demoRole,
      userId: demoUserId,
      name: targetAccount.fullName,
      nameAr: targetAccount.fullNameAr,
      enteredAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(APP_MODE_KEY, "demo");
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoSession));
      DemoService.setActiveAccount(targetAccount);
    } catch {}

    setToken(null);
    setUserId(demoUserId);
    setUserName(targetAccount.fullName || null);
    setUserNameAr(targetAccount.fullNameAr || null);
    setUserRole(demoRole as UserRole);
    setIsAuthenticated(true);
    setIsTokenVerified(true);
    setMode("demo");
    setIsDevPreview(false);
    setStatus("authenticated-verified");
    setError(null);
    setIsLoading(false);
  }, []);

  /**
   * Real Login Action
   * All roles authenticate through the single centralized endpoint POST /api/v1/Users/Login.
   * Role is derived from backend response (typeId: 1 = patient, 2 = doctor, 3 = pharmacist).
   */
  const login = useCallback(
    async (credentials: LoginCredentials): Promise<{ success: boolean; role?: UserRole; error?: string }> => {
      setError(null);
      setIsLoading(true);

      // Strictly clear any previous demo OR prior backend user session/caches before logging in
      TokenStorage.clear();
      setStoredAppMode("backend");
      purgeAllDemoSessionData();
      purgeUserSpecificCaches();
      setToken(null);
      setUserId(null);
      setUserName(null);
      setUserNameAr(null);
      setUserRole(null);
      setProfileImageUrl(null);
      setIsProfileCompleted(null);
      setIsAuthenticated(false);
      setIsTokenVerified(false);
      setMode("backend");
      setIsDevPreview(false);
      try {
        const response = await AuthService.login(credentials);

        if (response.success && response.token) {
          TokenStorage.set(response.token);
          RefreshTokenStorage.set(response.refreshToken ?? null);
          setToken(response.token);
          setProfileImageUrl(response.profileImageUrl ?? null);
          setIsProfileCompleted(
            typeof response.isProfileCompleted === "boolean"
              ? response.isProfileCompleted
              : null
          );
          setIsAuthenticated(true);
          setIsTokenVerified(true);
          setMode("backend");
          setStatus("authenticated-verified");

          // Extract role confirmed by backend
          const confirmedRole = response.role || null;
          setUserRole(confirmedRole);

          try {
            window.localStorage.removeItem(AUTH_ROLE_KEY);
            window.localStorage.removeItem(AUTH_USER_ID_KEY);
            window.localStorage.removeItem(AUTH_USER_NAME_KEY);
            window.localStorage.removeItem(AUTH_USER_NAME_AR_KEY);
            if (confirmedRole) {
              window.sessionStorage.setItem(AUTH_ROLE_KEY, confirmedRole);
            } else {
              window.sessionStorage.removeItem(AUTH_ROLE_KEY);
            }
          } catch {}

          if (response.user?.id) {
            setUserId(response.user.id);
            try {
              window.sessionStorage.setItem(AUTH_USER_ID_KEY, response.user.id);
            } catch {}
          }

          const resolvedName =
            response.user?.nameEn ||
            response.user?.nameAr ||
            response.user?.userName ||
            null;
          const resolvedNameAr = response.user?.nameAr || null;
          if (resolvedName) {
            setUserName(resolvedName);
            try {
              window.sessionStorage.setItem(AUTH_USER_NAME_KEY, resolvedName);
            } catch {}
          }
          if (resolvedNameAr) {
            setUserNameAr(resolvedNameAr);
            try {
              window.sessionStorage.setItem(AUTH_USER_NAME_AR_KEY, resolvedNameAr);
            } catch {}
          } else {
            setUserNameAr(null);
            try {
              window.sessionStorage.removeItem(AUTH_USER_NAME_AR_KEY);
            } catch {}
          }

          setIsLoading(false);
          return { success: true, role: confirmedRole || undefined };
        }

        const errorMessage =
          response.error || getDictionary(getStoredLanguage()).common.errors.authenticationFailed;
        setError(errorMessage);
        setStatus("auth-error");
        setIsLoading(false);
        return { success: false, error: errorMessage };
      } catch (err) {
        const message = err instanceof Error ? err.message : "An unexpected error occurred during login.";
        setError(message);
        setStatus("auth-error");
        setIsLoading(false);
        return { success: false, error: message };
      }
    },
    []
  );

  /**
   * Logout Action
   * Clears all auth tokens, demo sessions, and per-user caches; resets mode strictly to "backend"
   * and navigates cleanly to "/" (Home Page) by default without stalling on guarded routes.
   */
  const logout = useCallback((redirectPath: string | null = "/") => {
    setIsLoggingOut(true);
    const hasLiveSession = !isDemo && Boolean(TokenStorage.get() || RefreshTokenStorage.get());
    const finish = () => {
      TokenStorage.clear();
      setStoredAppMode("backend");
      purgeAllDemoSessionData();
      purgeUserSpecificCaches();
      broadcastAuthLogout();
      try {
        window.sessionStorage.removeItem(AUTH_USER_NAME_AR_KEY);
        window.localStorage.removeItem(AUTH_USER_NAME_AR_KEY);
      } catch {}
      setToken(null);
      setUserId(null);
      setUserName(null);
      setUserNameAr(null);
      setUserRole(null);
      setProfileImageUrl(null);
      setIsProfileCompleted(null);
      setIsAuthenticated(false);
      setIsTokenVerified(false);
      setMode("backend");
      setIsDevPreview(false);
      setStatus("unauthenticated");
      setError(null);

      if (redirectPath !== null && typeof window !== "undefined") {
        window.location.replace(redirectPath);
      } else {
        setIsLoggingOut(false);
      }
    };
    if (hasLiveSession) {
      AuthService.logout(false).finally(finish);
    } else {
      finish();
    }
  }, [isDemo]);

  const getDashboardPath = useCallback(() => {
    return getDashboardPathForRole(userRole);
  }, [userRole]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      userId,
      userName,
      userNameAr,
      userRole,
      profileImageUrl,
      isProfileCompleted,
      isAuthenticated,
      isTokenVerified,
      isLoading,
      isLoggingOut,
      status,
      error,
      mode,
      authMode,
      isDemo,
      isDevPreview,
      login,
      loginDemo,
      enterDevPreview,
      enterBackendMode,
      logout,
      clearError,
      setVerified,
      getDashboardPath,
    }),
    [
      token,
      userId,
      userName,
      userNameAr,
      userRole,
      profileImageUrl,
      isProfileCompleted,
      isAuthenticated,
      isTokenVerified,
      isLoading,
      isLoggingOut,
      status,
      error,
      mode,
      authMode,
      isDemo,
      isDevPreview,
      login,
      loginDemo,
      enterDevPreview,
      enterBackendMode,
      logout,
      clearError,
      setVerified,
      getDashboardPath,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
