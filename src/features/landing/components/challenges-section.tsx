"use client";

import React from "react";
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

export function ChallengesSection() {
  return (
    <section
      id="challenges"
      className="scroll-mt-20 w-full bg-[#f8fbfe] border-y border-slate-200/70 py-16 sm:py-24 relative"
      data-node-id="218:421"
      data-name="ChallengesBentoSection"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Section Header matching other landing sections */}
        <div className="text-center max-w-[760px] mx-auto mb-12 sm:mb-16 flex flex-col items-center">
          <h2 className="font-sans font-bold text-[32px] sm:text-[40px] lg:text-[46px] leading-[1.2] text-[#01091e] tracking-tight">
            Healthcare Data Is Scattered.{" "}
            <span className="text-[#078bde]">PulseID Brings It Together.</span>
          </h2>
          <p className="mt-4 text-[15px] sm:text-[16px] text-[#41474f] leading-relaxed max-w-[620px]">
            Today&apos;s healthcare landscape forces patients and doctors to navigate five major systemic roadblocks.
          </p>
        </div>

        {/* Clean Authentic Bento Grid with Continuous Scrolling & AnimatedList */}
        <BentoGrid>
          {/* Card 1: Fragmented Medical History (1 Column, Horizontal Marquee - sharpens cleanly on hover) */}
          <BentoCard
            name="Fragmented Medical History"
            Icon={FileText}
            description="Disconnected clinics, paper files, and delayed handoffs leave doctors without critical history."
            className="col-span-3 lg:col-span-1"
            href="#solutions"
            cta="See Pulse Record"
            onCtaClick={() => selectSolutionTab("record")}
            background={
              <Marquee
                pauseOnHover
                className="absolute top-6 inset-x-0 [mask-image:linear-gradient(to_top,transparent_28%,#000_100%)] [--duration:20s]"
              >
                {MEDICAL_FILES.map((f, idx) => (
                  <figure
                    key={idx}
                    className="relative w-40 cursor-pointer overflow-hidden rounded-xl border border-slate-200/90 bg-white/95 p-3.5 shadow-[0_2px_8px_rgba(2,48,125,0.04)] transform-gpu blur-[0.8px] group-hover:blur-none hover:!blur-none hover:border-[#078bde]/40 transition-all duration-300 ease-out"
                  >
                    <div className="flex flex-row items-center gap-2">
                      <FileText className="size-4 text-[#078bde] shrink-0" />
                      <figcaption className="text-xs font-semibold text-slate-800 truncate">
                        {f.name}
                      </figcaption>
                    </div>
                    <blockquote className="mt-1.5 text-[11px] text-slate-600 line-clamp-3 leading-snug">
                      {f.body}
                    </blockquote>
                  </figure>
                ))}
              </Marquee>
            }
          />

          {/* Card 2: Limited Privacy & Consent (2 Columns, Magic UI AnimatedList) */}
          <BentoCard
            name="Limited Privacy & Consent"
            Icon={Bell}
            description="Patients lack visibility or auditable control over which clinics, third parties, or staff access and retain their sensitive diagnoses."
            className="col-span-3 lg:col-span-2"
            href="#solutions"
            cta="See Biometric Consent"
            onCtaClick={() => selectSolutionTab("bio")}
            background={
              <div className="absolute top-4 left-5 right-5 h-[225px] overflow-hidden [mask-image:linear-gradient(to_top,transparent_15%,#000_100%)]">
                <AnimatedList delay={2000} initialCount={3} maxItems={4} className="w-full gap-2.5">
                  {PRIVACY_EVENTS.map((item, idx) => {
                    const ItemIcon = item.icon;
                    return (
                      <figure
                        key={idx}
                        className="relative mx-auto w-full cursor-pointer overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-[0_2px_10px_rgba(2,48,125,0.04)] transition-all duration-200 ease-in-out hover:scale-[1.015] hover:border-[#078bde]/40"
                      >
                        <div className="flex flex-row items-center gap-3">
                          <div className="flex size-9 items-center justify-center rounded-xl bg-[#f0f7ff] text-[#078bde] shrink-0">
                            <ItemIcon className="size-4" />
                          </div>
                          <div className="flex flex-col flex-1 min-w-0">
                            <figcaption className="flex flex-row items-center justify-between gap-2 text-sm font-semibold text-slate-800">
                              <span className="truncate">{item.title}</span>
                              <span className="text-[11px] font-normal text-slate-400 shrink-0">
                                · {item.time}
                              </span>
                            </figcaption>
                            <p className="text-xs text-slate-500 truncate">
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
            className="col-span-3 lg:col-span-1"
            href="#solutions"
            cta="See Smart Prescription & OCR"
            onCtaClick={() => selectSolutionTab("nlp")}
            background={
              <Marquee
                vertical
                pauseOnHover
                className="absolute top-3 inset-x-4 h-[230px] [mask-image:linear-gradient(to_top,transparent_18%,#000_100%)] [--duration:16s] [--gap:0.625rem]"
              >
                {PRESCRIPTIONS.map((rx, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_8px_rgba(2,48,125,0.04)] hover:border-[#078bde]/40 transition-colors cursor-pointer"
                  >
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-800">
                      <span className="truncate">{rx.name}</span>
                      <span className="text-[10.5px] font-medium text-slate-500 shrink-0 ml-1">
                        {rx.dose}
                      </span>
                    </div>
                    <div className="mt-1 flex justify-between items-center text-[11px] text-slate-500">
                      <span className="truncate">{rx.clinic}</span>
                      <span className="text-[#078bde] font-medium shrink-0 ml-1">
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
            className="col-span-3 lg:col-span-1"
            href="#solutions"
            cta="See Clinical Analytics"
            onCtaClick={() => selectSolutionTab("ana")}
            background={
              <div className="absolute top-4 left-4 right-4 h-[225px] overflow-hidden [mask-image:linear-gradient(to_top,transparent_18%,#000_100%)]">
                <AnimatedList delay={2400} initialCount={2} maxItems={3} className="w-full gap-2.5">
                  {REPEAT_TESTS.map((item, idx) => (
                    <div
                      key={idx}
                      className="w-full rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_8px_rgba(2,48,125,0.04)] hover:border-[#078bde]/40 transition-all cursor-pointer"
                    >
                      <div className="flex justify-between items-center text-xs font-semibold text-slate-800">
                        <span className="truncate">{item.test}</span>
                        <span className="text-[#02307d] font-bold shrink-0 ml-2">
                          {item.cost}
                        </span>
                      </div>
                      <div className="mt-1 flex justify-between items-center text-[11px] text-slate-500">
                        <span className="truncate">{item.note}</span>
                        <span className="text-[10px] text-slate-400 shrink-0 ml-1">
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
            className="col-span-3 lg:col-span-1"
            href="#solutions"
            cta="See Verified Ecosystem"
            onCtaClick={() => selectSolutionTab("eco")}
            background={
              <Marquee
                reverse
                pauseOnHover
                className="absolute top-8 inset-x-0 [mask-image:linear-gradient(to_top,transparent_24%,#000_100%)] [--duration:18s]"
              >
                {PROVIDERS.map((doc, idx) => (
                  <div
                    key={idx}
                    className="w-56 flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-[0_2px_8px_rgba(2,48,125,0.04)] hover:border-[#078bde]/40 transition-colors cursor-pointer shrink-0"
                  >
                    <div className="size-9 rounded-full bg-[#f0f7ff] text-[#078bde] font-bold text-xs flex items-center justify-center shrink-0">
                      {doc.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">
                        {doc.name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {doc.spec}
                      </p>
                      <p className="text-[10px] text-[#078bde] font-medium truncate">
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
