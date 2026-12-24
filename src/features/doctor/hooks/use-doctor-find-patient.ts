"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DashboardService, RequestsService } from "@/lib/api";
import { useAuth } from "@/lib/auth/auth-context";
import { DemoService } from "@/lib/demo/demo-service";
import type { AccessPermissionMode, DoctorPatientResult } from "../types/access";

const DEFAULT_DEMO_PATIENTS: DoctorPatientResult[] = [
  {
    id: "p-1",
    name: "Ahmed Hassan",
    pulseId: "PID-8924-EGY",
    nationalId: "28809140102345",
    initials: "AH",
    avatarBg: "bg-[#dbeafe] dark:bg-[#078bde]/20",
    avatarText: "text-[#078bde] dark:text-[#34d8e1]",
    statusText: "In your care",
    statusBg: "bg-[#ecfdf5] dark:bg-emerald-950/60",
    statusTextColor: "text-[#047857] dark:text-emerald-300",
    age: "34 Yrs",
    sex: "Male",
    location: "Cairo",
    hasAccess: true,
    bloodType: "O+ (Positive)",
    conditions: ["Primary Essential Hypertension", "Hyperlipidemia"],
    allergies: ["Penicillin (Severe rash)", "Sulfa antibiotics"],
    medications: ["Lisinopril 10mg Daily", "Atorvastatin 20mg Bedtime"],
    vitals: { bp: "128 / 82 mmHg", hr: "72 bpm", glucose: "94 mg/dL (Fasting)" },
    emergencyContact: { name: "Mohamed Hassan", relation: "Father", phone: "+20 100 123 4567" },
  },
  {
    id: "p-2",
    name: "Ahmed Hassan Ali",
    pulseId: "PID-6350-EGY",
    nationalId: "28305120104891",
    initials: "AA",
    avatarBg: "bg-[#f3e8ff] dark:bg-purple-950/60",
    avatarText: "text-[#9333ea] dark:text-purple-300",
    statusText: "Consent required",
    statusBg: "bg-[#fffbeb] dark:bg-amber-950/60",
    statusTextColor: "text-[#b45309] dark:text-amber-300",
    age: "41 Yrs",
    sex: "Male",
    location: "Giza",
    hasAccess: false,
    bloodType: "B+ (Positive)",
    conditions: ["Type 2 Diabetes Mellitus (Controlled)"],
    allergies: ["No known drug allergies"],
    medications: ["Metformin 500mg twice daily"],
    vitals: { bp: "122 / 80 mmHg", hr: "76 bpm", glucose: "115 mg/dL" },
    emergencyContact: { name: "Fatma Ali", relation: "Spouse", phone: "+20 111 987 6543" },
  },
];

export function useDoctorFindPatient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || searchParams.get("id") || "";
  const { isDemo, userId, userName } = useAuth();

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [selectedForRequestId, setSelectedForRequestId] = useState<string | null>(null);
  const [previewPatient, setPreviewPatient] = useState<DoctorPatientResult | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [livePatients, setLivePatients] = useState<DoctorPatientResult[]>([]);
  const [authorizedPatientIds, setAuthorizedPatientIds] = useState<Set<string>>(() => new Set());
  const [pendingPatientIds, setPendingPatientIds] = useState<Set<string>>(() => new Set());
  const [liveCounts, setLiveCounts] = useState<{ requests: number; patients: number }>({
    requests: 0,
    patients: 0,
  });
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const resetKey = `${isDemo}:${userId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setLivePatients([]);
    setAuthorizedPatientIds(new Set());
    setPendingPatientIds(new Set());
    setLiveCounts({ requests: 0, patients: 0 });
    setSearchError(null);
    setSelectedForRequestId(null);
  }

  const activeAccount =
    isDemo && typeof window !== "undefined" ? DemoService.getActiveAccount() : null;
  const doctorDisplayName =
    isDemo && activeAccount?.fullName
      ? activeAccount.fullName
      : isDemo
      ? "Dr. Mohamed"
      : userName || "Signed-in Doctor";

  useEffect(() => {
    if (isDemo || !userId) return;
    let active = true;
    Promise.allSettled([
      DashboardService.getDoctorsPatients(userId),
      DashboardService.getDoctorsPatientsRequests(userId),
    ]).then(([ptsRes, reqsRes]) => {
      if (!active) return;
      const authSet = new Set<string>();
      const pendSet = new Set<string>();
      const pts = ptsRes.status === "fulfilled" ? ptsRes.value : [];
      for (const p of pts) {
        if (p.id) authSet.add(String(p.id).toLowerCase());
      }
      const reqs = reqsRes.status === "fulfilled" ? reqsRes.value : [];
      for (const r of reqs) {
        if (!r.patientId) continue;
        const key = String(r.patientId).toLowerCase();
        if (r.statusId === 2) authSet.add(key);
        else if (r.statusId === 1) pendSet.add(key);
      }
      setAuthorizedPatientIds(authSet);
      setPendingPatientIds(pendSet);
      setLiveCounts({ requests: reqs.length, patients: pts.length });
    });
    return () => {
      active = false;
    };
  }, [isDemo, userId]);

  const computeAgeText = (birthDate?: string | null): string => {
    if (!birthDate) return "Not recorded";
    const d = new Date(birthDate);
    if (Number.isNaN(d.getTime())) return "Not recorded";
    const now = new Date();
    let age = now.getFullYear() - d.getFullYear();
    const m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age -= 1;
    return age > 0 && age < 130 ? `${age} Yrs` : "Not recorded";
  };

  const showNotice = useCallback((msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const handleSearch = useCallback(async () => {
    const q = searchQuery.trim();
    setActiveQuery(q);
    setSearchError(null);
    setSelectedForRequestId(null);
    if (!q) {
      setLivePatients([]);
      return;
    }
    if (isDemo) return;
    setIsSearching(true);
    try {
      const results = await DashboardService.searchPatients(q);
      if (results && results.length > 0) {
        const mapped: DoctorPatientResult[] = results.map((item, idx) => {
          const itemKey = String(item.id || "").toLowerCase();
          const hasAccess = itemKey ? authorizedPatientIds.has(itemKey) : false;
          const isPending = itemKey ? pendingPatientIds.has(itemKey) : false;
          const maskedNat =
            item.nationalId && item.nationalId.length >= 4
              ? `•••• •••• ••${item.nationalId.slice(-4)}`
              : "";
          return {
            id: item.id || `live-p-${idx}`,
            name: item.nameEn || item.nameAr || "Patient",
            pulseId: item.id || "—",
            nationalId: maskedNat,
            initials: (item.nameEn || item.nameAr || "PT").slice(0, 2).toUpperCase(),
            avatarBg: hasAccess
              ? "bg-[#dbeafe] dark:bg-[#078bde]/20"
              : "bg-[#f3e8ff] dark:bg-purple-950/60",
            avatarText: hasAccess
              ? "text-[#078bde] dark:text-[#34d8e1]"
              : "text-[#9333ea] dark:text-purple-300",
            statusText: hasAccess
              ? "In your care"
              : isPending
              ? "Pending patient approval"
              : "Consent required",
            statusBg: hasAccess
              ? "bg-[#ecfdf5] dark:bg-emerald-950/60"
              : "bg-[#fffbeb] dark:bg-amber-950/60",
            statusTextColor: hasAccess
              ? "text-[#047857] dark:text-emerald-300"
              : "text-[#b45309] dark:text-amber-300",
            age: computeAgeText(item.birthDate),
            sex:
              item.genderTypeId === 1
                ? "Male"
                : item.genderTypeId === 2
                ? "Female"
                : "Not recorded",
            location: "Not listed",
            hasAccess,
            isPending,
            bloodType:
              hasAccess &&
              ((item as unknown as { bloodTypeNameEn?: string }).bloodTypeNameEn ||
                (item.bloodTypeId ? `#${item.bloodTypeId}` : ""))
                ? (item as unknown as { bloodTypeNameEn?: string }).bloodTypeNameEn ||
                  `#${item.bloodTypeId}`
                : hasAccess
                ? "Not recorded"
                : "Restricted",
            conditions: [],
            allergies: [],
            medications: [],
            vitals: { bp: "—", hr: "—", glucose: "—" },
            emergencyContact: {
              name: hasAccess ? "Verified" : "Restricted",
              relation: "Emergency",
              phone: hasAccess && item.phone ? item.phone : "—",
            },
          };
        });
        setLivePatients(mapped);
      } else {
        setLivePatients([]);
      }
    } catch (err) {
      setLivePatients([]);
      setSearchError(err instanceof Error ? err.message : "Failed to search backend patients.");
    } finally {
      setIsSearching(false);
    }
  }, [authorizedPatientIds, isDemo, pendingPatientIds, searchQuery]);

  const submitAccessRequest = useCallback(
    async (payload: {
      patientId: string;
      patientName: string;
      patientPulseId: string;
      permission: AccessPermissionMode;
      categories: string[];
      reason: string;
    }): Promise<boolean> => {
      const note = `[Permission: ${payload.permission}] Categories: ${payload.categories.join(
        ", "
      )}${payload.reason.trim() ? ` | Reason: ${payload.reason.trim()}` : ""}`;

      if (!isDemo) {
        const res = await RequestsService.create({
          patientId: payload.patientId,
          doctorId: userId || undefined,
          permissionLevel: payload.permission === "Edit" ? "ReadWrite" : "Read",
          categories: payload.categories.join(","),
          reason: payload.reason.trim() || undefined,
          note,
          statusId: 1,
          date: new Date().toISOString(),
        });
        if (!res.success) {
          showNotice(res.error || `Failed to dispatch access request for ${payload.patientName}.`);
          return false;
        }
        setPendingPatientIds((prev) => new Set(prev).add(payload.patientId.toLowerCase()));
        setLivePatients((prev) =>
          prev.map((item) =>
            item.id === payload.patientId
              ? { ...item, statusText: "Pending patient approval", isPending: true }
              : item
          )
        );
        setLiveCounts((prev) => ({ ...prev, requests: prev.requests + 1 }));
      } else {
        setPendingPatientIds((prev) => new Set(prev).add(payload.patientId.toLowerCase()));
      }

      setSelectedForRequestId(null);
      showNotice(
        `Access request sent for ${payload.patientName} (${payload.patientPulseId}).`
      );
      return true;
    },
    [isDemo, showNotice, userId]
  );

  useEffect(() => {
    if (isDemo || !initialQuery.trim() || !userId) return;
    const timer = setTimeout(() => {
      void handleSearch();
    }, 0);
    return () => clearTimeout(timer);
    // Run only once for initial URL ?q= / ?id=
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDemo, userId]);

  const qLower = activeQuery.toLowerCase().trim();
  const pool = isDemo
    ? livePatients.length > 0
      ? livePatients
      : DEFAULT_DEMO_PATIENTS
    : livePatients;
  // CRITICAL: Never client-side post-filter live backend SearchWord results against masked National IDs / English-only names!
  const filteredPatients = isDemo
    ? pool.filter((p) => {
        if (!qLower) return true;
        return (
          p.name.toLowerCase().includes(qLower) ||
          p.pulseId.toLowerCase().includes(qLower) ||
          p.nationalId.toLowerCase().includes(qLower)
        );
      })
    : pool;

  return {
    isDemo,
    doctorDisplayName,
    searchQuery,
    setSearchQuery,
    activeQuery,
    handleSearch,
    isSearching,
    searchError,
    filteredPatients,
    selectedForRequestId,
    toggleSelectCard: (id: string) =>
      setSelectedForRequestId((prev) => (prev === id ? null : id)),
    clearSelectedCard: () => setSelectedForRequestId(null),
    previewPatient,
    setPreviewPatient,
    notification,
    liveCounts,
    pendingPatientIds,
    submitAccessRequest,
  };
}
