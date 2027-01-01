"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { DoctorNavbar, DoctorFooter } from "@/features/doctor";
import { useLanguage } from "@/lib/i18n/language-context";
import { getDoctorCopy, type DoctorCopyKey } from "@/lib/i18n/dictionaries/doctor";
import { useDoctorFindPatient } from "@/features/doctor/hooks/use-doctor-find-patient";
import { PatientSearchResultCard } from "@/features/doctor/components/patients/patient-search-result-card";

function FindPatientContent() {
  const { dict } = useLanguage();
  const t = (key: DoctorCopyKey) => getDoctorCopy(dict.doctor, key);
  const vm = useDoctorFindPatient();

  return (
    <div
      className="bg-white dark:bg-[#01091e] min-h-screen flex flex-col text-slate-900 dark:text-[#fbfeff] selection:bg-[#078BDE]/30 selection:text-[#078BDE]"
      data-node-id="1041:15554"
      data-name="Find Patient"
    >
      <DoctorNavbar />

      {vm.notification && (
        <div className="fixed bottom-6 end-6 z-50 bg-[#02307D] text-white px-5 py-3 rounded-2xl shadow-2xl border border-sky-400/30 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <p className="text-xs sm:text-sm font-medium">{vm.notification}</p>
        </div>
      )}

      <main className="flex-1 flex flex-col w-full">
        {/* Page Introduction */}
        <div className="bg-[#f3f9fe] dark:bg-[#2b2b2b] w-full border-b border-[#dde7ff]/40">
          <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-[32px] py-[28px] flex flex-col gap-[20px]">
            <div className="flex gap-[8px] items-center">
              <Image
                src="/assets/doctor/find-patient/imgHouse.svg"
                alt={t("Home icon")}
                width={15}
                height={15}
                className="size-[15px] object-contain"
              />
              <Link
                href="/doctor"
                className="text-[13px] text-[#078bde] dark:text-[#34d8e1] hover:underline"
              >
                {t("Home")}
              </Link>
              <Image
                src="/assets/doctor/find-patient/imgChevronRight.svg"
                alt=""
                width={12}
                height={12}
                className="size-[12px] object-contain"
              />
              <span className="text-[#64748b] dark:text-[#bacfd7] text-[13px]">
                {t("Find Patient")}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <p className="text-[#64748b] dark:text-[#bacfd7] text-[13px]">
                {t("Welcome back,")} {vm.doctorDisplayName}
              </p>
              <h1 className="font-bold leading-[1.25] text-[30px] sm:text-[36px] text-[#02307d] dark:text-[#7cc1f3] tracking-[-0.4px]">
                {t("Find Patient")}
              </h1>
              <p className="text-[15px] sm:text-[16px] text-[#41474f] dark:text-[#bacfd7]">
                {t(
                  "Locate a patient by name, Pulse ID, or National ID, then select their card to request access."
                )}
              </p>
            </div>

            {/* Quick Navigation Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
              <Link
                href="/doctor/find-patient"
                className="bg-white dark:bg-[#3f4042] border-[1.5px] border-[#078bde] rounded-[12px] p-4 flex flex-col gap-1.5 shadow-xs"
              >
                <div className="flex items-center gap-2.5">
                  <Image
                    src="/assets/doctor/find-patient/imgIcon.svg"
                    alt=""
                    width={22}
                    height={22}
                  />
                  <span className="font-semibold text-[15px] text-[#078bde] dark:text-[#34d8e1]">
                    {t("Find Patient")}
                  </span>
                </div>
                <p className="text-[#64748b] dark:text-[#bacfd7] text-[12px]">
                  {t("Secure patient lookup")}
                </p>
              </Link>

              <Link
                href="/doctor/access-requests"
                className="bg-[rgba(192,202,227,0.1)] dark:bg-[#3f4042]/40 border border-[#dde7ff] dark:border-[#292b2f] rounded-[12px] p-4 flex flex-col gap-1.5 hover:bg-white dark:hover:bg-[#3f4042] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Image
                    src="/assets/doctor/access-requests/imgIcon1.svg"
                    alt=""
                    width={22}
                    height={22}
                  />
                  <span className="font-semibold text-[15px] text-[#02307d] dark:text-[#7cc1f3]">
                    {t("Access Requests")}
                  </span>
                </div>
                <p className="text-[#64748b] dark:text-[#bacfd7] text-[12px]">
                  {vm.isDemo
                    ? t("View and manage permission requests")
                    : `${vm.liveCounts.requests} active access requests`}
                </p>
              </Link>

              <Link
                href="/doctor#recent-patients"
                className="bg-[rgba(192,202,227,0.1)] dark:bg-[#3f4042]/40 border border-[#dde7ff] dark:border-[#292b2f] rounded-[12px] p-4 flex flex-col gap-1.5 hover:bg-white dark:hover:bg-[#3f4042] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Image
                    src="/assets/doctor/access-requests/imgGroup.svg"
                    alt=""
                    width={22}
                    height={22}
                  />
                  <span className="font-semibold text-[15px] text-[#02307d] dark:text-[#7cc1f3]">
                    {t("My Patients")}
                  </span>
                </div>
                <p className="text-[#64748b] dark:text-[#bacfd7] text-[12px]">
                  {vm.isDemo
                    ? "148 active patients"
                    : `${vm.liveCounts.patients} authorized patients`}
                </p>
              </Link>
            </div>
          </div>
        </div>

        {/* Main Search & Results Container */}
        <div className="max-w-[1280px] mx-auto w-full px-4 sm:px-[32px] py-[28px] flex flex-col gap-[28px]">
          {/* Search Input Box (Figma 1041:15554 — no "Search by" dropdown) */}
          <div className="border border-[#dde7ff] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] rounded-[16px] p-5 sm:p-[24px] shadow-xs flex flex-col gap-3">
            <label
              htmlFor="doctor-find-patient-input"
              className="font-semibold text-[13px] text-[#02307d] dark:text-[#7cc1f3]"
            >
              Patient name, Pulse ID, or 14-digit National ID
            </label>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <div className="bg-white dark:bg-[#2b2b2b] border border-[#d0deff] dark:border-[#292b2f] flex flex-1 gap-[10px] items-center min-h-[48px] px-[14px] rounded-[8px] focus-within:border-[#078bde] transition-colors">
                <Image
                  src="/assets/doctor/find-patient/imgIcon2.svg"
                  alt=""
                  width={18}
                  height={18}
                  className="size-[18px] object-contain shrink-0"
                />
                <input
                  id="doctor-find-patient-input"
                  type="text"
                  value={vm.searchQuery}
                  onChange={(e) => vm.setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void vm.handleSearch();
                  }}
                  placeholder="Enter full name, Pulse ID, or all 14 digits of National ID..."
                  className="bg-transparent border-none outline-none text-[14px] text-[#01091e] dark:text-[#fbfeff] placeholder-[#64748b] w-full"
                />
              </div>

              <button
                type="button"
                disabled={vm.isSearching}
                onClick={() => void vm.handleSearch()}
                className="bg-[#078bde] hover:bg-[#0079c3] disabled:opacity-60 flex gap-[8px] items-center justify-center min-h-[48px] px-[20px] rounded-[8px] shrink-0 transition-colors cursor-pointer text-white font-semibold text-[14px] shadow-xs"
              >
                <Image
                  src="/assets/doctor/find-patient/imgIcon3.svg"
                  alt=""
                  width={16}
                  height={16}
                />
                <span>{vm.isSearching ? "Searching..." : "Search"}</span>
              </button>
            </div>

            <p className="text-[#64748b] dark:text-[#bacfd7] text-[12px]">
              For a National ID, enter all 14 digits. Click &ldquo;Select&rdquo; on any patient card requiring consent to request access inline.
            </p>
          </div>

          {/* Search Results List (Figma 1041:15571 & 1041:15577 -> 1041:15838) */}
          <div className="flex flex-col gap-4 w-full" data-node-id="1041:15571">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[22px] text-[#02307d] dark:text-[#7cc1f3] tracking-[-0.4px]">
                Search results
              </h2>
              <span className="bg-[#f3f9fe] dark:bg-[#2b2b2b] px-[10px] py-[5px] rounded-full font-semibold text-[11px] text-[#078bde] dark:text-[#34d8e1]">
                {vm.filteredPatients.length}{" "}
                {vm.filteredPatients.length === 1 ? "match" : "matches"}
              </span>
            </div>

            {vm.searchError && !vm.isDemo && (
              <div className="rounded-[12px] border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/60 px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300 font-medium">
                {vm.searchError}
              </div>
            )}

            {vm.filteredPatients.length === 0 ? (
              <div className="border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] p-8 text-center bg-white dark:bg-[#3f4042] text-[#64748b] dark:text-[#bacfd7]">
                <p className="text-[15px] font-medium text-[#02307d] dark:text-[#7cc1f3]">
                  {vm.activeQuery ? "No patients matched your search query" : "No patients searched yet"}
                </p>
                <p className="text-[13px] mt-1">
                  {vm.isDemo
                    ? 'Try searching for "Ahmed Hassan" or "PID-8924-EGY".'
                    : "Enter a patient name, Pulse ID, or National ID above and click Search."}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4 w-full">
                {vm.filteredPatients.map((patient) => (
                  <PatientSearchResultCard
                    key={patient.id}
                    patient={patient}
                    isSelected={vm.selectedForRequestId === patient.id}
                    isPending={vm.pendingPatientIds.has(patient.id.toLowerCase())}
                    onToggleSelect={() => vm.toggleSelectCard(patient.id)}
                    onSubmitRequest={vm.submitAccessRequest}
                  />
                ))}
              </div>
            )}

            {/* Privacy Guidance */}
            <div className="bg-[#f3f9fe] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] flex gap-[14px] items-start p-[20px] rounded-[12px] mt-2">
              <Image
                src="/assets/doctor/find-patient/imgIcon1.svg"
                alt=""
                width={22}
                height={22}
                className="shrink-0 mt-0.5"
              />
              <div className="flex flex-col gap-1">
                <h3 className="font-semibold text-[14px] text-[#02307d] dark:text-[#7cc1f3]">
                  Patient privacy comes first
                </h3>
                <p className="text-[#64748b] dark:text-[#bacfd7] text-[13px]">
                  Search reveals identity details only. Medical information is available solely with valid patient permission.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <DoctorFooter />
    </div>
  );
}

export default function FindPatientDesktopPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white dark:bg-[#01091e]" />}>
      <FindPatientContent />
    </Suspense>
  );
}
