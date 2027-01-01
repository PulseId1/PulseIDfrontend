"use client";

import React, { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { PharmacistNavbar } from "@/features/pharmacist/pharmacist-navbar";
import { PharmacistPortalHub } from "@/features/pharmacist/pharmacist-portal-hub";
import { Footer } from "@/components/common";
import { useAuth } from "@/lib/auth/auth-context";
import {
  DashboardService,
  RequestsService,
  formatPatientDisplayName,
  resolvePatientMap,
} from "@/lib/api";
import type { DashboardDoctorRequestItem } from "@/lib/api/types";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";

type StatusTab = "pending" | "approved" | "rejected";

interface NormalizedRequestRow {
  id: number;
  patientName: string;
  patientId: string;
  permission: string;
  categories: string;
  date: string;
  statusId: number;
  note?: string;
}

const DEMO_REQUESTS: NormalizedRequestRow[] = [
  {
    id: 101,
    patientName: "Ahmed Hassan",
    patientId: "PID-8924-EGY",
    permission: "View",
    categories: "Prescriptions, OTC",
    date: "2026-12-20",
    statusId: 1,
    note: "Dispensing verification before medication refill.",
  },
  {
    id: 102,
    patientName: "Salma Adel",
    patientId: "PID-5268-EGY",
    permission: "View",
    categories: "LabTests",
    date: "2026-12-15",
    statusId: 1,
    note: "Review recent kidney function labs for dosage check.",
  },
  {
    id: 103,
    patientName: "Ahmed Hassan Ali",
    patientId: "PID-6350-EGY",
    permission: "View",
    categories: "Prescriptions",
    date: "2026-12-12",
    statusId: 2,
    note: "Approved for prescription dispensing.",
  },
  {
    id: 104,
    patientName: "Tarek Ibrahim",
    patientId: "PID-7731-EGY",
    permission: "View",
    categories: "RadiologyTests",
    date: "2026-12-10",
    statusId: 3,
    note: "Request declined by patient.",
  },
];

export default function PharmacistAccessRequestsPage() {
  const { isDemo, userId } = useAuth();
  const { dir, language } = useLanguage();
  const isAr = language === "ar";

  const [activeTab, setActiveTab] = useState<StatusTab>("pending");
  const [rows, setRows] = useState<NormalizedRequestRow[]>(() => (isDemo ? DEMO_REQUESTS : []));
  const [loadedKey, setLoadedKey] = useState<string>(() => (isDemo || !userId ? "static" : ""));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<NormalizedRequestRow | null>(null);
  const [cancelingId, setCancelingId] = useState<number | null>(null);
  const fetchKey = !isDemo && userId ? `${userId}:${isAr}` : "static";
  const isLoading = fetchKey !== "static" && loadedKey !== fetchKey;
  const effectiveRows = isDemo ? (rows.length > 0 ? rows : DEMO_REQUESTS) : rows;

  useEffect(() => {
    if (isDemo || !userId) return;
    let active = true;
    DashboardService.getDoctorsPatientsRequests(userId)
      .then(async (list: DashboardDoctorRequestItem[]) => {
        if (!active) return;
        const patientMap = await resolvePatientMap(
          list
            .filter((item) => !item.patientNameEn?.trim() && !item.patientNameAr?.trim())
            .map((item) => item.patientId),
          { preferPharmacySummary: true }
        );
        if (!active) return;
        const lang = isAr ? "ar" : "en";
        const mapped: NormalizedRequestRow[] = list.map((item, idx) => {
          const resolvedPatient = item.patientId?.trim()
            ? patientMap[item.patientId.trim().toLowerCase()]
            : undefined;
          return {
            id: typeof item.id === "number" ? item.id : idx + 1,
            patientName: formatPatientDisplayName(resolvedPatient, lang, {
              inlineNameEn: item.patientNameEn,
              inlineNameAr: item.patientNameAr,
              fallbackLabel: isAr ? "مريض مسجل" : "Registered Patient",
            }),
            patientId: item.patientId || "—",
            permission: item.permissionLevel || "View",
            categories: item.categories || (isAr ? "الوصفات الطبية" : "Prescriptions"),
            date: item.date || "",
            statusId: typeof item.statusId === "number" ? item.statusId : 1,
            note: item.note || item.reason || undefined,
          };
        });
        setRows(mapped);
        setErrorMsg(null);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : isAr
            ? "تعذر تحميل طلبات الوصول."
            : "Failed to load access requests from backend."
        );
      })
      .finally(() => {
        if (active) setLoadedKey(fetchKey);
      });
    return () => {
      active = false;
    };
  }, [isDemo, userId, isAr, fetchKey]);

  const counts = useMemo(
    () => ({
      pending: effectiveRows.filter((r) => r.statusId === 1).length,
      approved: effectiveRows.filter((r) => r.statusId === 2).length,
      rejected: effectiveRows.filter((r) => r.statusId === 3 || r.statusId === 4).length,
    }),
    [effectiveRows]
  );

  const visibleRows = useMemo(() => {
    if (activeTab === "pending") return effectiveRows.filter((r) => r.statusId === 1);
    if (activeTab === "approved") return effectiveRows.filter((r) => r.statusId === 2);
    return effectiveRows.filter((r) => r.statusId === 3 || r.statusId === 4);
  }, [effectiveRows, activeTab]);

  const handleCancelPending = async (req: NormalizedRequestRow) => {
    if (isDemo) {
      setRows((prev) => prev.filter((r) => r.id !== req.id));
      setNoticeMsg(
        isAr ? "تمت محاكاة إلغاء الطلب في الوضع التجريبي." : "Pending request cancellation simulated in Demo Mode."
      );
      return;
    }
    setCancelingId(req.id);
    setErrorMsg(null);
    const ok = await RequestsService.delete(req.id);
    setCancelingId(null);
    if (!ok) {
      setErrorMsg(
        isAr
          ? "تعذر إلغاء الطلب المعلق على الخادم (قد لا يسمح الخادم بحذف الطلب أو انتهت الصلاحية)."
          : "Unable to cancel this pending request on the backend. The server may disallow deleting this request."
      );
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== req.id));
    setNoticeMsg(
      isAr ? "تم إلغاء طلب الوصول المعلق بنجاح." : "Pending access request canceled successfully."
    );
  };

  return (
    <div
      dir={dir}
      className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-[#41474F] dark:text-[#bacfd7] flex flex-col font-sans"
      data-node-id="1177:7259"
    >
      <PharmacistNavbar />

      <PharmacistPortalHub
        active="requests"
        breadcrumbLabel={isAr ? "طلبات الوصول" : "Access Requests"}
        title={isAr ? "طلبات الوصول" : "Access Requests"}
        subtitle={
          isAr
            ? "راجع طلبات الوصول التي أرسلتها وتتبع ردود المرضى."
            : "Review the access requests you sent and track each patient's response."
        }
        requestCount={rows.length}
      />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-8 flex flex-col gap-5">
        {noticeMsg && (
          <div role="status" className="rounded-xl px-4 py-3 text-xs sm:text-sm font-medium bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300">
            {noticeMsg}
          </div>
        )}
        {errorMsg && (
          <div role="alert" className="rounded-xl px-4 py-3 text-xs sm:text-sm font-medium bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        <div className="bg-white dark:bg-[#232b3b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] overflow-hidden shadow-xs">
          <div className="px-6 pt-5 pb-3 border-b border-[#e9effd] dark:border-[#292b2f] flex items-center gap-6 overflow-x-auto">
            {(
              [
                ["pending", isAr ? `قيد الانتظار (${counts.pending})` : `Pending (${counts.pending})`],
                ["approved", isAr ? `معتمد (${counts.approved})` : `Approved (${counts.approved})`],
                ["rejected", isAr ? `مرفوض/ملغى (${counts.rejected})` : `Rejected (${counts.rejected})`],
              ] as Array<[StatusTab, string]>
            ).map(([key, label]) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`pb-2.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    active
                      ? "text-[#078bde] border-[#078bde]"
                      : "text-[#64748b] dark:text-[#94a3b8] border-transparent hover:text-[#02307d]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {isLoading ? (
            <div className="p-10 text-center text-sm text-[#64748b]">
              {isAr ? "جارٍ تحميل طلبات الوصول..." : "Loading access requests..."}
            </div>
          ) : visibleRows.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#64748b] dark:text-[#94a3b8]">
              {isAr
                ? "لا توجد طلبات وصول في هذا التصنيف حالياً."
                : "No access requests found in this status tab."}
            </div>
          ) : (
            <div className="divide-y divide-[#e9effd] dark:divide-[#292b2f]">
              {visibleRows.map((req) => (
                <div
                  key={req.id}
                  className="p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="size-11 rounded-full bg-[#e0f2fe] dark:bg-[#078bde]/20 text-[#02307d] dark:text-[#7cc1f3] font-bold text-sm flex items-center justify-center shrink-0">
                      {req.patientName
                        .split(/\s+/)
                        .map((w) => w[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-sm sm:text-base text-[#02307d] dark:text-[#fbfeff]">
                          {req.patientName}
                        </p>
                        <span dir="ltr" className="text-xs font-mono text-[#64748b] dark:text-[#94a3b8] break-all">
                          {req.patientId}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            req.statusId === 1
                              ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                              : req.statusId === 2
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                          }`}
                        >
                          {req.statusId === 1
                            ? (isAr ? "قيد الانتظار" : "Pending")
                            : req.statusId === 2
                            ? (isAr ? "معتمد" : "Approved")
                            : req.statusId === 4
                            ? (isAr ? "ملغى الصلاحية" : "Revoked")
                            : (isAr ? "مرفوض" : "Rejected")}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded-full bg-[#eff6ff] text-[#078bde] font-semibold">
                          {req.permission}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[#2b2b2b] text-slate-700 dark:text-[#bacfd7]">
                          {req.categories}
                        </span>
                        {req.date && (
                          <span className="px-2 py-0.5 rounded-full bg-slate-50 dark:bg-[#2b2b2b] text-slate-500">
                            {formatDate(req.date, language)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedRequest(req)}
                      className="px-4 h-9 rounded-[8px] border border-[#dde7ff] dark:border-[#3f4042] bg-white dark:bg-[#2b2b2b] text-xs font-semibold text-[#02307d] dark:text-[#fbfeff] hover:bg-slate-50 cursor-pointer"
                    >
                      {isAr ? "عرض تفاصيل الطلب" : "View Request Details"}
                    </button>
                    {req.statusId === 1 && (
                      <button
                        type="button"
                        disabled={cancelingId === req.id}
                        onClick={() => void handleCancelPending(req)}
                        className="px-4 h-9 rounded-[8px] bg-[#fee2e2] hover:bg-[#fecaca] dark:bg-rose-950/60 text-xs font-semibold text-[#b91c1c] dark:text-rose-300 cursor-pointer disabled:opacity-60"
                      >
                        {cancelingId === req.id
                          ? (isAr ? "جارٍ الإلغاء..." : "Canceling...")
                          : (isAr ? "إلغاء الطلب المعلق" : "Cancel Pending Request")}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {selectedRequest && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" className="bg-white dark:bg-[#232b3b] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#02307d] text-white flex items-center justify-between">
              <h2 className="font-bold text-base">
                {isAr ? "تفاصيل طلب الوصول" : "Request Details"}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <div>
                <p className="text-xs text-[#64748b]">{isAr ? "المريض" : "Patient"}</p>
                <p className="font-bold text-[#01091e] dark:text-[#fbfeff]">{selectedRequest.patientName}</p>
                <p dir="ltr" className="text-xs font-mono text-[#64748b] break-all">{selectedRequest.patientId}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-[#64748b]">{isAr ? "الصلاحية" : "Permission"}</p>
                  <p className="font-semibold text-[#02307d] dark:text-[#7cc1f3]">{selectedRequest.permission}</p>
                </div>
                <div>
                  <p className="text-xs text-[#64748b]">{isAr ? "التاريخ" : "Submitted"}</p>
                  <p className="font-semibold">{selectedRequest.date ? formatDate(selectedRequest.date, language) : "—"}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-[#64748b]">{isAr ? "الفئات المطلوبة" : "Categories"}</p>
                <p className="font-medium">{selectedRequest.categories}</p>
              </div>
              {selectedRequest.note && (
                <div>
                  <p className="text-xs text-[#64748b]">{isAr ? "ملاحظة / سبب الطلب" : "Note / Reason"}</p>
                  <p className="text-xs leading-relaxed text-[#41474f] dark:text-[#bacfd7]">{selectedRequest.note}</p>
                </div>
              )}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedRequest(null)}
                  className="px-4 h-9 rounded-lg bg-[#02307d] text-white text-xs font-semibold cursor-pointer"
                >
                  {isAr ? "إغلاق" : "Close"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
