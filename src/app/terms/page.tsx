import React from "react";
import Link from "next/link";
import { PulseLogo } from "@/components/ui/logo";
import { APP_NAME, ADMIN_EMAIL } from "@/lib/constants";
import { Footer } from "@/components/common";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export const metadata = {
  title: "Terms & Conditions | PulseID",
  description:
    "PulseID Platform Terms of Service, User Verification Standards, and Clinical Disclaimers.",
};

export default function TermsPage() {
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
            Platform Agreement
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#02307d] dark:text-[#fbfeff] mt-2">
            PulseID Terms &amp; Conditions
          </h1>
          <p className="text-sm text-[#41474f] dark:text-[#bacfd7] mt-2">
            Last updated: November 2026 &bull; Effective upon launch
          </p>
        </div>

        <div className="space-y-6 text-[#41474f] dark:text-[#bacfd7] text-sm sm:text-base leading-relaxed">
          <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#078bde]" />
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing, creating an account on, or interacting with {APP_NAME}, you agree to be
              bound by these Terms &amp; Conditions. If you represent a healthcare provider, hospital,
              or licensed pharmacy, you additionally confirm that your clinical credentials have
              been legitimately issued by the pertinent medical licensing authority or Ministry of Health.
            </p>
          </section>

          <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#078bde]" />
              2. Medical Identity &amp; Credential Integrity
            </h2>
            <p>
              Users must provide verified, accurate identification when registering a patient,
              physician, or pharmacist account. Impersonation of licensed healthcare practitioners
              or falsification of national health records triggers automatic platform suspension
              and mandatory referral to regulatory and legal authorities.
            </p>
          </section>

          <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#078bde]" />
              3. Clinical Responsibility &amp; Emergency Care
            </h2>
            <p>
              {APP_NAME} provides secure digital health infrastructure, interoperability tools,
              and AI-driven insights to facilitate clinical care. However, {APP_NAME} is not an
              emergency medical dispatch facility. In acute, life-threatening situations, patients
              must immediately contact local emergency services (Ambulance 123 in Egypt).
            </p>
          </section>

          <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#078bde]" />
              4. Electronic Prescriptions &amp; Dispensing Protocol
            </h2>
            <p>
              All prescriptions routed through the PulseID network require valid digital authorization
              from a licensed physician. Partner pharmacies agree to dispense medications solely
              in compliance with standard pharmaceutical regulations and active contraindication alerts.
            </p>
          </section>

          <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#078bde]" />
              5. Inquiries &amp; Legal Notices
            </h2>
            <p>
              For legal inquiries, dispute resolutions, or institutional partnership agreements,
              contact the PulseID administrative office at:{" "}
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
