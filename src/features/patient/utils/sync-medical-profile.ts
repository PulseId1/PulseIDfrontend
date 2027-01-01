import {
  PastMedicalHistoryDTO,
  UIPatientProfile,
  UserAddUpdateDTO,
} from "@/lib/api/types";
import { MedicalService } from "@/lib/api/medical-service";
import { PatientService } from "@/lib/api/patient-service";
import { DemoService } from "@/lib/demo/demo-service";

export interface MedicalCollectionBaseline {
  allergyIds: number[];
  chronicIds: number[];
  medicationIds: number[];
  pastMedicalHistory: PastMedicalHistoryDTO[];
}

export interface SyncMedicalInfoInput {
  isDemo: boolean;
  patientId: string;
  profile: UIPatientProfile;
  medicalHistoryText: string;
  baseline: MedicalCollectionBaseline;
}

export interface SyncMedicalInfoResult {
  success: boolean;
  errors: string[];
  updatedProfile?: UIPatientProfile;
  updatedPastMedicalHistory?: PastMedicalHistoryDTO[];
}

async function syncSimpleNamedCollection<T extends { id?: number; name?: string | null }>(
  currentItems: T[],
  baselineIds: number[],
  createFn: (name: string) => Promise<unknown>,
  deleteFn: (id: number) => Promise<boolean>,
  label: string,
  errors: string[]
) {
  const existingIds = new Set(
    currentItems
      .map((item) => item.id)
      .filter((id): id is number => typeof id === "number" && id > 0)
  );

  for (const oldId of baselineIds) {
    if (!existingIds.has(oldId)) {
      try {
        const ok = await deleteFn(oldId);
        if (!ok) {
          errors.push(`Failed to remove ${label} record #${oldId}.`);
        }
      } catch (err) {
        errors.push(
          err instanceof Error
            ? err.message
            : `Failed to remove ${label} record #${oldId}.`
        );
      }
    }
  }

  for (const item of currentItems) {
    const trimmed = item.name?.trim();
    if (!trimmed) continue;
    const isNew = typeof item.id !== "number" || item.id <= 0;
    if (isNew) {
      try {
        await createFn(trimmed);
      } catch (err) {
        errors.push(
          err instanceof Error ? err.message : `Failed to save ${label} "${trimmed}".`
        );
      }
    }
  }
}

/**
 * Synchronizes patient demographic/clinical scalars via Patient/Update and
 * persists AllergyMenu, ChronicDiseases, CurrentMedications, and MedicalHistory
 * through their dedicated CRUD endpoints, then refreshes state from backend.
 */
export async function syncPatientMedicalInfo({
  isDemo,
  patientId,
  profile,
  medicalHistoryText,
  baseline,
}: SyncMedicalInfoInput): Promise<SyncMedicalInfoResult> {
  const normalizedBirthDate = profile.birthDate
    ? profile.birthDate.includes("T")
      ? profile.birthDate
      : `${profile.birthDate}T00:00:00.000Z`
    : profile.birthDate;

  const historyLines = medicalHistoryText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (isDemo) {
    const demoPayload: UIPatientProfile = {
      ...profile,
      birthDate: normalizedBirthDate,
      pastMedicalHistory: historyLines.map((line, idx) => ({
        id: idx + 1,
        name: line,
        date: new Date().toISOString().split("T")[0],
      })),
    };
    const updated = DemoService.updatePatientProfile(demoPayload);
    return {
      success: true,
      errors: [],
      updatedProfile: updated,
      updatedPastMedicalHistory: [],
    };
  }

  const resolvedPatientId = (patientId || profile.id || "").trim();
  if (!resolvedPatientId) {
    return {
      success: false,
      errors: ["Authenticated patient ID is required to save health information."],
    };
  }

  const errors: string[] = [];
  const nowIso = new Date().toISOString();

  // 1. Update scalar UserAddUpdateDTO properties on Patient/Update
  const scalarPayload: UserAddUpdateDTO = {
    id: resolvedPatientId,
    nameAr: profile.nameAr,
    nameEn: profile.nameEn,
    birthDate: normalizedBirthDate,
    genderTypeId: profile.genderTypeId,
    typeId: profile.typeId ?? 1,
    email: profile.email,
    nationalId: profile.nationalId,
    address: profile.address,
    phone: profile.phone,
    bloodTypeId:
      typeof profile.bloodTypeId === "number" && profile.bloodTypeId > 0
        ? profile.bloodTypeId
        : undefined,
    userName: profile.userName,
    password: profile.password,
    profileImageName: profile.profileImageName,
    countryId: profile.countryId,
    cityId: profile.cityId,
    stateId: profile.stateId,
  };

  try {
    await PatientService.updatePatientProfile(scalarPayload);
  } catch (err) {
    errors.push(
      err instanceof Error ? err.message : "Failed to update patient profile details."
    );
  }

  // 2. Sync Allergies -> /api/v1/AllergyMenu/{Create,delete}
  await syncSimpleNamedCollection(
    profile.allergyMenu || [],
    baseline.allergyIds,
    (name) => MedicalService.createAllergy({ name, patientId: resolvedPatientId, date: nowIso }),
    (id) => MedicalService.deleteAllergy(id),
    "allergy",
    errors
  );

  // 3. Sync Chronic Conditions -> /api/v1/ChronicDiseases/{Create,delete}
  await syncSimpleNamedCollection(
    profile.chronicDiseases || [],
    baseline.chronicIds,
    (name) =>
      MedicalService.createChronicDisease({ name, patientId: resolvedPatientId, date: nowIso }),
    (id) => MedicalService.deleteChronicDisease(id),
    "chronic condition",
    errors
  );

  // 4. Sync Current Medications -> /api/v1/CurrentMedications/{Create,delete}
  await syncSimpleNamedCollection(
    profile.currentMedications || [],
    baseline.medicationIds,
    (name) =>
      MedicalService.createCurrentMedication({
        name,
        patientId: resolvedPatientId,
        date: nowIso,
      }),
    (id) => MedicalService.deleteCurrentMedication(id),
    "medication",
    errors
  );

  // 5. Sync Previous Medical History -> /api/v1/PastMedicalHistory/{Create,Update,delete}
  //    (Patients are authorized for PastMedicalHistory; MedicalHistory/Create returns 403 for typeId 1.)
  const initialHistory = baseline.pastMedicalHistory || [];
  const sharedCount = Math.min(historyLines.length, initialHistory.length);

  for (let i = 0; i < sharedCount; i++) {
    const existing = initialHistory[i];
    const nextLine = historyLines[i];
    const prevName = (existing.name || existing.notes || "").trim();
    if (prevName !== nextLine && typeof existing.id === "number" && existing.id > 0) {
      try {
        await MedicalService.updatePastMedicalHistory({
          id: existing.id,
          patientId: resolvedPatientId,
          name: nextLine,
          clinicalStatus: existing.clinicalStatus || "Resolved",
          notes: existing.notes || undefined,
          date: existing.date || nowIso,
        });
      } catch (err) {
        errors.push(
          err instanceof Error
            ? err.message
            : `Failed to update medical history item #${existing.id}.`
        );
      }
    }
  }

  for (let i = initialHistory.length; i < historyLines.length; i++) {
    const nextLine = historyLines[i];
    try {
      await MedicalService.createPastMedicalHistory({
        patientId: resolvedPatientId,
        name: nextLine,
        clinicalStatus: "Resolved",
        date: nowIso,
      });
    } catch (err) {
      errors.push(
        err instanceof Error
          ? err.message
          : `Failed to save medical history "${nextLine}".`
      );
    }
  }

  for (let i = historyLines.length; i < initialHistory.length; i++) {
    const removed = initialHistory[i];
    if (typeof removed.id === "number" && removed.id > 0) {
      try {
        const ok = await MedicalService.deletePastMedicalHistory(removed.id);
        if (!ok) {
          errors.push(`Failed to remove medical history item #${removed.id}.`);
        }
      } catch (err) {
        errors.push(
          err instanceof Error
            ? err.message
            : `Failed to remove medical history item #${removed.id}.`
        );
      }
    }
  }

  // 6. Reload fresh state from backend so callers never show stale or fake data
  let reloadedProfile: UIPatientProfile | undefined;
  let reloadedHistory: PastMedicalHistoryDTO[] = [];
  try {
    const [freshProfile, historyRes] = await Promise.all([
      PatientService.getPatientProfile(resolvedPatientId),
      MedicalService.getPastMedicalHistory(resolvedPatientId, 1, 50).catch(() => ({
        result: [],
        pageNumber: 1,
        pageSize: 50,
        totalCount: 0,
      })),
    ]);
    reloadedHistory = historyRes.result || freshProfile.pastMedicalHistory || [];
    reloadedProfile = {
      ...freshProfile,
      pastMedicalHistory: reloadedHistory,
    };
  } catch (err) {
    errors.push(
      err instanceof Error ? err.message : "Failed to refresh patient profile from server."
    );
  }

  return {
    success: errors.length === 0,
    errors,
    updatedProfile: reloadedProfile,
    updatedPastMedicalHistory: reloadedHistory,
  };
}
