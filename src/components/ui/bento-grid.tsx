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
        "grid w-full auto-rows-[23rem] grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6",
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
        "group relative col-span-3 flex flex-col justify-between overflow-hidden rounded-[20px] border border-slate-200/80 bg-white shadow-[0px_2px_8px_rgba(2,48,125,0.03)] hover:shadow-xl hover:border-[#078bde]/50 transition-all duration-300",
        className
      )}
    >
      {/* Interactive background preview starts from the top of the parent card */}
      <div className="absolute inset-0 overflow-hidden z-0">
        {background}
      </div>

      {/* Bottom Content Area: Icon, Title, Description */}
      <div className="pointer-events-none z-10 flex transform-gpu flex-col gap-1 p-6 sm:p-7 transition-all duration-300 group-hover:-translate-y-8 mt-auto bg-gradient-to-t from-white via-white/95 to-transparent pt-8">
        {Icon && (
          <Icon className="h-7 w-7 origin-left transform-gpu text-[#02307d] transition-all duration-300 ease-in-out group-hover:scale-90 mb-1" />
        )}
        <h3 className="text-[19px] sm:text-[20px] font-bold text-[#02307d] tracking-tight group-hover:text-[#078bde] transition-colors">
          {name}
        </h3>
        <p className="max-w-lg text-[13px] sm:text-[13.5px] text-[#41474f] leading-relaxed line-clamp-3">
          {description}
        </p>
      </div>

      {/* Solution CTA Button: Hidden at rest, slides up smoothly on hover */}
      <div
        className={cn(
          "pointer-events-none absolute bottom-0 flex w-full translate-y-10 transform-gpu flex-row items-center p-6 sm:p-7 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 z-20"
        )}
      >
        <Link
          href={href}
          onClick={onCtaClick}
          className="pointer-events-auto inline-flex items-center text-[13px] font-bold text-[#078bde] hover:text-[#02307d] transition-colors group/link"
        >
          <span>{cta}</span>
          <ArrowRight className="ml-1.5 size-4 transition-transform group-hover/link:translate-x-1" />
        </Link>
      </div>

      {/* Subtle hover highlight */}
      <div className="pointer-events-none absolute inset-0 transform-gpu transition-all duration-300 group-hover:bg-[#078bde]/[0.015]" />
    </div>
  );
};
