"use client";

import React, { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme/theme-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  variant?: "navy" | "surface" | "pill";
  showLabel?: boolean;
  className?: string;
}

const emptySubscribe = () => () => {};

export function ThemeToggle({
  variant = "navy",
  showLabel = false,
  className,
}: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme();
  const { dict } = useLanguage();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const activeDark = mounted ? isDark : false;

  const variantClasses = {
    navy: "size-[38px] sm:size-[40px] rounded-[10px] bg-[rgba(192,202,227,0.1)] border border-[rgba(192,202,227,0.15)] text-[#eaedf6] hover:text-white hover:bg-white/15 hover:border-cyan-300/40",
    surface:
      "h-[38px] px-3 rounded-[10px] bg-slate-100 dark:bg-[#3f4042] border border-slate-200 dark:border-[#292b2f] text-slate-700 dark:text-[#fbfeff] hover:border-[#078bde]/50 hover:bg-slate-200/70 dark:hover:bg-[#3f4042]/80",
    pill: "w-full py-2.5 px-4 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-white",
  }[variant];

  const ariaLabel = activeDark
    ? dict.common.theme.switchToLight
    : dict.common.theme.switchToDark;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={ariaLabel}
      title={ariaLabel}
      className={cn(
        "inline-flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#34d8e1]",
        variantClasses,
        showLabel && variant === "navy" && "w-auto px-3",
        className
      )}
    >
      {activeDark ? (
        <Sun className="size-4 text-[#34d8e1] shrink-0" />
      ) : (
        <Moon className="size-4 shrink-0" />
      )}
      {showLabel && (
        <span className="text-[13px] font-medium whitespace-nowrap">
          {activeDark ? dict.common.theme.lightLabel : dict.common.theme.darkLabel}
        </span>
      )}
    </button>
  );
}
