"use client";

import React from "react";
import { DoctorNavbar, DoctorFooter } from "@/features/doctor";
import { useAuth } from "@/lib/auth/auth-context";
import { useDoctorAccessRequests } from "@/features/doctor/hooks/use-doctor-access-requests";
import {
  DoctorDashboardHero,
  DoctorDashboardStatsAndActions,
  RecentPatientsSection,
} from "@/features/doctor/components/dashboard/doctor-dashboard-sections";
import { AccessRequestsPanel } from "@/features/doctor/components/access-requests/access-requests-panel";

export default function DoctorHomePage() {
  const { userName } = useAuth();
  const vm = useDoctorAccessRequests();

  const greetingDoctorName = vm.isDemo
    ? vm.doctorDisplayName
    : userName || vm.doctorDisplayName;

  return (
    <div
      className="bg-white dark:bg-[#01091e] min-h-screen flex flex-col text-slate-900 dark:text-[#fbfeff] selection:bg-[#078BDE]/30 selection:text-[#078BDE]"
      data-node-id="353:9999"
      data-name="Home home doctor"
    >
      <DoctorNavbar />

      {vm.toastMessage && (
        <div className="fixed bottom-6 end-6 z-50 bg-[#02307d] text-white px-5 py-3 rounded-2xl shadow-2xl border border-sky-400/30 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <p className="text-xs sm:text-sm font-medium">{vm.toastMessage}</p>
        </div>
      )}

      <DoctorDashboardHero greetingDoctorName={greetingDoctorName} />

      <main className="max-w-[1280px] w-full mx-auto px-4 sm:px-[32px] py-[32px] flex flex-col gap-[44px]">
        {vm.loadError && !vm.isDemo && (
          <div className="rounded-[12px] border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/60 px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300 font-medium">
            {vm.loadError}
          </div>
        )}

        <DoctorDashboardStatsAndActions
          totalPatientsCount={vm.totalPatientsCount}
          pendingCount={vm.pendingRequests.length}
          totalRequestsCount={vm.requests.length}
          recentPatientsCount={vm.recentPatients.length}
        />

        <div id="pending-requests">
          <AccessRequestsPanel
            doctorDisplayName={vm.doctorDisplayName}
            requests={vm.requests}
            onCancelRequest={vm.cancelRequest}
            isLoading={vm.isLoading}
            loadError={null}
            isDemo={vm.isDemo}
            headerActionHref="/doctor/access-requests"
            headerActionLabel="Open full Access Requests →"
          />
        </div>

        <RecentPatientsSection patients={vm.recentPatients} isDemo={vm.isDemo} />
      </main>

      <DoctorFooter />
    </div>
  );
}
