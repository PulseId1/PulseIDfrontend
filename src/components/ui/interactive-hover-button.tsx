"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InteractiveHoverButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  text?: string;
  href?: string;
  variant?: "primary" | "light" | "white" | "outline";
}

export const InteractiveHoverButton = React.forwardRef<
  HTMLButtonElement,
  InteractiveHoverButtonProps
>(
  (
    {
      text = "Button",
      className,
      children,
      href,
      variant = "primary",
      ...props
    },
    ref
  ) => {
    const label = children || text;

    // Theme variations tailored for PulseID light & dark mode & hero accents
    const variantStyles = {
      primary:
        "border-[#078bde] bg-[#078bde] text-white hover:border-[#02307d] shadow-md shadow-[#078bde]/20",
      light:
        "border-[#dde7ff] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] text-[#02307d] dark:text-[#fbfeff] hover:border-[#078bde] shadow-sm",
      white:
        "border-white/40 bg-white/10 backdrop-blur-md text-white hover:border-white shadow-lg",
      outline:
        "border-[#02307d] dark:border-[#078bde] bg-transparent text-[#02307d] dark:text-[#fbfeff] hover:border-[#078bde]",
    }[variant];

    const dotStyles = {
      primary: "bg-[#02307d]",
      light: "bg-[#078bde]",
      white: "bg-[#078bde]",
      outline: "bg-[#02307d]",
    }[variant];

    const hoverTextStyles = {
      primary: "text-white",
      light: "text-white",
      white: "text-white",
      outline: "text-white",
    }[variant];

    const innerContent = (
      <>
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              "h-2 w-2 rounded-full transition-all duration-300 group-hover:scale-[100.8]",
              dotStyles
            )}
          />
          <span className="inline-block transition-all duration-300 group-hover:translate-x-12 rtl:group-hover:-translate-x-12 group-hover:opacity-0 font-medium">
            {label}
          </span>
        </div>
        <div
          className={cn(
            "absolute top-0 start-0 z-10 flex h-full w-full translate-x-12 rtl:-translate-x-12 items-center justify-center gap-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 font-semibold",
            hoverTextStyles
          )}
        >
          <span>{label}</span>
          <ArrowRight className="size-4 shrink-0 rtl:rotate-180" />
        </div>
      </>
    );

    const baseClass = cn(
      "group relative inline-flex w-auto cursor-pointer items-center justify-center overflow-hidden rounded-[10px] border px-6 py-2.5 text-center text-[15px] font-semibold transition-all duration-300 active:scale-[0.98]",
      variantStyles,
      className
    );

    if (href) {
      return (
        <Link href={href} className={baseClass}>
          {innerContent}
        </Link>
      );
    }

    return (
      <button ref={ref} className={baseClass} {...props}>
        {innerContent}
      </button>
    );
  }
);

InteractiveHoverButton.displayName = "InteractiveHoverButton";
