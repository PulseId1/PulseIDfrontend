"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { useLanguage } from "@/lib/i18n/language-context";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { dict } = useLanguage();

  const isHomeActive = pathname === "/";
  const isAboutActive = pathname === "/about" || pathname?.startsWith("/about/");

  const activeNavClass =
    "flex items-center gap-[6px] bg-[#078bde] text-[#eaedf6] font-medium px-[16px] py-[7px] rounded-[10px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] transition-colors whitespace-nowrap";
  const inactiveNavClass =
    "text-[#eaedf6] hover:text-white hover:bg-white/10 px-[14px] py-[7px] rounded-[10px] transition-colors whitespace-nowrap";

  return (
    <header className="sticky top-0 left-0 right-0 z-50 w-full h-[81px] bg-[#02307d] border-b border-[rgba(255,255,255,0.1)] pb-px" data-node-id="665:3519">
      <div className="w-full max-w-[1280px] mx-auto h-[80px] px-4 sm:px-8 flex items-center justify-between gap-3">
        {/* Start: Brand Logo matching Figma 665:3522 */}
        <Link
          href="/"
          className="flex items-center gap-[12px] group focus:outline-none focus:ring-2 focus:ring-cyan-400 rounded-lg shrink-0"
        >
          <div className="w-[32px] h-[30px] relative shrink-0 flex items-center justify-center">
            <Image
              src="/favicon.svg"
              alt=""
              width={27}
              height={30}
              className="h-[30px] w-auto object-contain"
              priority
            />
          </div>
          <span dir="ltr" className="font-sans font-bold text-[18px] text-white tracking-[0.9px]">
            PULSEID
          </span>
        </Link>

        {/* Center: Navigation Pill Bar matching Figma 665:3545 */}
        <nav
          aria-label={dict.common.nav.mobileHeader.navigation}
          className="hidden lg:flex items-center bg-[rgba(192,202,227,0.1)] border border-[rgba(192,202,227,0.1)] rounded-[12px] p-[5px] gap-[2px] text-[13.5px]"
        >
          <Link
            href="/"
            aria-current={isHomeActive ? "page" : undefined}
            className={isHomeActive ? activeNavClass : inactiveNavClass}
          >
            {isHomeActive && <span className="size-[6px] rounded-full bg-cyan-300" />}
            <span>{dict.common.nav.home}</span>
          </Link>
          <Link
            href="/#challenges"
            className="text-[#eaedf6] hover:text-white hover:bg-white/10 px-[14px] py-[7px] rounded-[10px] transition-colors whitespace-nowrap"
          >
            {dict.common.nav.problems}
          </Link>
          <Link
            href="/#solutions"
            className="text-[#eaedf6] hover:text-white hover:bg-white/10 px-[14px] py-[7px] rounded-[10px] transition-colors whitespace-nowrap"
          >
            {dict.common.nav.solutions}
          </Link>
          <Link
            href="/#how-it-works"
            className="text-[#eaedf6] hover:text-white hover:bg-white/10 px-[14px] py-[7px] rounded-[10px] transition-colors whitespace-nowrap"
          >
            {dict.common.nav.howItWorks}
          </Link>
          <Link
            href="/#our-work"
            className="text-[#eaedf6] hover:text-white hover:bg-white/10 px-[14px] py-[7px] rounded-[10px] transition-colors whitespace-nowrap"
          >
            {dict.common.nav.ourWork}
          </Link>
          <Link
            href="/about"
            aria-current={isAboutActive ? "page" : undefined}
            className={isAboutActive ? activeNavClass : inactiveNavClass}
          >
            {isAboutActive && <span className="size-[6px] rounded-full bg-cyan-300" />}
            <span>{dict.common.nav.about}</span>
          </Link>
        </nav>

        {/* End: Actions matching Figma 665:3557 */}
        <div className="hidden sm:flex items-center gap-[8px] shrink-0">
          <LanguageToggle variant="navy" compact />
          <ThemeToggle variant="navy" />
          <Link
            href="/auth/login"
            className="bg-[rgba(192,202,227,0.1)] border border-[rgba(192,202,227,0.1)] text-[#eaedf6] hover:text-white text-[14px] font-normal px-[18px] py-[10px] rounded-[8px] transition-colors whitespace-nowrap"
          >
            {dict.common.nav.logIn}
          </Link>
          <Link
            href="/auth/role"
            className="bg-[#078bde] hover:bg-[#067bc5] text-[#eaedf6] hover:text-white text-[14px] font-normal px-[20px] py-[10px] rounded-[8px] flex items-center gap-[8px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] transition-all group whitespace-nowrap"
          >
            <span>{dict.common.nav.createAccount}</span>
            <Image
              src="/assets/landing-new/c9cf6cd0a7c6dfa87288b32055694afae2dc1896.svg"
              alt=""
              width={12}
              height={12}
              className="size-[12px] transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
            />
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex lg:hidden items-center gap-2">
          <LanguageToggle variant="navy" compact className="sm:hidden" />
          <ThemeToggle variant="navy" className="sm:hidden" />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-white/90 hover:text-white cursor-pointer"
            aria-label={dict.common.nav.toggleMenu}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#02307d] border-b border-white/10 px-6 py-4 flex flex-col gap-3">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            aria-current={isHomeActive ? "page" : undefined}
            className={`py-2 ${isHomeActive ? "text-white font-semibold" : "text-slate-300 hover:text-white"}`}
          >
            {dict.common.nav.home}
          </Link>
          <Link
            href="/#challenges"
            onClick={() => setMobileMenuOpen(false)}
            className="text-slate-300 hover:text-white py-2"
          >
            {dict.common.nav.problems}
          </Link>
          <Link
            href="/#solutions"
            onClick={() => setMobileMenuOpen(false)}
            className="text-slate-300 hover:text-white py-2"
          >
            {dict.common.nav.solutions}
          </Link>
          <Link
            href="/#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="text-slate-300 hover:text-white py-2"
          >
            {dict.common.nav.howItWorks}
          </Link>
          <Link
            href="/#our-work"
            onClick={() => setMobileMenuOpen(false)}
            className="text-slate-300 hover:text-white py-2"
          >
            {dict.common.nav.ourWork}
          </Link>
          <Link
            href="/about"
            onClick={() => setMobileMenuOpen(false)}
            aria-current={isAboutActive ? "page" : undefined}
            className={`py-2 ${isAboutActive ? "text-white font-semibold" : "text-slate-300 hover:text-white"}`}
          >
            {dict.common.nav.about}
          </Link>
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            <Link
              href="/auth/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2.5 rounded-lg bg-white/10 text-white font-medium"
            >
              {dict.common.nav.logIn}
            </Link>
            <Link
              href="/auth/role"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2.5 rounded-lg bg-[#078bde] text-white font-medium flex items-center justify-center gap-2"
            >
              <span>{dict.common.nav.createAccount}</span>
              <Image
                src="/assets/landing-new/c9cf6cd0a7c6dfa87288b32055694afae2dc1896.svg"
                alt=""
                width={12}
                height={12}
                className="size-[12px] rtl:rotate-180"
              />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
