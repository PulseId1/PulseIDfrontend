import React from "react";
import Link from "next/link";
import { PulseLogo } from "@/components/ui/logo";
import { APP_NAME, ADMIN_EMAIL } from "@/lib/constants";
import { Footer } from "@/components/common";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export const metadata = {
  title: "Privacy Policy | PulseID",
  description:
    "PulseID Patient Privacy Policy, Zero-Knowledge Encryption Standards, and Healthcare Data Sovereignty.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] flex flex-col font-sans transition-colors duration-200">
      {/* Header */}
      <header className="w-full border-b border-[#dde7ff] dark:border-[#292b2f] bg-white dark:bg-[#02307d] py-4 px-6 sm:px-12 flex items-center justify-between sticky top-0 z-50 shadow-xs">
        <Link href="/" className="flex items-center">
          <PulseLogo size="md" theme="dark" />
        </Link>
        <div className="flex items-center gap-2.5">
          <ThemeToggle variant="surface" />
          <Link
            href="/"
            className="text-sm font-semibold text-[#02307d] dark:text-[#fbfeff] hover:text-[#078bde] bg-[#f0f7ff] dark:bg-[#3f4042] hover:bg-[#e1effe] dark:hover:bg-[#3f4042]/80 border border-[#dde7ff] dark:border-[#292b2f] px-4 py-2 rounded-xl transition-colors"
          >
            ← Back to Home
          </Link>
        </div>
      </header>

      {/* Content Container */}
      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 sm:py-16 w-full">
        <div className="mb-10">
          <span className="text-xs font-bold tracking-widest text-[#078bde] uppercase">
            Legal &amp; Compliance
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#02307d] dark:text-[#fbfeff] mt-2">
            PulseID Privacy Policy
          </h1>
          <p className="text-sm text-[#41474f] dark:text-[#bacfd7] mt-2">
            Last updated: November 2026 &bull; Effective upon launch
          </p>
        </div>

        <div className="space-y-6 text-[#41474f] dark:text-[#bacfd7] text-sm sm:text-base leading-relaxed">
          <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#078bde]" />
              1. Patient Data Sovereignty &amp; Ownership
            </h2>
            <p>
              At {APP_NAME}, we fundamentally believe that your healthcare data belongs exclusively
              to you. Unlike legacy hospital portals and commercial aggregator systems, {APP_NAME} does
              not sell, monetize, broker, or leverage your protected health information (PHI) for
              advertising or unauthorized clinical profiling. You retain sole cryptographic ownership
              of your medical records at all times.
            </p>
          </section>

          <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#078bde]" />
              2. Zero-Knowledge &amp; End-to-End Encryption
            </h2>
            <p>
              All biometric indicators, prescription scans, diagnostic laboratory reports, and
              physician consultations are encrypted both in transit (TLS 1.3 with forward secrecy)
              and at rest (AES-256-GCM). Verification keys are anchored to your verified biometric
              identity, ensuring that neither unauthorized third parties nor platform operators can
              decrypt your medical histories without your authenticated consent.
            </p>
          </section>

          <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#078bde]" />
              3. Granular, Revocable Consent Architecture
            </h2>
            <p className="mb-3">
              Whenever you visit an accredited doctor, hospital clinic, or partner pharmacy,
              disclosure of your clinical profile requires an explicit digital consent transaction.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-[#bacfd7]">
              <li>
                <strong className="text-[#02307d] dark:text-[#fbfeff]">Time-bound access:</strong> Consultations expire automatically following appointments.
              </li>
              <li>
                <strong className="text-[#02307d] dark:text-[#fbfeff]">Scope-limited disclosure:</strong> Grant access strictly to relevant diagnostic specialties.
              </li>
              <li>
                <strong className="text-[#02307d] dark:text-[#fbfeff]">Instant revocation:</strong> Revoke any provider or laboratory access with one click from your profile.
              </li>
            </ul>
          </section>

          <section id="law151" className="scroll-mt-24 bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#078bde]" />
              4. Egyptian Data Protection Law No. 151 of 2020 Compliance
            </h2>
            <p className="mb-3">
              PulseID strictly adheres to the Egyptian Personal Data Protection Law (Law No. 151 of 2020). Health and medical data are classified as sensitive personal data under Egyptian jurisdiction.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-[#bacfd7]">
              <li>Explicit, verifiable consent obtained prior to processing sensitive health records.</li>
              <li>Local data residency compliance and strict access audits.</li>
              <li>Direct right of inspection, correction, and permanent erasure upon request.</li>
            </ul>
          </section>

          <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#078bde]" />
              5. International Standards &amp; Interoperability
            </h2>
            <p>
              {APP_NAME} is architected to align with international clinical privacy regulations,
              including the Health Insurance Portability and Accountability Act (HIPAA), General Data
              Protection Regulation (GDPR Article 9 for special category health data), and
              Fast Healthcare Interoperability Resources (HL7® FHIR® Release 4).
            </p>
          </section>

          <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#078bde]" />
              6. Contact Our Data Protection Officer
            </h2>
            <p>
              For privacy inquiries, audit trail verification requests, or data deletion mandates,
              contact our Data Protection Officer at:{" "}
              <a
                href={`mailto:${ADMIN_EMAIL}`}
                className="text-[#078bde] hover:underline font-bold"
              >
                {ADMIN_EMAIL}
              </a>.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
