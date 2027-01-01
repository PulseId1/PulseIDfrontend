"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { HeroBackgroundSlider, DEFAULT_DOCTOR_HERO_SLIDES } from "@/components/common";
import { useLanguage } from "@/lib/i18n/language-context";
import { getDoctorCopy, type DoctorCopyKey } from "@/lib/i18n/dictionaries/doctor";
import type { DoctorRecentPatientItem } from "../../types/access";

interface DoctorDashboardHeroProps {
  readonly greetingDoctorName: string;
}

export function DoctorDashboardHero({ greetingDoctorName }: DoctorDashboardHeroProps) {
  const { dict } = useLanguage();
  const t = (key: DoctorCopyKey) => getDoctorCopy(dict.doctor, key);

  return (
    <section
      className="w-full relative min-h-[540px] sm:h-[640px] overflow-hidden bg-[#01091e] flex items-center shrink-0 py-14 sm:py-0"
      data-node-id="353:10000"
    >
      <HeroBackgroundSlider
        slides={DEFAULT_DOCTOR_HERO_SLIDES}
        intervalMs={6000}
        dataNodeId="322:1291"
      />

      <div className="relative z-20 max-w-[1280px] w-full mx-auto px-4 sm:px-8 flex flex-col items-start">
        <div className="max-w-[1216px] w-full flex flex-col items-start">
          <div className="flex flex-col items-start pb-[20px]">
            <div className="font-['Inter'] font-bold text-[36px] sm:text-[60px] flex flex-col gap-[4px] items-start leading-tight tracking-tight">
              <p className="text-white">{t("Welcome back")}</p>
              <p className="text-[#078bde] dark:text-[#34d8e1]">{greetingDoctorName}</p>
            </div>
          </div>

          <div className="max-w-[672px] pb-[24px]">
            <p className="font-['Inter'] font-normal text-[16px] sm:text-[18px] text-[#eaedf6] leading-normal">
              {t("Manage your patients, send medical record access requests, and")}{" "}
              {t("track patient approvals in one secure place.")}
            </p>
          </div>

          <div className="pb-[28px] flex flex-wrap gap-[16px] items-center">
            <Link
              href="/doctor/access-requests"
              className="bg-[#078bde] hover:bg-[#0677BF] px-[26px] py-[14px] rounded-[10px] inline-flex items-center justify-center gap-[8px] text-white font-semibold text-[15px] transition-all shadow-sm"
            >
              <span>Send Access Request</span>
              <Image
                src="/assets/doctor/imgContainer.svg"
                alt=""
                width={12}
                height={12}
                className="size-[12px] object-contain"
              />
            </Link>

            <a
              href="#pending-requests"
              className="bg-[rgba(2,48,125,0.55)] hover:bg-[rgba(2,48,125,0.85)] border border-[#02307d] px-[26px] py-[14px] rounded-[10px] inline-flex items-center justify-center gap-[8px] text-[#eaedf6] hover:text-white font-semibold text-[15px] transition-all"
            >
              <span>Track Requests</span>
              <Image
                src="/assets/doctor/imgContainer.svg"
                alt=""
                width={12}
                height={12}
                className="size-[12px] object-contain"
              />
            </a>
          </div>

          <div className="pt-[20px] w-full border-t border-[rgba(255,255,255,0.15)] flex flex-col sm:flex-row sm:items-center gap-[12px]">
            <p className="font-semibold text-[12px] text-[rgba(255,255,255,0.7)] tracking-[1.2px] uppercase">
              FOLLOW PULSEID:
            </p>
            <div className="flex gap-[8px] items-center">
              {[
                {
                  href: "https://www.facebook.com/share/18GbF7rd25/",
                  src: "/assets/doctor/imgSvg.svg",
                  title: "Facebook",
                },
                {
                  href: "https://www.linkedin.com/company/pulseid-tech/",
                  src: "/assets/doctor/imgSvg1.svg",
                  title: "LinkedIn",
                },
                {
                  href: "https://www.instagram.com/pulseid.eg?evlk=b3hqdTYwam9qMGs1",
                  src: "/assets/doctor/imgSvg2.svg",
                  title: "Instagram",
                },
              ].map((social) => (
                <a
                  key={social.title}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="backdrop-blur-[12px] bg-[rgba(192,202,227,0.1)] border-[0.5px] border-[#dde7ff] rounded-[8px] size-[36px] flex items-center justify-center hover:bg-[#078bde] transition-colors"
                  title={social.title}
                >
                  <Image src={social.src} alt={social.title} width={16} height={16} />
                </a>
              ))}
              <a
                href="mailto:Admin@pulseideg.com"
                className="backdrop-blur-[12px] bg-[rgba(192,202,227,0.1)] border-[0.5px] border-[#dde7ff] rounded-[8px] size-[36px] flex items-center justify-center hover:bg-[#078bde] transition-colors"
                title="Email"
              >
                <Image
                  src="/assets/doctor/imgSelfhstGmailCleanerDark.svg"
                  alt="Email"
                  width={16}
                  height={16}
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface DoctorDashboardOverviewProps {
  readonly totalPatientsCount: number;
  readonly pendingCount: number;
  readonly totalRequestsCount: number;
  readonly recentPatientsCount: number;
}

export function DoctorDashboardStatsAndActions({
  totalPatientsCount,
  pendingCount,
  totalRequestsCount,
  recentPatientsCount,
}: DoctorDashboardOverviewProps) {
  const { dict } = useLanguage();
  const t = (key: DoctorCopyKey) => getDoctorCopy(dict.doctor, key);

  return (
    <>
      {/* 3 Overview Statistics Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-[20px] w-full">
        <div className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] p-[21px] flex flex-col gap-[4px] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[14px] text-[#41474f] dark:text-[#bacfd7]">
              Total Patients
            </span>
            <div className="bg-[rgba(139,139,139,0.2)] rounded-[12px] size-[40px] flex items-center justify-center">
              <Image
                src="/assets/doctor/imgGroup2.svg"
                alt=""
                width={24}
                height={24}
                className="dark:invert"
              />
            </div>
          </div>
          <div className="flex items-center justify-between my-[8px] h-[48px]">
            <span className="font-bold text-[30px] text-[#078bde] dark:text-[#34d8e1]">
              {totalPatientsCount}
            </span>
            <span className="bg-[rgba(139,139,139,0.2)] px-[10px] py-[2px] rounded-full font-semibold text-[12px] text-[#01091e] dark:text-[#fbfeff]">
              Active Care
            </span>
          </div>
          <p className="text-[12px] text-[#727272] dark:text-[#8b8b8b]">
            Under active ongoing medical management
          </p>
        </div>

        <div className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] p-[21px] flex flex-col gap-[4px] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[14px] text-[#41474f] dark:text-[#bacfd7]">
              Pending Requests
            </span>
            <div className="bg-[rgba(142,191,222,0.2)] dark:bg-[#078bde]/15 rounded-[12px] size-[40px] flex items-center justify-center">
              <Image src="/assets/doctor/imgBxLockOpen.svg" alt="" width={24} height={24} />
            </div>
          </div>
          <div className="flex items-center justify-between my-[8px] h-[48px]">
            <span className="font-bold text-[30px] text-[#078bde] dark:text-[#34d8e1]">
              {pendingCount} Pending
            </span>
            <span className="bg-[rgba(142,191,222,0.2)] dark:bg-[#078bde]/15 px-[10px] py-[2px] rounded-full font-semibold text-[12px] text-[#045385] dark:text-[#7cc1f3]">
              Patient approval
            </span>
          </div>
          <p className="text-[12px] text-[#727272] dark:text-[#8b8b8b]">
            Requests sent by you and waiting for patient approval
          </p>
        </div>

        <div className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] p-[21px] flex flex-col gap-[4px] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[14px] text-[#41474f] dark:text-[#bacfd7]">
              Recently Accessed
            </span>
            <div className="bg-[rgba(68,239,99,0.1)] rounded-[12px] size-[40px] flex items-center justify-center">
              <Image
                src="/assets/doctor/imgFamiconsTimeOutline.svg"
                alt=""
                width={24}
                height={24}
              />
            </div>
          </div>
          <div className="flex items-center justify-between my-[8px] h-[48px]">
            <span className="font-bold text-[30px] text-[#078bde] dark:text-[#34d8e1]">
              {recentPatientsCount} Patients
            </span>
            <span className="bg-[rgba(68,239,99,0.1)] px-[10px] py-[2px] rounded-full font-semibold text-[12px] text-[#047857] dark:text-emerald-300">
              Authorized
            </span>
          </div>
          <p className="text-[12px] text-[#727272] dark:text-[#8b8b8b]">
            Recent patient record connections
          </p>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="flex flex-col gap-[16px] w-full">
        <div className="flex flex-col gap-[2px]">
          <h2 className="font-bold text-[24px] text-[#078bde] dark:text-[#34d8e1] tracking-[-0.6px]">
            Quick Actions
          </h2>
          <p className="text-[14px] text-[#41474f] dark:text-[#bacfd7]">
            Direct access to essential clinical workflows, patient lookup, and permission controls.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-[24px] w-full">
          <div className="bg-white dark:bg-[#3f4042] border-2 border-[rgba(7,139,222,0.4)] rounded-[16px] p-[24px] flex flex-col justify-between shadow-sm hover:border-[#078bde] transition-all">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="bg-[rgba(142,191,222,0.2)] dark:bg-[#078bde]/15 rounded-[12px] size-[48px] flex items-center justify-center">
                  <Image
                    src="/assets/doctor/imgAntDesignSearchOutlined.svg"
                    alt=""
                    width={24}
                    height={24}
                  />
                </div>
                <Image src="/assets/doctor/imgSvg4.svg" alt="" width={20} height={20} />
              </div>
              <h3 className="font-bold text-[18px] text-[#02307d] dark:text-[#7cc1f3] pt-2">
                {t("Find Patient")}
              </h3>
              <p className="text-[14px] text-[#41474f] dark:text-[#bacfd7]">
                Search by patient name, Pulse ID, or 14-digit National ID and select patients for access requests.
              </p>
            </div>
            <div className="pt-5 mt-5 border-t border-[#e9effd] dark:border-[#292b2f]">
              <Link
                href="/doctor/find-patient"
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#078bde] dark:text-[#34d8e1] hover:underline"
              >
                <span>Open Patient Lookup</span>
                <Image src="/assets/doctor/imgSvg5.svg" alt="" width={16} height={16} />
              </Link>
            </div>
          </div>

          <div className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] rounded-[16px] p-[24px] flex flex-col justify-between shadow-xs hover:border-[#078bde]/40 transition-all">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="bg-[rgba(142,191,222,0.2)] dark:bg-[#078bde]/15 rounded-[12px] size-[48px] flex items-center justify-center">
                  <Image src="/assets/doctor/imgBxLockOpen.svg" alt="" width={24} height={24} />
                </div>
                <Image src="/assets/doctor/imgSvg4.svg" alt="" width={20} height={20} />
              </div>
              <h3 className="font-bold text-[18px] text-[#02307d] dark:text-[#7cc1f3] pt-2">
                {t("Access Requests")}
              </h3>
              <p className="text-[14px] text-[#41474f] dark:text-[#bacfd7]">
                Send access requests and monitor pending, approved, and rejected responses.
              </p>
            </div>
            <div className="pt-5 mt-5 border-t border-[#e9effd] dark:border-[#292b2f]">
              <Link
                href="/doctor/access-requests"
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#078bde] dark:text-[#34d8e1] hover:underline"
              >
                <span>Send and track {totalRequestsCount} requests</span>
                <Image src="/assets/doctor/imgSvg5.svg" alt="" width={16} height={16} />
              </Link>
            </div>
          </div>

          <div className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] rounded-[16px] p-[24px] flex flex-col justify-between shadow-xs hover:border-[#078bde]/40 transition-all">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="bg-[rgba(142,191,222,0.2)] dark:bg-[#078bde]/15 rounded-[12px] size-[48px] flex items-center justify-center">
                  <Image src="/assets/doctor/imgGroup3.svg" alt="" width={24} height={24} />
                </div>
                <Image src="/assets/doctor/imgSvg4.svg" alt="" width={20} height={20} />
              </div>
              <h3 className="font-bold text-[18px] text-[#02307d] dark:text-[#7cc1f3] pt-2">
                My Patients
              </h3>
              <p className="text-[14px] text-[#41474f] dark:text-[#bacfd7]">
                Quickly browse and manage medical records of all patients under your ongoing care.
              </p>
            </div>
            <div className="pt-5 mt-5 border-t border-[#e9effd] dark:border-[#292b2f]">
              <Link
                href="/doctor#recent-patients"
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#078bde] dark:text-[#34d8e1] hover:underline"
              >
                <span>View Recent Patients</span>
                <Image src="/assets/doctor/imgSvg5.svg" alt="" width={16} height={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

interface RecentPatientsSectionProps {
  readonly patients: DoctorRecentPatientItem[];
  readonly isDemo: boolean;
}

export function RecentPatientsSection({ patients, isDemo }: RecentPatientsSectionProps) {
  const { dict } = useLanguage();
  const t = (key: DoctorCopyKey) => getDoctorCopy(dict.doctor, key);

  return (
    <section id="recent-patients" className="flex flex-col gap-[16px] w-full scroll-mt-24">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-[22px] sm:text-[24px] text-[#02307d] dark:text-[#7cc1f3] tracking-[-0.5px]">
            Recent Patients
          </h2>
          <p className="text-[14px] text-[#64748b] dark:text-[#bacfd7]">
            Quick access to authorized patient medical charts
          </p>
        </div>
        <Link
          href="/doctor/find-patient"
          className="text-[13px] font-semibold text-[#078bde] dark:text-[#34d8e1] hover:underline"
        >
          Find Patient →
        </Link>
      </div>

      {patients.length === 0 ? (
        <div className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] p-8 text-center text-sm text-[#64748b] dark:text-[#bacfd7]">
          No authorized patients in your live list yet. Use{" "}
          <Link href="/doctor/find-patient" className="text-[#078bde] font-semibold hover:underline">
            Find Patient
          </Link>{" "}
          to locate a patient and request access.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[20px] w-full">
          {patients.map((p) => (
            <div
              key={p.id}
              className="bg-white dark:bg-[#3f4042] border border-[rgba(226,232,240,0.8)] dark:border-[#292b2f] rounded-[16px] p-[21px] flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow"
            >
              <div className="flex flex-col gap-[16px] w-full">
                <div className="flex items-center justify-between w-full">
                  <div className="bg-[#e8f5fd] dark:bg-[#078bde]/20 rounded-[12px] size-[40px] flex items-center justify-center shrink-0">
                    <Image
                      src={p.iconUrl}
                      alt=""
                      width={20}
                      height={20}
                      unoptimized
                      className="size-[20px] object-contain"
                    />
                  </div>
                  <span className="bg-[#f1f5f9] dark:bg-[#2b2b2b] px-[10px] py-[4px] rounded-full font-semibold text-[11px] text-[#64748b] dark:text-[#bacfd7]">
                    {p.time}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-[16px] text-[#02307d] dark:text-[#7cc1f3] truncate">
                      {p.name}
                    </h4>
                    <span
                      className={`${p.badgeBg} px-[8px] py-[2px] rounded-full font-bold text-[10px] ${p.badgeText} whitespace-nowrap`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#64748b] dark:text-[#bacfd7] line-clamp-2">
                    {p.phone
                      ? t("Phone: {phone}").replace("{phone}", p.phone)
                      : p.description || t("Active patient link")}
                  </p>
                </div>
              </div>

              <div className="pt-[16px] mt-[16px] border-t border-[#f1f5f9] dark:border-[#292b2f]">
                <Link
                  href={`/doctor/patient/${encodeURIComponent(isDemo ? "PID-8924-EGY" : p.id)}`}
                  className="flex items-center justify-between text-[#078bde] dark:text-[#34d8e1] hover:underline w-full"
                >
                  <span className="font-semibold text-[12px]">View Medical Record</span>
                  <Image src="/assets/doctor/imgSvg9.svg" alt="" width={16} height={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
