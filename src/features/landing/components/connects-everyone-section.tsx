"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { useLanguage } from "@/lib/i18n/language-context";
import { interpolate } from "@/lib/i18n/formatters";

const CARD_MEDIA = {
  doctor: {
    photoUrl: "/assets/landing-new/doctor-card-665.png",
    nodeId: "665:3756",
  },
  patient: {
    photoUrl: "/assets/landing-new/patient-card-665.png",
    nodeId: "665:3767",
  },
  pharmacist: {
    photoUrl: "/assets/landing-new/pharmacist-card-665.png",
    nodeId: "665:3778",
  },
} as const;

function getCardMedia(id: string) {
  switch (id) {
    case "doctor":
      return CARD_MEDIA.doctor;
    case "patient":
      return CARD_MEDIA.patient;
    case "pharmacist":
      return CARD_MEDIA.pharmacist;
    default:
      throw new Error(`Missing media for landing card "${id}".`);
  }
}

export function ConnectsEveryoneSection() {
  const { dict, isRtl } = useLanguage();
  const t = dict.landing.connectsEveryone;

  // Default to index 1 ("patient") matching Figma node 665:3751 initial state
  const [activeIndex, setActiveIndex] = useState(1);

  const cards = t.cards.map((card) => ({
    ...card,
    ...getCardMedia(card.id),
  }));

  const total = cards.length;
  const startIndex = (activeIndex - 1 + total) % total;
  const endIndex = (activeIndex + 1) % total;

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  // Continuously auto-scroll / auto-swap every 2.8 seconds - NEVER pauses on hover
  useEffect(() => {
    const timer = setInterval(() => {
      handleNext();
    }, 2800);
    return () => clearInterval(timer);
  }, [handleNext]);

  const startCard = cards[startIndex];
  const centerCard = cards[activeIndex];
  const endCard = cards[endIndex];

  return (
    <section
      id="connects-everyone"
      className="w-full bg-gradient-to-b from-white via-[#cfe4fd]/60 to-white dark:from-[#01091e] dark:via-[#c0cae3]/10 dark:to-[#01091e] py-16 sm:py-24 relative overflow-hidden transition-colors duration-200"
      data-node-id="665:3750"
      data-name="ConnectsEveryoneSection"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* SECTION HEADER (Figma 665:3752) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-[540px] mx-auto pb-12 sm:pb-16 flex flex-col items-center"
          data-node-id="665:3752"
        >
          <h2
            className="font-sans font-semibold text-[34px] sm:text-[42px] lg:text-[48px] leading-[1.2] text-[#01091e] dark:text-[#fbfeff] tracking-tight"
            data-node-id="665:3753"
          >
            {t.heading}
          </h2>
          <p
            className="mt-4 text-[15px] sm:text-[16px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed max-w-[440px]"
            data-node-id="665:3754"
          >
            {t.subheading}
          </p>
        </motion.div>

        {/* DYNAMIC AUTO-SWAPPING CARDS (Figma 665:3755) */}
        <div
          className="relative w-full flex items-center justify-center min-h-[340px]"
          data-node-id="665:3755"
        >
          {/* DESKTOP VIEW: 3 SWAPPABLE CARDS */}
          <div className="hidden lg:flex items-center justify-center gap-8 xl:gap-14 w-full overflow-visible">
            {/* 1. START CARD */}
            <motion.div
              key={`start-${startCard.id}`}
              initial={{ opacity: 0.4, x: isRtl ? 30 : -30, scale: 0.95 }}
              animate={{ opacity: 0.72, x: 0, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              onClick={() => setActiveIndex(startIndex)}
              className="bg-white dark:bg-[#3f4042] h-[256px] w-[540px] xl:w-[652px] rounded-[16px] shadow-sm border border-slate-200/90 dark:border-[#292b2f] relative overflow-hidden flex items-center shrink-0 cursor-pointer transition-all duration-300 hover:opacity-100 hover:border-[#078bde]/50 hover:shadow-md group"
              data-node-id="665:3756"
              data-name="LeftCard"
              title={interpolate(t.switchToTitle, { role: startCard.role })}
            >
              {/* Media box */}
              <div className="absolute start-[20px] xl:start-[24px] top-1/2 -translate-y-1/2 bg-[#2b2b2b] h-[208px] w-[180px] xl:w-[196px] rounded-[8.5px] overflow-hidden shrink-0 shadow-inner">
                <Image
                  src={startCard.photoUrl}
                  alt={startCard.photoAlt}
                  fill
                  unoptimized
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Text content */}
              <div className="absolute start-[216px] xl:start-[248px] end-[40px] top-1/2 -translate-y-1/2 flex flex-col gap-6 xl:gap-8 items-start">
                <p className="font-sans font-medium text-[14.5px] xl:text-[16px] text-[#01091e] dark:text-[#fbfeff] leading-relaxed line-clamp-3">
                  {startCard.description}
                </p>
                <div className="flex items-center gap-2">
                  <span className="font-sans font-medium text-[15px] xl:text-[16px] text-[#01091e] dark:text-[#fbfeff]">
                    {startCard.role}
                  </span>
                </div>
              </div>

              {/* Quote icon SVG */}
              <div className="absolute end-[20px] xl:end-[24px] top-[18px] opacity-32 pointer-events-none dark:invert rtl:scale-x-[-1]">
                <Image
                  src="/assets/landing-new/quote-card-665.svg"
                  alt=""
                  width={24}
                  height={17}
                  style={{ height: "auto" }}
                  unoptimized
                />
              </div>
            </motion.div>

            {/* 2. CENTER ACTIVE CARD */}
            <motion.div
              key={`center-${centerCard.id}`}
              initial={{ opacity: 0.6, x: isRtl ? -40 : 40, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="bg-white dark:bg-[#3f4042] h-[318px] w-[580px] xl:w-[652px] rounded-[16px] shadow-[0px_10px_35px_rgba(2,48,125,0.1)] dark:shadow-[0px_10px_35px_rgba(0,0,0,0.35)] border border-slate-100 dark:border-[#292b2f] relative overflow-hidden flex items-center shrink-0 z-20"
              data-node-id="665:3767"
              data-name="ActiveCenterCard"
            >
              {/* Media box */}
              <div className="absolute start-[20px] xl:start-[24px] top-1/2 -translate-y-1/2 bg-[#2b2b2b] h-[270px] w-[220px] xl:w-[243px] rounded-[16px] overflow-hidden shrink-0 shadow-inner">
                <Image
                  src={centerCard.photoUrl}
                  alt={centerCard.photoAlt}
                  fill
                  unoptimized
                  priority
                  className="object-cover"
                />
              </div>

              {/* Text content */}
              <div className="absolute start-[260px] xl:start-[295px] end-[48px] top-1/2 -translate-y-1/2 flex flex-col gap-4 xl:gap-5 items-start">
                <p className="font-sans font-medium text-[15px] xl:text-[16px] text-[#01091e] dark:text-[#fbfeff] leading-relaxed">
                  {centerCard.description}
                </p>
                <div className="flex flex-col gap-2.5 items-start">
                  <span className="font-sans font-bold text-[16px] xl:text-[17px] text-[#02307d] dark:text-[#7cc1f3]">
                    {centerCard.role}
                  </span>
                  <InteractiveHoverButton
                    text={centerCard.cta}
                    href={`/auth/register?role=${centerCard.id}`}
                    variant="primary"
                    className="h-[38px] text-[13px] px-4 rounded-[8px] shadow-sm"
                  />
                </div>
              </div>

              {/* Quote icon SVG */}
              <div className="absolute end-[24px] top-[18px] opacity-32 pointer-events-none dark:invert rtl:scale-x-[-1]">
                <Image
                  src="/assets/landing-new/quote-card-665.svg"
                  alt=""
                  width={34}
                  height={24}
                  style={{ height: "auto" }}
                  unoptimized
                />
              </div>
            </motion.div>

            {/* 3. END CARD */}
            <motion.div
              key={`end-${endCard.id}`}
              initial={{ opacity: 0.4, x: isRtl ? -30 : 30, scale: 0.95 }}
              animate={{ opacity: 0.72, x: 0, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              onClick={() => setActiveIndex(endIndex)}
              className="bg-white dark:bg-[#3f4042] h-[256px] w-[540px] xl:w-[652px] rounded-[16px] shadow-sm border border-slate-200/90 dark:border-[#292b2f] relative overflow-hidden flex items-center shrink-0 cursor-pointer transition-all duration-300 hover:opacity-100 hover:border-[#078bde]/50 hover:shadow-md group"
              data-node-id="665:3756"
              data-name="RightCard"
              title={interpolate(t.switchToTitle, { role: endCard.role })}
            >
              {/* Media box */}
              <div className="absolute start-[20px] xl:start-[24px] top-1/2 -translate-y-1/2 bg-[#2b2b2b] h-[208px] w-[180px] xl:w-[196px] rounded-[8.5px] overflow-hidden shrink-0 shadow-inner">
                <Image
                  src={endCard.photoUrl}
                  alt={endCard.photoAlt}
                  fill
                  unoptimized
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Text content */}
              <div className="absolute start-[216px] xl:start-[248px] end-[40px] top-1/2 -translate-y-1/2 flex flex-col gap-6 xl:gap-8 items-start">
                <p className="font-sans font-medium text-[14.5px] xl:text-[16px] text-[#01091e] dark:text-[#fbfeff] leading-relaxed line-clamp-3">
                  {endCard.description}
                </p>
                <div className="flex items-center gap-2">
                  <span className="font-sans font-medium text-[15px] xl:text-[16px] text-[#01091e] dark:text-[#fbfeff]">
                    {endCard.role}
                  </span>
                </div>
              </div>

              {/* Quote icon SVG */}
              <div className="absolute end-[20px] xl:end-[24px] top-[18px] opacity-32 pointer-events-none dark:invert rtl:scale-x-[-1]">
                <Image
                  src="/assets/landing-new/quote-card-665.svg"
                  alt=""
                  width={24}
                  height={17}
                  style={{ height: "auto" }}
                  unoptimized
                />
              </div>
            </motion.div>
          </div>

          {/* MOBILE & TABLET VIEW: SINGLE ACTIVE CARD AUTO-SWAPPING */}
          <div className="lg:hidden w-full max-w-[560px] px-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={`mobile-${centerCard.id}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.4 }}
                onClick={handleNext}
                className="bg-white dark:bg-[#3f4042] rounded-[16px] p-6 shadow-xl border border-slate-100 dark:border-[#292b2f] relative overflow-hidden flex flex-col sm:flex-row gap-5 items-center cursor-pointer"
              >
                {/* Quote icon */}
                <div className="absolute end-4 top-4 opacity-32 pointer-events-none dark:invert rtl:scale-x-[-1]">
                  <Image
                    src="/assets/landing-new/quote-card-665.svg"
                    alt=""
                    width={28}
                    height={20}
                    style={{ height: "auto" }}
                    unoptimized
                  />
                </div>

                {/* Photo */}
                <div className="relative w-full sm:w-[200px] h-[220px] rounded-[14px] bg-[#2b2b2b] overflow-hidden shrink-0 shadow-inner">
                  <Image
                    src={centerCard.photoUrl}
                    alt={centerCard.photoAlt}
                    fill
                    unoptimized
                    priority
                    className="object-cover"
                  />
                </div>

                {/* Content */}
                <div className="flex flex-col justify-between flex-1 py-1 text-start">
                  <p className="font-sans font-medium text-[15px] text-[#01091e] dark:text-[#fbfeff] leading-relaxed">
                    {centerCard.description}
                  </p>
                  <div className="mt-4 flex flex-col gap-2.5 items-start">
                    <span className="font-sans font-bold text-[16px] text-[#02307d] dark:text-[#7cc1f3] block">
                      {centerCard.role}
                    </span>
                    <InteractiveHoverButton
                      text={centerCard.cta}
                      href={`/auth/register?role=${centerCard.id}`}
                      variant="primary"
                      className="h-[38px] text-[13px] px-4 rounded-[8px]"
                    />
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
