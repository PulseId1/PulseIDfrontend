"use client";

import React from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { useLanguage } from "@/lib/i18n/language-context";

export function CtaBannerSection() {
  const { dict } = useLanguage();
  const t = dict.landing.ctaBanner;

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="w-full bg-white dark:bg-[#01091e] py-12 sm:py-20 transition-colors duration-200"
      data-node-id="665:3864"
      data-name="CtaBannerSection"
    >
      <div className="max-w-[1208px] mx-auto px-4 sm:px-6">
        {/* Banner Card matching Figma 665:3865 */}
        <div className="w-full min-h-[460px] sm:min-h-[520px] lg:h-[550px] rounded-[32px] overflow-hidden relative p-8 sm:p-14 lg:p-16 flex flex-col justify-between shadow-2xl">
          {/* Background image & dark overlay */}
          <div className="absolute inset-0 pointer-events-none">
            <Image
              src="/assets/landing-new/919756ef14979bdc91d98fcad893ba0a72d00b30.png"
              alt={t.imageAlt}
              fill
              unoptimized
              loading="eager"
              priority
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-black/45" />
          </div>

          {/* Heading matching Figma 665:3868 */}
          <div className="relative z-10 max-w-[1020px]">
            <h2 className="font-sans font-bold text-[40px] sm:text-[56px] lg:text-[72px] leading-[1.15] text-white tracking-[-2px] sm:tracking-[-2.88px]">
              {t.heading}
            </h2>
          </div>

          {/* Pill Action Button matching Figma 665:3869 */}
          <div className="relative z-10 pt-8">
            <InteractiveHoverButton
              text={t.buttonText}
              href="/auth/role"
              variant="white"
              className="px-[36px] sm:px-[50px] py-[16px] sm:py-[18px] text-[16px] sm:text-[18px] rounded-full border-white text-white shadow-2xl backdrop-blur-md"
            />
          </div>
        </div>
      </div>
    </motion.section>
  );
}
