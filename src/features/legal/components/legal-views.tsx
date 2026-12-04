"use client";

import React from "react";
import Link from "next/link";
import { PulseLogo } from "@/components/ui/logo";
import { Footer } from "@/components/common";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { Navbar, TeamSection, LandingFooter } from "@/features/landing";
import { APP_NAME, ADMIN_EMAIL } from "@/lib/constants";
import { useLanguage } from "@/lib/i18n/language-context";
import { interpolate } from "@/lib/i18n/formatters";
import { LtrText } from "@/components/ui/ltr-text";

function LegalSimpleShell({ children }: { children: React.ReactNode }) {
  const { dict } = useLanguage();

  return (
    <div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] flex flex-col font-sans transition-colors duration-200">
      <header className="w-full border-b border-[#dde7ff] dark:border-[#292b2f] bg-white dark:bg-[#02307d] py-4 px-6 sm:px-12 flex items-center justify-between sticky top-0 z-50 shadow-xs">
        <Link href="/" className="flex items-center">
          <PulseLogo size="md" theme="dark" />
        </Link>
        <div className="flex items-center gap-2.5">
          <LanguageToggle variant="surface" compact />
          <ThemeToggle variant="surface" />
          <Link
            href="/"
            className="text-sm font-semibold text-[#02307d] dark:text-[#fbfeff] hover:text-[#078bde] bg-[#f0f7ff] dark:bg-[#3f4042] hover:bg-[#e1effe] dark:hover:bg-[#3f4042]/80 border border-[#dde7ff] dark:border-[#292b2f] px-4 py-2 rounded-xl transition-colors inline-flex items-center gap-1.5"
          >
            <span className="inline-block rtl:rotate-180">←</span>
            <span>{dict.common.actions.backToHome}</span>
          </Link>
        </div>
      </header>
      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 sm:py-16 w-full">
        {children}
      </main>
      <Footer />
    </div>
  );
}

export function PrivacyPolicyView() {
  const { dict } = useLanguage();
  const t = dict.legal.privacy;

  return (
    <LegalSimpleShell>
      <div className="mb-10">
        <span className="text-xs font-bold tracking-widest text-[#078bde] uppercase">
          {t.eyebrow}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#02307d] dark:text-[#fbfeff] mt-2">
          {t.title}
        </h1>
        <p className="text-sm text-[#41474f] dark:text-[#bacfd7] mt-2">
          {t.updatedAt}
        </p>
      </div>

      <div className="space-y-6 text-[#41474f] dark:text-[#bacfd7] text-sm sm:text-base leading-relaxed">
        <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
          <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#078bde] shrink-0" />
            {t.sections.sovereignty.title}
          </h2>
          <p>{interpolate(t.sections.sovereignty.body, { appName: APP_NAME })}</p>
        </section>

        <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
          <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#078bde] shrink-0" />
            {t.sections.encryption.title}
          </h2>
          <p>{t.sections.encryption.body}</p>
        </section>

        <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
          <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#078bde] shrink-0" />
            {t.sections.consent.title}
          </h2>
          <p className="mb-3">{t.sections.consent.intro}</p>
          <ul className="list-disc ps-5 space-y-1.5 text-slate-600 dark:text-[#bacfd7]">
            {t.sections.consent.bullets.map((bullet, idx) => (
              <li key={idx}>
                <strong className="text-[#02307d] dark:text-[#fbfeff]">
                  {bullet.label}
                </strong>{" "}
                {bullet.text}
              </li>
            ))}
          </ul>
        </section>

        <section
          id="law151"
          className="scroll-mt-24 bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs"
        >
          <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#078bde] shrink-0" />
            {t.sections.law151.title}
          </h2>
          <p className="mb-3">{t.sections.law151.intro}</p>
          <ul className="list-disc ps-5 space-y-1.5 text-slate-600 dark:text-[#bacfd7]">
            {t.sections.law151.bullets.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
          <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#078bde] shrink-0" />
            {t.sections.standards.title}
          </h2>
          <p>{interpolate(t.sections.standards.body, { appName: APP_NAME })}</p>
        </section>

        <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
          <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#078bde] shrink-0" />
            {t.sections.dpo.title}
          </h2>
          <p>
            {t.sections.dpo.prefix}{" "}
            <a
              href={`mailto:${ADMIN_EMAIL}`}
              dir="ltr"
              className="text-[#078bde] hover:underline font-bold inline-block"
            >
              {ADMIN_EMAIL}
            </a>
            .
          </p>
        </section>
      </div>
    </LegalSimpleShell>
  );
}

export function TermsView() {
  const { dict } = useLanguage();
  const t = dict.legal.terms;

  return (
    <LegalSimpleShell>
      <div className="mb-10">
        <span className="text-xs font-bold tracking-widest text-[#078bde] uppercase">
          {t.eyebrow}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#02307d] dark:text-[#fbfeff] mt-2">
          {t.title}
        </h1>
        <p className="text-sm text-[#41474f] dark:text-[#bacfd7] mt-2">
          {t.updatedAt}
        </p>
      </div>

      <div className="space-y-6 text-[#41474f] dark:text-[#bacfd7] text-sm sm:text-base leading-relaxed">
        <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
          <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#078bde] shrink-0" />
            {t.sections.acceptance.title}
          </h2>
          <p>{interpolate(t.sections.acceptance.body, { appName: APP_NAME })}</p>
        </section>

        <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
          <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#078bde] shrink-0" />
            {t.sections.integrity.title}
          </h2>
          <p>{t.sections.integrity.body}</p>
        </section>

        <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
          <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#078bde] shrink-0" />
            {t.sections.clinical.title}
          </h2>
          <p>{interpolate(t.sections.clinical.body, { appName: APP_NAME })}</p>
        </section>

        <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
          <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#078bde] shrink-0" />
            {t.sections.prescriptions.title}
          </h2>
          <p>{t.sections.prescriptions.body}</p>
        </section>

        <section className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl p-6 sm:p-8 shadow-xs">
          <h2 className="text-xl font-bold text-[#02307d] dark:text-[#fbfeff] mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#078bde] shrink-0" />
            {t.sections.notices.title}
          </h2>
          <p>
            {t.sections.notices.prefix}{" "}
            <a
              href={`mailto:${ADMIN_EMAIL}`}
              dir="ltr"
              className="text-[#078bde] hover:underline font-bold inline-block"
            >
              {ADMIN_EMAIL}
            </a>
            .
          </p>
        </section>
      </div>
    </LegalSimpleShell>
  );
}

export function DataProtectionView() {
  const { dict } = useLanguage();
  const t = dict.legal.dataProtection;

  return (
    <div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] flex flex-col font-sans selection:bg-[#078bde]/20 selection:text-[#078bde] transition-colors duration-200">
      <Navbar />

      <main className="flex-1 w-full py-16 sm:py-20">
        <div className="max-w-[900px] mx-auto px-4 sm:px-6">
          <div className="mb-10">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#078bde]/10 border border-[#078bde]/30 text-[#078bde] text-[12px] font-bold uppercase tracking-wider mb-3">
              {t.eyebrow}
            </span>
            <h1 className="text-[34px] sm:text-[44px] font-extrabold text-[#02307d] dark:text-[#fbfeff] tracking-tight leading-tight">
              {t.title}
            </h1>
            <p className="mt-3 text-[15px] sm:text-[16px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
              {t.subtitle}
            </p>
          </div>

          <div className="space-y-6 text-[#41474f] dark:text-[#bacfd7] text-[14px] sm:text-[15px] leading-relaxed">
            <div className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[20px] p-6 sm:p-8 shadow-xs">
              <h2 className="text-[19px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-2 flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-[#078bde] shrink-0" />
                {t.sections.classification.title}
              </h2>
              <p>
                {t.sections.classification.beforeStrong}
                <strong>{t.sections.classification.strong}</strong>
                {t.sections.classification.afterStrong}
              </p>
            </div>

            <div className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[20px] p-6 sm:p-8 shadow-xs">
              <h2 className="text-[19px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-2 flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-[#078bde] shrink-0" />
                {t.sections.consentProtocol.title}
              </h2>
              <p className="mb-3">{t.sections.consentProtocol.intro}</p>
              <ul className="list-disc ps-5 space-y-1 text-slate-600 dark:text-[#bacfd7]">
                {t.sections.consentProtocol.bullets.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[20px] p-6 sm:p-8 shadow-xs">
              <h2 className="text-[19px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-2 flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-[#078bde] shrink-0" />
                {t.sections.safeguards.title}
              </h2>
              <p>{t.sections.safeguards.body}</p>
            </div>

            <div className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[20px] p-6 sm:p-8 shadow-xs">
              <h2 className="text-[19px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-2 flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-[#078bde] shrink-0" />
                {t.sections.dpoContact.title}
              </h2>
              <p>
                {t.sections.dpoContact.prefix}{" "}
                <a
                  href={`mailto:${ADMIN_EMAIL}`}
                  dir="ltr"
                  className="text-[#078bde] font-bold hover:underline inline-block"
                >
                  {ADMIN_EMAIL}
                </a>
                .
              </p>
            </div>
          </div>

          <div className="mt-10 flex gap-4">
            <Link
              href="/privacy"
              className="text-[14px] font-semibold text-[#078bde] hover:underline inline-flex items-center gap-1.5"
            >
              <span className="inline-block rtl:rotate-180">←</span>
              <span>{t.viewPrivacyLink}</span>
            </Link>
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}

export function SparkView() {
  const { dict } = useLanguage();
  const t = dict.legal.spark;

  return (
    <div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] flex flex-col font-sans selection:bg-[#078bde]/20 selection:text-[#078bde] transition-colors duration-200">
      <Navbar />

      <main className="flex-1 w-full">
        <section className="w-full bg-gradient-to-b from-[#f0f7ff] via-white to-white dark:from-[#0b192b] dark:via-[#01091e] dark:to-[#01091e] py-16 sm:py-24 border-b border-[#dde7ff]/60 dark:border-[#292b2f]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-[800px]">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#078bde]/10 border border-[#078bde]/30 text-[#078bde] text-[12px] font-bold uppercase tracking-wider mb-4">
                {t.eyebrow}
              </span>
              <h1 className="text-[36px] sm:text-[48px] lg:text-[54px] font-extrabold text-[#02307d] dark:text-[#fbfeff] tracking-tight leading-[1.15]">
                {t.title}
              </h1>
              <p className="mt-5 text-[16px] sm:text-[18px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
                {t.subtitle}
              </p>
            </div>
          </div>
        </section>

        <section className="w-full bg-white dark:bg-[#01091e] py-16 sm:py-20">
          <div className="max-w-[900px] mx-auto px-4 sm:px-6 space-y-12">
            {t.chapters.map((chapter, idx) => (
              <div
                key={idx}
                className="bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[24px] p-6 sm:p-10 shadow-xs"
              >
                <span className="text-[12px] font-mono font-bold text-[#078bde] uppercase tracking-wider">
                  {chapter.label}
                </span>
                <h2 className="text-[24px] sm:text-[28px] font-bold text-[#02307d] dark:text-[#fbfeff] mt-2 mb-4">
                  {chapter.title}
                </h2>
                <div className="space-y-4">
                  {chapter.paragraphs.map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-[15px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed"
                    >
                      {p}
                    </p>
                  ))}
                </div>
                {idx === t.chapters.length - 1 && (
                  <div className="flex flex-wrap gap-4 pt-6">
                    <Link
                      href="/about#team"
                      className="bg-[#078bde] hover:bg-[#067bc5] text-white font-semibold text-[14px] px-6 py-3 rounded-xl transition-colors"
                    >
                      {t.ctaTeam}
                    </Link>
                    <Link
                      href="/awards"
                      className="bg-white dark:bg-[#2b2b2b] hover:bg-slate-50 dark:hover:bg-[#2b2b2b]/80 border border-[#dde7ff] dark:border-[#292b2f] text-[#02307d] dark:text-[#fbfeff] font-semibold text-[14px] px-6 py-3 rounded-xl transition-colors"
                    >
                      {t.ctaAwards}
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}

export function AboutView() {
  const { dict } = useLanguage();
  const t = dict.legal.about;

  return (
    <div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] flex flex-col font-sans selection:bg-[#078bde]/20 selection:text-[#078bde] transition-colors duration-200">
      <Navbar />

      <main className="flex-1 w-full">
        <section className="w-full bg-gradient-to-b from-[#f0f7ff] via-white to-white dark:from-[#0b192b] dark:via-[#01091e] dark:to-[#01091e] py-16 sm:py-24 border-b border-[#dde7ff]/60 dark:border-[#292b2f]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-[800px]">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#078bde]/10 border border-[#078bde]/30 text-[#078bde] text-[12px] font-bold uppercase tracking-wider mb-4">
                {t.eyebrow}
              </span>
              <h1 className="text-[36px] sm:text-[48px] lg:text-[54px] font-extrabold text-[#02307d] dark:text-[#fbfeff] tracking-tight leading-[1.15]">
                {t.title}
              </h1>
              <p className="mt-5 text-[16px] sm:text-[18px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
                {t.subtitle}
              </p>
            </div>
          </div>
        </section>

        <section className="w-full bg-white dark:bg-[#01091e] py-16 sm:py-20 border-b border-[#dde7ff]/60 dark:border-[#292b2f]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-[600px] mb-12">
              <span className="text-[12px] font-bold text-[#078bde] uppercase tracking-wider block mb-2">
                {t.pillarsEyebrow}
              </span>
              <h2 className="text-[28px] sm:text-[36px] font-bold text-[#02307d] dark:text-[#fbfeff]">
                {t.pillarsTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {t.pillars.map((pillar) => (
                <div
                  key={pillar.num}
                  className="bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[20px] p-6 sm:p-8 shadow-xs"
                >
                  <div className="size-12 rounded-xl bg-[#078bde]/10 dark:bg-[#078bde]/20 text-[#078bde] flex items-center justify-center font-bold text-[18px] mb-5">
                    <LtrText>{pillar.num}</LtrText>
                  </div>
                  <h3 className="text-[20px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-[14px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <TeamSection />

        <section className="w-full bg-[#f0f7ff] dark:bg-[#0b192b] py-14 border-t border-[#dde7ff]/70 dark:border-[#292b2f] text-center">
          <div className="max-w-[700px] mx-auto px-4">
            <h3 className="text-[24px] sm:text-[30px] font-bold text-[#02307d] dark:text-[#fbfeff]">
              {t.ctaTitle}
            </h3>
            <p className="mt-2 text-[14px] sm:text-[15px] text-[#41474f] dark:text-[#bacfd7]">
              {t.ctaSubtitle}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/auth/role"
                className="bg-[#078bde] hover:bg-[#067bc5] text-white font-semibold text-[14px] px-6 py-3 rounded-xl shadow-sm transition-colors"
              >
                {t.ctaPrimary}
              </Link>
              <Link
                href="/contact"
                className="bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#3f4042]/80 border border-[#dde7ff] dark:border-[#292b2f] text-[#02307d] dark:text-[#fbfeff] font-semibold text-[14px] px-6 py-3 rounded-xl transition-colors"
              >
                {t.ctaSecondary}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}

export function AwardsView() {
  const { dict } = useLanguage();
  const t = dict.legal.awards;

  return (
    <div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] flex flex-col font-sans selection:bg-[#078bde]/20 selection:text-[#078bde] transition-colors duration-200">
      <Navbar />

      <main className="flex-1 w-full">
        <section className="w-full bg-gradient-to-b from-[#f0f7ff] via-white to-white dark:from-[#0b192b] dark:via-[#01091e] dark:to-[#01091e] py-16 sm:py-24 border-b border-[#dde7ff]/60 dark:border-[#292b2f]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-[760px]">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#078bde]/10 border border-[#078bde]/30 text-[#078bde] text-[12px] font-bold uppercase tracking-wider mb-4">
                {t.eyebrow}
              </span>
              <h1 className="text-[36px] sm:text-[48px] font-extrabold text-[#02307d] dark:text-[#fbfeff] tracking-tight leading-tight">
                {t.title}
              </h1>
              <p className="mt-4 text-[16px] sm:text-[18px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
                {t.subtitle}
              </p>
            </div>
          </div>
        </section>

        <section className="w-full bg-white dark:bg-[#01091e] py-16 sm:py-20">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {t.items.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[24px] p-6 sm:p-8 shadow-xs flex flex-col justify-between hover:border-[#078bde] hover:shadow-md transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="text-[12px] font-mono font-bold px-2.5 py-1 rounded-md bg-[#078bde]/10 dark:bg-[#078bde]/20 text-[#078bde] dark:text-[#7cc1f3]">
                        <LtrText>{item.year}</LtrText>
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-[#bacfd7] uppercase text-end">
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
                    <span>{t.verifiedBadge}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-16 text-center max-w-[600px] mx-auto">
              <h3 className="text-[20px] font-bold text-[#02307d] dark:text-[#fbfeff]">
                {t.ctaTitle}
              </h3>
              <p className="mt-2 text-[14px] text-[#41474f] dark:text-[#bacfd7]">
                {t.ctaSubtitle}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-4">
                <Link
                  href="/contact"
                  className="bg-[#078bde] hover:bg-[#067bc5] text-white font-semibold text-[14px] px-6 py-2.5 rounded-xl shadow-xs transition-colors"
                >
                  {t.ctaPrimary}
                </Link>
                <Link
                  href="/about"
                  className="bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#3f4042]/80 border border-[#dde7ff] dark:border-[#292b2f] text-[#02307d] dark:text-[#fbfeff] font-semibold text-[14px] px-6 py-2.5 rounded-xl transition-colors"
                >
                  {t.ctaSecondary}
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
