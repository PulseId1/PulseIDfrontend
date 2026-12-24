"use client";

import React from "react";
import { UIPatientProfile } from "@/lib/api/patient-types";
import { PatientInfoCard } from "./patient-info-card";
import { mapProfileToPatientIdentity } from "../utils/patient-mappers";
import { useLanguage } from "@/lib/i18n/language-context";

export interface PatientProfileBannerProps {
  readonly showVerifiedBadge?: boolean;
  readonly profile?: UIPatientProfile | null;
  readonly isDemoPreview?: boolean;
  readonly syncText?: string;
  readonly lastSyncedAt?: Date | string | null;
  readonly onSync?: () => Promise<void> | void;
  readonly isSyncing?: boolean;
  readonly syncError?: string | null;
  readonly className?: string;
}

/**
 * Adapter component preserving 100% backwards compatibility for existing imports.
 * Delegates directly to the single authoritative PatientInfoCard.
 */
export function PatientProfileBanner({
  showVerifiedBadge = false,
  profile,
  isDemoPreview = false,
  syncText,
  lastSyncedAt,
  onSync,
  isSyncing,
  syncError,
  className,
}: PatientProfileBannerProps) {
  const { language } = useLanguage();
  const patient = mapProfileToPatientIdentity(profile, isDemoPreview, language);

  return (
    <PatientInfoCard
      patient={patient}
      variant={showVerifiedBadge ? "profile" : "general"}
      isDemoPreview={isDemoPreview}
      syncText={syncText}
      lastSyncedAt={lastSyncedAt}
      onSync={onSync}
      isSyncing={isSyncing}
      syncError={syncError}
      className={className}
      nodeId={showVerifiedBadge ? "299:6584" : "299:1910"}
    />
  );
}
