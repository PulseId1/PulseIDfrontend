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

const MEDICAL_FILES = [
  {
    name: "clinic_visit.pdf",
    body: "Outpatient clinical consultation record stored in isolated clinic silo.",
  },
  {
    name: "discharge_summary.docx",
    body: "Hospital inpatient discharge summary unavailable during specialist visit.",
  },
  {
    name: "lab_panel.pdf",
    body: "Blood chemistry lab results printed on paper slip and misplaced.",
  },
  {
    name: "mri_scan.dicom",
    body: "Radiology scan saved on physical disc without digital viewer access.",
  },
  {
    name: "rx_prescription.pdf",
    body: "Handwritten medication prescription without verified dosage.",
  },
];

const PRIVACY_EVENTS = [
  {
    title: "Hospital EHR requested access",
    sub: "Data shared without direct patient consent",
    time: "2m ago",
    icon: Lock,
  },
  {
    title: "Diagnostic report exported",
    sub: "Sent to third-party lab without audit trail",
    time: "15m ago",
    icon: FileWarning,
  },
  {
    title: "Consent token unverified",
    sub: "Access revocation log unavailable across clinics",
    time: "1h ago",
    icon: ShieldAlert,
  },
  {
    title: "Clinic portal data retained",
    sub: "Patient visibility into staff reads unavailable",
    time: "3h ago",
    icon: Clock,
  },
  {
    title: "External transfer logged",
    sub: "Record duplicated without patient signature",
    time: "5h ago",
    icon: Activity,
  },
];

const PRESCRIPTIONS = [
  {
    name: "Amoxicillin Clavulanate",
    dose: "500mg / 125mg",
    clinic: "Outpatient Clinic A",
    detail: "Handwritten · Dose unverified",
  },
  {
    name: "Warfarin Sodium",
    dose: "5mg Daily",
    clinic: "Cardiology Unit",
    detail: "Interaction check missing",
  },
  {
    name: "Metformin HCl",
    dose: "850mg BID",
    clinic: "Internal Medicine",
    detail: "Paper slip misplaced",
  },
  {
    name: "Atorvastatin",
    dose: "20mg Nightly",
    clinic: "Private Practice",
    detail: "Dosage handwriting unclear",
  },
];

const REPEAT_TESTS = [
  {
    test: "Duplicate Lipid Panel",
    cost: "$65.00",
    note: "Repeated within 7 days · Clinic A -> Clinic B",
    time: "Today",
  },
  {
    test: "Repeat Lumbar MRI",
    cost: "$320.00",
    note: "Prior radiology scan unretrievable across hospitals",
    time: "2d ago",
  },
  {
    test: "Duplicate HbA1c Panel",
    cost: "$45.00",
    note: "Previous lab PDF lost before consultation",
    time: "5d ago",
  },
  {
    test: "Repeat Chest X-Ray",
    cost: "$80.00",
    note: "CD-ROM unreadable at outpatient intake",
    time: "1w ago",
  },
];

const PROVIDERS = [
  {
    initials: "KM",
    name: "Dr. Karim Mansour",
    spec: "Cardiologist",
    source: "Cairo District · Unlinked Registry",
  },
  {
    initials: "LN",
    name: "Dr. Laila Nour",
    spec: "Pediatric Specialist",
    source: "Giza Directory · Status Pending",
  },
  {
    initials: "OH",
    name: "Dr. Omar Hassan",
    spec: "Orthopedic Surgeon",
    source: "Alexandria · Separate Silo",
  },
  {
    initials: "SA",
    name: "Dr. Salma Adel",
    spec: "Endocrinologist",
    source: "Maadi Clinic · Unsynced Profile",
  },
];

function selectSolutionTab(tabId: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("pulseid:select-solution-tab", { detail: tabId })
    );
  }
}

interface MobileChallengeCard {
  id: string;
  number: string;
  title: string;
  description: string;
  sampleTitle: string;
  sampleMeta: string;
  sampleBadge: string;
  cta: string;
  tabId: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MOBILE_CHALLENGES: readonly MobileChallengeCard[] = [
  {
    id: "history",
    number: "01",
    title: "Fragmented Medical History",
    description: "Disconnected clinics and paper files leave doctors without critical history.",
    sampleTitle: "clinic_visit.pdf",
    sampleMeta: "Stored in isolated clinic silo",
    sampleBadge: "Siloed",
    cta: "See Pulse Record",
    tabId: "record",
    icon: FileText,
  },
  {
    id: "privacy",
    number: "02",
    title: "Limited Privacy & Consent",
    description: "Patients lack clear visibility or audit control over who accesses records.",
    sampleTitle: "Consent token unverified",
    sampleMeta: "Access audit log unavailable",
    sampleBadge: "Unverified",
    cta: "See Biometric Consent",
    tabId: "bio",
    icon: Bell,
  },
  {
    id: "prescriptions",
    number: "03",
    title: "Unverified Prescriptions",
    description: "Paper prescriptions get misplaced or misread, risking dosage errors.",
    sampleTitle: "Amoxicillin Clavulanate",
    sampleMeta: "500mg / 125mg · Handwritten slip",
    sampleBadge: "Unclear",
    cta: "See Smart Prescription & OCR",
    tabId: "nlp",
    icon: Layers,
  },
  {
    id: "testing",
    number: "04",
    title: "Redundant Testing",
    description: "Patients repeatedly pay for duplicate labs when prior scans cannot transfer.",
    sampleTitle: "Repeat Lumbar MRI",
    sampleMeta: "Prior scan unretrievable across sites",
    sampleBadge: "$320.00",
    cta: "See Clinical Analytics",
    tabId: "ana",
    icon: Receipt,
  },
  {
    id: "providers",
    number: "05",
    title: "Scattered Providers",
    description: "Patients struggle to find credentialed specialists across fragmented directories.",
    sampleTitle: "Dr. Karim Mansour",
    sampleMeta: "Cardiologist · Unlinked Registry",
    sampleBadge: "Unsynced",
    cta: "See Verified Ecosystem",
    tabId: "eco",
    icon: Search,
  },
];

const CHALLENGE_CARD_SURFACE =
  "dark:bg-[#081633] dark:border-[#18335e] dark:hover:border-[#34d8e1]/60 dark:shadow-[0_10px_30px_-10px_rgba(7,139,222,0.2)]";
const CHALLENGE_OVERLAY_SURFACE =
  "dark:from-[#081633] dark:via-[#081633]/95 dark:to-transparent";
const CHALLENGE_INNER_TILE =
  "border-slate-200/80 dark:border-[#1c3b6e] bg-white dark:bg-[#0d2247]/95 shadow-[0_2px_8px_rgba(2,48,125,0.04)] dark:shadow-[0_4px_14px_rgba(1,9,30,0.45)] hover:border-[#078bde]/40 dark:hover:border-[#34d8e1]/50";

export function ChallengesSection() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleCarouselScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const cards = el.querySelectorAll<HTMLElement>("[data-challenge-card]");
    if (cards.length === 0) return;

    const elLeft = el.getBoundingClientRect().left;
    let closestIdx = 0;
    let minDistance = Number.POSITIVE_INFINITY;

    cards.forEach((card, idx) => {
      const distance = Math.abs(card.getBoundingClientRect().left - elLeft - 16);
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
    const clamped = Math.max(0, Math.min(MOBILE_CHALLENGES.length - 1, index));
    const targetCard = el.querySelectorAll<HTMLElement>("[data-challenge-card]")[clamped];
    if (targetCard) {
      const delta = targetCard.getBoundingClientRect().left - el.getBoundingClientRect().left - 16;
      el.scrollTo({
        left: Math.max(0, el.scrollLeft + delta),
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
            Healthcare Data Is Scattered.{" "}
            <span className="text-[#078bde] dark:text-[#34d8e1]">PulseID Brings It Together.</span>
          </h2>
          <p className="mt-2 sm:mt-4 text-[13px] sm:text-[16px] text-[#41474f] dark:text-[#a8c5db] leading-relaxed max-w-[620px]">
            Today&apos;s healthcare landscape forces patients and doctors to navigate five major systemic roadblocks.
          </p>
        </div>

        {/* Mobile Compact Horizontal Snap Carousel (< md): Eliminates long vertical scroll */}
        <div className="md:hidden">
          <div
            ref={scrollContainerRef}
            onScroll={handleCarouselScroll}
            className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth -mx-4 px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {MOBILE_CHALLENGES.map((item) => {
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
                        {item.number} / 05
                      </span>
                    </div>

                    {/* Title & Compact Description */}
                    <h3 className="text-[15px] font-bold text-[#02307d] dark:text-[#f0f7ff] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[12px] text-[#41474f] dark:text-[#a8c5db] leading-[1.45] line-clamp-2">
                      {item.description}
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
                      <ArrowRight className="ml-1 size-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Mobile Controls & Progress Indicators */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Healthcare challenges slides">
              {MOBILE_CHALLENGES.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`View ${item.title}`}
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
                aria-label="Previous challenge"
                className="size-7 rounded-full border border-slate-200 dark:border-[#18335e] bg-white dark:bg-[#081633] text-[#02307d] dark:text-[#7cc1f3] disabled:opacity-40 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToCard(activeIndex + 1)}
                disabled={activeIndex === MOBILE_CHALLENGES.length - 1}
                aria-label="Next challenge"
                className="size-7 rounded-full border border-slate-200 dark:border-[#18335e] bg-white dark:bg-[#081633] text-[#02307d] dark:text-[#7cc1f3] disabled:opacity-40 flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Tablet & Desktop Authentic Bento Grid with Continuous Scrolling & AnimatedList */}
        <BentoGrid className="hidden md:grid">
          {/* Card 1: Fragmented Medical History (1 Column, Horizontal Marquee) */}
          <BentoCard
            name="Fragmented Medical History"
            Icon={FileText}
            description="Disconnected clinics, paper files, and delayed handoffs leave doctors without critical history."
            className={`col-span-1 lg:col-span-1 ${CHALLENGE_CARD_SURFACE}`}
            overlayClassName={CHALLENGE_OVERLAY_SURFACE}
            href="#solutions"
            cta="See Pulse Record"
            onCtaClick={() => selectSolutionTab("record")}
            background={
              <Marquee
                pauseOnHover
                className="absolute top-3 sm:top-6 inset-x-0 [mask-image:linear-gradient(to_top,transparent_32%,#000_100%)] sm:[mask-image:linear-gradient(to_top,transparent_28%,#000_100%)] [--duration:20s]"
              >
                {MEDICAL_FILES.map((f, idx) => (
                  <figure
                    key={idx}
                    className={`relative w-32 sm:w-40 cursor-pointer overflow-hidden rounded-xl border p-2.5 sm:p-3.5 transform-gpu blur-[0.8px] group-hover:blur-none hover:!blur-none transition-all duration-300 ease-out ${CHALLENGE_INNER_TILE}`}
                  >
                    <div className="flex flex-row items-center gap-1.5 sm:gap-2">
                      <FileText className="size-3.5 sm:size-4 text-[#078bde] dark:text-[#34d8e1] shrink-0" />
                      <figcaption className="text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-[#f0f7ff] truncate">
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
            name="Limited Privacy & Consent"
            Icon={Bell}
            description="Patients lack visibility or auditable control over which clinics, third parties, or staff access and retain their sensitive diagnoses."
            className={`col-span-1 md:col-span-2 lg:col-span-2 ${CHALLENGE_CARD_SURFACE}`}
            overlayClassName={CHALLENGE_OVERLAY_SURFACE}
            href="#solutions"
            cta="See Biometric Consent"
            onCtaClick={() => selectSolutionTab("bio")}
            background={
              <div className="absolute top-3 sm:top-4 left-3.5 right-3.5 sm:left-5 sm:right-5 h-[118px] sm:h-[225px] overflow-hidden [mask-image:linear-gradient(to_top,transparent_18%,#000_100%)] sm:[mask-image:linear-gradient(to_top,transparent_15%,#000_100%)]">
                <AnimatedList delay={2000} initialCount={2} maxItems={4} className="w-full gap-2 sm:gap-2.5">
                  {PRIVACY_EVENTS.map((item, idx) => {
                    const ItemIcon = item.icon;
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
            name="Unverified Prescriptions"
            Icon={Layers}
            description="Paper prescriptions get misplaced or misread, risking dosage errors and delays."
            className={`col-span-1 lg:col-span-1 ${CHALLENGE_CARD_SURFACE}`}
            overlayClassName={CHALLENGE_OVERLAY_SURFACE}
            href="#solutions"
            cta="See Smart Prescription & OCR"
            onCtaClick={() => selectSolutionTab("nlp")}
            background={
              <Marquee
                vertical
                pauseOnHover
                className="absolute top-2.5 sm:top-3 inset-x-3 sm:inset-x-4 h-[120px] sm:h-[230px] [mask-image:linear-gradient(to_top,transparent_20%,#000_100%)] sm:[mask-image:linear-gradient(to_top,transparent_18%,#000_100%)] [--duration:16s] [--gap:0.5rem] sm:[--gap:0.625rem]"
              >
                {PRESCRIPTIONS.map((rx, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl border p-2.5 sm:p-3 transition-colors cursor-pointer ${CHALLENGE_INNER_TILE}`}
                  >
                    <div className="flex justify-between items-center text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-[#f0f7ff]">
                      <span className="truncate">{rx.name}</span>
                      <span className="text-[10px] sm:text-[10.5px] font-medium text-slate-500 dark:text-[#a8c5db] shrink-0 ml-1">
                        {rx.dose}
                      </span>
                    </div>
                    <div className="mt-0.5 sm:mt-1 flex justify-between items-center text-[10px] sm:text-[11px] text-slate-500 dark:text-[#8eb2cf]">
                      <span className="truncate">{rx.clinic}</span>
                      <span className="text-[#078bde] dark:text-[#34d8e1] font-medium shrink-0 ml-1">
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
            name="Redundant Testing"
            Icon={Receipt}
            description="Patients repeatedly pay for duplicate labs and scans when prior records cannot transfer."
            className={`col-span-1 lg:col-span-1 ${CHALLENGE_CARD_SURFACE}`}
            overlayClassName={CHALLENGE_OVERLAY_SURFACE}
            href="#solutions"
            cta="See Clinical Analytics"
            onCtaClick={() => selectSolutionTab("ana")}
            background={
              <div className="absolute top-3 sm:top-4 left-3 sm:left-4 right-3 sm:right-4 h-[118px] sm:h-[225px] overflow-hidden [mask-image:linear-gradient(to_top,transparent_20%,#000_100%)] sm:[mask-image:linear-gradient(to_top,transparent_18%,#000_100%)]">
                <AnimatedList delay={2400} initialCount={2} maxItems={3} className="w-full gap-2 sm:gap-2.5">
                  {REPEAT_TESTS.map((item, idx) => (
                    <div
                      key={idx}
                      className={`w-full rounded-xl border p-2.5 sm:p-3 transition-all cursor-pointer ${CHALLENGE_INNER_TILE}`}
                    >
                      <div className="flex justify-between items-center text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-[#f0f7ff]">
                        <span className="truncate">{item.test}</span>
                        <span className="text-[#02307d] dark:text-[#34d8e1] font-bold shrink-0 ml-2">
                          {item.cost}
                        </span>
                      </div>
                      <div className="mt-0.5 sm:mt-1 flex justify-between items-center text-[10px] sm:text-[11px] text-slate-500 dark:text-[#a8c5db]">
                        <span className="truncate">{item.note}</span>
                        <span className="text-[9.5px] sm:text-[10px] text-slate-400 dark:text-[#8eb2cf] shrink-0 ml-1">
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
            name="Scattered Providers"
            Icon={Search}
            description="Patients struggle to find credentialed specialists across fragmented regional registries."
            className={`col-span-1 md:col-span-2 lg:col-span-1 ${CHALLENGE_CARD_SURFACE}`}
            overlayClassName={CHALLENGE_OVERLAY_SURFACE}
            href="#solutions"
            cta="See Verified Ecosystem"
            onCtaClick={() => selectSolutionTab("eco")}
            background={
              <Marquee
                reverse
                pauseOnHover
                className="absolute top-3.5 sm:top-8 inset-x-0 [mask-image:linear-gradient(to_top,transparent_28%,#000_100%)] sm:[mask-image:linear-gradient(to_top,transparent_24%,#000_100%)] [--duration:18s]"
              >
                {PROVIDERS.map((doc, idx) => (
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
