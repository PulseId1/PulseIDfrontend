/**
 * PulseID User & Clinician Name Resolver
 *
 * Resolves real human names (EN/AR) and clinician metadata for `doctorId`,
 * `pharmacistId`, and `patientId` references returned on list DTOs that omit
 * embedded display names (e.g. `PrescriptionDTO`, `RequestsDTO`, `OTCDTO`).
 *
 * Operational rules:
 * - Uses in-memory cache + in-flight request deduplication so multiple cards
 *   referencing the same clinician/patient trigger at most 1 network call.
 * - Never fabricates names in Live Mode: resolves against real backend endpoints
 *   (`/api/v1/Doctor/getById`, `/api/v1/Doctor/GetAll`, `/api/v1/Patient/getById`,
 *   `/api/v1/Pharmacy/PatientSummary`) and rejects raw UUIDs/ID strings.
 */

import { apiClient, isDemoModeActive } from "./client";
import { DoctorService } from "./doctor-service";
import { PharmacistService } from "./pharmacist-service";
import { PharmacyService } from "./pharmacy-service";
import type { UserAddUpdateDTO, UserAddUpdateDoctorDTO } from "./types";

export interface ResolvedClinicianInfo {
  id: string;
  nameEn?: string;
  nameAr?: string;
  typeId?: number;
  specialization?: string;
  clinicHospital?: string;
  pharmacyName?: string;
  avatarUrl?: string;
}

export interface ResolvedPatientInfo {
  id: string;
  nameEn?: string;
  nameAr?: string;
  avatarUrl?: string;
}

interface CacheEntry<T> {
  value: T | null;
  expiresAt: number;
}

const POSITIVE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const NEGATIVE_TTL_MS = 30 * 1000; // 30 seconds

const clinicianCache = new Map<string, CacheEntry<ResolvedClinicianInfo>>();
const clinicianInFlight = new Map<string, Promise<ResolvedClinicianInfo | null>>();
let clinicianDirectoryPromise: Promise<void> | null = null;
let clinicianDirectoryLoadedAt = 0;

const patientCache = new Map<string, CacheEntry<ResolvedPatientInfo>>();
const patientInFlight = new Map<string, Promise<ResolvedPatientInfo | null>>();

const UUID_LIKE_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RAW_ID_LABEL_RE =
  /^(?:doctor|dr\.?|patient|pharmacist|د\.?|دكتور|المريض|مريض|الصيدلي|صيدلي)\s*#?\s*[0-9a-f]{6,}(?:-[0-9a-f-]{4,})?$/i;

/**
 * Returns true when a candidate display string is actually a raw UUID or
 * truncated ID label (e.g. `52862850-...` or `Doctor #52862850`).
 */
export function isRawIdentifier(value?: string | null): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (UUID_LIKE_RE.test(trimmed)) return true;
  if (RAW_ID_LABEL_RE.test(trimmed)) return true;
  return false;
}

function cleanHumanName(value?: string | null): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed === "—" || trimmed === "-" || isRawIdentifier(trimmed)) {
    return undefined;
  }
  return trimmed;
}

function normalizeLookupId(id?: string | null): string | null {
  if (typeof id !== "string") return null;
  const trimmed = id.trim();
  if (!trimmed || trimmed === "—" || trimmed === "-" || trimmed === "unknown-user") {
    return null;
  }
  return trimmed;
}

function storeClinicianFromDto(dto: Partial<UserAddUpdateDoctorDTO> | null | undefined): ResolvedClinicianInfo | null {
  if (!dto) return null;
  const nameEn = cleanHumanName(dto.nameEn);
  const nameAr = cleanHumanName(dto.nameAr);
  if (!nameEn && !nameAr) return null;

  const primaryId = normalizeLookupId(dto.id) || normalizeLookupId(dto.userId);
  if (!primaryId) return null;

  const info: ResolvedClinicianInfo = {
    id: primaryId,
    nameEn,
    nameAr,
    typeId: typeof dto.typeId === "number" ? dto.typeId : undefined,
    specialization: dto.specialization?.trim() || undefined,
    clinicHospital: dto.clinic_Hospital?.trim() || undefined,
    pharmacyName: dto.pharmacyName?.trim() || undefined,
    avatarUrl: dto.profileImageUrl?.trim() || undefined,
  };

  const entry: CacheEntry<ResolvedClinicianInfo> = {
    value: info,
    expiresAt: Date.now() + POSITIVE_TTL_MS,
  };

  if (dto.id?.trim()) {
    clinicianCache.set(dto.id.trim().toLowerCase(), entry);
  }
  if (dto.userId?.trim()) {
    clinicianCache.set(dto.userId.trim().toLowerCase(), entry);
  }

  return info;
}

async function ensureClinicianDirectoryLoaded(): Promise<void> {
  if (Date.now() - clinicianDirectoryLoadedAt < POSITIVE_TTL_MS) {
    return;
  }
  if (clinicianDirectoryPromise) {
    return clinicianDirectoryPromise;
  }

  clinicianDirectoryPromise = (async () => {
    try {
      const [doctors, pharmacists] = await Promise.allSettled([
        DoctorService.getAllDoctors(1, 100),
        PharmacistService.getAll(1, 100),
      ]);
      if (doctors.status === "fulfilled") {
        doctors.value.forEach((doc) => {
          storeClinicianFromDto(doc);
        });
      }
      if (pharmacists.status === "fulfilled") {
        pharmacists.value.forEach((pharm) => {
          storeClinicianFromDto(pharm);
        });
      }
      clinicianDirectoryLoadedAt = Date.now();
    } finally {
      clinicianDirectoryPromise = null;
    }
  })();

  return clinicianDirectoryPromise;
}

/**
 * Resolves a single Doctor (`typeId=2`) or Pharmacist (`typeId=3`) profile by ID.
 */
export async function resolveClinicianProfile(
  rawId?: string | null
): Promise<ResolvedClinicianInfo | null> {
  const id = normalizeLookupId(rawId);
  if (!id || isDemoModeActive()) return null;

  const key = id.toLowerCase();
  const now = Date.now();
  const cached = clinicianCache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const inflight = clinicianInFlight.get(key);
  if (inflight) {
    return inflight;
  }

  const promise = (async (): Promise<ResolvedClinicianInfo | null> => {
    try {
      try {
        const direct = await DoctorService.getDoctorById(id);
        const stored = storeClinicianFromDto(direct);
        if (stored) {
          clinicianCache.set(key, {
            value: stored,
            expiresAt: Date.now() + POSITIVE_TTL_MS,
          });
          return stored;
        }
      } catch {
        // Fall through to directory preload if getById returned 403/404
      }

      await ensureClinicianDirectoryLoaded();
      const fromDir = clinicianCache.get(key);
      if (fromDir && fromDir.value) {
        return fromDir.value;
      }

      clinicianCache.set(key, {
        value: null,
        expiresAt: Date.now() + NEGATIVE_TTL_MS,
      });
      return null;
    } finally {
      clinicianInFlight.delete(key);
    }
  })();

  clinicianInFlight.set(key, promise);
  return promise;
}

/**
 * Batch-resolves unique clinician IDs in parallel and returns a lowercase-ID map.
 */
export async function resolveClinicianMap(
  ids: Iterable<string | null | undefined>
): Promise<Record<string, ResolvedClinicianInfo>> {
  const uniqueIds = Array.from(
    new Set(
      Array.from(ids)
        .map((id) => normalizeLookupId(id))
        .filter((id): id is string => Boolean(id))
    )
  );

  if (uniqueIds.length === 0 || isDemoModeActive()) {
    return {};
  }

  const results = await Promise.allSettled(
    uniqueIds.map(async (id) => ({
      key: id.toLowerCase(),
      info: await resolveClinicianProfile(id),
    }))
  );

  const map: Record<string, ResolvedClinicianInfo> = {};
  for (const res of results) {
    if (res.status === "fulfilled" && res.value.info) {
      map[res.value.key] = res.value.info;
    }
  }
  return map;
}

/**
 * Formats a resolved clinician's localized display name, adding a single
 * `"Dr. "` / `"د. "` prefix for physicians when not already present.
 */
export function formatClinicianDisplayName(
  info: ResolvedClinicianInfo | null | undefined,
  language: "en" | "ar",
  options?: {
    inlineNameEn?: string | null;
    inlineNameAr?: string | null;
    roleHint?: "doctor" | "pharmacist";
    includeSpecialty?: boolean;
    fallbackLabel?: string;
  }
): string | undefined {
  const inlineEn = cleanHumanName(options?.inlineNameEn);
  const inlineAr = cleanHumanName(options?.inlineNameAr);
  const resolvedEn = inlineEn || cleanHumanName(info?.nameEn);
  const resolvedAr = inlineAr || cleanHumanName(info?.nameAr);

  const baseName =
    language === "ar"
      ? resolvedAr || resolvedEn
      : resolvedEn || resolvedAr;

  if (!baseName) {
    return options?.fallbackLabel;
  }

  const isDoctor =
    options?.roleHint === "doctor" ||
    (options?.roleHint !== "pharmacist" && info?.typeId === 2);

  let formatted = baseName;
  if (isDoctor) {
    if (language === "ar") {
      if (!/^(?:د\.|دكتور|طبيب)\s*/i.test(formatted)) {
        formatted = `د. ${formatted}`;
      }
    } else if (!/^(?:dr\.?|doctor)\s+/i.test(formatted)) {
      formatted = `Dr. ${formatted}`;
    }
  }

  if (options?.includeSpecialty && info?.specialization) {
    formatted = `${formatted} · ${info.specialization}`;
  }

  return formatted;
}

/**
 * Resolves a single Patient (`typeId=1`) display profile by ID.
 */
export async function resolvePatientProfile(
  rawId?: string | null,
  options?: { preferPharmacySummary?: boolean }
): Promise<ResolvedPatientInfo | null> {
  const id = normalizeLookupId(rawId);
  if (!id || isDemoModeActive()) return null;

  const key = id.toLowerCase();
  const now = Date.now();
  const cached = patientCache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const inflight = patientInFlight.get(key);
  if (inflight) {
    return inflight;
  }

  const fetchViaPatientEndpoint = async (): Promise<ResolvedPatientInfo | null> => {
    try {
      const res = await apiClient.get<UserAddUpdateDTO>(
        `/api/v1/Patient/getById?Id=${encodeURIComponent(id)}`
      );
      const dto = res.data;
      const nameEn = cleanHumanName(dto?.nameEn);
      const nameAr = cleanHumanName(dto?.nameAr);
      if (!nameEn && !nameAr) return null;
      return {
        id: dto?.id?.trim() || id,
        nameEn,
        nameAr,
        avatarUrl: dto?.profileImageUrl?.trim() || undefined,
      };
    } catch {
      return null;
    }
  };

  const fetchViaPharmacySummary = async (): Promise<ResolvedPatientInfo | null> => {
    try {
      const summary = await PharmacyService.getPatientSummary(id);
      const nameEn = cleanHumanName(summary?.nameEn);
      const nameAr = cleanHumanName(summary?.nameAr);
      if (!nameEn && !nameAr) return null;
      return {
        id: summary?.patientId?.trim() || id,
        nameEn,
        nameAr,
      };
    } catch {
      return null;
    }
  };

  const promise = (async (): Promise<ResolvedPatientInfo | null> => {
    try {
      const primary = options?.preferPharmacySummary
        ? await fetchViaPharmacySummary()
        : await fetchViaPatientEndpoint();
      const resolved =
        primary ||
        (options?.preferPharmacySummary
          ? await fetchViaPatientEndpoint()
          : await fetchViaPharmacySummary());

      if (resolved) {
        patientCache.set(key, {
          value: resolved,
          expiresAt: Date.now() + POSITIVE_TTL_MS,
        });
        return resolved;
      }

      patientCache.set(key, {
        value: null,
        expiresAt: Date.now() + NEGATIVE_TTL_MS,
      });
      return null;
    } finally {
      patientInFlight.delete(key);
    }
  })();

  patientInFlight.set(key, promise);
  return promise;
}

/**
 * Batch-resolves unique patient IDs in parallel and returns a lowercase-ID map.
 */
export async function resolvePatientMap(
  ids: Iterable<string | null | undefined>,
  options?: { preferPharmacySummary?: boolean }
): Promise<Record<string, ResolvedPatientInfo>> {
  const uniqueIds = Array.from(
    new Set(
      Array.from(ids)
        .map((id) => normalizeLookupId(id))
        .filter((id): id is string => Boolean(id))
    )
  );

  if (uniqueIds.length === 0 || isDemoModeActive()) {
    return {};
  }

  const results = await Promise.allSettled(
    uniqueIds.map(async (id) => ({
      key: id.toLowerCase(),
      info: await resolvePatientProfile(id, options),
    }))
  );

  const map: Record<string, ResolvedPatientInfo> = {};
  for (const res of results) {
    if (res.status === "fulfilled" && res.value.info) {
      map[res.value.key] = res.value.info;
    }
  }
  return map;
}

/**
 * Formats a resolved patient's localized display name without leaking raw UUIDs.
 */
export function formatPatientDisplayName(
  info: ResolvedPatientInfo | null | undefined,
  language: "en" | "ar",
  options?: {
    inlineNameEn?: string | null;
    inlineNameAr?: string | null;
    fallbackLabel?: string;
  }
): string {
  const inlineEn = cleanHumanName(options?.inlineNameEn);
  const inlineAr = cleanHumanName(options?.inlineNameAr);
  const resolvedEn = inlineEn || cleanHumanName(info?.nameEn);
  const resolvedAr = inlineAr || cleanHumanName(info?.nameAr);

  const baseName =
    language === "ar"
      ? resolvedAr || resolvedEn
      : resolvedEn || resolvedAr;

  return (
    baseName ||
    options?.fallbackLabel ||
    (language === "ar" ? "مريض مسجل" : "Registered Patient")
  );
}

/**
 * Clears cached user/clinician display names (e.g. during tests or session reset).
 */
export function clearResolvedNameCache(): void {
  clinicianCache.clear();
  clinicianInFlight.clear();
  clinicianDirectoryLoadedAt = 0;
  patientCache.clear();
  patientInFlight.clear();
}
