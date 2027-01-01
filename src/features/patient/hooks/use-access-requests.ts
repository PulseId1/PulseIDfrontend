"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { AccessRequestItem, AccessRequestPermission, UIPatientProfile } from "@/lib/api/types";
import { PatientService, EMPTY_PATIENT_PROFILE } from "@/lib/api/patient-service";
import { RequestsService } from "@/lib/api/requests-service";
import {
  type ResolvedClinicianInfo,
  formatClinicianDisplayName,
  resolveClinicianMap,
} from "@/lib/api/user-name-resolver";
import { DemoService } from "@/lib/demo/demo-service";
import { useLanguage } from "@/lib/i18n/language-context";
import {
  formatDate,
  interpolate,
  isMeaningfulText,
} from "@/lib/i18n/formatters";

export type ModalType = "approve" | "reject" | "revoke" | null;

interface RawLiveRequest {
  id?: number | string;
  requestId?: number | string;
  requestCode?: string | null;
  doctorId?: string | null;
  doctorName?: string | null;
  doctorNameEn?: string | null;
  doctorNameAr?: string | null;
  patientName?: string | null;
  patientNameEn?: string | null;
  patientNameAr?: string | null;
  doctorSpecialty?: string | null;
  specialty?: string | null;
  specialization?: string | null;
  hospitalClinic?: string | null;
  hospital?: string | null;
  clinic_Hospital?: string | null;
  avatarUrl?: string | null;
  statusId?: number | null;
  statusName?: string | null;
  statusNameEn?: string | null;
  statusNameAr?: string | null;
  status?: string | null;
  date?: string | null;
  requestedDate?: string | null;
  approvedDate?: string | null;
  decidedAt?: string | null;
  revokedAt?: string | null;
  accessExpires?: string | null;
  permissionLevel?: string | null;
  note?: string | null;
  reasonForAccess?: string | null;
  permissions?: AccessRequestPermission[] | null;
}

function resolveRequestStatus(item: RawLiveRequest): AccessRequestItem["status"] {
  if (item.statusId === 2) return "approved";
  if (item.statusId === 4) return "revoked";
  if (item.statusId === 3) return "rejected";
  if (item.statusId === 1) return "pending";

  const name = (
    item.statusNameEn ||
    item.statusName ||
    item.status ||
    item.statusNameAr ||
    ""
  )
    .trim()
    .toLowerCase();
  if (name === "approved" || name === "active") return "approved";
  if (name === "revoked") return "revoked";
  if (name === "reject" || name === "rejected") return "rejected";
  return "pending";
}

function readNumericCount(
  counts: Record<string, unknown> | null,
  keys: string[]
): number | undefined {
  if (!counts) return undefined;
  for (const key of keys) {
    const val = counts[key];
    if (typeof val === "number" && !Number.isNaN(val)) return val;
  }
  return undefined;
}

export function useAccessRequests() {
  const { isDemo, userId } = useAuth();
  const { language, dict } = useLanguage();
  const [requests, setRequests] = useState<AccessRequestItem[]>([]);
  const [profile, setProfile] = useState<UIPatientProfile>(EMPTY_PATIENT_PROFILE);
  const [statusCountsRaw, setStatusCountsRaw] = useState<Record<string, unknown> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const syncingRef = useRef(false);
  const [selectedRequest, setSelectedRequest] = useState<AccessRequestItem | null>(null);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const resetKey = `${isDemo}:${userId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setActionError(null);
    setSyncError(null);
    setLastSyncedAt(null);
    setSelectedRequest(null);
    setModalType(null);
    setRequests([]);
    setProfile(EMPTY_PATIENT_PROFILE);
    setStatusCountsRaw(null);
  }

  const mapLiveItems = useCallback(
    (
      mergedList: RawLiveRequest[],
      clinicianMap: Record<string, ResolvedClinicianInfo> = {}
    ): AccessRequestItem[] =>
      mergedList.map((item, idx) => {
        const idStr = String(item.id ?? item.requestId ?? idx + 1);
        const status = resolveRequestStatus(item);
        const requestedDateVal = item.requestedDate || item.date || "";
        const permissions: AccessRequestPermission[] =
          Array.isArray(item.permissions) && item.permissions.length > 0
            ? item.permissions
            : [
                {
                  category: dict.patient.messages["Medical Records"],
                  details: dict.patient.messages["Clinical Record"],
                  recordsCount: 1,
                },
              ];

        const normalizedDoctorId =
          typeof item.doctorId === "string" && item.doctorId.trim()
            ? item.doctorId.trim()
            : undefined;
        const resolvedClinician = normalizedDoctorId
          ? clinicianMap[normalizedDoctorId.toLowerCase()]
          : undefined;
        const isPharmacistRequester = resolvedClinician?.typeId === 3;

        const fallbackDoctor = isPharmacistRequester
          ? language === "ar"
            ? "صيدلي مسجل"
            : "Registered Pharmacist"
          : dict.patient.messages["Registered Physician"];

        const resolvedDoctorName =
          formatClinicianDisplayName(resolvedClinician, language, {
            inlineNameEn: item.doctorNameEn ?? item.doctorName,
            inlineNameAr: item.doctorNameAr ?? item.doctorName,
            roleHint: isPharmacistRequester ? "pharmacist" : "doctor",
            fallbackLabel: fallbackDoctor,
          }) || fallbackDoctor;

        const specialty =
          [
            item.doctorSpecialty,
            item.specialty,
            item.specialization,
            resolvedClinician?.specialization,
          ].find(isMeaningfulText)?.trim() ||
          (isPharmacistRequester
            ? language === "ar"
              ? "صيدلي إكلينيكي"
              : "Clinical Pharmacist"
            : dict.patient.messages["Registered Physician"]);

        const hospitalClinic =
          [
            item.hospitalClinic,
            item.hospital,
            item.clinic_Hospital,
            resolvedClinician?.pharmacyName,
            resolvedClinician?.clinicHospital,
          ].find(isMeaningfulText)?.trim() ||
          dict.patient.messages["Authorized Clinical Network"];

        const reasonForAccess =
          [item.reasonForAccess, item.note].find(isMeaningfulText)?.trim() ||
          dict.patient.messages["Clinical Record"];

        return {
          id: idStr,
          requestId:
            typeof item.requestCode === "string" && item.requestCode.trim()
              ? item.requestCode.trim()
              : `AR-${idStr}`,
          doctorId: normalizedDoctorId,
          doctorName: resolvedDoctorName,
          doctorSpecialty: specialty,
          hospitalClinic,
          avatarUrl:
            (typeof item.avatarUrl === "string" && item.avatarUrl.trim()
              ? item.avatarUrl.trim()
              : resolvedClinician?.avatarUrl) || "",
          status,
          requestedDate: requestedDateVal,
          approvedDate:
            item.approvedDate ||
            (status === "approved" ? item.decidedAt || requestedDateVal : undefined) ||
            undefined,
          decidedAt: item.decidedAt || undefined,
          revokedAt: item.revokedAt || undefined,
          accessExpires: item.accessExpires || undefined,
          permissionLevel:
            item.permissionLevel || dict.patient.messages["View permission"],
          reasonForAccess,
          permissions,
          viewOnly: !item.permissionLevel?.toLowerCase().includes("edit"),
          expiresText: item.accessExpires
            ? formatDate(item.accessExpires, language)
            : "",
        };
      }),
    [dict.patient.messages, language]
  );

  const fetchLiveAccessPayload = useCallback(async () => {
    if (!userId) {
      return null;
    }

    const [
      profileRes,
      allResult,
      historyResult,
      pendingStatusRes,
      approvedStatusRes,
      rejectedStatusRes,
      revokedStatusRes,
      countsResult,
    ] = await Promise.allSettled([
      PatientService.getPatientProfile(userId),
      PatientService.getPatientRequestsAll(userId),
      PatientService.getPatientRequestsHistory(userId),
      RequestsService.getPatientRequestsByStatus(userId, 1),
      RequestsService.getPatientRequestsByStatus(userId, 2),
      RequestsService.getPatientRequestsByStatus(userId, 3),
      RequestsService.getPatientRequestsByStatus(userId, 4),
      RequestsService.getPatientRequestsStatusCounts(userId),
    ]);

    const buckets: RawLiveRequest[][] = [];
    let anyListSuccess = false;

    for (const res of [
      allResult,
      historyResult,
      pendingStatusRes,
      approvedStatusRes,
      rejectedStatusRes,
      revokedStatusRes,
    ]) {
      if (res.status === "fulfilled" && Array.isArray(res.value)) {
        anyListSuccess = true;
        buckets.push(res.value as RawLiveRequest[]);
      }
    }

    if (!anyListSuccess) {
      const fallbackRes = await RequestsService.getAll(1, 50, userId);
      buckets.push((fallbackRes.result || []) as RawLiveRequest[]);
    }

    const mergedById = new Map<string, RawLiveRequest>();
    for (const list of buckets) {
      for (const item of list) {
        const key = String(item.id ?? item.requestId ?? "");
        if (key) {
          const existing = mergedById.get(key);
          const cleanItem = Object.fromEntries(
            Object.entries(item).filter(([, v]) => v !== null && v !== undefined)
          ) as RawLiveRequest;
          mergedById.set(key, existing ? { ...existing, ...cleanItem } : cleanItem);
        }
      }
    }

    const mergedValues = Array.from(mergedById.values());
    const clinicianMap = await resolveClinicianMap(
      mergedValues.map((item) => item.doctorId)
    );

    return {
      profile:
        profileRes.status === "fulfilled" && profileRes.value
          ? profileRes.value
          : null,
      counts: countsResult.status === "fulfilled" ? countsResult.value : null,
      mapped: mapLiveItems(mergedValues, clinicianMap),
    };
  }, [userId, mapLiveItems]);

  useEffect(() => {
    if (isDemo) {
      const timer = setTimeout(() => {
        setProfile(DemoService.getPatientProfile());
        setRequests(DemoService.getAccessRequests());
        setLastSyncedAt(new Date());
        setIsLoading(false);
      }, 0);
      return () => clearTimeout(timer);
    }

    let cancelled = false;

    async function loadLiveRequests() {
      if (!userId) return;
      setIsLoading(true);
      try {
        const payload = await fetchLiveAccessPayload();
        if (cancelled || !payload) return;
        if (payload.profile) setProfile(payload.profile);
        if (payload.counts) setStatusCountsRaw(payload.counts);
        setRequests(payload.mapped);
        setLastSyncedAt(new Date());
      } catch (err) {
        if (!cancelled) {
          setActionError(
            err instanceof Error
              ? err.message
              : dict.patient.messages["Failed to load patient access requests."]
          );
          setRequests([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadLiveRequests();
    return () => {
      cancelled = true;
    };
  }, [dict.patient.messages, fetchLiveAccessPayload, isDemo, userId]);

  const syncRequests = useCallback(async () => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    setIsSyncing(true);
    setSyncError(null);

    try {
      if (isDemo) {
        setProfile(DemoService.getPatientProfile());
        setRequests(DemoService.getAccessRequests());
        setLastSyncedAt(new Date());
        return;
      }

      const payload = await fetchLiveAccessPayload();
      if (payload) {
        if (payload.profile) setProfile(payload.profile);
        if (payload.counts) setStatusCountsRaw(payload.counts);
        setRequests(payload.mapped);
      }
      setActionError(null);
      setLastSyncedAt(new Date());
    } catch (err) {
      setSyncError(
        err instanceof Error && err.message
          ? err.message
          : dict.patient.messages["Sync failed. Showing previously loaded data."]
      );
    } finally {
      syncingRef.current = false;
      setIsSyncing(false);
    }
  }, [dict.patient.messages, fetchLiveAccessPayload, isDemo]);

  const pendingList = requests.filter((r) => r.status === "pending");
  const activeList = requests.filter((r) => r.status === "approved");
  const historyList = requests.filter((r) => r.status === "rejected" || r.status === "revoked");
  const decidedList = requests.filter(
    (r) => r.status === "approved" || r.status === "rejected" || r.status === "revoked"
  );

  const pendingCount =
    readNumericCount(statusCountsRaw, ["pendingRequests", "pending", "pendingCount", "Pending"]) ??
    pendingList.length;
  const activeCount =
    readNumericCount(statusCountsRaw, ["approved", "approvedCount", "active", "Approved"]) ??
    activeList.length;
  const backendRejectCount = readNumericCount(statusCountsRaw, [
    "reject",
    "rejected",
    "rejectedCount",
    "Rejected",
  ]);
  const backendRevokedCount = readNumericCount(statusCountsRaw, [
    "revoked",
    "revokedCount",
    "Revoked",
  ]);
  const historyCount =
    backendRejectCount !== undefined || backendRevokedCount !== undefined
      ? (backendRejectCount ?? 0) + (backendRevokedCount ?? 0)
      : historyList.length;

  const openModal = (req: AccessRequestItem, type: ModalType) => {
    setSelectedRequest(req);
    setModalType(type);
  };

  const closeModal = () => {
    setSelectedRequest(null);
    setModalType(null);
  };

  const handleConfirmAction = async () => {
    if (!selectedRequest || !modalType) return;
    setActionError(null);

    if (isDemo) {
      const demoAction =
        modalType === "approve"
          ? "approve"
          : modalType === "revoke"
            ? "revoke"
            : "reject";
      const updated = DemoService.respondToAccessRequest(selectedRequest.id, demoAction);
      setRequests(updated);
      const noticeStatus =
        modalType === "approve"
          ? dict.patient.messages.Approved
          : modalType === "reject"
            ? dict.patient.messages.Rejected
            : dict.patient.messages.Revoked;
      setActionNotice(
        interpolate(dict.patient.messages["Request from {doctor} marked as {status}."], {
          doctor: selectedRequest.doctorName,
          status: noticeStatus,
        })
      );
      closeModal();
      setTimeout(() => setActionNotice(null), 6000);
      return;
    }

    // Live Swagger RequestsStatusType defines 1=Pending, 2=Approved, 3=Reject, 4=Revoked.
    const liveStatus =
      modalType === "approve"
        ? "approved"
        : modalType === "revoke"
        ? "revoked"
        : "rejected";
    const statusId = modalType === "approve" ? 2 : modalType === "revoke" ? 4 : 3;
    const reqNum = Number(selectedRequest.id);

    if (isNaN(reqNum) || reqNum <= 0) {
      setActionError(dict.patient.messages["Invalid request identifier; cannot update backend consent status."]);
      closeModal();
      return;
    }

    try {
      const ok = await RequestsService.setRequestStatus(reqNum, statusId);
      if (!ok) {
        setActionError(dict.patient.messages["Backend rejected the consent status update."]);
        closeModal();
        return;
      }
      const nowIso = new Date().toISOString();
      setRequests((prev) =>
        prev.map((r) =>
          r.id === selectedRequest.id
            ? {
                ...r,
                status: liveStatus,
                decidedAt: nowIso,
                approvedDate: liveStatus === "approved" ? nowIso : r.approvedDate,
              }
            : r
        )
      );
      if (userId) {
        RequestsService.getPatientRequestsStatusCounts(userId)
          .then((counts) => {
            if (counts) setStatusCountsRaw(counts);
          })
          .catch(() => {});
      }
      const noticeStatus =
        modalType === "approve"
          ? dict.patient.messages.Approved
          : modalType === "reject"
            ? dict.patient.messages.Rejected
            : dict.patient.messages.Revoked;
      setActionNotice(
        interpolate(dict.patient.messages["Request from {doctor} marked as {status}."], {
          doctor: selectedRequest.doctorName,
          status: noticeStatus,
        })
      );
      closeModal();
      setTimeout(() => setActionNotice(null), 6000);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : dict.patient.messages["Failed to submit consent decision to backend."]
      );
      closeModal();
    }
  };

  return {
    requests,
    profile,
    pendingList,
    activeList,
    historyList,
    decidedList,
    pendingCount,
    activeCount,
    historyCount,
    isLoading,
    lastSyncedAt,
    isSyncing,
    syncError,
    syncRequests,
    selectedRequest,
    modalType,
    actionNotice,
    actionError,
    openModal,
    closeModal,
    handleConfirmAction,
  };
}
