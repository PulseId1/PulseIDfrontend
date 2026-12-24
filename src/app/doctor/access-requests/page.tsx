"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import { DoctorNavbar, DoctorFooter } from "@/features/doctor";
import { DashboardService } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/language-context";
import { getDoctorCopy, type DoctorCopyKey } from "@/lib/i18n/dictionaries/doctor";
import { useDoctorAccessRequests } from "@/features/doctor/hooks/use-doctor-access-requests";
import { AccessRequestsPanel } from "@/features/doctor/components/access-requests/access-requests-panel";
import { SimpleAccessRequestCard } from "@/features/doctor/components/access-requests/simple-access-request-card";
import type { DoctorPatientResult } from "@/features/doctor/types/access";

function AccessRequestsContent() {
  const { dict } = useLanguage();
  const t = (key: DoctorCopyKey) => getDoctorCopy(dict.doctor, key);
  const vm = useDoctorAccessRequests();

  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupMatches, setLookupMatches] = useState<DoctorPatientResult[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<DoctorPatientResult | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleLookup = async (val: string) => {
    setLookupQuery(val);
    const trimmed = val.trim();
    if (!trimmed) {
      setLookupMatches([]);
      return;
    }
    if (vm.isDemo) {
      const q = trimmed.toLowerCase();
      setLookupMatches(
        [
          {
            id: "PID-8924-EGY",
            name: "Ahmed Hassan",
            pulseId: "PID-8924-EGY",
            nationalId: "28809140102345",
            initials: "AH",
            avatarBg: "bg-[#dbeafe] dark:bg-[#078bde]/20",
            avatarText: "text-[#078bde] dark:text-[#34d8e1]",
            statusText: "Consent required",
            statusBg: "bg-[#fffbeb]",
            statusTextColor: "text-[#b45309]",
            age: "34 Yrs",
            sex: "Male",
            location: "Cairo",
            hasAccess: false,
            bloodType: "O+",
            conditions: [],
            allergies: [],
            medications: [],
            vitals: { bp: "—", hr: "—", glucose: "—" },
            emergencyContact: { name: "—", relation: "—", phone: "—" },
          },
          {
            id: "PID-6350-EGY",
            name: "Ahmed Hassan Ali",
            pulseId: "PID-6350-EGY",
            nationalId: "28305120104891",
            initials: "AA",
            avatarBg: "bg-[#f3e8ff] dark:bg-purple-950/60",
            avatarText: "text-[#9333ea] dark:text-purple-300",
            statusText: "Consent required",
            statusBg: "bg-[#fffbeb]",
            statusTextColor: "text-[#b45309]",
            age: "41 Yrs",
            sex: "Male",
            location: "Giza",
            hasAccess: false,
            bloodType: "B+",
            conditions: [],
            allergies: [],
            medications: [],
            vitals: { bp: "—", hr: "—", glucose: "—" },
            emergencyContact: { name: "—", relation: "—", phone: "—" },
          },
        ].filter(
          (m) => m.name.toLowerCase().includes(q) || m.pulseId.toLowerCase().includes(q)
        )
      );
      return;
    }

    setIsSearching(true);
    try {
      const results = await DashboardService.searchPatients(trimmed);
      setLookupMatches(
        results.slice(0, 6).map((item, idx) => ({
          id: String(item.id || `live-${idx}`),
          name: item.nameEn || item.nameAr || "Patient",
          pulseId: String(item.id || "—"),
          nationalId: "",
          initials: (item.nameEn || item.nameAr || "PT").slice(0, 2).toUpperCase(),
          avatarBg: "bg-[#dbeafe] dark:bg-[#078bde]/20",
          avatarText: "text-[#078bde] dark:text-[#34d8e1]",
          statusText: "Consent required",
          statusBg: "bg-[#fffbeb]",
          statusTextColor: "text-[#b45309]",
          age: "Verified",
          sex: item.genderTypeId === 1 ? "Male" : item.genderTypeId === 2 ? "Female" : "Patient",
          location: "Verified",
          hasAccess: false,
          bloodType: "Restricted",
          conditions: [],
          allergies: [],
          medications: [],
          vitals: { bp: "—", hr: "—", glucose: "—" },
          emergencyContact: { name: "—", relation: "—", phone: "—" },
        }))
      );
    } catch {
      setLookupMatches([]);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div
      className="bg-white dark:bg-[#01091e] min-h-screen flex flex-col text-slate-900 dark:text-[#fbfeff] selection:bg-[#078BDE]/30 selection:text-[#078BDE]"
      data-node-id="1041:16362"
      data-name="Access Requests"
    >
      <DoctorNavbar />

      {vm.toastMessage && (
        <div className="fixed bottom-6 end-6 z-50 bg-[#02307d] text-white px-5 py-3 rounded-2xl shadow-2xl border border-sky-400/30 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <p className="text-xs sm:text-sm font-medium">{vm.toastMessage}</p>
        </div>
      )}

      <main className="w-full flex-1 flex flex-col">
        {/* Intro & Quick Actions */}
        <div className="bg-[#f3f9fe] dark:bg-[#2b2b2b] w-full border-b border-[#dde7ff]/40">
          <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-[32px] py-[28px] flex flex-col gap-[20px]">
            <div className="flex gap-[8px] items-center">
              <Image
                src="/assets/doctor/access-requests/imgHouse.svg"
                alt=""
                width={15}
                height={15}
              />
              <Link
                href="/doctor"
                className="text-[13px] text-[#078bde] dark:text-[#34d8e1] hover:underline"
              >
                {t("Home")}
              </Link>
              <Image
                src="/assets/doctor/access-requests/imgChevronRight.svg"
                alt=""
                width={12}
                height={12}
              />
              <span className="text-[#64748b] dark:text-[#bacfd7] text-[13px]">
                {t("Access Requests")}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <p className="text-[#64748b] dark:text-[#bacfd7] text-[13px]">
                {t("Welcome back,")} {vm.doctorDisplayName}
              </p>
              <h1 className="font-bold leading-[1.25] text-[30px] sm:text-[36px] text-[#02307d] dark:text-[#7cc1f3] tracking-[-0.4px]">
                {t("Access Requests")}
              </h1>
              <p className="text-[15px] sm:text-[16px] text-[#41474f] dark:text-[#bacfd7]">
                {t("Send medical record access requests to patients and track their response status.")}
              </p>
            </div>
          </div>
        </div>

        <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-[32px] py-[28px] flex flex-col gap-[28px]">
          {/* Simple Quick Request Creator (Figma 1041:15837 / 1041:15838) */}
          <div className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] p-5 sm:p-6 flex flex-col gap-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-bold text-[18px] text-[#02307d] dark:text-[#7cc1f3]">
                  New Access Request
                </h2>
                <p className="text-[13px] text-[#64748b] dark:text-[#bacfd7]">
                  Find a patient or use{" "}
                  <Link href="/doctor/find-patient" className="text-[#078bde] hover:underline font-medium">
                    Find Patient
                  </Link>{" "}
                  to select them and configure record access.
                </p>
              </div>
            </div>

            <div className="relative">
              <div className="bg-[#f8fbff] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] flex items-center gap-2.5 px-3.5 h-[44px] rounded-[8px] focus-within:border-[#078bde]">
                <Image
                  src="/assets/doctor/access-requests/imgSearch.svg"
                  alt=""
                  width={16}
                  height={16}
                />
                <input
                  type="text"
                  value={lookupQuery}
                  onChange={(e) => void handleLookup(e.target.value)}
                  placeholder="Type patient name or Pulse ID to request access..."
                  className="bg-transparent outline-none text-[14px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#64748b] flex-1"
                />
                {isSearching && (
                  <span className="text-[11px] font-medium text-[#078bde]">Searching...</span>
                )}
              </div>

              {lookupMatches.length > 0 && !selectedPatient && (
                <div className="mt-2 rounded-[10px] border border-[#dde7ff] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] divide-y divide-[#eef2ff] dark:divide-[#3f4042] max-h-48 overflow-y-auto">
                  {lookupMatches.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSelectedPatient(m);
                        setLookupMatches([]);
                      }}
                      className="w-full px-3.5 py-2.5 text-start hover:bg-[#f3f9fe] dark:hover:bg-[#3f4042] flex items-center justify-between gap-2 text-[13px] cursor-pointer"
                    >
                      <span className="font-semibold text-[#02307d] dark:text-[#7cc1f3]">
                        {m.name}
                      </span>
                      <span className="text-[11px] text-[#64748b] dark:text-[#bacfd7]">
                        Select → {m.pulseId}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {selectedPatient && (
              <SimpleAccessRequestCard
                patient={selectedPatient}
                onCancelSelection={() => setSelectedPatient(null)}
                onSubmitRequest={async (payload) => {
                  const ok = await vm.sendAccessRequest(payload);
                  if (ok) {
                    setSelectedPatient(null);
                    setLookupQuery("");
                  }
                  return ok;
                }}
              />
            )}
          </div>

          {/* Privacy Guidance (Figma 1041:15886) */}
          <div
            className="bg-[#f3f9fe] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[12px] p-5 flex gap-3.5 items-start"
            data-node-id="1041:15886"
          >
            <ShieldCheck className="w-5 h-5 text-[#078bde] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[14px] text-[#02307d] dark:text-[#7cc1f3]">
                {vm.requests.length} requests sent to patients
              </p>
              <p className="text-[13px] text-[#64748b] dark:text-[#bacfd7] mt-0.5">
                Patients review your reason, categories, and permission level before granting record access.
              </p>
            </div>
          </div>

          {/* Simple Access Requests List (Figma 1041:16101) */}
          <AccessRequestsPanel
            doctorDisplayName={vm.doctorDisplayName}
            requests={vm.requests}
            onCancelRequest={vm.cancelRequest}
            isLoading={vm.isLoading}
            loadError={vm.loadError}
            isDemo={vm.isDemo}
            showSearchFilter
          />
        </div>
      </main>

      <DoctorFooter />
    </div>
  );
}

export default function AccessRequestsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white dark:bg-[#01091e]" />}>
      <AccessRequestsContent />
    </Suspense>
  );
}
