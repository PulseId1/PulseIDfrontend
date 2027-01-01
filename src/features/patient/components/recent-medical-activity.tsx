"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/lib/auth/auth-context";
import {
  DiagnosesService,
  LabTestsService,
  MedicalService,
  OTCService,
  PatientService,
  PrescriptionService,
  RadiologyTestsService,
  formatClinicianDisplayName,
  resolveClinicianMap,
} from "@/lib/api";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, isMeaningfulText } from "@/lib/i18n/formatters";
import {
  extractStandardRecentActivities,
  type StandardRecentActivityRow,
} from "../utils/recent-activity-mapper";

interface ActivityItem {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly time: string;
  readonly provider: string;
  readonly iconSrc: string;
  readonly iconWidth: number;
  readonly iconHeight: number;
  readonly href: string;
  readonly nodeId: string;
}

const RECENT_ACTIVITIES: readonly ActivityItem[] = [
  {
    id: "act-prescription",
    title: "Prescription",
    subtitle: "Prescription Refill & Dosage Details",
    time: "Today, 10:30 AM",
    provider: "Verified by Dr. Hassan",
    iconSrc: "/assets/patient-home/activity-prescription.svg",
    iconWidth: 21,
    iconHeight: 23,
    href: "/patient/records?tab=prescriptions",
    nodeId: "299:5032",
  },
  {
    id: "act-lab",
    title: "Lab Tests",
    subtitle: "Comprehensive Metabolic Panel & CBC",
    time: "Yesterday, 04:15 PM",
    provider: "Cairo Clinical Labs",
    iconSrc: "/assets/patient-home/activity-lab-results.svg",
    iconWidth: 21,
    iconHeight: 21,
    href: "/patient/records?tab=labs",
    nodeId: "299:5051",
  },
  {
    id: "act-diagnosis",
    title: "Diagnosis",
    subtitle: "Routine Cardiology & Vitals Consultation",
    time: "Oct 24, 2026",
    provider: "Cardiology Dept.",
    iconSrc: "/assets/patient-home/activity-diagnosis.svg",
    iconWidth: 23,
    iconHeight: 23,
    href: "/patient/records?tab=diagnoses",
    nodeId: "299:5070",
  },
  {
    id: "act-imaging",
    title: "Radiology",
    subtitle: "Chest X-Ray & Digital Radiology Scan",
    time: "Oct 20, 2026",
    provider: "Al Borg Scan Center",
    iconSrc: "/assets/patient-home/activity-imaging.svg",
    iconWidth: 21,
    iconHeight: 21,
    href: "/patient/records?tab=radiology",
    nodeId: "299:5089",
  },
];

export function RecentMedicalActivity() {
  const { isDemo, userId } = useAuth();
  const { language, dict } = useLanguage();
  const [liveActivities, setLiveActivities] = useState<ActivityItem[]>([]);
  const [activityError, setActivityError] = useState<string | null>(null);

  const resetKey = `${isDemo}:${userId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setLiveActivities([]);
    setActivityError(null);
  }

  useEffect(() => {
    if (isDemo || !userId) return;
    let active = true;

    async function loadRecentActivities() {
      let rows: StandardRecentActivityRow[] = [];
      let dashboardFailed = false;

      try {
        const res = await PatientService.getMedicalActivityDashboard(userId!);
        if (!active) return;
        rows = extractStandardRecentActivities(res, 6);
      } catch {
        dashboardFailed = true;
      }

      // If PatientMedicalActivityDashBoard returned empty placeholder shell,
      // aggregate live activities cleanly from Swagger domain record endpoints
      // across the 6 standard /patient/records categories only.
      if (rows.length === 0) {
        const [histRes, labRes, radRes, diagRes, rxRes, otcRes] =
          await Promise.allSettled([
            MedicalService.getPastMedicalHistory(userId!, 1, 10),
            LabTestsService.getAll(userId!, undefined, 1, 10),
            RadiologyTestsService.getAll(userId!, undefined, 1, 10),
            DiagnosesService.getAll(userId!, undefined, 1, 10),
            PrescriptionService.getAllPrescriptions(userId!, undefined, 1, 10),
            OTCService.getAll(userId!, undefined, 1, 10),
          ]);

        if (!active) return;

        const allDomainFailed =
          histRes.status === "rejected" &&
          labRes.status === "rejected" &&
          radRes.status === "rejected" &&
          diagRes.status === "rejected" &&
          rxRes.status === "rejected" &&
          otcRes.status === "rejected";

        if (allDomainFailed && dashboardFailed) {
          setActivityError("Unable to load recent medical activity.");
          return;
        }

        rows = extractStandardRecentActivities(
          {
            pastMedicalHistory:
              histRes.status === "fulfilled" ? histRes.value.result || [] : [],
            labTests: labRes.status === "fulfilled" ? labRes.value.result || [] : [],
            radiologyTests:
              radRes.status === "fulfilled" ? radRes.value.result || [] : [],
            medicalDiagnoses:
              diagRes.status === "fulfilled" ? diagRes.value.result || [] : [],
            prescription: rxRes.status === "fulfilled" ? rxRes.value.result || [] : [],
            otc: otcRes.status === "fulfilled" ? otcRes.value.result || [] : [],
          },
          6,
        );
      }

      if (!active) return;

      const clinicianMap = await resolveClinicianMap(
        rows.flatMap(({ entry }) => [
          typeof entry.doctorId === "string" ? entry.doctorId : null,
          typeof entry.pharmacistId === "string" ? entry.pharmacistId : null,
        ])
      );
      if (!active) return;

      setActivityError(null);
      setLiveActivities(
        rows.map(({ meta, entry }, idx) => {
          const localizedTitle =
            dict.patient.messages[meta.titleKey] || meta.titleKey;
          const localizedDoctorName =
            language === "ar"
              ? entry.doctorNameAr || entry.doctorNameEn
              : entry.doctorNameEn || entry.doctorNameAr;
          const docId =
            typeof entry.doctorId === "string" && entry.doctorId.trim()
              ? entry.doctorId.trim().toLowerCase()
              : null;
          const pharmId =
            typeof entry.pharmacistId === "string" && entry.pharmacistId.trim()
              ? entry.pharmacistId.trim().toLowerCase()
              : null;
          const resolvedClinicianName = docId
            ? formatClinicianDisplayName(clinicianMap[docId], language, {
                roleHint: meta.category === "otc" ? "pharmacist" : "doctor",
              })
            : pharmId
            ? formatClinicianDisplayName(clinicianMap[pharmId], language, {
                roleHint: "pharmacist",
              })
            : undefined;
          const providerRaw = [
            entry.providerName,
            localizedDoctorName,
            entry.doctorName,
            resolvedClinicianName,
            entry.labDoctorName,
            entry.labName,
            entry.radiologyDoctorName,
            entry.radiologyCenterName,
            entry.pharmacyDoctorName,
            entry.pharmacyName,
            entry.clinicName,
            entry.facility,
          ].find((v) => isMeaningfulText(typeof v === "string" ? v : null));
          const subtitleRaw = [entry.name, entry.description].find((v) =>
            isMeaningfulText(typeof v === "string" ? v : null),
          );

          return {
            id: `${meta.category}-${String(entry.id ?? idx)}`,
            title: localizedTitle,
            subtitle: subtitleRaw
              ? String(subtitleRaw).trim()
              : dict.patient.messages["Recent health update"],
            time: entry.date
              ? formatDate(String(entry.date), language)
              : dict.patient.messages.Recent,
            provider: providerRaw ? String(providerRaw).trim() : "PulseID Network",
            iconSrc: meta.iconSrc,
            iconWidth: meta.iconWidth,
            iconHeight: meta.iconHeight,
            href: meta.href,
            nodeId: `live-act-${meta.category}-${idx}`,
          };
        }),
      );
    }

    void loadRecentActivities();
    return () => {
      active = false;
    };
  }, [dict, isDemo, language, userId]);

  const activities = isDemo
    ? RECENT_ACTIVITIES.map((item) => ({
        ...item,
        title: dict.patient.messages[item.title as keyof typeof dict.patient.messages],
        subtitle:
          dict.patient.messages[item.subtitle as keyof typeof dict.patient.messages],
        time: dict.patient.messages[item.time as keyof typeof dict.patient.messages],
      }))
    : liveActivities;

  return (
    <section
      id="recent-activity"
      className="w-full bg-white dark:bg-[#0B192B] py-[80px] transition-colors"
      data-node-id="299:5018"
    >
      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8" data-node-id="299:5019">
        {/* Section Heading matching Figma Node 299:5020 */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-[48px] w-full" data-node-id="299:5020">
          <div className="flex flex-col gap-[8px] items-start max-w-[683px]" data-node-id="299:5021">
            <h2
              className="font-heading font-bold text-[30px] sm:text-[36px] text-[#02307D] dark:text-[#fbfeff] leading-normal"
              data-node-id="299:5023"
            >
              {dict.patient.messages["Recent Medical Activity"]}
            </h2>
            <p
              className="font-sans font-normal text-[15px] sm:text-[16px] text-[#41474F] dark:text-[#bacfd7] leading-normal"
              data-node-id="299:5025"
            >
              {dict.patient.messages["Seamlessly synchronizing diagnostic evaluations, digital lab releases, and clinical consults."]}
            </p>
          </div>

          <Link
            href="/patient/records"
            className="flex items-center gap-[6px] text-[#078BDE] dark:text-[#7cc1f3] hover:text-[#056AA8] dark:hover:text-[#34d8e1] font-bold text-[14px] leading-normal transition-colors group shrink-0"
            data-node-id="299:5026"
          >
            <span data-node-id="299:5028">{dict.patient.messages["See All Activity"]}</span>
            <div className="size-[12px] relative shrink-0 group-hover:translate-x-1 transition-transform" data-node-id="299:5029">
              <Image
                src="/assets/patient-home/activity-see-all-arrow.svg"
                alt=""
                width={12}
                height={12}
                unoptimized
                className="w-full h-full object-contain"
              />
            </div>
          </Link>
        </div>

        {/* 4 Cards Grid matching Figma Node 299:5031 */}
        {!isDemo && activityError && (
          <div className="mb-6 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 rounded-xl px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300">
            {activityError}
          </div>
        )}
        {!isDemo && activities.length === 0 ? (
          <div className="bg-[#F8FBFF] dark:bg-[#2b2b2b] border border-dashed border-[#D0DEFF] dark:border-[#292b2f] rounded-[16px] p-8 text-center text-sm text-[#41474F] dark:text-[#bacfd7]">
            {dict.patient.messages["No recent medical activity recorded yet for your account."]}
          </div>
        ) : (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[24px] items-stretch justify-center w-full"
          data-node-id="299:5031"
        >
          {activities.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] rounded-[16px] p-[25px] flex flex-col justify-between hover:border-[#078BDE] dark:hover:border-[#34d8e1] hover:shadow-md transition-all transform hover:-translate-y-1 group"
              data-node-id={item.nodeId}
            >
              {/* Top Row: Icon Badge + Time Badge */}
              <div className="flex items-center justify-between pb-[24px] w-full">
                <div className="bg-[rgba(142,191,222,0.2)] dark:bg-[#078bde]/15 rounded-[16px] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] size-[56px] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <div
                    className="relative shrink-0"
                    style={{ width: `${item.iconWidth}px`, height: `${item.iconHeight}px` }}
                  >
                    <Image
                      src={item.iconSrc}
                      alt=""
                      width={item.iconWidth}
                      height={item.iconHeight}
                      unoptimized
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>

                <div className="bg-[#EAEDF6] dark:bg-[#2b2b2b] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[12px] px-[11px] py-[5px] shrink-0">
                  <span className="font-sans font-semibold text-[12px] text-[#02307D] dark:text-[#bacfd7] leading-normal whitespace-nowrap">
                    {item.time}
                  </span>
                </div>
              </div>

              {/* Middle: Title + Subtitle */}
              <div className="flex flex-col gap-[4px] items-start w-full">
                <h3 className="font-heading font-bold text-[16px] text-[#02307D] dark:text-[#fbfeff] leading-normal w-full">
                  {item.title}
                </h3>
                <p className="font-sans font-normal text-[12px] text-[#41474F] dark:text-[#bacfd7] leading-normal w-full">
                  {item.subtitle}
                </p>
              </div>

              {/* Bottom: Provider Link + Chevron */}
              <div className="pt-[16px] w-full">
                <div className="border-t border-[#DDE7FF] dark:border-[#292b2f] pt-[17px] flex items-center justify-between w-full">
                  <span className="font-sans font-semibold text-[12px] text-[#078BDE] dark:text-[#7cc1f3] leading-normal whitespace-nowrap group-hover:underline">
                    {item.provider}
                  </span>
                  <div className="w-[5px] h-[8px] relative shrink-0 group-hover:translate-x-1 transition-transform">
                    <Image
                      src="/assets/patient-home/activity-chevron.svg"
                      alt=""
                      width={5}
                      height={8}
                      unoptimized
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
        )}
      </div>
    </section>
  );
}
