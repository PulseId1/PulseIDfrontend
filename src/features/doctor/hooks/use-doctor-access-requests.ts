"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DashboardService,
  RequestsService,
  formatPatientDisplayName,
  resolvePatientMap,
} from "@/lib/api";
import { useAuth } from "@/lib/auth/auth-context";
import { DemoService } from "@/lib/demo/demo-service";
import { useLanguage } from "@/lib/i18n/language-context";
import { isMeaningfulText } from "@/lib/i18n/formatters";
import type {
  AccessPermissionMode,
  AccessRequestStatus,
  DoctorAccessRequestItem,
  DoctorRecentPatientItem,
} from "../types/access";

const DEFAULT_DEMO_REQUESTS: DoctorAccessRequestItem[] = [
  {
    id: "req-1",
    patientName: "Ahmed Hassan",
    patientPulseId: "PID-8924-EGY",
    patientAge: "34 Yrs",
    patientSex: "Male",
    avatarType: "image",
    avatarImage: "/assets/doctor/imgPatientPhoto.png",
    status: "pending",
    statusText: "Pending patient approval",
    permission: "View",
    categories: "Lab Results, Prescriptions",
    requestedDate: "2026-11-05T09:15:00",
    decisionNote: "Awaiting patient approval.",
    reason:
      "Review recent laboratory findings and medication history before follow-up consultation.",
  },
  {
    id: "req-2",
    patientName: "Salma Adel",
    patientPulseId: "PID-5268-EGY",
    patientAge: "28 Yrs",
    patientSex: "Female",
    avatarType: "image",
    avatarImage: "/assets/doctor/imgPatientPhoto1.png",
    status: "pending",
    statusText: "Pending patient approval",
    permission: "Edit",
    categories: "Clinical Notes",
    requestedDate: "2026-11-04T14:30:00",
    decisionNote: "Awaiting patient approval.",
    reason: "Pre-operative clinical documentation review.",
  },
  {
    id: "req-3",
    patientName: "Tarek Ibrahim",
    patientPulseId: "PID-7731-EGY",
    patientAge: "52 Yrs",
    patientSex: "Male",
    avatarType: "image",
    avatarImage: "/assets/doctor/imgPatientPhoto2.png",
    status: "pending",
    statusText: "Pending patient approval",
    permission: "View",
    categories: "Cardiology & Vital Signs",
    requestedDate: "2026-11-03T11:00:00",
    decisionNote: "Awaiting patient approval.",
    reason: "Monitor vital signs and post-discharge cardiology trajectory.",
  },
  {
    id: "req-4",
    patientName: "Farida El-Sayed",
    patientPulseId: "PID-4102-EGY",
    patientAge: "28 Yrs",
    patientSex: "Female",
    avatarType: "initials",
    initials: "FE",
    avatarBg: "bg-[#dbeafe] dark:bg-[#078bde]/20",
    avatarTextColor: "text-[#078bde] dark:text-[#34d8e1]",
    status: "approved",
    statusText: "Approved",
    permission: "View",
    categories: "Lab Results, Prescriptions",
    requestedDate: "2026-11-02T10:45:00",
    decisionNote: "Patient approved access to authorized records only.",
    reason: "Outpatient laboratory panel and endocrine follow-up.",
  },
  {
    id: "req-5",
    patientName: "Omar Abdelaziz",
    patientPulseId: "PID-6185-EGY",
    patientAge: "41 Yrs",
    patientSex: "Male",
    avatarType: "initials",
    initials: "OA",
    avatarBg: "bg-[#fef2f2] dark:bg-rose-950/60",
    avatarTextColor: "text-[#b91c1c] dark:text-rose-300",
    status: "rejected",
    statusText: "Rejected",
    permission: "Edit",
    categories: "Radiology & Imaging",
    requestedDate: "2026-11-01T16:15:00",
    decisionNote: "Patient declined edit permission request.",
    reason: "Chest imaging comparison for outpatient pulmonology consult.",
  },
];

export const DEFAULT_DEMO_RECENT_PATIENTS: DoctorRecentPatientItem[] = [
  {
    id: "p-1",
    name: "Ahmed Hassan",
    nationalId: "28809140102345",
    status: "Active Care",
    badgeBg: "bg-[#ecfdf5] dark:bg-emerald-950/60",
    badgeText: "text-[#047857] dark:text-emerald-300",
    time: "Today, 10:30 AM",
    description: "Lab Results Uploaded — Fasting Glucose (94 mg/dL)",
    iconUrl: "/assets/doctor/imgSvg8.svg",
  },
  {
    id: "p-2",
    name: "Farida El-Sayed",
    nationalId: "29204150109876",
    status: "Follow-up",
    badgeBg: "bg-[#eff6ff] dark:bg-[#078bde]/15",
    badgeText: "text-[#1d4ed8] dark:text-[#7cc1f3]",
    time: "Yesterday, 02:15 PM",
    description: "Prescription Refill — Lisinopril 10mg",
    iconUrl: "/assets/doctor/imgSvg10.svg",
  },
  {
    id: "p-3",
    name: "Omar Abdelaziz",
    nationalId: "27911220104321",
    status: "Consultation",
    badgeBg: "bg-[#fffbeb] dark:bg-amber-950/60",
    badgeText: "text-[#b45309] dark:text-amber-300",
    time: "Oct 24, 2026",
    description: "Radiology Report — Chest PA Digital X-Ray",
    iconUrl: "/assets/doctor/imgSvg11.svg",
  },
  {
    id: "p-4",
    name: "Nour El-Din Khaled",
    nationalId: "28506030106543",
    status: "Active Care",
    badgeBg: "bg-[#ecfdf5] dark:bg-emerald-950/60",
    badgeText: "text-[#047857] dark:text-emerald-300",
    time: "Oct 20, 2026",
    description: "Complete Blood Count — Reviewed & Archived",
    iconUrl: "/assets/doctor/imgSvg8.svg",
  },
];

function parseNoteMetadata(rawNote: unknown): {
  permission: AccessPermissionMode;
  categories: string;
  reason: string;
} {
  const rawStr = typeof rawNote === "string" ? rawNote : null;
  const clean = isMeaningfulText(rawStr) ? rawStr.trim() : "";
  const permMatch = clean.match(/\[Permission:\s*(View|Edit)\]/i);
  const catsMatch = clean.match(/Categories:\s*([^|\n—]+)/i);
  const reasonMatch = clean.match(/Reason:\s*(.+)$/i);
  return {
    permission: permMatch && permMatch[1].toLowerCase() === "edit" ? "Edit" : "View",
    categories: catsMatch ? catsMatch[1].trim() : clean || "Medical Records",
    reason: reasonMatch ? reasonMatch[1].trim() : clean || "Clinical access request",
  };
}

export function useDoctorAccessRequests() {
  const { isDemo, userId, userName } = useAuth();
  const { language } = useLanguage();
  const seqRef = useRef(200);

  const activeAccount =
    isDemo && typeof window !== "undefined" ? DemoService.getActiveAccount() : null;
  const doctorDisplayName =
    isDemo && activeAccount?.fullName
      ? activeAccount.fullName
      : isDemo
      ? "Dr. Mohamed"
      : userName || "Signed-in Doctor";

  const [requests, setRequests] = useState<DoctorAccessRequestItem[]>(() =>
    isDemo ? DEFAULT_DEMO_REQUESTS : []
  );
  const [recentPatients, setRecentPatients] = useState<DoctorRecentPatientItem[]>(() =>
    isDemo ? DEFAULT_DEMO_RECENT_PATIENTS : []
  );
  const [totalPatientsCount, setTotalPatientsCount] = useState<number>(() => (isDemo ? 148 : 0));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const resetKey = `${isDemo}:${userId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setLoadError(null);
    if (isDemo) {
      setRequests(DEFAULT_DEMO_REQUESTS);
      setRecentPatients(DEFAULT_DEMO_RECENT_PATIENTS);
      setTotalPatientsCount(148);
    } else {
      setRequests([]);
      setRecentPatients([]);
      setTotalPatientsCount(0);
    }
  }

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  }, []);

  const refreshLive = useCallback(async () => {
    if (isDemo || !userId) return;
    setIsLoading(true);
    try {
      const [patientsRes, reqRes] = await Promise.allSettled([
        DashboardService.getDoctorsPatients(userId),
        DashboardService.getDoctorsPatientsRequests(userId),
      ]);

      const errors: string[] = [];

      const linkedPatients =
        patientsRes.status === "fulfilled" ? patientsRes.value : [];
      const linkedNameById = new Map<string, { nameEn?: string | null; nameAr?: string | null }>();
      linkedPatients.forEach((pt) => {
        if (pt.id?.trim()) {
          linkedNameById.set(pt.id.trim().toLowerCase(), {
            nameEn: pt.nameEn,
            nameAr: pt.nameAr,
          });
        }
      });

      const missingPatientIds: Array<string | null | undefined> = [];
      linkedPatients.forEach((pt) => {
        if (!pt.nameEn?.trim() && !pt.nameAr?.trim()) {
          missingPatientIds.push(pt.id);
        }
      });
      if (reqRes.status === "fulfilled") {
        reqRes.value.forEach((r) => {
          const inlineName =
            r.patientNameEn || r.patientNameAr || r.patientName;
          const linked = r.patientId?.trim()
            ? linkedNameById.get(r.patientId.trim().toLowerCase())
            : undefined;
          if (!inlineName && !linked?.nameEn && !linked?.nameAr) {
            missingPatientIds.push(r.patientId);
          }
        });
      }

      const resolvedPatientMap = await resolvePatientMap(missingPatientIds);

      if (patientsRes.status === "fulfilled") {
        const pats = patientsRes.value;
        setTotalPatientsCount(pats.length);
        setRecentPatients(
          pats.slice(0, 4).map((pt, idx) => {
            const resolved = pt.id?.trim()
              ? resolvedPatientMap[pt.id.trim().toLowerCase()]
              : undefined;
            return {
              id: String(pt.id ?? `live-pt-${idx}`),
              name: formatPatientDisplayName(resolved, language, {
                inlineNameEn: pt.nameEn,
                inlineNameAr: pt.nameAr,
                fallbackLabel:
                  language === "ar" ? "مريض مصرح به" : "Authorized Patient",
              }),
              nationalId: pt.nationalId ? `••••••${String(pt.nationalId).slice(-4)}` : "—",
              status: "Authorized",
              badgeBg: "bg-[#ecfdf5] dark:bg-emerald-950/60",
              badgeText: "text-[#047857] dark:text-emerald-300",
              time: "Authorized",
              description: pt.phone ? `Phone: ${pt.phone}` : "Active patient link",
              phone: pt.phone || undefined,
              iconUrl: "/assets/doctor/imgSvg10.svg",
            };
          })
        );
      } else {
        errors.push(
          patientsRes.reason instanceof Error
            ? patientsRes.reason.message
            : "Unable to load authorized patients."
        );
      }

      if (reqRes.status === "fulfilled") {
        const mapped: DoctorAccessRequestItem[] = reqRes.value.map((r, idx) => {
          const st: AccessRequestStatus =
            r.statusId === 2 ? "approved" : r.statusId === 3 || r.statusId === 4 ? "rejected" : "pending";
          const meta = parseNoteMetadata(r.note);
          const perm: AccessPermissionMode =
            r.permissionLevel?.toLowerCase().includes("write") ||
            r.permissionLevel?.toLowerCase() === "edit"
              ? "Edit"
              : meta.permission;
          const pidKey = r.patientId?.trim().toLowerCase();
          const linked = pidKey ? linkedNameById.get(pidKey) : undefined;
          const resolved = pidKey ? resolvedPatientMap[pidKey] : undefined;
          const resolvedPatientName = formatPatientDisplayName(resolved, language, {
            inlineNameEn:
              typeof r.patientNameEn === "string"
                ? r.patientNameEn
                : typeof r.patientName === "string"
                ? r.patientName
                : linked?.nameEn,
            inlineNameAr:
              typeof r.patientNameAr === "string"
                ? r.patientNameAr
                : typeof r.patientName === "string"
                ? r.patientName
                : linked?.nameAr,
            fallbackLabel:
              language === "ar" ? "مريض مسجل" : "Registered Patient",
          });
          return {
            id: String(r.id ?? `req-${idx}`),
            patientName: resolvedPatientName,
            patientPulseId: String(r.patientId || "—"),
            patientAge: "—",
            patientSex: "—",
            avatarType: "initials",
            initials:
              resolvedPatientName
                .split(/\s+/)
                .map((w) => w[0])
                .filter(Boolean)
                .slice(0, 2)
                .join("")
                .toUpperCase() || "PT",
            avatarBg: "bg-[#dbeafe] dark:bg-[#078bde]/20",
            avatarTextColor: "text-[#078bde] dark:text-[#34d8e1]",
            status: st,
            statusText:
              r.statusId === 4
                ? "Revoked"
                : st === "approved"
                ? "Approved"
                : st === "rejected"
                ? "Rejected"
                : "Pending patient approval",
            permission: perm,
            categories: r.categories || meta.categories,
            requestedDate: r.date ? String(r.date) : "Recent",
            decisionNote:
              r.statusId === 4
                ? "Patient revoked access to this record."
                : st === "approved"
                ? "Patient approved access to authorized records only."
                : st === "rejected"
                ? "Patient rejected this request. No record access is available."
                : "Awaiting patient approval.",
            reason: r.reason || meta.reason,
          };
        });
        setRequests(mapped);
      } else {
        errors.push(
          reqRes.reason instanceof Error
            ? reqRes.reason.message
            : "Unable to load access requests."
        );
      }

      setLoadError(errors.length > 0 ? errors.join(" · ") : null);
    } finally {
      setIsLoading(false);
    }
  }, [isDemo, language, userId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void refreshLive();
    }, 0);
    return () => clearTimeout(timer);
  }, [refreshLive]);

  const sendAccessRequest = useCallback(
    async (params: {
      patientId: string;
      patientName: string;
      patientPulseId: string;
      permission: AccessPermissionMode;
      categories: string[];
      reason: string;
    }): Promise<boolean> => {
      if (params.categories.length === 0) {
        showToast("Please select at least one record category.");
        return false;
      }
      const trimmedReason =
        params.reason.trim() || "Clinical review and ongoing patient management";
      const note = `[Permission: ${params.permission}] Categories: ${params.categories.join(
        ", "
      )} | Reason: ${trimmedReason}`;

      let createdId: string | undefined;
      if (!isDemo) {
        const res = await RequestsService.create({
          patientId: params.patientId,
          doctorId: userId || undefined,
          permissionLevel: params.permission === "Edit" ? "ReadWrite" : "Read",
          categories: params.categories.join(","),
          reason: trimmedReason,
          note,
          statusId: 1,
          date: new Date().toISOString(),
        });
        if (!res.success) {
          showToast(res.error || "Failed to send access request.");
          return false;
        }
        if (typeof res.data?.id === "number") {
          createdId = String(res.data.id);
        }
      }

      seqRef.current += 1;
      const newReq: DoctorAccessRequestItem = {
        id: createdId || `req-${seqRef.current}`,
        patientName: params.patientName,
        patientPulseId: params.patientPulseId,
        patientAge: "Verified",
        patientSex: "Patient",
        avatarType: "initials",
        initials: params.patientName.slice(0, 2).toUpperCase(),
        avatarBg: "bg-[#dbeafe] dark:bg-[#078bde]/20",
        avatarTextColor: "text-[#078bde] dark:text-[#34d8e1]",
        status: "pending",
        statusText: "Pending patient approval",
        permission: params.permission,
        categories: params.categories.join(", "),
        requestedDate: new Date().toISOString(),
        decisionNote: "Awaiting patient approval.",
        reason: trimmedReason,
      };
      setRequests((prev) => [newReq, ...prev]);
      showToast(`Access request sent to ${params.patientName} (${params.patientPulseId}).`);
      return true;
    },
    [isDemo, showToast, userId]
  );

  const cancelRequest = useCallback(
    async (requestId: string, patientName: string): Promise<boolean> => {
      const numericId = Number(requestId);
      if (!isDemo && Number.isFinite(numericId) && numericId > 0) {
        try {
          const ok = await RequestsService.delete(numericId);
          if (!ok) {
            showToast(`Failed to cancel request for ${patientName}.`);
            return false;
          }
        } catch (err) {
          showToast(
            err instanceof Error ? err.message : `Failed to cancel request for ${patientName}.`
          );
          return false;
        }
      }
      setRequests((prev) => prev.filter((r) => r.id !== requestId));
      showToast(`Access request for ${patientName} has been cancelled.`);
      return true;
    },
    [isDemo, showToast]
  );

  const pendingRequests = requests.filter((r) => r.status === "pending");
  const approvedRequests = requests.filter((r) => r.status === "approved");
  const rejectedRequests = requests.filter((r) => r.status === "rejected");

  return {
    isDemo,
    doctorDisplayName,
    requests,
    pendingRequests,
    approvedRequests,
    rejectedRequests,
    recentPatients,
    totalPatientsCount,
    isLoading,
    loadError,
    toastMessage,
    showToast,
    refreshLive,
    sendAccessRequest,
    cancelRequest,
  };
}
