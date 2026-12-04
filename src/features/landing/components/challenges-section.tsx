"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Bell,
  Layers,
  Receipt,
  Search,
  Lock,
  FileWarning,
  ShieldAlert,
  Clock,
  Activity,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { BentoGrid, BentoCard } from "@/components/ui/bento-grid";
import { Marquee } from "@/components/ui/marquee";
import { AnimatedList } from "@/components/ui/animated-list";
import { useLanguage } from "@/lib/i18n/language-context";
import { interpolate } from "@/lib/i18n/formatters";
import { LtrText } from "@/components/ui/ltr-text";

const PRIVACY_ICONS = [Lock, FileWarning, ShieldAlert, Clock, Activity] as const;

function selectSolutionTab(tabId: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("pulseid:select-solution-tab", { detail: tabId })
    );
  }
}

const CHALLENGE_CARD_SURFACE =
  "dark:bg-[#081633] dark:border-[#18335e] dark:hover:border-[#34d8e1]/60 dark:shadow-[0_10px_30px_-10px_rgba(7,139,222,0.2)]";
const CHALLENGE_OVERLAY_SURFACE =
  "dark:from-[#081633] dark:via-[#081633]/95 dark:to-transparent";
const CHALLENGE_INNER_TILE =
  "border-slate-200/80 dark:border-[#1c3b6e] bg-white dark:bg-[#0d2247]/95 shadow-[0_2px_8px_rgba(2,48,125,0.04)] dark:shadow-[0_4px_14px_rgba(1,9,30,0.45)] hover:border-[#078bde]/40 dark:hover:border-[#34d8e1]/50";

export function ChallengesSection() {
  const { dict, isRtl } = useLanguage();
  const t = dict.landing.challenges;
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const mobileChallenges = [
    {
      id: "history",
      tabId: "record",
      icon: FileText,
      ...t.cards.history,
    },
    {
      id: "privacy",
      tabId: "bio",
      icon: Bell,
      ...t.cards.privacy,
    },
    {
      id: "prescriptions",
      tabId: "nlp",
      icon: Layers,
      ...t.cards.prescriptions,
    },
    {
      id: "testing",
      tabId: "ana",
      icon: Receipt,
      ...t.cards.testing,
    },
    {
      id: "providers",
      tabId: "eco",
      icon: Search,
      ...t.cards.providers,
    },
  ] as const;

  const handleCarouselScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const cards = el.querySelectorAll<HTMLElement>("[data-challenge-card]");
    if (cards.length === 0) return;

    const elRect = el.getBoundingClientRect();
    let closestIdx = 0;
    let minDistance = Number.POSITIVE_INFINITY;

    cards.forEach((card, idx) => {
      const cardRect = card.getBoundingClientRect();
      const distance = isRtl
        ? Math.abs(cardRect.right - (elRect.right - 16))
        : Math.abs(cardRect.left - (elRect.left + 16));
      if (distance < minDistance) {
        minDistance = distance;
        closestIdx = idx;
      }
    });

    if (closestIdx !== activeIndex) {
      setActiveIndex(closestIdx);
    }
  };

  const scrollToCard = (index: number) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(mobileChallenges.length - 1, index));
    const targetCard = el.querySelectorAll<HTMLElement>("[data-challenge-card]")[clamped];
    if (targetCard) {
      const elRect = el.getBoundingClientRect();
      const cardRect = targetCard.getBoundingClientRect();
      const delta = isRtl
        ? cardRect.right - (elRect.right - 16)
        : cardRect.left - (elRect.left + 16);
      el.scrollBy({
        left: delta,
        behavior: "smooth",
      });
      setActiveIndex(clamped);
    }
  };

  return (
    <section
      id="challenges"
      className="scroll-mt-20 w-full bg-[#f8fbfe] dark:bg-gradient-to-b dark:from-[#01091e] dark:via-[#04122e] dark:to-[#01091e] border-y border-slate-200/70 dark:border-[#12264a] py-9 sm:py-24 relative transition-colors duration-200"
      data-node-id="218:421"
      data-name="ChallengesBentoSection"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Section Header */}
        <div className="text-center max-w-[760px] mx-auto mb-5 sm:mb-16 flex flex-col items-center">
          <h2 className="font-sans font-bold text-[24px] sm:text-[40px] lg:text-[46px] leading-[1.2] text-[#01091e] dark:text-[#f0f7ff] tracking-tight">
            {t.titleBeforeHighlight}
            <span className="text-[#078bde] dark:text-[#34d8e1]">{t.titleHighlight}</span>
          </h2>
          <p className="mt-2 sm:mt-4 text-[13px] sm:text-[16px] text-[#41474f] dark:text-[#a8c5db] leading-relaxed max-w-[620px]">
            {t.subtitle}
          </p>
        </div>

        {/* Mobile Compact Horizontal Snap Carousel (< md): Eliminates long vertical scroll */}
        <div className="md:hidden">
          <div
            ref={scrollContainerRef}
            onScroll={handleCarouselScroll}
            className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth -mx-4 px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {mobileChallenges.map((item) => {
              const IconComp = item.icon;
              return (
                <article
                  key={item.id}
                  data-challenge-card
                  className="w-[82vw] max-w-[310px] shrink-0 snap-start rounded-[18px] border border-slate-200/90 dark:border-[#18335e] bg-white dark:bg-[#081633] p-4 shadow-[0_4px_16px_rgba(2,48,125,0.05)] dark:shadow-[0_10px_28px_-8px_rgba(7,139,222,0.22)] flex flex-col justify-between gap-3"
                >
                  <div>
                    {/* Card Header: Icon + Step Badge */}
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="size-8 rounded-[10px] bg-[#eff6ff] dark:bg-[#078bde]/20 border border-[#dbeafe] dark:border-[#078bde]/35 flex items-center justify-center text-[#02307d] dark:text-[#34d8e1]">
                        <IconComp className="size-4" />
                      </div>
                      <span className="text-[11px] font-bold tracking-wide text-[#078bde] dark:text-[#34d8e1] bg-[#f0f7ff] dark:bg-[#0d2247] border border-[#dbeafe] dark:border-[#1c3b6e] px-2 py-0.5 rounded-full">
                        <LtrText>{item.number} / 05</LtrText>
                      </span>
                    </div>

                    {/* Title & Compact Description */}
                    <h3 className="text-[15px] font-bold text-[#02307d] dark:text-[#f0f7ff] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[12px] text-[#41474f] dark:text-[#a8c5db] leading-[1.45] line-clamp-2">
                      {item.mobileDescription}
                    </p>
                  </div>

                  {/* Single Compact Example Strip + Direct CTA */}
                  <div className="space-y-2.5">
                    <div className="rounded-xl border border-slate-200/80 dark:border-[#1c3b6e] bg-[#f8fbfe] dark:bg-[#0d2247]/95 px-2.5 py-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-slate-800 dark:text-[#f0f7ff] truncate">
                          {item.sampleTitle}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-[#8eb2cf] truncate">
                          {item.sampleMeta}
                        </p>
                      </div>
                      <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white dark:bg-[#078bde]/15 border border-slate-200/80 dark:border-[#078bde]/30 text-[#02307d] dark:text-[#34d8e1]">
                        {item.sampleBadge}
                      </span>
                    </div>

                    <Link
                      href="#solutions"
                      onClick={() => selectSolutionTab(item.tabId)}
                      className="inline-flex items-center text-[12px] font-bold text-[#078bde] dark:text-[#34d8e1] hover:text-[#02307d] dark:hover:text-[#7cc1f3] transition-colors"
                    >
                      <span>{item.cta}</span>
                      <ArrowRight className="ms-1 size-3.5 rtl:rotate-180" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Mobile Controls & Progress Indicators */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5" role="tablist" aria-label={t.carouselAria}>
              {mobileChallenges.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={interpolate(t.viewSlideAria, { title: item.title })}
                    onClick={() => scrollToCard(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "w-6 bg-[#078bde] dark:bg-[#34d8e1]"
                        : "w-1.5 bg-slate-300 dark:bg-[#1e3e73] hover:bg-[#078bde]/50"
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollToCard(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label={t.prevChallengeAria}
                className="size-7 rounded-full border border-slate-200 dark:border-[#18335e] bg-white dark:bg-[#081633] text-[#02307d] dark:text-[#7cc1f3] disabled:opacity-40 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="size-3.5 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => scrollToCard(activeIndex + 1)}
                disabled={activeIndex === mobileChallenges.length - 1}
                aria-label={t.nextChallengeAria}
                className="size-7 rounded-full border border-slate-200 dark:border-[#18335e] bg-white dark:bg-[#081633] text-[#02307d] dark:text-[#7cc1f3] disabled:opacity-40 flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="size-3.5 rtl:rotate-180" />
              </button>
            </div>
          </div>
        </div>

        {/* Tablet & Desktop Authentic Bento Grid with Continuous Scrolling & AnimatedList */}
        <BentoGrid className="hidden md:grid">
          {/* Card 1: Fragmented Medical History (1 Column, Horizontal Marquee) */}
          <BentoCard
            name={t.cards.history.title}
            Icon={FileText}
            description={t.cards.history.desktopDescription}
            className={`col-span-1 lg:col-span-1 ${CHALLENGE_CARD_SURFACE}`}
            overlayClassName={CHALLENGE_OVERLAY_SURFACE}
            href="#solutions"
            cta={t.cards.history.cta}
            onCtaClick={() => selectSolutionTab("record")}
            background={
              <Marquee
                pauseOnHover
                className="absolute top-3 sm:top-6 inset-x-0 [mask-image:linear-gradient(to_top,transparent_32%,#000_100%)] sm:[mask-image:linear-gradient(to_top,transparent_28%,#000_100%)] [--duration:20s]"
              >
                {t.medicalFiles.map((f, idx) => (
                  <figure
                    key={idx}
                    className={`relative w-32 sm:w-40 cursor-pointer overflow-hidden rounded-xl border p-2.5 sm:p-3.5 transform-gpu blur-[0.8px] group-hover:blur-none hover:!blur-none transition-all duration-300 ease-out ${CHALLENGE_INNER_TILE}`}
                  >
                    <div className="flex flex-row items-center gap-1.5 sm:gap-2">
                      <FileText className="size-3.5 sm:size-4 text-[#078bde] dark:text-[#34d8e1] shrink-0" />
                      <figcaption dir="ltr" className="text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-[#f0f7ff] truncate">
                        {f.name}
                      </figcaption>
                    </div>
                    <blockquote className="mt-1 sm:mt-1.5 text-[10px] sm:text-[11px] text-slate-600 dark:text-[#a8c5db] line-clamp-2 sm:line-clamp-3 leading-snug">
                      {f.body}
                    </blockquote>
                  </figure>
                ))}
              </Marquee>
            }
          />

          {/* Card 2: Limited Privacy & Consent (2 Columns on lg & md, Magic UI AnimatedList) */}
          <BentoCard
            name={t.cards.privacy.title}
            Icon={Bell}
            description={t.cards.privacy.desktopDescription}
            className={`col-span-1 md:col-span-2 lg:col-span-2 ${CHALLENGE_CARD_SURFACE}`}
            overlayClassName={CHALLENGE_OVERLAY_SURFACE}
            href="#solutions"
            cta={t.cards.privacy.cta}
            onCtaClick={() => selectSolutionTab("bio")}
            background={
              <div className="absolute top-3 sm:top-4 inset-x-3.5 sm:inset-x-5 h-[118px] sm:h-[225px] overflow-hidden [mask-image:linear-gradient(to_top,transparent_18%,#000_100%)] sm:[mask-image:linear-gradient(to_top,transparent_15%,#000_100%)]">
                <AnimatedList delay={2000} initialCount={2} maxItems={4} className="w-full gap-2 sm:gap-2.5">
                  {t.privacyEvents.map((item, idx) => {
                    const ItemIcon = PRIVACY_ICONS[idx % PRIVACY_ICONS.length];
                    return (
                      <figure
                        key={idx}
                        className={`relative mx-auto w-full cursor-pointer overflow-hidden rounded-xl sm:rounded-2xl border p-2.5 sm:p-3.5 transition-all duration-200 ease-in-out hover:scale-[1.015] ${CHALLENGE_INNER_TILE}`}
                      >
                        <div className="flex flex-row items-center gap-2.5 sm:gap-3">
                          <div className="flex size-7 sm:size-9 items-center justify-center rounded-lg sm:rounded-xl bg-[#f0f7ff] dark:bg-[#078bde]/20 text-[#078bde] dark:text-[#34d8e1] shrink-0">
                            <ItemIcon className="size-3.5 sm:size-4" />
                          </div>
                          <div className="flex flex-col flex-1 min-w-0">
                            <figcaption className="flex flex-row items-center justify-between gap-2 text-[12px] sm:text-sm font-semibold text-slate-800 dark:text-[#f0f7ff]">
                              <span className="truncate">{item.title}</span>
                              <span className="text-[10px] sm:text-[11px] font-normal text-slate-400 dark:text-[#8eb2cf] shrink-0">
                                · {item.time}
                              </span>
                            </figcaption>
                            <p className="text-[10.5px] sm:text-xs text-slate-500 dark:text-[#a8c5db] truncate">
                              {item.sub}
                            </p>
                          </div>
                        </div>
                      </figure>
                    );
                  })}
                </AnimatedList>
              </div>
            }
          />

          {/* Card 3: Unverified Prescriptions (1 Column, Vertical Scrolling Marquee) */}
          <BentoCard
            name={t.cards.prescriptions.title}
            Icon={Layers}
            description={t.cards.prescriptions.desktopDescription}
            className={`col-span-1 lg:col-span-1 ${CHALLENGE_CARD_SURFACE}`}
            overlayClassName={CHALLENGE_OVERLAY_SURFACE}
            href="#solutions"
            cta={t.cards.prescriptions.cta}
            onCtaClick={() => selectSolutionTab("nlp")}
            background={
              <Marquee
                vertical
                pauseOnHover
                className="absolute top-2.5 sm:top-3 inset-x-3 sm:inset-x-4 h-[120px] sm:h-[230px] [mask-image:linear-gradient(to_top,transparent_20%,#000_100%)] sm:[mask-image:linear-gradient(to_top,transparent_18%,#000_100%)] [--duration:16s] [--gap:0.5rem] sm:[--gap:0.625rem]"
              >
                {t.prescriptions.map((rx, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl border p-2.5 sm:p-3 transition-colors cursor-pointer ${CHALLENGE_INNER_TILE}`}
                  >
                    <div className="flex justify-between items-center text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-[#f0f7ff]">
                      <span dir="ltr" className="truncate">{rx.name}</span>
                      <span dir="ltr" className="text-[10px] sm:text-[10.5px] font-medium text-slate-500 dark:text-[#a8c5db] shrink-0 ms-1">
                        {rx.dose}
                      </span>
                    </div>
                    <div className="mt-0.5 sm:mt-1 flex justify-between items-center text-[10px] sm:text-[11px] text-slate-500 dark:text-[#8eb2cf]">
                      <span className="truncate">{rx.clinic}</span>
                      <span className="text-[#078bde] dark:text-[#34d8e1] font-medium shrink-0 ms-1">
                        {rx.detail}
                      </span>
                    </div>
                  </div>
                ))}
              </Marquee>
            }
          />

          {/* Card 4: Redundant Testing (1 Column, Magic UI AnimatedList) */}
          <BentoCard
            name={t.cards.testing.title}
            Icon={Receipt}
            description={t.cards.testing.desktopDescription}
            className={`col-span-1 lg:col-span-1 ${CHALLENGE_CARD_SURFACE}`}
            overlayClassName={CHALLENGE_OVERLAY_SURFACE}
            href="#solutions"
            cta={t.cards.testing.cta}
            onCtaClick={() => selectSolutionTab("ana")}
            background={
              <div className="absolute top-3 sm:top-4 inset-x-3 sm:inset-x-4 h-[118px] sm:h-[225px] overflow-hidden [mask-image:linear-gradient(to_top,transparent_20%,#000_100%)] sm:[mask-image:linear-gradient(to_top,transparent_18%,#000_100%)]">
                <AnimatedList delay={2400} initialCount={2} maxItems={3} className="w-full gap-2 sm:gap-2.5">
                  {t.repeatTests.map((item, idx) => (
                    <div
                      key={idx}
                      className={`w-full rounded-xl border p-2.5 sm:p-3 transition-all cursor-pointer ${CHALLENGE_INNER_TILE}`}
                    >
                      <div className="flex justify-between items-center text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-[#f0f7ff]">
                        <span className="truncate">{item.test}</span>
                        <span dir="ltr" className="text-[#02307d] dark:text-[#34d8e1] font-bold shrink-0 ms-2">
                          {item.cost}
                        </span>
                      </div>
                      <div className="mt-0.5 sm:mt-1 flex justify-between items-center text-[10px] sm:text-[11px] text-slate-500 dark:text-[#a8c5db]">
                        <span className="truncate">{item.note}</span>
                        <span className="text-[9.5px] sm:text-[10px] text-slate-400 dark:text-[#8eb2cf] shrink-0 ms-1">
                          {item.time}
                        </span>
                      </div>
                    </div>
                  ))}
                </AnimatedList>
              </div>
            }
          />

          {/* Card 5: Scattered Providers (1 Column, Horizontal Reverse Marquee) */}
          <BentoCard
            name={t.cards.providers.title}
            Icon={Search}
            description={t.cards.providers.desktopDescription}
            className={`col-span-1 md:col-span-2 lg:col-span-1 ${CHALLENGE_CARD_SURFACE}`}
            overlayClassName={CHALLENGE_OVERLAY_SURFACE}
            href="#solutions"
            cta={t.cards.providers.cta}
            onCtaClick={() => selectSolutionTab("eco")}
            background={
              <Marquee
                reverse
                pauseOnHover
                className="absolute top-3.5 sm:top-8 inset-x-0 [mask-image:linear-gradient(to_top,transparent_28%,#000_100%)] sm:[mask-image:linear-gradient(to_top,transparent_24%,#000_100%)] [--duration:18s]"
              >
                {t.providers.map((doc, idx) => (
                  <div
                    key={idx}
                    className={`w-48 sm:w-56 flex items-center gap-2.5 sm:gap-3 rounded-xl border p-2.5 sm:p-3.5 transition-colors cursor-pointer shrink-0 ${CHALLENGE_INNER_TILE}`}
                  >
                    <div className="size-8 sm:size-9 rounded-full bg-[#f0f7ff] dark:bg-[#078bde]/20 text-[#078bde] dark:text-[#34d8e1] font-bold text-[11px] sm:text-xs flex items-center justify-center shrink-0">
                      {doc.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-[#f0f7ff] truncate">
                        {doc.name}
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-[#a8c5db] truncate">
                        {doc.spec}
                      </p>
                      <p className="text-[9.5px] sm:text-[10px] text-[#078bde] dark:text-[#34d8e1] font-medium truncate">
                        {doc.source}
                      </p>
                    </div>
                  </div>
                ))}
              </Marquee>
            }
          />
        </BentoGrid>
      </div>
    </section>
  );
}
