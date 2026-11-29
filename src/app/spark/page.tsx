import React from "react";
import Link from "next/link";
import { Navbar, LandingFooter } from "@/features/landing";

export const metadata = {
  title: "Founders Spark | The Story Behind PulseID",
  description:
    "The genesis of PulseID: how personal healthcare fragmentation inspired a multidisciplinary team to build an interoperable medical identity.",
};

export default function SparkPage() {
  return (
    <div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] flex flex-col font-sans selection:bg-[#078bde]/20 selection:text-[#078bde] transition-colors duration-200">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Hero Section */}
        <section className="w-full bg-gradient-to-b from-[#f0f7ff] via-white to-white dark:from-[#0b192b] dark:via-[#01091e] dark:to-[#01091e] py-16 sm:py-24 border-b border-[#dde7ff]/60 dark:border-[#292b2f]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-[800px]">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#078bde]/10 border border-[#078bde]/30 text-[#078bde] text-[12px] font-bold uppercase tracking-wider mb-4">
                The Origin Story
              </span>
              <h1 className="text-[36px] sm:text-[48px] lg:text-[54px] font-extrabold text-[#02307d] dark:text-[#fbfeff] tracking-tight leading-[1.15]">
                The Spark That Ignited PulseID
              </h1>
              <p className="mt-5 text-[16px] sm:text-[18px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
                PulseID wasn&apos;t conceived in a corporate boardroom. It was born from repeated, frustrating encounters with medical record silos during critical family consultations and hospital visits in Egypt.
              </p>
            </div>
          </div>
        </section>

        {/* Narrative Chapters */}
        <section className="w-full bg-white dark:bg-[#01091e] py-16 sm:py-20">
          <div className="max-w-[900px] mx-auto px-4 sm:px-6 space-y-12">
            {/* Chapter 1 */}
            <div className="bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[24px] p-6 sm:p-10 shadow-xs">
              <span className="text-[12px] font-mono font-bold text-[#078bde] uppercase tracking-wider">
                Chapter 01 &bull; The Breaking Point
              </span>
              <h2 className="text-[24px] sm:text-[28px] font-bold text-[#02307d] dark:text-[#fbfeff] mt-2 mb-4">
                When Seconds Count, Records Shouldn&apos;t Go Missing
              </h2>
              <p className="text-[15px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
                Every member of our founding team has watched a relative or patient navigate an emergency room with a bulky folder of crumpled paper prescriptions, incompatible CDs of MRI scans, and forgotten blood test results. Doctors were forced to guess or re-order diagnostics, losing precious intervention time.
              </p>
            </div>

            {/* Chapter 2 */}
            <div className="bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[24px] p-6 sm:p-10 shadow-xs">
              <span className="text-[12px] font-mono font-bold text-[#078bde] uppercase tracking-wider">
                Chapter 02 &bull; The Architecture
              </span>
              <h2 className="text-[24px] sm:text-[28px] font-bold text-[#02307d] dark:text-[#fbfeff] mt-2 mb-4">
                Bridging Tech &amp; Clinical Medicine
              </h2>
              <p className="text-[15px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed mb-4">
                We realized that healthcare wasn&apos;t suffering from a lack of technology—it was suffering from a lack of interoperability. Hospitals bought proprietary software that locked data inside their walls. Clinics stored paper cards. Pharmacies had no real-time cross-check against doctor scripts.
              </p>
              <p className="text-[15px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
                By uniting software engineers, data architects, and biomedical professionals, we architected PulseID: a zero-knowledge, biometric-anchored passport where the patient is the root authority of consent.
              </p>
            </div>

            {/* Chapter 3 */}
            <div className="bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[24px] p-6 sm:p-10 shadow-xs">
              <span className="text-[12px] font-mono font-bold text-[#078bde] uppercase tracking-wider">
                Chapter 03 &bull; The Horizon
              </span>
              <h2 className="text-[24px] sm:text-[28px] font-bold text-[#02307d] dark:text-[#fbfeff] mt-2 mb-4">
                Looking Ahead to 2026 and Beyond
              </h2>
              <p className="text-[15px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed mb-6">
                Our target launch on 20 November 2026 marks the first stage of nationwide deployment across Egypt, connecting hundreds of partner pharmacies, private clinics, and hospital EHR systems into one trusted national health identity.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/about#team"
                  className="bg-[#078bde] hover:bg-[#067bc5] text-white font-semibold text-[14px] px-6 py-3 rounded-xl transition-colors"
                >
                  Meet the Team
                </Link>
                <Link
                  href="/awards"
                  className="bg-white dark:bg-[#2b2b2b] hover:bg-slate-50 dark:hover:bg-[#2b2b2b]/80 border border-[#dde7ff] dark:border-[#292b2f] text-[#02307d] dark:text-[#fbfeff] font-semibold text-[14px] px-6 py-3 rounded-xl transition-colors"
                >
                  View Our Awards
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
