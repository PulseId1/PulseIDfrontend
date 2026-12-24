"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/lib/auth/auth-context";
import {
  DiagnosesService,
  LabTestsService,
  OTCService,
  PatientService,
  PrescriptionService,
  RadiologyTestsService,
} from "@/lib/api";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, isMeaningfulText } from "@/lib/i18n/formatters";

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

    const extractRows = (payload: unknown): Record<string, unknown>[] => {
      if (Array.isArray(payload)) {
        return payload.filter(
          (item): item is Record<string, unknown> =>
            Boolean(item) && typeof item === "object"
        );
      }
      if (!payload || typeof payload !== "object") return [];
      const obj = payload as Record<string, unknown>;
      for (const key of ["recentActivity", "result", "activities", "recentActivities", "items", "data"]) {
        if (Array.isArray(obj[key])) {
          return (obj[key] as unknown[]).filter(
            (item): item is Record<string, unknown> =>
              Boolean(item) && typeof item === "object"
          );
        }
      }
      const combined: Record<string, unknown>[] = [];
      const categoryMap: Array<[string, string]> = [
        ["prescriptions", "Prescription"],
        ["labTests", "Lab Tests"],
        ["diagnoses", "Diagnosis"],
        ["medicalDiagnoses", "Diagnosis"],
        ["radiologyTests", "Radiology"],
        ["otc", "OTC"],
      ];
      for (const [bucket, label] of categoryMap) {
        if (Array.isArray(obj[bucket])) {
          for (const raw of obj[bucket] as unknown[]) {
            if (raw && typeof raw === "object") {
              combined.push({ type: label, ...(raw as Record<string, unknown>) });
            }
          }
        }
      }
      return combined;
    };

    const resolveVisuals = (rawType: string) => {
      const lower = rawType.toLowerCase();
      if (lower.includes("lab")) {
        return {
          iconSrc: "/assets/patient-home/activity-lab-results.svg",
          iconWidth: 21,
          iconHeight: 21,
          href: "/patient/records?tab=labs",
        };
      }
      if (lower.includes("diag")) {
        return {
          iconSrc: "/assets/patient-home/activity-diagnosis.svg",
          iconWidth: 23,
          iconHeight: 23,
          href: "/patient/records?tab=diagnoses",
        };
      }
      if (lower.includes("rad") || lower.includes("imag") || lower.includes("xray")) {
        return {
          iconSrc: "/assets/patient-home/activity-imaging.svg",
          iconWidth: 21,
          iconHeight: 21,
          href: "/patient/records?tab=radiology",
        };
      }
      if (lower.includes("otc")) {
        return {
          iconSrc: "/assets/patient-home/activity-prescription.svg",
          iconWidth: 21,
          iconHeight: 23,
          href: "/patient/records?tab=otc",
        };
      }
      return {
        iconSrc: "/assets/patient-home/activity-prescription.svg",
        iconWidth: 21,
        iconHeight: 23,
        href: "/patient/records?tab=prescriptions",
      };
    };

    async function loadRecentActivities() {
      let rows: Record<string, unknown>[] = [];
      let dashboardFailed = false;

      try {
        const res = await PatientService.getMedicalActivityDashboard(userId!);
        if (!active) return;
        rows = extractRows(res);
      } catch {
        dashboardFailed = true;
      }

      // If PatientMedicalActivityDashBoard returned empty placeholder shell (0 arrays),
      // aggregate live activities cleanly from Swagger domain record endpoints.
      if (rows.length === 0) {
        const [rxRes, labRes, radRes, diagRes, otcRes] = await Promise.allSettled([
          PrescriptionService.getAllPrescriptions(userId!, undefined, 1, 10),
          LabTestsService.getAll(userId!, undefined, 1, 10),
          RadiologyTestsService.getAll(userId!, undefined, 1, 10),
          DiagnosesService.getAll(userId!, undefined, 1, 10),
          OTCService.getAll(userId!, undefined, 1, 10),
        ]);

        if (!active) return;

        const allDomainFailed =
          rxRes.status === "rejected" &&
          labRes.status === "rejected" &&
          radRes.status === "rejected" &&
          diagRes.status === "rejected" &&
          otcRes.status === "rejected";

        if (allDomainFailed && dashboardFailed) {
          setActivityError("Unable to load recent medical activity.");
          return;
        }

        const aggregated: Record<string, unknown>[] = [];
        if (rxRes.status === "fulfilled") {
          for (const item of rxRes.value.result || []) {
            aggregated.push({ type: "Prescription", ...item });
          }
        }
        if (labRes.status === "fulfilled") {
          for (const item of labRes.value.result || []) {
            aggregated.push({ type: "Lab Tests", ...item });
          }
        }
        if (radRes.status === "fulfilled") {
          for (const item of radRes.value.result || []) {
            aggregated.push({ type: "Radiology", ...item });
          }
        }
        if (diagRes.status === "fulfilled") {
          for (const item of diagRes.value.result || []) {
            aggregated.push({ type: "Diagnosis", ...item });
          }
        }
        if (otcRes.status === "fulfilled") {
          for (const item of otcRes.value.result || []) {
            aggregated.push({ type: "OTC", ...item });
          }
        }

        aggregated.sort((a, b) => {
          const tA = a.date ? new Date(String(a.date)).getTime() : 0;
          const tB = b.date ? new Date(String(b.date)).getTime() : 0;
          return (Number.isNaN(tB) ? 0 : tB) - (Number.isNaN(tA) ? 0 : tA);
        });
        rows = aggregated;
      }

      if (!active) return;
      setActivityError(null);
      setLiveActivities(
        rows.slice(0, 4).map((entry, idx) => {
          const rawTitle = String(
            entry.recordType || entry.type || entry.category || entry.title || dict.patient.messages["Clinical Record"]
          );
          const localizedTitle =
            dict.patient.messages[rawTitle as keyof typeof dict.patient.messages] || rawTitle;
          const visuals = resolveVisuals(rawTitle);
          const localizedDoctorName =
            language === "ar"
              ? entry.doctorNameAr || entry.doctorNameEn
              : entry.doctorNameEn || entry.doctorNameAr;
          const providerRaw = [
            entry.providerName,
            localizedDoctorName,
            entry.doctorName,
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
            isMeaningfulText(typeof v === "string" ? v : null)
          );

          return {
            id: String(entry.id ?? `live-act-${idx}`),
            title: localizedTitle,
            subtitle: subtitleRaw
              ? String(subtitleRaw).trim()
              : dict.patient.messages["Recent health update"],
            time: entry.date ? formatDate(String(entry.date), language) : dict.patient.messages.Recent,
            provider: providerRaw ? String(providerRaw).trim() : "PulseID Network",
            ...visuals,
            nodeId: `live-act-${idx}`,
          };
        })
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
