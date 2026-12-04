"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PharmacistNavbar } from "@/features/pharmacist/pharmacist-navbar";
import { HeroOverviewSection } from "@/features/pharmacist/hero-overview-section";
import { QuickActionsSection } from "@/features/pharmacist/quick-actions-section";
import {
  PendingPrescriptionsTable,
  type LivePendingRxSummary,
} from "@/features/pharmacist/pending-prescriptions-table";
import { RecentPatientsSection } from "@/features/pharmacist/recent-patients-section";
import { AiMedicalAssistantDrawer } from "@/features/pharmacist/ai-medical-assistant-drawer";
import { Footer, HeroBackgroundSlider, DEFAULT_PHARMACIST_HERO_SLIDES } from "@/components/common";
import { useAuth } from "@/lib/auth/auth-context";
import { DemoService } from "@/lib/demo/demo-service";
import { PrescriptionService, OTCService } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/language-context";

export default function PharmacistHomePage() {
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const { dict, dir } = useLanguage();
  const t = dict.pharmacist.dashboard;
  const { userId, userName, isDemo } = useAuth();
  const [liveRxItems, setLiveRxItems] = useState<LivePendingRxSummary[]>([]);
  const [todayOpsCount, setTodayOpsCount] = useState<number>(0);
  const [liveError, setLiveError] = useState<string | null>(null);

  const resetKey = `${isDemo}:${userId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setLiveRxItems([]);
    setTodayOpsCount(0);
    setLiveError(null);
  }

  useEffect(() => {
    if (isDemo) return;
    let active = true;
    Promise.allSettled([PrescriptionService.getAllPrescriptions(), OTCService.getAll()]).then(
      ([rxRes, otcRes]) => {
        if (!active) return;
        if (rxRes.status === "rejected" && otcRes.status === "rejected") {
          setLiveError(t.liveDataError);
          return;
        }
        const rxs = rxRes.status === "fulfilled" ? rxRes.value.result || [] : [];
        const otcs =
          otcRes.status === "fulfilled" && "result" in otcRes.value
            ? otcRes.value.result || []
            : [];
        setTodayOpsCount(rxs.length + otcs.length);
        setLiveRxItems(
          rxs.slice(0, 8).map((r, idx) => ({
            id: String(r.id ?? `RX-${idx + 1}`),
            patientName: r.patientId
              ? dict.pharmacist.patient.patientNameWithId.replace("{id}", String(r.patientId))
              : dict.common.nav.fallbackUser.patient,
            status: r.results ? "Completed" : "Pending",
            photo: "/assets/pharmacist/e36177f193c85b45ffc5c98695a3a33c15facbf4.png",
            permission: "Rx",
            medication: r.name || dict.pharmacist.dispense.prescriptionLabel,
            date: r.date ? String(r.date).slice(0, 10) : dict.pharmacist.dispense.recent,
          }))
        );
      }
    );
    return () => {
      active = false;
    };
  }, [
    isDemo,
    userId,
    t.liveDataError,
    dict.common.nav.fallbackUser.patient,
    dict.pharmacist.patient.patientNameWithId,
    dict.pharmacist.dispense.prescriptionLabel,
    dict.pharmacist.dispense.recent,
  ]);

  // Dynamic pharmacist identification matching Doctor / Patient pattern
  const activeAccount = isDemo && typeof window !== "undefined" ? DemoService.getActiveAccount() : null;
  const isPharmacistRole = activeAccount?.role === "pharmacist";
  const pharmacistDisplayName =
    isDemo && isPharmacistRole && activeAccount?.fullName
      ? activeAccount.fullName
      : isDemo
      ? dict.common.nav.fallbackUser.pharmacist
      : userName || dict.common.nav.fallbackUser.pharmacist;

  const greetingPharmacistName = pharmacistDisplayName.endsWith(".")
    ? pharmacistDisplayName
    : `${pharmacistDisplayName}.`;

  return (
    <div
      dir={dir}
      className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] flex flex-col font-sans selection:bg-[#078BDE]/30 selection:text-[#078BDE]"
      data-node-id="609:11802"
      data-name="Home  pharmacist"
    >
      {/* 1. Unified Navigation Header matching Figma Node 609:11904 & 353:10098 */}
      <PharmacistNavbar onOpenAiAssistant={() => setAiAssistantOpen(true)} />

      {/* Main Container */}
      <main className="flex-1 w-full">
        {/* 2. Unified Hero Section matching Figma Node 609:11803 & 353:10000 */}
        <section
          className="w-full relative h-[668px] overflow-hidden bg-[#01091e] flex items-center shrink-0"
          data-node-id="609:11803"
          data-name="Hero Section"
        >
          {/* Background Slides with authentic Pharmacist photo and rotation */}
          <HeroBackgroundSlider
            slides={DEFAULT_PHARMACIST_HERO_SLIDES}
            intervalMs={6000}
            dataNodeId="609:11804"
          />

          {/* Hero Content Container matching Figma Container Node 353:10002 / 609:11809 */}
          <div
            className="relative z-20 max-w-[1280px] w-full mx-auto px-4 sm:px-8 flex flex-col items-start"
            data-node-id="609:11809"
          >
            <div className="max-w-[1216px] w-full flex flex-col items-start" data-node-id="609:11810">
              <div className="flex flex-col items-start pb-[24px]">
                {/* Heading 1 */}
                <div
                  className="font-['Inter'] font-bold text-[38px] sm:text-[64px] flex flex-col gap-[4px] items-start not-italic leading-tight tracking-tight"
                  data-name="Heading 1"
                >
                  <div className="text-white">
                    <p className="leading-normal">{t.welcomeBack}</p>
                  </div>
                  <div className="text-[#078bde] flex items-center gap-3">
                    <p className="leading-normal">{greetingPharmacistName}</p>
                    <div className="size-[28px] sm:size-[36px] relative shrink-0">
                      <Image
                        src="/assets/check-verified-filled.svg"
                        alt={t.verified}
                        width={36}
                        height={36}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Subtitle */}
              <div className="max-w-[672px] pb-[24px] pr-[1.97px]">
                <div className="font-['Inter'] font-normal text-[16px] sm:text-[18px] text-[#eaedf6] max-w-[662px] leading-normal">
                  <p className="leading-normal mb-0">{t.introLine1}</p>
                  <p className="leading-normal">{t.introLine2}</p>
                </div>
              </div>

              {/* Dual CTA Buttons */}
              <div className="pb-[32px]">
                <div className="flex flex-wrap gap-[16px] items-center">
                  {/* Primary: Search Patient */}
                  <Link
                    href="/pharmacist/patient"
                    className="bg-[#078bde] hover:bg-[#0677BF] px-[28px] py-[14px] rounded-[10px] flex items-center justify-center gap-[8px] text-white font-['Inter'] font-semibold text-[16px] leading-normal transition-all cursor-pointer shadow-sm group"
                    data-node-id="609:11818"
                    data-name="Link"
                  >
                    <span className="text-[#eaedf6] group-hover:text-white">{t.searchPatient}</span>
                    <div className="size-[12px] relative shrink-0">
                      <Image
                        src="/assets/doctor/imgContainer.svg"
                        alt=""
                        width={12}
                        height={12}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </Link>

                  {/* Secondary: View Prescriptions */}
                  <Link
                    href="/pharmacist/prescriptions"
                    className="bg-[rgba(2,48,125,0.55)] hover:bg-[rgba(2,48,125,0.85)] border border-[#02307d] px-[28px] py-[14px] rounded-[10px] flex items-center justify-center gap-[8px] text-[#eaedf6] hover:text-white font-['Inter'] font-semibold text-[16px] leading-normal transition-all cursor-pointer"
                    data-node-id="609:11819"
                    data-name="Link"
                  >
                    <span>{t.viewPrescriptions}</span>
                    <div className="size-[12px] relative shrink-0">
                      <Image
                        src="/assets/doctor/imgContainer.svg"
                        alt=""
                        width={12}
                        height={12}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </Link>
                </div>
              </div>

              {/* Social / Trust Strip */}
              <div className="pt-[24px] w-full" data-node-id="609:11821">
                <div
                  className="border-t border-[rgba(255,255,255,0.15)] pt-[33px] flex flex-col sm:flex-row sm:items-center gap-[12px] w-full"
                  data-node-id="609:11822"
                >
                  <div className="pr-[8px]">
                    <p className="font-['Inter'] font-semibold text-[12px] text-[rgba(255,255,255,0.7)] tracking-[1.2px] uppercase leading-[16px]">
                      {t.followPulseId}
                    </p>
                  </div>

                  <div className="flex gap-[8px] items-center">
                    <a
                      href="https://www.facebook.com/share/18GbF7rd25/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="backdrop-blur-[12px] bg-[rgba(192,202,227,0.1)] border-[0.5px] border-[#dde7ff] rounded-[8px] size-[36px] flex items-center justify-center p-[0.5px] hover:bg-[#078bde] transition-colors"
                      title={dict.common.footer.socialAria.facebook}
                    >
                      <div className="size-[16px] relative">
                        <Image
                          src="/assets/doctor/imgSvg.svg"
                          alt=""
                          width={16}
                          height={16}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </a>

                    <a
                      href="https://www.linkedin.com/company/pulseid-tech/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="backdrop-blur-[12px] bg-[rgba(192,202,227,0.1)] border-[0.5px] border-[#dde7ff] rounded-[8px] size-[36px] flex items-center justify-center p-[0.5px] hover:bg-[#078bde] transition-colors"
                      title={dict.common.footer.socialAria.linkedin}
                    >
                      <div className="size-[16px] relative">
                        <Image
                          src="/assets/doctor/imgSvg1.svg"
                          alt=""
                          width={16}
                          height={16}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </a>

                    <a
                      href="https://www.instagram.com/pulseid.eg?evlk=b3hqdTYwam9qMGs1"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="backdrop-blur-[12px] bg-[rgba(192,202,227,0.1)] border-[0.5px] border-[#dde7ff] rounded-[8px] size-[36px] flex items-center justify-center p-[0.5px] hover:bg-[#078bde] transition-colors"
                      title={dict.common.footer.socialAria.instagram}
                    >
                      <div className="size-[16px] relative">
                        <Image
                          src="/assets/doctor/imgSvg2.svg"
                          alt=""
                          width={16}
                          height={16}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            MainContent matching Figma Node 609:11946 (1280x1406.5)
           ========================================================================= */}
        <div
          className="w-full max-w-[1280px] mx-auto px-6 lg:px-[32px] py-10 space-y-10"
          data-node-id="609:11946"
          data-name="MainContent"
        >
          {liveError && !isDemo && (
            <div role="alert" aria-live="assertive" className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 rounded-xl px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300 font-medium">
              {liveError}
            </div>
          )}
          {/* Section 1: HeroOverviewSection → 3 Overview Statistics Cards matching Node 609:11947 */}
          <HeroOverviewSection
            todayOpsCount={isDemo ? 24 : todayOpsCount}
            pendingCount={isDemo ? 8 : liveRxItems.filter((r) => r.status === "Pending").length}
            patientsCount={isDemo ? 148 : new Set(liveRxItems.map((r) => r.patientName)).size}
          />

          {/* Section 2: QuickActionsSection → 3 Action Cards matching Node 609:11993 */}
          <QuickActionsSection />

          {/* Section 3: PendingPrescriptionsTable matching Node 609:12062 */}
          <PendingPrescriptionsTable liveItems={isDemo ? undefined : liveRxItems} />

          {/* Section 4: RecentPatientsSection matching Node 609:12145 */}
          <RecentPatientsSection />
        </div>
      </main>

      {/* Slide-out AI Medical Assistant Drawer */}
      <AiMedicalAssistantDrawer
        isOpen={aiAssistantOpen}
        onClose={() => setAiAssistantOpen(false)}
        patientName={isDemo ? "Ahmed Hassan" : userName || dict.pharmacist.dispense.selectedPatient}
        patientId={isDemo ? "PT-10482" : dict.pharmacist.dispense.livePatientId}
      />

      {/* Authentic PulseID Footer matching Figma Node 652:4887 */}
      <Footer />
    </div>
  );
}
