"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { UploadPrescriptionModal } from "./upload-prescription-modal";
import { AIAssistantModal } from "./ai-assistant-modal";
import { useLanguage } from "@/lib/i18n/language-context";

interface QuickActionItem {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly iconSrc: string;
  readonly iconWidth: number;
  readonly iconHeight: number;
  readonly href?: string;
  readonly modalTrigger?: "upload" | "ai";
  readonly nodeId: string;
}

const QUICK_ACTIONS: readonly QuickActionItem[] = [
  {
    id: "action-records",
    title: "Medical Records",
    description:
      "View medical history, diagnoses, prescriptions, lab results, and medical imaging.",
    iconSrc: "/assets/patient-home/quick-medical-records.svg",
    iconWidth: 19,
    iconHeight: 23,
    href: "/patient/records",
    nodeId: "299:4966",
  },
  {
    id: "action-prescription",
    title: "Upload Prescription",
    description:
      "Scan and upload a prescription image to automatically extract and verify clinical details using OCR.",
    iconSrc: "/assets/patient-home/quick-upload-prescription.svg",
    iconWidth: 23,
    iconHeight: 21,
    modalTrigger: "upload",
    nodeId: "299:4979",
  },
  {
    id: "action-ai",
    title: "AI Health Assistant",
    description:
      "Ask questions and receive instant, personalized clinical guidance based on your verified medical records.",
    iconSrc: "/assets/patient-home/quick-ai-assistant.svg",
    iconWidth: 26,
    iconHeight: 22,
    modalTrigger: "ai",
    nodeId: "299:4992",
  },
  {
    id: "action-access",
    title: "Access Requests",
    description:
      "Review, approve, or revoke medical professionals' and hospital access permissions anytime.",
    iconSrc: "/assets/patient-home/quick-access-requests.svg",
    iconWidth: 19,
    iconHeight: 23,
    href: "/patient/access-requests",
    nodeId: "299:5005",
  },
];

export function QuickActions() {
  const { dict } = useLanguage();
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  return (
    <>
      <section
        id="quick-actions"
        className="w-full bg-[#FBFEFF] dark:bg-[#01091e] py-8 lg:py-[64px] transition-colors"
        data-node-id="299:4957"
      >
        <div className="w-full max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8" data-node-id="299:4958">
          {/* Section Heading matching Figma Node 299:4959 (Desktop) & 364:4495 (Mobile) */}
          <div className="flex flex-col gap-2 items-start max-w-[672px] mb-6 lg:mb-[40px] text-start" data-node-id="299:4960">
            <h2
              className="font-heading font-bold text-[24px] lg:text-[36px] text-[#078BDE] dark:text-[#34d8e1] leading-tight"
              data-node-id="299:4962"
            >
              {dict.patient.messages["Quick Actions"]}
            </h2>
            <p
              className="font-sans font-normal text-[12px] lg:text-[16px] text-[#41474F] dark:text-[#bacfd7] leading-normal"
              data-node-id="299:4964"
            >
              {dict.patient.messages["Direct access to essential healthcare workflows, identity verification, and patient intelligence tools."]}
            </p>
          </div>

          {/* 4 Quick Action Cards matching Figma Node 299:4965 */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-[24px] items-stretch justify-center w-full max-w-[390px] sm:max-w-none mx-auto"
            data-node-id="299:4965"
          >
            {QUICK_ACTIONS.map((action) => {
              const cardContent = (
                <>
                  {/* Top Row: Icon Badge + Card Arrow */}
                  <div className="flex items-center justify-between pb-4 lg:pb-[24px] w-full">
                    <div className="bg-[rgba(142,191,222,0.2)] dark:bg-[#078bde]/15 rounded-[16px] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] size-[48px] lg:size-[56px] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <div
                        className="relative shrink-0"
                        style={{ width: `${action.iconWidth}px`, height: `${action.iconHeight}px` }}
                      >
                        <Image
                          src={action.iconSrc}
                          alt=""
                          width={action.iconWidth}
                          height={action.iconHeight}
                          unoptimized
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </div>

                    <div className="size-[13px] relative shrink-0 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all">
                      <Image
                        src="/assets/patient-home/quick-card-arrow.svg"
                        alt=""
                        width={13}
                        height={13}
                        unoptimized
                        className="w-full h-full object-contain dark:brightness-125"
                      />
                    </div>
                  </div>

                  {/* Bottom: Title + Description */}
                  <div className="flex flex-col gap-1 lg:gap-[6px] items-start w-full text-start">
                    <h3 className="font-heading font-bold text-[16px] lg:text-[18px] text-[#02307D] dark:text-[#fbfeff] leading-tight lg:leading-[28px] w-full">
                      {dict.patient.messages[action.title as keyof typeof dict.patient.messages]}
                    </h3>
                    <p className="font-sans font-normal text-[12px] text-[#41474F] dark:text-[#bacfd7] leading-[19.5px] w-full">
                      {dict.patient.messages[action.description as keyof typeof dict.patient.messages]}
                    </p>
                  </div>
                </>
              );

              const cardClasses =
                "bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] shadow-[0px_1px_2px_rgba(0,0,0,0.05)] rounded-[16px] p-5 lg:p-[25px] flex flex-col justify-between hover:border-[#078BDE] dark:hover:border-[#34d8e1] hover:shadow-md transition-all transform hover:-translate-y-0.5 group cursor-pointer w-full";

              if (action.modalTrigger === "upload" || action.modalTrigger === "ai") {
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => {
                      if (action.modalTrigger === "upload") {
                        setIsUploadOpen(true);
                      } else {
                        setIsAiOpen(true);
                      }
                    }}
                    className={cardClasses}
                    data-node-id={action.nodeId}
                  >
                    {cardContent}
                  </button>
                );
              }

              return (
                <Link
                  key={action.id}
                  href={action.href || "#"}
                  className={cardClasses}
                  data-node-id={action.nodeId}
                >
                  {cardContent}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Modals */}
      <UploadPrescriptionModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onSaveSuccess={() => {
          setToastMsg(dict.patient.messages["Prescription scanned and saved to your verified medical records."]);
          setTimeout(() => setToastMsg(null), 4000);
        }}
      />
      <AIAssistantModal
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
      />
      {toastMsg && (
        <div className="fixed bottom-6 end-6 z-50 bg-[#02307D] text-white px-4 py-3 rounded-xl shadow-2xl border border-sky-400/30 text-xs sm:text-sm font-medium">
          ✓ {toastMsg}
        </div>
      )}
    </>
  );
}
