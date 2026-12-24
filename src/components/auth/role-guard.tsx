"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, UserRole, getDashboardPathForRole } from "@/lib/auth/auth-context";
import { DemoModeBanner } from "@/components/demo/DemoModeBanner";
import { useLanguage } from "@/lib/i18n/language-context";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const router = useRouter();
  const { isAuthenticated, userRole, isLoading, isLoggingOut, status, mode, isDevPreview } = useAuth();
  const { dict } = useLanguage();

  // TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX
  const isActiveDevPreview =
    process.env.NODE_ENV === "development" &&
    mode === "demo" &&
    isDevPreview &&
    Boolean(userRole);
  const canAccessWorkspace = isAuthenticated || isActiveDevPreview;

  useEffect(() => {
    if (isLoading || isLoggingOut || status === "initializing") return;

    // 1. Unauthenticated users cannot access protected dashboards (unless local dev preview)
    if (!canAccessWorkspace) {
      router.replace("/");
      return;
    }

    // 2. Role-specific protection: redirect if user role is missing or does not match allowed roles
    if (!userRole || !allowedRoles.includes(userRole)) {
      const targetDashboard = userRole ? getDashboardPathForRole(userRole) : "/";
      router.replace(targetDashboard);
    }
  }, [canAccessWorkspace, userRole, isLoading, isLoggingOut, status, allowedRoles, router]);

  if (isLoggingOut) {
    return (
      <div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] flex flex-col items-center justify-center p-6">
        <div className="w-10 h-10 border-4 border-[#078BDE]/20 border-t-[#078BDE] rounded-full animate-spin mb-3" />
        <p className="text-sm font-medium text-[#41474F] dark:text-[#bacfd7] font-sans">
          {dict.common.authGuard.signingOut}
        </p>
      </div>
    );
  }

  // Loading state matching PulseID UI system
  if (isLoading || status === "initializing") {
    return (
      <div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] flex flex-col items-center justify-center p-6">
        <div className="w-12 h-12 border-4 border-[#078BDE]/20 border-t-[#078BDE] rounded-full animate-spin mb-4" />
        <p className="text-sm font-medium text-[#41474F] dark:text-[#bacfd7] font-sans">
          {dict.common.authGuard.verifyingCredentials}
        </p>
      </div>
    );
  }

  // If unauthenticated or role mismatch while redirect is in flight
  if (!canAccessWorkspace || !userRole || !allowedRoles.includes(userRole)) {
    return (
      <div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full bg-white dark:bg-[#3f4042] rounded-2xl p-6 border border-slate-200 dark:border-[#292b2f] shadow-sm text-center">
          <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-300 flex items-center justify-center mx-auto mb-3 text-xl font-bold">
            !
          </div>
          <h2 className="text-lg font-bold text-[#02307D] dark:text-[#fbfeff] mb-1 font-heading">
            {dict.common.authGuard.accessAuthorization}
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#bacfd7] mb-4">
            {dict.common.authGuard.redirectingPortal}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {mode === "demo" && <DemoModeBanner />}
      {children}
    </>
  );
}
