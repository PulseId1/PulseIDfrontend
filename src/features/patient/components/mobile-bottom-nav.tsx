"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, FileText, Activity, ShieldCheck, User } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { dict } = useLanguage();

  const NAV_ITEMS = [
    {
      label: dict.common.nav.patientNav.home,
      href: "/patient",
      icon: Home,
    },
    {
      label: dict.common.nav.patientNav.records,
      href: "/patient/records",
      icon: FileText,
    },
    {
      label: dict.common.nav.patientNav.healthInfo,
      href: "/patient/medical-info",
      icon: Activity,
    },
    {
      label: dict.common.nav.patientNav.access,
      href: "/patient/access-requests",
      icon: ShieldCheck,
    },
    {
      label: dict.common.nav.patientNav.profile,
      href: "/patient/profile",
      icon: User,
    },
  ];

  return (
    <nav
      aria-label={dict.common.nav.mobileHeader.navigation}
      className="block lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0B192B]/95 backdrop-blur-md border-t border-slate-200 dark:border-[#292b2f] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] px-2 pb-safe"
    >
      <div className="flex items-center justify-around h-16 max-w-md mx-auto">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/patient"
              ? pathname === "/patient"
              : pathname.startsWith(item.href);
          const IconComponent = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-colors ${
                isActive ? "text-[#02307D] dark:text-[#fbfeff]" : "text-slate-400 dark:text-[#8b8b8b] hover:text-slate-600 dark:hover:text-[#bacfd7]"
              }`}
            >
              <div
                className={`p-1 rounded-xl transition-all ${
                  isActive ? "bg-blue-50 dark:bg-[#078bde]/20 text-[#078BDE] dark:text-[#34d8e1]" : ""
                }`}
              >
                <IconComponent className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span
                className={`text-[10px] mt-0.5 font-medium leading-none ${
                  isActive ? "text-[#02307D] dark:text-[#7cc1f3] font-bold" : "text-slate-500 dark:text-[#8b8b8b]"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
