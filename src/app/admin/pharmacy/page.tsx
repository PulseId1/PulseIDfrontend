"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  FileText,
  Info,
  ShieldAlert,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import { Header } from "@/components/common/Header";
import { Footer } from "@/components/common/Footer";
import { useAuth } from "@/lib/auth/auth-context";
import { AccountService } from "@/lib/api/account-service";
import {
  type ResolvedClinicianInfo,
  formatClinicianDisplayName,
  resolveClinicianMap,
} from "@/lib/api/user-name-resolver";
import type { VerificationDTO } from "@/lib/api/types";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";
import {
  OtcTransactionDetailsModal,
  type TransactionDetailsItem,
} from "@/features/admin/components/otc-transaction-details-modal";

const isDemoModeAllowed =
  process.env.NODE_ENV !== "production" ||
  process.env.NEXT_PUBLIC_ENABLE_DEMO_MODE === "true";

type QueueTab = "all" | "pending" | "approved" | "rejected";

interface AdminPharmacistRow {
  userId: string;
  name: string;
  initials: string;
  license: string;
  specialty: string;
  statusId: number; // 1 Pending, 2 Approved, 3 Rejected
  submittedAt: string;
  note?: string;
  documents: Array<{ kind: string; fileName: string }>;
}

const DEMO_PHARMACIST_QUEUE: AdminPharmacistRow[] = [
  {
    userId: "PID-10492-EGY",
    name: "Dr. Nourhan Mostafa, PharmD",
    initials: "NM",
    license: "LIC-2024-99120",
    specialty: "Clinical Pharmacotherapy",
    statusId: 1,
    submittedAt: "2026-12-12",
    documents: [
      { kind: "MedicalLicense", fileName: "egypt-pharmacy-license-99120.pdf" },
      { kind: "ProfessionalID", fileName: "pharmacist-syndicate-id.pdf" },
    ],
  },
  {
    userId: "PID-5591-EGY",
    name: "Dr. Omar Selim, PharmD",
    initials: "OS",
    license: "LIC-2022-44190",
    specialty: "Hospital Pharmacist",
    statusId: 2,
    submittedAt: "2026-12-10",
    note: "Syndicate card and active license verified.",
    documents: [
      { kind: "MedicalLicense", fileName: "pharmacy-license-44190.pdf" },
    ],
  },
  {
    userId: "PID-7731-EGY",
    name: "Dr. Tarek Ibrahim, BPharm",
    initials: "TI",
    license: "LIC-2023-84102",
    specialty: "Community Dispensing",
    statusId: 3,
    submittedAt: "2026-12-08",
    note: "Expired license scan submitted. Re-upload requested.",
    documents: [
      { kind: "MedicalLicense", fileName: "expired-scan-84102.pdf" },
    ],
  },
];

const DEMO_ADMIN_ACTIVITIES: TransactionDetailsItem[] = [
  {
    id: "adm-rx-1",
    kind: "rx",
    patientName: "Nour Hassan",
    patientId: "PID-6724-EGY",
    reference: "RX-261218-041",
    dispensedDate: "2026-12-18T14:42:00",
    originalDate: "2026-12-17",
    dispensedBy: "Dr. Omar Selim",
    prescribingDoctor: "Dr. Salma Farouk",
    pharmacyBranch: "Al-Shifa Clinical Pharmacy Network · Downtown Cairo",
    statusKind: "dispensed",
    statusLabel: "Dispensed",
    details: [
      { medication: "Amoxicillin 500 mg", dosage: "1 capsule", frequency: "Every 8 hours", duration: "7 days", quantity: "21 capsules" },
    ],
  },
  {
    id: "adm-otc-1",
    kind: "otc",
    patientName: "Omar El-Sayed",
    patientId: "PID-3051-EGY",
    reference: "OTC-261218-019",
    dispensedDate: "2026-12-18T11:16:00",
    dispensedBy: "Dr. Omar Selim",
    pharmacyBranch: "Al-Shifa Clinical Pharmacy Network · Downtown Cairo",
    statusKind: "dispensed",
    statusLabel: "Dispensed",
    details: [
      { medication: "Cetirizine 10 mg", dosage: "1 tablet", frequency: "Once daily", duration: "5 days", quantity: "5 tablets" },
    ],
  },
];

function mapVerificationDto(
  dto: VerificationDTO,
  clinicianMap: Record<string, ResolvedClinicianInfo>,
  language: "en" | "ar"
): AdminPharmacistRow {
  const uid = dto.userId || "unknown-user";
  const resolved = uid !== "unknown-user" ? clinicianMap[uid.toLowerCase()] : undefined;
  const resolvedName =
    formatClinicianDisplayName(resolved, language, {
      roleHint: "pharmacist",
      fallbackLabel: language === "ar" ? "متقدم لتوثيق الصيدلية" : "Pharmacist Applicant",
    }) || (language === "ar" ? "متقدم لتوثيق الصيدلية" : "Pharmacist Applicant");
  const initials =
    resolvedName
      .split(/\s+/)
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "PH";
  return {
    userId: uid,
    name: resolvedName,
    initials,
    license: dto.license || "—",
    specialty:
      resolved?.pharmacyName ||
      resolved?.specialization ||
      (language === "ar" ? "متقدم لتوثيق الصيدلية" : "Pharmacy Verification Applicant"),
    statusId: typeof dto.verificationStatusId === "number" ? dto.verificationStatusId : 1,
    submittedAt: dto.verifiedAt || "",
    note: dto.verificationNote || undefined,
    documents: (dto.documents || []).map((doc) => ({
      kind: doc.kind || "Document",
      fileName: doc.fileName || doc.kind || "verification-document",
    })),
  };
}

/**
 * Separate Pharmacy Admin Console (Figma 1184:6983, 1184:7025, 1206:21228, 1206:21647, 1189:8136)
 * Strictly separated from ordinary Pharmacist profile (/pharmacist/profile).
 * Backend Admin role UserType=4 is pending BE-07; live non-admin sessions are blocked cleanly.
 */
export default function AdminPharmacyPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, isDemo, userRole } = useAuth();
  const { language, dir } = useLanguage();
  const isAr = language === "ar";

  const isAdminSession = (userRole as string) === "admin";
  const canAccessConsole = (isDemo && isDemoModeAllowed) || isAdminSession;

  const [tab, setTab] = useState<QueueTab>("pending");
  const [queue, setQueue] = useState<AdminPharmacistRow[]>(() =>
    isDemo ? DEMO_PHARMACIST_QUEUE : []
  );
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [queueError, setQueueError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);
  const [selectedPharmacist, setSelectedPharmacist] = useState<AdminPharmacistRow | null>(null);
  const [decisionNote, setDecisionNote] = useState("");
  const [selectedActivity, setSelectedActivity] = useState<TransactionDetailsItem | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/");
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isDemo || !isAdminSession) return;
    let active = true;
    const load = async () => {
      setLoadingQueue(true);
      setQueueError(null);
      try {
        const res = await AccountService.getPendingVerifications(1, 20);
        if (!active) return;
        const rows = res.result || [];
        const clinicianMap = await resolveClinicianMap(
          rows.map((r) => r.userId)
        );
        if (!active) return;
        setQueue(rows.map((r) => mapVerificationDto(r, clinicianMap, isAr ? "ar" : "en")));
      } catch (err) {
        if (!active) return;
        setQueueError(
          err instanceof Error
            ? err.message
            : isAr
            ? "تعذر تحميل طلبات التوثيق من الخادم."
            : "Failed to load pending verification requests from backend."
        );
      } finally {
        if (active) setLoadingQueue(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [isDemo, isAdminSession, isAr]);

  const counts = useMemo(
    () => ({
      all: queue.length,
      pending: queue.filter((r) => r.statusId === 1).length,
      approved: queue.filter((r) => r.statusId === 2).length,
      rejected: queue.filter((r) => r.statusId === 3).length,
    }),
    [queue]
  );

  const visibleRows = useMemo(() => {
    if (tab === "pending") return queue.filter((r) => r.statusId === 1);
    if (tab === "approved") return queue.filter((r) => r.statusId === 2);
    if (tab === "rejected") return queue.filter((r) => r.statusId === 3);
    return queue;
  }, [queue, tab]);

  const handleDecision = async (row: AdminPharmacistRow, nextStatusId: 2 | 3) => {
    setQueueError(null);
    setActionNotice(null);

    if (isDemo) {
      setQueue((prev) =>
        prev.map((item) =>
          item.userId === row.userId
            ? {
                ...item,
                statusId: nextStatusId,
                note:
                  decisionNote.trim() ||
                  (nextStatusId === 2
                    ? "Approved in Demo Mode."
                    : "Rejected in Demo Mode."),
              }
            : item
        )
      );
      setSelectedPharmacist(null);
      setDecisionNote("");
      setActionNotice(
        nextStatusId === 2
          ? isAr
            ? `تم اعتماد ${row.name} في الوضع التجريبي.`
            : `Approved ${row.name} in Demo Mode.`
          : isAr
          ? `تم رفض ${row.name} في الوضع التجريبي.`
          : `Rejected ${row.name} in Demo Mode.`
      );
      return;
    }

    setActingId(row.userId);
    const res = await AccountService.verifyAccount({
      userId: row.userId,
      verificationStatusId: nextStatusId,
      note: decisionNote.trim() || undefined,
    });
    setActingId(null);

    if (!res.success) {
      setQueueError(
        res.error ||
          (isAr
            ? "تعذر تسجيل قرار التوثيق على الخادم."
            : "Failed to submit verification decision to backend.")
      );
      return;
    }

    setQueue((prev) =>
      prev.map((item) =>
        item.userId === row.userId
          ? { ...item, statusId: nextStatusId, note: decisionNote.trim() || item.note }
          : item
      )
    );
    setSelectedPharmacist(null);
    setDecisionNote("");
    setActionNotice(
      nextStatusId === 2
        ? isAr
          ? "تم اعتماد الصيدلي بنجاح."
          : "Pharmacist verification approved."
        : isAr
        ? "تم رفض طلب الصيدلي."
        : "Pharmacist verification rejected."
    );
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FBFEFF] dark:bg-[#01091e]">
        <div className="w-8 h-8 rounded-full border-3 border-[#078BDE] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!canAccessConsole) {
    return (
      <div
        dir={dir}
        className="min-h-screen flex flex-col bg-[#FBFEFF] dark:bg-[#01091e] text-[#0f172a] dark:text-[#e2e8f0]"
      >
        <Header />
        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="max-w-lg w-full rounded-[16px] border border-[#fca5a5] dark:border-[#7f1d1d] bg-white dark:bg-[#0d1b33] p-6 text-center flex flex-col items-center gap-3 shadow-sm">
            <div className="size-12 rounded-full bg-[#fef2f2] dark:bg-[#2a1215] flex items-center justify-center text-[#dc2626]">
              <ShieldAlert className="size-6" />
            </div>
            <h1 className="text-xl font-bold text-[#02307d] dark:text-white">
              {isAr
                ? "مطلوب صلاحية مدير الصيدليات"
                : "Pharmacy Administrator Access Required"}
            </h1>
            <p className="text-sm text-[#475569] dark:text-[#94a3b8]">
              {isAr
                ? "لوحة اعتماد الصيادلة ومراجعة المستندات منفصلة عن ملف الصيدلي العادي. حساب المدير (UserType=4) لا يزال قيد التفعيل على الخادم (BE-07)."
                : "Pharmacist verification approvals and document reviews are separated from the ordinary pharmacist profile. Live Admin authentication (UserType=4) is pending backend enablement (BE-07)."}
            </p>
            <Link
              href="/"
              className="mt-2 rounded-[8px] bg-[#078BDE] hover:bg-[#0677BF] px-4 py-2 text-sm font-semibold text-white transition-colors"
            >
              {isAr ? "العودة للرئيسية" : "Return Home"}
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div
      dir={dir}
      data-node-id="1184:6983"
      className="min-h-screen flex flex-col bg-[#FBFEFF] dark:bg-[#01091e] text-[#0f172a] dark:text-[#e2e8f0]"
    >
      <Header />

      <main className="flex-1 w-full max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col gap-6">
        {/* Dedicated Admin Navigation Strip */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#dde7ff] dark:border-[#1e3a5f] pb-5">
          <div className="flex flex-col gap-1.5">
            <p className="text-[12px] font-semibold text-[#0284c7] dark:text-[#38bdf8]">
              {isAr
                ? "مساحة عمل الإدارة / اعتماد الصيادلة والرقابة"
                : "Admin Workspace / Pharmacy Verification & Oversight"}
            </p>
            <h1 className="font-heading text-[26px] sm:text-[32px] font-bold text-[#02307d] dark:text-white leading-tight">
              {isAr ? "إدارة شبكة الصيدليات والتوثيق" : "Pharmacy Admin & Verification Queue"}
            </h1>
            <p className="text-[13px] sm:text-[14px] text-[#475569] dark:text-[#94a3b8]">
              {isAr
                ? "مراجعة طلبات انضمام الصيادلة وتراخيص المزاولة وسجلات الصرف بشكل منفصل عن حساب الصيدلي."
                : "Review pharmacist verification applications, licenses, and dispensing audit logs separately from standard pharmacist accounts."}
            </p>
          </div>

          <nav
            aria-label={isAr ? "تنقل الإدارة" : "Admin navigation"}
            className="flex flex-wrap items-center gap-2 shrink-0"
          >
            <Link
              href="/admin/pharmacy"
              className="rounded-[8px] bg-[#02307d] dark:bg-[#0284c7] px-3.5 py-2 text-[12px] font-bold text-white"
            >
              {isAr ? "إدارة الصيدليات" : "Pharmacy Admin"}
            </Link>
            <Link
              href="/admin/ai"
              className="rounded-[8px] border border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#eff6ff] dark:bg-[#0d1b33] px-3.5 py-2 text-[12px] font-bold text-[#02307d] dark:text-[#38bdf8]"
            >
              {isAr ? "حوكمة الذكاء الاصطناعي" : "AI Governance Console"}
            </Link>
          </nav>
        </div>

        {/* Honest Demo / BE-07 Banner */}
        <div className="rounded-[12px] border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
          <Info className="size-4 shrink-0 mt-0.5" />
          <p>
            {isDemo
              ? isAr
                ? "وضع المعاينة التجريبي: جميع قرارات الاعتماد ومعاملات التدقيق هنا محلية للعرض فقط. ربط الخادم المباشر يتطلب تفعيل دور المدير (UserType=4) ضمن BE-07."
                : "Demo preview mode: approval decisions and audit rows shown here are simulated locally. Live backend execution requires Admin UserType=4 enablement (BE-07)."
              : isAr
              ? "ملاحظة BE-07: يعرض الخادم حالياً طلبات قيد الانتظار فقط عبر Account/PendingVerifications حتى إضافة فلتر StatusId لتبويبات المعتمد والمرفوض."
              : "BE-07 notice: GET /api/v1/Account/PendingVerifications currently returns Pending requests only until a StatusId filter is added for Approved/Rejected tabs."}
          </p>
        </div>

        {actionNotice && (
          <div
            role="status"
            className="rounded-xl px-4 py-3 text-xs sm:text-sm font-medium bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300"
          >
            {actionNotice}
          </div>
        )}

        {queueError && (
          <div
            role="alert"
            className="rounded-xl px-4 py-3 text-xs sm:text-sm font-medium bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300"
          >
            {queueError}
          </div>
        )}

        {/* Verification Queue Card (Figma 1184:7025) */}
        <section
          data-node-id="1184:7025"
          className="bg-white dark:bg-[#0d1b33] border border-[#dde7ff] dark:border-[#1e3a5f] rounded-[16px] overflow-hidden shadow-xs"
        >
          <div className="px-6 py-4 border-b border-[#e9effd] dark:border-[#1e3a5f] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="size-5 text-[#078bde]" />
              <h2 className="text-lg font-bold text-[#02307d] dark:text-white">
                {isAr ? "طلبات توثيق الصيادلة" : "Pharmacist Verification Requests"}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  ["pending", isAr ? `قيد الانتظار (${counts.pending})` : `Pending (${counts.pending})`],
                  ["approved", isAr ? `معتمد (${counts.approved})` : `Approved (${counts.approved})`],
                  ["rejected", isAr ? `مرفوض (${counts.rejected})` : `Rejected (${counts.rejected})`],
                  ["all", isAr ? `الكل (${counts.all})` : `All (${counts.all})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    tab === key
                      ? "bg-[#078bde] text-white"
                      : "bg-[#f1f5f9] dark:bg-[#1a2234] text-[#475569] dark:text-[#bacfd7] hover:bg-[#e2e8f0]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {!isDemo && (tab === "approved" || tab === "rejected") && (
            <div className="px-6 py-3 bg-[#f8fbff] dark:bg-[#1a2234] border-b border-[#e9effd] dark:border-[#1e3a5f] text-xs text-[#64748b] dark:text-[#bacfd7]">
              {isAr
                ? "الخادم لا يدعم حالياً جلب الطلبات المعتمدة أو المرفوضة تاريخياً (مطلوب إضافة StatusId ضمن BE-07)."
                : "Backend currently lacks StatusId filtering for historical Approved/Rejected lists (tracked in BE-07)."}
            </div>
          )}

          {loadingQueue ? (
            <div className="p-10 text-center text-sm text-[#64748b]">
              {isAr ? "جارٍ تحميل طلبات التوثيق..." : "Loading verification queue..."}
            </div>
          ) : visibleRows.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#64748b] dark:text-[#94a3b8]">
              {isAr
                ? "لا توجد طلبات في هذا التبويب."
                : "No verification applications in this status tab."}
            </div>
          ) : (
            <div className="divide-y divide-[#e9effd] dark:divide-[#1e3a5f]">
              {visibleRows.map((row) => (
                <div
                  key={row.userId}
                  className="p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="size-11 rounded-xl bg-[#dbeafe] dark:bg-[#078bde]/20 text-[#02307d] dark:text-[#7cc1f3] font-bold text-sm flex items-center justify-center shrink-0">
                      {row.initials}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPharmacist(row);
                            setDecisionNote(row.note || "");
                          }}
                          className="font-bold text-sm sm:text-base text-[#02307d] dark:text-white hover:text-[#078bde] hover:underline cursor-pointer text-start"
                        >
                          {row.name}
                        </button>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            row.statusId === 1
                              ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                              : row.statusId === 2
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                          }`}
                        >
                          {row.statusId === 1
                            ? isAr ? "قيد المراجعة" : "Pending"
                            : row.statusId === 2
                            ? isAr ? "معتمد" : "Approved"
                            : isAr ? "مرفوض" : "Rejected"}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                        <span dir="ltr" className="font-mono">{row.userId}</span> ·{" "}
                        {isAr ? "ترخيص:" : "License:"}{" "}
                        <span dir="ltr" className="font-mono font-semibold">{row.license}</span> ·{" "}
                        {row.specialty}
                      </p>
                      {row.submittedAt && (
                        <p className="text-[11px] text-[#64748b]">
                          {isAr ? "تاريخ الطلب:" : "Submitted:"} {formatDate(row.submittedAt, language)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPharmacist(row);
                        setDecisionNote(row.note || "");
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg border border-[#dde7ff] dark:border-[#334155] text-xs font-semibold text-[#02307d] dark:text-[#7cc1f3] hover:bg-slate-50 cursor-pointer"
                    >
                      <FileText className="size-3.5" />
                      <span>{isAr ? "مراجعة الملف والمستندات" : "Review Profile & Docs"}</span>
                    </button>

                    {row.statusId === 1 && (
                      <>
                        <button
                          type="button"
                          disabled={actingId === row.userId}
                          onClick={() => void handleDecision(row, 2)}
                          className="inline-flex items-center gap-1 px-3.5 h-9 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                        >
                          <CheckCircle2 className="size-3.5" />
                          <span>{isAr ? "اعتماد" : "Approve"}</span>
                        </button>
                        <button
                          type="button"
                          disabled={actingId === row.userId}
                          onClick={() => void handleDecision(row, 3)}
                          className="inline-flex items-center gap-1 px-3.5 h-9 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                        >
                          <XCircle className="size-3.5" />
                          <span>{isAr ? "رفض" : "Reject"}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Pharmacy Dispensing Audit Log (Figma 1206:21647) */}
        <section
          data-node-id="1206:21647"
          className="bg-white dark:bg-[#0d1b33] border border-[#dde7ff] dark:border-[#1e3a5f] rounded-[16px] overflow-hidden shadow-xs"
        >
          <div className="px-6 py-4 border-b border-[#e9effd] dark:border-[#1e3a5f]">
            <h2 className="text-lg font-bold text-[#02307d] dark:text-white">
              {isAr ? "سجل عمليات الصرف والـ OTC (معاينة)" : "Pharmacy Dispensing & OTC Audit"}
            </h2>
            <p className="text-xs text-[#64748b] dark:text-[#94a3b8] mt-0.5">
              {isAr
                ? "اضغط على أي معاملة لعرض التفاصيل الكاملة للقراءة فقط."
                : "Click any transaction row to inspect read-only prescription or OTC details."}
            </p>
          </div>

          {!isDemo ? (
            <div className="p-8 text-center text-sm text-[#64748b] dark:text-[#94a3b8]">
              {isAr
                ? "يتطلب عرض تدقيق كل الصيدليات نقطة نهاية إدارية مخصصة ضمن BE-07."
                : "Cross-pharmacy dispensing audit feed requires a dedicated Admin endpoint (BE-07)."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-[#e9effd] dark:border-[#1e3a5f] text-xs font-semibold text-[#64748b]">
                    <th className="py-3 px-6 text-start">{isAr ? "المرجع" : "Reference"}</th>
                    <th className="py-3 px-4 text-start">{isAr ? "المريض" : "Patient"}</th>
                    <th className="py-3 px-4 text-start">{isAr ? "الصيدلي" : "Pharmacist"}</th>
                    <th className="py-3 px-4 text-start">{isAr ? "النوع" : "Type"}</th>
                    <th className="py-3 px-6 text-end">{isAr ? "التاريخ" : "Date"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e9effd] dark:divide-[#1e3a5f] text-xs">
                  {DEMO_ADMIN_ACTIVITIES.map((act) => (
                    <tr
                      key={act.id}
                      onClick={() => setSelectedActivity(act)}
                      className="hover:bg-[#f8fbff] dark:hover:bg-[#16233b] cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-6 font-mono font-semibold text-[#02307d] dark:text-[#7cc1f3]" dir="ltr">
                        {act.reference}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#01091e] dark:text-white">
                        {act.patientName}
                      </td>
                      <td className="py-3.5 px-4">{act.dispensedBy}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#e0f2fe] text-[#0369a1] dark:bg-sky-950/60 dark:text-sky-300">
                          {act.kind === "rx" ? "Doctor Prescription" : "OTC"}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-end">
                        {formatDate(act.dispensedDate, language)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Read-Only Pharmacist Review Modal (Figma 1189:8136) */}
      {selectedPharmacist && (
        <div
          className="fixed inset-0 z-[130] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedPharmacist(null)}
        >
          <div
            dir={dir}
            role="dialog"
            aria-modal="true"
            data-node-id="1189:8136"
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0d1b33] border border-[#dde7ff] dark:border-[#1e3a5f] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden text-start"
          >
            <div className="px-6 py-4 bg-[#02307d] text-white flex items-center justify-between">
              <h2 className="font-bold text-base">
                {isAr ? "ملف مراجعة الصيدلي" : "Pharmacist Verification Profile"}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedPharmacist(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div>
                <p className="font-bold text-base text-[#02307d] dark:text-white">
                  {selectedPharmacist.name}
                </p>
                <p className="text-xs text-[#64748b]" dir="ltr">
                  {selectedPharmacist.userId} · {selectedPharmacist.license}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#64748b] mb-1.5">
                  {isAr ? "المستندات المرفقة" : "Submitted Verification Documents"}
                </p>
                {selectedPharmacist.documents.length === 0 ? (
                  <p className="text-xs text-[#64748b]">
                    {isAr ? "لا توجد مستندات مرفوعة." : "No documents attached."}
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {selectedPharmacist.documents.map((doc, idx) => (
                      <li
                        key={`${doc.kind}-${idx}`}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#f8fbff] dark:bg-[#1a2234] border border-[#dde7ff] dark:border-[#334155] text-xs"
                      >
                        <FileText className="size-4 text-[#078bde] shrink-0" />
                        <span className="font-semibold">{doc.kind}:</span>
                        <span className="truncate">{doc.fileName}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748b] mb-1">
                  {isAr ? "ملاحظة القرار" : "Verification Note"}
                </label>
                <textarea
                  rows={2}
                  value={decisionNote}
                  onChange={(e) => setDecisionNote(e.target.value)}
                  className="w-full rounded-lg border border-[#dde7ff] dark:border-[#334155] bg-white dark:bg-[#1a2234] p-2.5 text-xs"
                  placeholder={
                    isAr
                      ? "أضف سبب القبول أو الرفض..."
                      : "Optional approval or rejection reason..."
                  }
                />
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#e9effd] dark:border-[#1e3a5f]">
                <button
                  type="button"
                  onClick={() => setSelectedPharmacist(null)}
                  className="px-4 h-9 rounded-lg border border-[#dde7ff] dark:border-[#334155] text-xs font-semibold cursor-pointer"
                >
                  {isAr ? "إغلاق" : "Close"}
                </button>
                {selectedPharmacist.statusId === 1 && (
                  <>
                    <button
                      type="button"
                      disabled={actingId === selectedPharmacist.userId}
                      onClick={() => void handleDecision(selectedPharmacist, 3)}
                      className="px-4 h-9 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                    >
                      {isAr ? "رفض" : "Reject"}
                    </button>
                    <button
                      type="button"
                      disabled={actingId === selectedPharmacist.userId}
                      onClick={() => void handleDecision(selectedPharmacist, 2)}
                      className="px-4 h-9 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                    >
                      {isAr ? "اعتماد" : "Approve"}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <OtcTransactionDetailsModal
        item={selectedActivity}
        onClose={() => setSelectedActivity(null)}
      />

      <Footer />
    </div>
  );
}
