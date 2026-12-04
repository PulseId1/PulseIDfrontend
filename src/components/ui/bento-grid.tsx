import React, { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const BentoGrid = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "grid w-full auto-rows-[15.25rem] sm:auto-rows-[22rem] grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6",
        className
      )}
    >
      {children}
    </div>
  );
};

export interface BentoCardProps {
  name: string;
  className?: string;
  overlayClassName?: string;
  background?: ReactNode;
  Icon?: React.ComponentType<{ className?: string }>;
  description: string;
  href?: string;
  cta?: string;
  onCtaClick?: () => void;
}

export const BentoCard = ({
  name,
  className,
  overlayClassName,
  background,
  Icon,
  description,
  href = "#solutions",
  cta = "Learn more",
  onCtaClick,
}: BentoCardProps) => {
  return (
    <div
      key={name}
      className={cn(
        "group relative col-span-1 flex flex-col justify-between overflow-hidden rounded-[16px] sm:rounded-[20px] border border-slate-200/80 dark:border-[#292b2f] bg-white dark:bg-[#3f4042] shadow-[0px_2px_8px_rgba(2,48,125,0.03)] dark:shadow-[0px_2px_8px_rgba(0,0,0,0.2)] hover:shadow-xl hover:border-[#078bde]/50 dark:hover:border-[#078bde]/60 transition-all duration-300",
        className
      )}
    >
      {/* Interactive background preview starts from the top of the parent card */}
      <div className="absolute inset-0 overflow-hidden z-0">
        {background}
      </div>

      {/* Bottom Content Area: Icon, Title, Description */}
      <div
        className={cn(
          "pointer-events-none z-10 flex transform-gpu flex-col gap-0.5 sm:gap-1 p-4 sm:p-7 transition-all duration-300 sm:group-hover:-translate-y-8 mt-auto bg-gradient-to-t from-white via-white/95 to-transparent dark:from-[#3f4042] dark:via-[#3f4042]/95 dark:to-transparent pt-6 sm:pt-8",
          overlayClassName
        )}
      >
        {Icon && (
          <Icon className="h-5 w-5 sm:h-7 sm:w-7 origin-start transform-gpu text-[#02307d] dark:text-[#078bde] transition-all duration-300 ease-in-out sm:group-hover:scale-90 mb-0.5 sm:mb-1" />
        )}
        <h3 className="text-[16px] sm:text-[20px] font-bold text-[#02307d] dark:text-[#fbfeff] tracking-tight group-hover:text-[#078bde] dark:group-hover:text-[#7cc1f3] transition-colors leading-snug">
          {name}
        </h3>
        <p className="max-w-lg text-[12px] sm:text-[13.5px] text-[#41474f] dark:text-[#bacfd7] leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-3">
          {description}
        </p>

        {/* Mobile inline CTA (always accessible on touch devices) */}
        <div className="mt-1.5 sm:hidden pointer-events-auto">
          <Link
            href={href}
            onClick={onCtaClick}
            className="inline-flex items-center text-[12px] font-bold text-[#078bde] dark:text-[#34d8e1]"
          >
            <span>{cta}</span>
            <ArrowRight className="ms-1 size-3.5 rtl:rotate-180" />
          </Link>
        </div>
      </div>

      {/* Desktop Solution CTA Button: Hidden at rest, slides up smoothly on hover */}
      <div
        className={cn(
          "pointer-events-none hidden sm:flex absolute bottom-0 w-full translate-y-10 transform-gpu flex-row items-center p-7 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 z-20"
        )}
      >
        <Link
          href={href}
          onClick={onCtaClick}
          className="pointer-events-auto inline-flex items-center text-[13px] font-bold text-[#078bde] dark:text-[#34d8e1] hover:text-[#02307d] dark:hover:text-[#7cc1f3] transition-colors group/link"
        >
          <span>{cta}</span>
          <ArrowRight className="ms-1.5 size-4 transition-transform group-hover/link:translate-x-1 rtl:rotate-180 rtl:group-hover/link:-translate-x-1" />
        </Link>
      </div>

      {/* Subtle hover highlight */}
      <div className="pointer-events-none absolute inset-0 transform-gpu transition-all duration-300 group-hover:bg-[#078bde]/[0.015] dark:group-hover:bg-[#078bde]/[0.04]" />
    </div>
  );
};
