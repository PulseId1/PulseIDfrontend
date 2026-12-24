import { UIPatientProfile } from "@/lib/api/patient-types";
import { PatientIdentity } from "../types/patient-card-types";
import { getLocalizedName } from "@/lib/i18n/formatters";
import type { Language } from "@/lib/i18n/types";

export const BLOOD_TYPE_LABELS: Readonly<Record<number, string>> = {
  1: "Blood O+",
  2: "Blood O-",
  3: "Blood A+",
  4: "Blood A-",
  5: "Blood B+",
  6: "Blood B-",
  7: "Blood AB+",
  8: "Blood AB-",
};

/**
 * Computes initials from a display name (e.g. "Ahmed Hassan" -> "AH").
 */
export function getInitials(name?: string | null): string {
  if (!name || !name.trim()) return "PI";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/**
 * Calculates human-readable age text (e.g. "Adult • 34 Yrs").
 */
export function calculateAgeText(birthDate?: string | null): string {
  if (!birthDate) return "";
  const birth = new Date(birthDate);
  if (isNaN(birth.getTime())) return "";
  const now = new Date();
  let years = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
    years--;
  }
  if (years <= 0 || years > 130) return "";
  return years >= 18 ? `Adult • ${years} Yrs` : `Minor • ${years} Yrs`;
}

/**
 * Resolves a blood type string from a numeric ID or explicit string.
 */
export function resolveBloodTypeLabel(
  bloodTypeId?: number | null,
  bloodTypeStr?: string | null,
  isDemo = false
): string {
  if (isDemo) {
    if (bloodTypeId && BLOOD_TYPE_LABELS[bloodTypeId]) {
      return BLOOD_TYPE_LABELS[bloodTypeId];
    }
    if (bloodTypeStr && bloodTypeStr.trim()) {
      return bloodTypeStr.startsWith("Blood") ? bloodTypeStr : `Blood ${bloodTypeStr}`;
    }
    return "Blood O+";
  }
  if (bloodTypeStr && bloodTypeStr.trim()) {
    return bloodTypeStr.trim();
  }
  if (bloodTypeId && bloodTypeId > 0) {
    return `#${bloodTypeId}`;
  }
  return "Not recorded";
}

function resolveAvatarUrl(
  profileImageName?: string | null,
  isDemo = false,
  profileImageUrl?: string | null
): string {
  const directUrl = profileImageUrl?.trim();
  if (directUrl && (directUrl.startsWith("https://") || directUrl.startsWith("http://") || directUrl.startsWith("data:image/") || directUrl.startsWith("/"))) {
    return directUrl;
  }
  const trimmed = profileImageName?.trim();
  if (trimmed) {
    if (trimmed.startsWith("data:image/")) {
      return trimmed;
    }
    // Recover valid URL when backend returns double-prefixed paths
    // (e.g. "https://.../ProfileImage/https://.../ProfileImage/<id>.png")
    const lastProtoIdx = Math.max(
      trimmed.lastIndexOf("https://"),
      trimmed.lastIndexOf("http://")
    );
    if (lastProtoIdx >= 0) {
      const extracted = trimmed.slice(lastProtoIdx);
      if (extracted && !extracted.endsWith("/ProfileImage/")) {
        return extracted;
      }
    }
    if (trimmed.startsWith("/")) {
      return trimmed;
    }
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
    if (baseUrl) {
      return `${baseUrl}/ProfileImage/${encodeURIComponent(trimmed)}`;
    }
  }
  return isDemo ? "/assets/figma/avatars/patient-ahmed-hassan.png" : "";
}

/**
 * Maps a raw UIPatientProfile into a clean, normalized PatientIdentity model.
 */
export function mapProfileToPatientIdentity(
  profile?: UIPatientProfile | null,
  isDemo = false,
  language: Language = "en"
): PatientIdentity {
  const defaultId = isDemo ? "PID-8924-EGY" : "Unassigned";
  const resolvedBloodName = getLocalizedName(
    {
      nameEn: profile?.bloodTypeNameEn,
      nameAr: profile?.bloodTypeNameAr,
    },
    language,
    ""
  );

  return {
    id: profile?.id || defaultId,
    name: getLocalizedName(
      {
        nameEn: profile?.nameEn || profile?.userName,
        nameAr: profile?.nameAr,
      },
      language,
      isDemo ? "Ahmed Hassan" : ""
    ),
    birthDate: profile?.birthDate || (isDemo ? "1992-09-14" : null),
    bloodType: resolveBloodTypeLabel(profile?.bloodTypeId, resolvedBloodName, isDemo),
    bloodTypeId: profile?.bloodTypeId ?? (isDemo ? 1 : 0),
    avatarUrl: resolveAvatarUrl(profile?.profileImageName, isDemo, profile?.profileImageUrl),
    isVerified: Boolean(isDemo || profile?.id),
  };
}

/**
 * Determines profile completion strictly from loaded backend Patient/getById data.
 */
export function isPatientHealthProfileIncomplete(profile?: UIPatientProfile | null): boolean {
  if (!profile) return true;
  if (profile.isProfileCompleted === true) return false;
  const hasDob = Boolean(profile.birthDate && profile.birthDate.trim().length > 0);
  const hasBloodType = typeof profile.bloodTypeId === "number" && profile.bloodTypeId > 0;
  return !hasDob || !hasBloodType;
}
