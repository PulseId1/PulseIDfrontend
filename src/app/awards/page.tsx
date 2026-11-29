import React from "react";
import Link from "next/link";
import { Navbar, LandingFooter } from "@/features/landing";

export const metadata = {
  title: "Awards & Recognition | PulseID",
  description:
    "Honors, hackathon achievements, and healthcare innovation recognitions awarded to the PulseID team.",
};

const AWARDS = [
  {
    year: "2026",
    title: "Healthcare Innovation Finalist",
    organization: "National Healthtech Summit Egypt",
    category: "Interoperability & Data Sovereignty",
    description:
      "Recognized for pioneering decentralized biometric consent architectures that adhere strictly to Law 151/2020 while enabling real-time EHR sharing.",
  },
  {
    year: "2026",
    title: "Top Digital Health Pioneer",
    organization: "MENA Health Tech Acceleration",
    category: "Clinical Workflow Innovation",
    description:
      "Awarded for our intelligent OCR electronic prescription verification network connecting independent retail pharmacies with licensed clinics.",
  },
  {
    year: "2025",
    title: "Best Technological Architecture",
    organization: "Regional Hackathon for Digital Transformation",
    category: "Biomedical Systems & Security",
    description:
      "First prize awarded for the zero-knowledge biometric credential bridge, proving patient identity without storing raw biometric files on central servers.",
  },
];

export function AwardsPage() {
  return (
    <div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] flex flex-col font-sans selection:bg-[#078bde]/20 selection:text-[#078bde] transition-colors duration-200">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Header Section */}
        <section className="w-full bg-gradient-to-b from-[#f0f7ff] via-white to-white dark:from-[#0b192b] dark:via-[#01091e] dark:to-[#01091e] py-16 sm:py-24 border-b border-[#dde7ff]/60 dark:border-[#292b2f]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-[760px]">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#078bde]/10 border border-[#078bde]/30 text-[#078bde] text-[12px] font-bold uppercase tracking-wider mb-4">
                Milestones &amp; Honors
              </span>
              <h1 className="text-[36px] sm:text-[48px] font-extrabold text-[#02307d] dark:text-[#fbfeff] tracking-tight leading-tight">
                Awards &amp; Ecosystem Recognition
              </h1>
              <p className="mt-4 text-[16px] sm:text-[18px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
                Validation from clinical juries, biomedical engineers, and startup incubators recognizing PulseID&apos;s commitment to transformative healthcare technology.
              </p>
            </div>
          </div>
        </section>

        {/* Awards Cards Grid */}
        <section className="w-full bg-white dark:bg-[#01091e] py-16 sm:py-20">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {AWARDS.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[24px] p-6 sm:p-8 shadow-xs flex flex-col justify-between hover:border-[#078bde] hover:shadow-md transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[12px] font-mono font-bold px-2.5 py-1 rounded-md bg-[#078bde]/10 dark:bg-[#078bde]/20 text-[#078bde] dark:text-[#7cc1f3]">
                        {item.year}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-[#bacfd7] uppercase">
                        {item.category}
                      </span>
                    </div>

                    <h3 className="text-[20px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-2 leading-snug">
                      {item.title}
                    </h3>

                    <div className="text-[13px] font-semibold text-[#078bde] dark:text-[#34d8e1] mb-3">
                      {item.organization}
                    </div>

                    <p className="text-[13.5px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-[#292b2f] flex items-center gap-2 text-[12px] font-bold text-emerald-700 dark:text-emerald-400">
                    <span>&check; Official Validation Verified</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Inquiries */}
            <div className="mt-16 text-center max-w-[600px] mx-auto">
              <h3 className="text-[20px] font-bold text-[#02307d] dark:text-[#fbfeff]">
                Interested in Clinical Evaluation or Partnerships?
              </h3>
              <p className="mt-2 text-[14px] text-[#41474f] dark:text-[#bacfd7]">
                Reach out to our executive office for whitepapers and validation reports.
              </p>
              <div className="mt-6 flex justify-center gap-4">
                <Link
                  href="/contact"
                  className="bg-[#078bde] hover:bg-[#067bc5] text-white font-semibold text-[14px] px-6 py-2.5 rounded-xl shadow-xs transition-colors"
                >
                  Contact Executives
                </Link>
                <Link
                  href="/about"
                  className="bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#3f4042]/80 border border-[#dde7ff] dark:border-[#292b2f] text-[#02307d] dark:text-[#fbfeff] font-semibold text-[14px] px-6 py-2.5 rounded-xl transition-colors"
                >
                  About Platform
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

export default AwardsPage;
