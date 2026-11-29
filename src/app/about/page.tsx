import React from "react";
import Link from "next/link";
import { Navbar, TeamSection, LandingFooter } from "@/features/landing";

export const metadata = {
  title: "About Us | PulseID",
  description:
    "Learn about PulseID, our mission to unify personal healthcare data, and the multidisciplinary team building the next generation of connected healthcare.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] flex flex-col font-sans selection:bg-[#078bde]/20 selection:text-[#078bde] transition-colors duration-200">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Hero Section */}
        <section className="w-full bg-gradient-to-b from-[#f0f7ff] via-white to-white dark:from-[#0b192b] dark:via-[#01091e] dark:to-[#01091e] py-16 sm:py-24 border-b border-[#dde7ff]/60 dark:border-[#292b2f]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-[800px]">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#078bde]/10 border border-[#078bde]/30 text-[#078bde] text-[12px] font-bold uppercase tracking-wider mb-4">
                Our Identity &amp; Purpose
              </span>
              <h1 className="text-[36px] sm:text-[48px] lg:text-[54px] font-extrabold text-[#02307d] dark:text-[#fbfeff] tracking-tight leading-[1.15]">
                Unifying Healthcare Data. Empowering Every Patient.
              </h1>
              <p className="mt-5 text-[16px] sm:text-[18px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
                PulseID was founded on a simple conviction: your medical history should travel with you seamlessly, securely, and completely under your control. We bridge hospitals, private clinics, diagnostic labs, and pharmacies into one verified digital health ecosystem.
              </p>
            </div>
          </div>
        </section>

        {/* Core Pillars */}
        <section className="w-full bg-white dark:bg-[#01091e] py-16 sm:py-20 border-b border-[#dde7ff]/60 dark:border-[#292b2f]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-[600px] mb-12">
              <span className="text-[12px] font-bold text-[#078bde] uppercase tracking-wider block mb-2">
                Core Foundations
              </span>
              <h2 className="text-[28px] sm:text-[36px] font-bold text-[#02307d] dark:text-[#fbfeff]">
                The Principles That Guide PulseID
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[20px] p-6 sm:p-8 shadow-xs">
                <div className="size-12 rounded-xl bg-[#078bde]/10 dark:bg-[#078bde]/20 text-[#078bde] flex items-center justify-center font-bold text-[18px] mb-5">
                  01
                </div>
                <h3 className="text-[20px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-2">
                  Patient Sovereignty
                </h3>
                <p className="text-[14px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
                  You own your health records. No clinic, hospital, or corporate entity can access, share, or analyze your diagnostics without your explicit, time-locked biometric consent.
                </p>
              </div>

              <div className="bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[20px] p-6 sm:p-8 shadow-xs">
                <div className="size-12 rounded-xl bg-[#078bde]/10 dark:bg-[#078bde]/20 text-[#078bde] flex items-center justify-center font-bold text-[18px] mb-5">
                  02
                </div>
                <h3 className="text-[20px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-2">
                  Total Interoperability
                </h3>
                <p className="text-[14px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
                  Engineered on FHIR HL7 v4.0 standards to break down proprietary software silos between hospital EHR systems, private clinics, diagnostic centers, and pharmacies.
                </p>
              </div>

              <div className="bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[20px] p-6 sm:p-8 shadow-xs">
                <div className="size-12 rounded-xl bg-[#078bde]/10 dark:bg-[#078bde]/20 text-[#078bde] flex items-center justify-center font-bold text-[18px] mb-5">
                  03
                </div>
                <h3 className="text-[20px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-2">
                  Clinical Safety First
                </h3>
                <p className="text-[14px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
                  Real-time automated contraindication warnings, OCR handwritten prescription validation, and verified doctor registries eliminate preventable adverse events.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* The Multidisciplinary Team */}
        <TeamSection />

        {/* Bottom CTA */}
        <section className="w-full bg-[#f0f7ff] dark:bg-[#0b192b] py-14 border-t border-[#dde7ff]/70 dark:border-[#292b2f] text-center">
          <div className="max-w-[700px] mx-auto px-4">
            <h3 className="text-[24px] sm:text-[30px] font-bold text-[#02307d] dark:text-[#fbfeff]">
              Ready to Experience Connected Healthcare?
            </h3>
            <p className="mt-2 text-[14px] sm:text-[15px] text-[#41474f] dark:text-[#bacfd7]">
              Join thousands of patients, doctors, and pharmacists modernizing care across Egypt.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/auth/role"
                className="bg-[#078bde] hover:bg-[#067bc5] text-white font-semibold text-[14px] px-6 py-3 rounded-xl shadow-sm transition-colors"
              >
                Create Free Account
              </Link>
              <Link
                href="/contact"
                className="bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#3f4042]/80 border border-[#dde7ff] dark:border-[#292b2f] text-[#02307d] dark:text-[#fbfeff] font-semibold text-[14px] px-6 py-3 rounded-xl transition-colors"
              >
                Contact Our Team
              </Link>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
