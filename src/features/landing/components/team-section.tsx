"use client";

import React from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { useLanguage } from "@/lib/i18n/language-context";

interface FounderMedia {
  id: string;
  photoUrl: string;
  linkedinUrl: string;
  photoPosition?: string;
}

const FOUNDER_MEDIA: Record<string, FounderMedia> = {
  "maryam-ebrahim": {
    id: "maryam-ebrahim",
    photoUrl: "/team/MaryamEbrahim.jpg",
    linkedinUrl: "https://www.linkedin.com/in/maryam-ebrahim1",
    photoPosition: "object-[center_20%]",
  },
  "mohamed-helmy": {
    id: "mohamed-helmy",
    photoUrl: "/team/MohamedHelmy.jpg",
    linkedinUrl: "https://www.linkedin.com/in/mohahelmy7",
    photoPosition: "object-[center_22%]",
  },
  "youssef-elgendy": {
    id: "youssef-elgendy",
    photoUrl: "/team/YoussefElgendy.jpg",
    linkedinUrl: "https://www.linkedin.com/in/youssef-elgendyy",
    photoPosition: "object-[center_20%]",
  },
  "mahmoud-ibrahim": {
    id: "mahmoud-ibrahim",
    photoUrl: "/team/MahmoudIbrahim.jpg",
    linkedinUrl: "https://www.linkedin.com/in/maibsa",
    photoPosition: "object-[center_20%]",
  },
};

export function TeamSection() {
  const { dict } = useLanguage();
  const t = dict.landing.team;

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      id="about"
      className="scroll-mt-20 w-full bg-white dark:bg-[#01091e] py-16 sm:py-24 border-t border-slate-100 dark:border-[#292b2f] relative transition-colors duration-200"
      data-name="TeamSection"
    >
      <div id="team" className="absolute -top-20" />
      <div id="spark" className="absolute -top-20" />
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Section Header matching Investor Pitch Slide */}
        <div className="max-w-[800px] mb-12 sm:mb-16">
          <h2 className="font-sans font-bold text-[36px] sm:text-[44px] lg:text-[48px] text-[#01091e] dark:text-[#fbfeff] tracking-tight leading-tight">
            {t.heading}
          </h2>
          <p className="mt-3 text-[16px] sm:text-[18px] text-[#5c6063] dark:text-[#bacfd7] font-normal leading-relaxed">
            {t.subheading}
          </p>
        </div>

        {/* 4 Co-Founders Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {t.founders.map((founder) => {
            const media = FOUNDER_MEDIA[founder.id];
            return (
              <div
                key={founder.id}
                className="flex flex-col group transition-transform duration-300 hover:-translate-y-1"
              >
                {/* Photo Box */}
                <div className="w-full aspect-[4/5] sm:h-[300px] lg:h-[290px] relative rounded-[10px] overflow-hidden border border-slate-200/90 dark:border-[#292b2f] shadow-sm bg-slate-100 dark:bg-[#3f4042]">
                  <Image
                    src={media.photoUrl}
                    alt={founder.name}
                    fill
                    unoptimized
                    className={`object-cover transition-transform duration-500 group-hover:scale-105 ${
                      media.photoPosition || "object-top"
                    }`}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                </div>

                {/* Details */}
                <div className="mt-4 flex flex-col flex-1">
                  <h3 className="font-sans font-bold text-[18px] sm:text-[19px] text-[#01091e] dark:text-[#fbfeff]">
                    {founder.name}
                  </h3>

                  <span className="mt-1 font-semibold text-[13.5px] text-[#078bde] tracking-wide">
                    {founder.role}
                  </span>

                  <p className="mt-2.5 text-[13px] sm:text-[13.5px] text-[#5c6063] dark:text-[#bacfd7] leading-relaxed flex-1">
                    {founder.bio}
                  </p>

                  {/* LinkedIn Link with subtle divider */}
                  <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-[#292b2f] flex items-center gap-1.5 text-[12.5px] text-slate-500 dark:text-[#bacfd7]/80">
                    <span>{t.linkedinLabel}</span>
                    <a
                      href={media.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#078bde] hover:underline font-medium cursor-pointer"
                    >
                      {t.viewProfile}
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Slide Footer Notes */}
        <div className="mt-14 pt-6 border-t border-slate-100 dark:border-[#292b2f] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12.5px] text-slate-400 dark:text-[#bacfd7]/70">
          <p>{t.footerNote}</p>
          <span dir="ltr" className="font-medium tracking-wide text-slate-400 inline-block">
            {t.slideBadge}
          </span>
        </div>
      </div>
    </motion.section>
  );
}
