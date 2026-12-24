"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-context";
import { DemoService } from "@/lib/demo/demo-service";
import { NotificationsService } from "@/lib/api/notifications-service";
import type { NotificationDTO } from "@/lib/api/types";
import { Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useLanguage } from "@/lib/i18n/language-context";
import { LanguageToggle } from "@/components/ui/language-toggle";

interface HeaderProps {
  role?: "patient" | "doctor" | "pharmacist";
  onOpenAiAssistant?: () => void;
}

export function Header({ role, onOpenAiAssistant }: HeaderProps) {
  const pathname = usePathname();
  const { logout, userId, userName, userNameAr, profileImageUrl, isDemo } = useAuth();
  const { language, dict } = useLanguage();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(() => (isDemo ? 2 : 0));
  const [liveNotifications, setLiveNotifications] = useState<NotificationDTO[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const resetKey = `${isDemo}:${userId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setUnreadCount(isDemo ? 2 : 0);
    setLiveNotifications([]);
  }

  useEffect(() => {
    if (isDemo || !userId) return;
    let active = true;
    NotificationsService.getUnreadCount()
      .then((count) => {
        if (active) setUnreadCount(count);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isDemo, userId]);

  useEffect(() => {
    if (!notifDropdownOpen || isDemo || !userId) return;
    let active = true;
    NotificationsService.getAll(false, 1, 10)
      .then((res) => {
        if (active) setLiveNotifications(res.result || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [notifDropdownOpen, isDemo, userId]);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isPharmacist = role === "pharmacist" || pathname.startsWith("/pharmacist");
  const isDoctor = !isPharmacist && (role === "doctor" || pathname.startsWith("/doctor"));

  const handleLogout = () => {
    logout("/");
  };

  const activeAccount = isDemo && typeof window !== "undefined" ? DemoService.getActiveAccount() : null;
  const isPharmacistRole = isPharmacist || activeAccount?.role === "pharmacist";
  const isDoctorRole = !isPharmacistRole && (isDoctor || activeAccount?.role === "doctor");

  const resolvedUserName =
    language === "ar"
      ? userNameAr || userName
      : userName || userNameAr;

  const resolvedDemoName =
    language === "ar"
      ? activeAccount?.fullNameAr || activeAccount?.fullName
      : activeAccount?.fullName || activeAccount?.fullNameAr;

  const fallbackRoleTitle = isPharmacistRole
    ? dict.common.nav.fallbackUser.pharmacist
    : isDoctorRole
    ? dict.common.nav.fallbackUser.doctor
    : dict.common.nav.fallbackUser.patient;

  const displayName =
    isDemo && resolvedDemoName
      ? resolvedDemoName
      : isDemo
      ? language === "ar"
        ? isPharmacistRole
          ? "ص. محمد علي"
          : isDoctorRole
          ? "د. طارق الحسيني"
          : "أحمد حسن"
        : isPharmacistRole
        ? "Mohamed"
        : isDoctorRole
        ? "Dr. Mohamed"
        : "Ahmed Hassan"
      : resolvedUserName
      ? resolvedUserName
      : userId
      ? `${isPharmacistRole ? dict.common.nav.roles.pharmacist : isDoctorRole ? dict.common.nav.roles.doctorShort : dict.common.nav.roles.patient} (${userId.slice(0, 8)})`
      : fallbackRoleTitle;

  // Pill short name (e.g. "Mohamed", "Ahmed H.")
  const pillShortName =
    displayName.length > 16
      ? displayName.split(" ").slice(0, 2).join(" ")
      : displayName;

  const initials =
    displayName
      .replace(/^(Dr\.|Pharmacist|د\.|ص\.)\s*/i, "")
      .trim()
      .split(" ")
      .map((n) => n[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "ID";

  // Dynamic Navigation Items
  const navItems = isPharmacist
    ? [
        { label: dict.common.nav.pharmacistNav.home, href: "/pharmacist", exact: true },
        { label: dict.common.nav.pharmacistNav.patients, href: "/pharmacist/patient" },
        { label: dict.common.nav.pharmacistNav.prescriptions, href: "/pharmacist/prescriptions" },
        { label: dict.common.nav.pharmacistNav.dispensingHistory, href: "/pharmacist/dispense" },
        { label: language === "ar" ? "الأدوية بدون وصفة" : "OTC", href: "/pharmacist/otc" },
      ]
    : isDoctor
    ? [
        { label: dict.common.nav.doctorNav.home, href: "/doctor", exact: true },
        { label: dict.common.nav.doctorNav.myPatients, href: "/doctor/find-patient" },
        { label: dict.common.nav.doctorNav.accessRequests, href: "/doctor/access-requests" },
      ]
    : [
        { label: dict.common.nav.patientNav.home, href: "/patient", exact: true },
        { label: dict.common.nav.patientNav.medicalInfo, href: "/patient/medical-info" },
        { label: dict.common.nav.patientNav.records, href: "/patient/records" },
        { label: dict.common.nav.patientNav.accessRequests, href: "/patient/access-requests" },
      ];

  const brandHref = isPharmacist ? "/pharmacist" : isDoctor ? "/doctor" : "/patient";
  const profileHref = isPharmacist ? "/pharmacist/profile" : isDoctor ? "/doctor/profile" : "/patient/profile";
  const personalInfoHref = isPharmacist ? "/pharmacist/profile" : isDoctor ? "/doctor/profile" : "/patient/profile/edit";
  const medicalInfoHref = isPharmacist ? "/pharmacist/patient" : isDoctor ? "/doctor/find-patient" : "/patient/medical-info";
  const medicalInfoLabel =
    isPharmacist || isDoctor
      ? dict.common.nav.dropdown.patientLookup
      : dict.common.nav.dropdown.medicalInfo;
  const searchHref = isPharmacist ? "/pharmacist/patient" : isDoctor ? "/doctor/find-patient" : "/patient/records";
  const userPhotoUrl = isPharmacist
    ? "/assets/pharmacist/1af2086220affecd5f498aeca93f64918a91bf86.png"
    : isDoctor
    ? "/assets/doctor/imgPatientPhoto.png"
    : "/assets/doctor/imgFrame1171277910.png";

  return (
    <header
      className="bg-[#02307d] content-stretch flex flex-col items-center relative w-full sticky top-0 z-50 shadow-md"
      data-node-id="353:10098"
      data-name="Header"
    >
      <div className="absolute bg-[rgba(255,255,255,0)] inset-0 pointer-events-none" data-node-id="353:10099" data-name="Header:shadow" />
      <div className="h-[80px] max-w-[1280px] w-full relative shrink-0" data-node-id="353:10100" data-name="Container">
        <div className="bg-clip-padding border-0 border-transparent border-solid content-stretch flex items-center justify-between max-w-[inherit] px-4 xl:px-[32px] relative size-full">
          {/* Brand Logo & Name matching Figma Node 353:10101 */}
          <div className="content-stretch flex gap-[12px] items-center justify-center relative shrink-0 w-auto sm:w-[198px]" data-node-id="353:10101">
            <Link href={brandHref} className="flex items-center gap-[12px]">
              <div className="h-[30px] relative shrink-0 w-[32px] flex items-center justify-center" data-node-id="353:10102">
                <Image
                  src="/favicon.svg"
                  alt=""
                  width={27}
                  height={30}
                  className="h-[30px] w-auto object-contain"
                  priority
                />
              </div>
              <div className="hidden sm:flex content-stretch flex-col items-center justify-center relative shrink-0 w-[140px]" data-node-id="353:10121" data-name="Container">
                <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="353:10122" data-name="Container">
                  <div className="break-words flex flex-col font-['Inter'] font-bold justify-center leading-[0] not-italic relative shrink-0 text-[18px] text-white tracking-[0.9px] whitespace-nowrap" data-node-id="353:10123">
                    <p dir="ltr" className="leading-[18px]">PULSEID</p>
                  </div>
                </div>
              </div>
            </Link>
          </div>

          {/* Center Nav Links matching Figma Node 353:10124 */}
          <nav
            aria-label={dict.common.nav.mobileHeader.navigation}
            className="hidden md:flex bg-[rgba(192,202,227,0.1)] border border-[rgba(192,202,227,0.1)] border-solid content-stretch gap-[4px] items-center p-[7px] relative rounded-[12px] shrink-0"
            data-node-id="353:10124"
            data-name="Center Nav Links: Home (Active) & About"
          >
            {navItems.map((item) => {
              const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              const isHome = Boolean(item.exact);

              return (
                <div
                  key={item.href}
                  className={`relative rounded-[12px] shrink-0 transition-all ${
                    isActive ? "bg-[#078bde] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]" : ""
                  }`}
                  data-name="Link"
                >
                  <Link
                    href={item.href}
                    className="bg-clip-padding border-0 border-transparent border-solid content-stretch flex gap-[6px] items-center px-3 xl:px-[18px] py-[8px] relative size-full"
                  >
                    {isHome && (
                      <div className="bg-[#078bde] relative rounded-[12px] shrink-0 size-[6px]" data-name="Background" />
                    )}
                    <div className={`break-words flex flex-col font-normal justify-center leading-[0] relative shrink-0 ${
                      isActive ? "text-white font-medium" : "text-[#eaedf6]"
                    } text-[14px] whitespace-nowrap`}>
                      <p className="leading-normal">{item.label}</p>
                    </div>
                  </Link>
                </div>
              );
            })}

            {/* Unified Global Language Toggle */}
            <div className="relative rounded-[12px] shrink-0" data-node-id="353:10132" data-name="Link">
              <LanguageToggle
                variant="navy"
                compact
                className="px-3 xl:px-[16px] py-[8px] rounded-[12px] hover:bg-white/10 text-[#eaedf6]"
              />
            </div>
          </nav>

          {/* Right Actions matching Figma Node 353:10134 */}
          <div className="content-stretch flex gap-[8px] sm:gap-[12px] items-center relative shrink-0" data-node-id="353:10134" data-name="Right Actions: Secondary 'Log In' & Primary 'Create Account">
            {/* Compact mobile language toggle when center nav is hidden */}
            <div className="md:hidden">
              <LanguageToggle variant="navy" compact />
            </div>
            {/* Theme Toggle */}
            <ThemeToggle variant="navy" />
            {/* User Quick Pill Container (Component 76 in Figma) */}
            <div className="content-stretch flex flex-col gap-[22px] h-[40px] items-end relative shrink-0 w-auto sm:w-[201px]" data-node-id="353:10135" data-name="Component 76" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] border-solid content-stretch flex gap-[8px] sm:gap-[24px] items-center pb-[5px] ps-[5px] pe-[9px] pt-[7px] relative rounded-[12px] shrink-0 cursor-pointer hover:bg-white/10 transition-colors"
                data-node-id="I353:10135;285:6404"
                data-name="User Quick Pill"
              >
                <div className="bg-[#0079c3] relative rounded-[12px] shrink-0 size-[28px]" data-node-id="I353:10135;285:6405" data-name="Background">
                  <div className="bg-clip-padding border-0 border-transparent border-solid content-stretch flex items-center justify-center relative size-full">
                    <div className="break-words flex flex-col font-['Inter'] font-bold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-center text-white whitespace-nowrap" data-node-id="I353:10135;285:6406">
                      <p className="leading-[16px]">{initials}</p>
                    </div>
                  </div>
                </div>

                <div className="hidden sm:block relative shrink-0" data-node-id="I353:10135;285:6407" data-name="Container">
                  <div className="bg-clip-padding border-0 border-transparent border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="break-words flex flex-col font-['Inter'] font-medium justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-white whitespace-nowrap">
                      <p className="leading-[16px]">{pillShortName}</p>
                    </div>
                  </div>
                </div>

                <div className="h-[4.317px] relative shrink-0 w-[7px]" data-node-id="I353:10135;285:6409" data-name="Container">
                  <Image
                    src="/assets/doctor/imgContainer3.svg"
                    alt=""
                    width={7}
                    height={4}
                    className="absolute block inset-0 max-w-none size-full object-contain"
                  />
                </div>
              </button>

              {/* Exact Dropdown Menu matching Figma Node I353:10135;285:6446 */}
              {profileDropdownOpen && (
                <div
                  className="bg-[#eaedf6] dark:bg-[#3f4042] overflow-clip absolute top-[44px] end-0 rounded-[12px] shadow-2xl z-50 w-[210px] p-[10px] animate-in fade-in slide-in-from-top-2 duration-150 border border-slate-200 dark:border-[#292b2f]"
                  data-node-id="I353:10135;285:6446"
                >
                  <div className="content-stretch flex flex-col gap-[8px] items-center w-full" data-node-id="I353:10135;285:6447">
                    <div className="content-stretch flex flex-col gap-[6px] items-center relative shrink-0 w-full" data-node-id="I353:10135;285:6448">
                      <div className="relative rounded-[40px] shrink-0 size-[40px] overflow-hidden bg-[#0079c3] flex items-center justify-center" data-node-id="I353:10135;285:6449">
                        {isDemo ? (
                          <Image
                            src={userPhotoUrl}
                            alt={displayName}
                            width={40}
                            height={40}
                            className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[40px] size-full"
                          />
                        ) : profileImageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={profileImageUrl}
                            alt={displayName}
                            className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[40px] size-full"
                          />
                        ) : (
                          <span className="font-bold text-[13px] text-white select-none">
                            {initials}
                          </span>
                        )}
                      </div>
                      <div className="break-words flex flex-col font-medium justify-center leading-[0] not-italic relative shrink-0 text-[14px] text-[#078bde] dark:text-[#7cc1f3] w-full text-center" data-node-id="I353:10135;285:6450">
                        <p className="leading-[20px] truncate">{displayName}</p>
                      </div>
                    </div>

                    <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-node-id="I353:10135;285:6451">
                      {/* Row 1: My profile */}
                      <Link
                        href={profileHref}
                        onClick={() => setProfileDropdownOpen(false)}
                        className="bg-white dark:bg-[#2b2b2b] border-b border-[#e9effd] dark:border-[#292b2f] border-solid content-stretch flex h-[35px] items-center justify-between px-[12px] py-[20px] relative rounded-[10px] shrink-0 w-full hover:bg-slate-50 dark:hover:bg-[#2b2b2b]/80 transition-colors"
                        data-node-id="I353:10135;285:6452"
                      >
                        <div className="content-stretch flex gap-[8px] items-center relative shrink-0">
                          <div className="overflow-clip relative shrink-0 size-[16px]" data-node-id="I353:10135;285:6455" data-name="gg:profile">
                            <Image
                              src="/assets/doctor/imgGroup.svg"
                              alt=""
                              width={16}
                              height={16}
                              className="absolute block inset-0 max-w-none size-full dark:invert"
                            />
                          </div>
                          <p className="font-normal text-[11px] text-[#040a17] dark:text-[#fbfeff] leading-[20px] whitespace-nowrap">
                            {dict.common.nav.dropdown.myProfile}
                          </p>
                        </div>
                        <div className="flex items-center justify-center relative shrink-0 rotate-180 rtl:rotate-0">
                          <div className="relative size-[16px]">
                            <Image
                              src="/assets/doctor/imgIcRoundArrowBackIos.svg"
                              alt=""
                              width={16}
                              height={16}
                              className="absolute block inset-0 max-w-none size-full dark:invert"
                            />
                          </div>
                        </div>
                      </Link>

                      {/* Row 2: Personal information */}
                      <Link
                        href={personalInfoHref}
                        onClick={() => setProfileDropdownOpen(false)}
                        className="bg-white dark:bg-[#2b2b2b] border-b border-[#e9effd] dark:border-[#292b2f] border-solid content-stretch flex h-[35px] items-center justify-between px-[12px] py-[20px] relative rounded-[10px] shrink-0 w-full hover:bg-slate-50 dark:hover:bg-[#2b2b2b]/80 transition-colors"
                        data-node-id="I353:10135;285:6462"
                      >
                        <div className="content-stretch flex gap-[8px] items-center relative shrink-0">
                          <div className="overflow-clip relative shrink-0 size-[16px]" data-node-id="I353:10135;285:6465" data-name="reicon:side-profile">
                            <Image
                              src="/assets/doctor/imgGroup1.svg"
                              alt=""
                              width={16}
                              height={16}
                              className="absolute block inset-0 max-w-none size-full dark:invert"
                            />
                          </div>
                          <p className="font-normal text-[11px] text-[#040a17] dark:text-[#fbfeff] leading-[20px] whitespace-nowrap">
                            {dict.common.nav.dropdown.personalInfo}
                          </p>
                        </div>
                        <div className="flex items-center justify-center relative shrink-0 rotate-180 rtl:rotate-0">
                          <div className="relative size-[16px]">
                            <Image
                              src="/assets/doctor/imgIcRoundArrowBackIos.svg"
                              alt=""
                              width={16}
                              height={16}
                              className="absolute block inset-0 max-w-none size-full dark:invert"
                            />
                          </div>
                        </div>
                      </Link>

                      {/* Row 3: Medical Information */}
                      <Link
                        href={medicalInfoHref}
                        onClick={() => setProfileDropdownOpen(false)}
                        className="bg-white dark:bg-[#2b2b2b] border-b border-[#e9effd] dark:border-[#292b2f] border-solid content-stretch flex h-[35px] items-center justify-between px-[12px] py-[20px] relative rounded-[10px] shrink-0 w-full hover:bg-slate-50 dark:hover:bg-[#2b2b2b]/80 transition-colors"
                        data-node-id="I353:10135;285:6472"
                      >
                        <div className="content-stretch flex gap-[8px] items-center relative shrink-0">
                          <div className="relative shrink-0 size-[16px]" data-node-id="I353:10135;285:6475" data-name="streamline:user-profile-focus">
                            <Image
                              src="/assets/doctor/imgStreamlineUserProfileFocus.svg"
                              alt=""
                              width={16}
                              height={16}
                              className="absolute block inset-0 max-w-none size-full dark:invert"
                            />
                          </div>
                          <p className="font-normal text-[11px] text-[#040a17] dark:text-[#fbfeff] leading-[20px] whitespace-nowrap">
                            {medicalInfoLabel}
                          </p>
                        </div>
                        <div className="flex items-center justify-center relative shrink-0 rotate-180 rtl:rotate-0">
                          <div className="relative size-[16px]">
                            <Image
                              src="/assets/doctor/imgIcRoundArrowBackIos.svg"
                              alt=""
                              width={16}
                              height={16}
                              className="absolute block inset-0 max-w-none size-full dark:invert"
                            />
                          </div>
                        </div>
                      </Link>

                      {/* Sign out link */}
                      <button
                        type="button"
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          handleLogout();
                        }}
                        className="bg-white dark:bg-rose-950/50 border-b border-rose-100 dark:border-rose-900/50 flex h-[35px] items-center justify-between px-[12px] py-[18px] rounded-[10px] w-full text-rose-600 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/80 transition-colors cursor-pointer text-start"
                      >
                        <span className="font-bold text-[11px] whitespace-nowrap">
                          {dict.common.nav.dropdown.signOut}
                        </span>
                        <span className="text-[12px] inline-block rtl:rotate-180">→</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Search Button matching Figma Node 353:10136 */}
            <Link
              href={searchHref}
              className="bg-[#eaedf6] border border-[#d0deff] border-solid content-stretch cursor-pointer flex flex-col items-center justify-center p-px relative rounded-[12px] shrink-0 size-[40px] hover:bg-white transition-colors"
              data-node-id="353:10136"
              data-name="Button - Toggle navigation drawer"
              title={dict.common.actions.search}
              aria-label={dict.common.actions.search}
            >
              <div className="relative shrink-0 size-[24px]" data-node-id="I353:10136;226:8044" data-name="basil:search-outline">
                <Image
                  src="/assets/doctor/imgBasilSearchOutline.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="absolute block inset-0 max-w-none size-full object-contain"
                />
              </div>
            </Link>

            {/* Dedicated AI Assistant Trigger (does not hijack Notifications bell) */}
            {onOpenAiAssistant && (
              <button
                type="button"
                onClick={onOpenAiAssistant}
                className="bg-[rgba(7,139,222,0.2)] border border-[#078bde] content-stretch flex items-center justify-center rounded-[12px] shrink-0 size-[40px] hover:bg-[#078bde]/40 transition-colors cursor-pointer text-white"
                title={dict.common.nav.notifications.aiAssistantOrNotif}
                aria-label={dict.common.nav.notifications.aiAssistantOrNotif}
              >
                <Sparkles className="size-4 text-[#7cc1f3]" />
              </button>
            )}

            {/* Notifications Button matching Figma Node 353:10137 */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifDropdownOpen((prev) => !prev)}
                className="bg-[rgba(192,202,227,0.1)] border-[0.5px] border-[#078bde] border-solid content-stretch flex flex-col items-center justify-center p-[0.5px] relative rounded-[12px] shrink-0 size-[40px] hover:bg-white/10 transition-colors cursor-pointer"
                data-node-id="353:10137"
                data-name="Button - Toggle navigation drawer"
                title={dict.common.nav.notifications.label}
                aria-label={dict.common.nav.notifications.label}
              >
                <div className="relative shrink-0 size-[24px]" data-node-id="I353:10137;226:8047" data-name="ic:outline-notifications">
                  <Image
                    src="/assets/doctor/imgIcOutlineNotifications.svg"
                    alt=""
                    width={24}
                    height={24}
                    className="absolute block inset-0 max-w-none size-full object-contain"
                  />
                </div>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -end-1 size-4 rounded-full bg-[#078bde] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute end-0 mt-2 w-80 bg-white dark:bg-[#3f4042] rounded-xl shadow-2xl border border-[#D0DEFF] dark:border-[#292b2f] overflow-hidden z-50 text-start animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-3 bg-[#F8FAFD] dark:bg-[#2b2b2b] border-b border-[#E6ECF5] dark:border-[#292b2f] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#02307D] dark:text-[#fbfeff]">{dict.common.nav.notifications.clinicalNotifications}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setUnreadCount(0);
                        if (!isDemo && userId) {
                          setLiveNotifications((prev) =>
                            prev.map((n) => ({ ...n, isRead: true }))
                          );
                          void NotificationsService.markAllRead();
                        }
                      }}
                      className="text-[11px] font-semibold text-[#078bde] hover:underline cursor-pointer"
                    >
                      {dict.common.nav.notifications.markAllRead}
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-[#292b2f] max-h-80 overflow-y-auto">
                    {isDemo ? (
                      <>
                        <div className="px-4 py-3 text-xs">
                          <p className="font-bold text-[#01091E] dark:text-[#fbfeff]">{dict.common.nav.notifications.recordSyncTitle}</p>
                          <p className="text-[#41474F] dark:text-[#bacfd7] mt-0.5">{dict.common.nav.notifications.recordSyncDesc}</p>
                        </div>
                        <div className="px-4 py-3 text-xs">
                          <p className="font-bold text-[#01091E] dark:text-[#fbfeff]">{dict.common.nav.notifications.consentVerifiedTitle}</p>
                          <p className="text-[#41474F] dark:text-[#bacfd7] mt-0.5">{dict.common.nav.notifications.consentVerifiedDesc}</p>
                        </div>
                      </>
                    ) : liveNotifications.length > 0 ? (
                      liveNotifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            if (!n.isRead) {
                              setLiveNotifications((prev) =>
                                prev.map((item) =>
                                  item.id === n.id ? { ...item, isRead: true } : item
                                )
                              );
                              setUnreadCount((c) => Math.max(0, c - 1));
                              void NotificationsService.markRead(n.id);
                            }
                          }}
                          className={`w-full text-start px-4 py-3 text-xs transition-colors cursor-pointer ${
                            n.isRead
                              ? "opacity-75"
                              : "bg-sky-50/50 dark:bg-[#078bde]/10"
                          }`}
                        >
                          <p className="font-bold text-[#01091E] dark:text-[#fbfeff]">
                            {language === "ar"
                              ? n.titleAr || n.titleEn
                              : n.titleEn || n.titleAr}
                          </p>
                          <p className="text-[#41474F] dark:text-[#bacfd7] mt-0.5">
                            {language === "ar"
                              ? n.bodyAr || n.bodyEn
                              : n.bodyEn || n.bodyAr}
                          </p>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-5 text-xs text-center text-[#64748b] dark:text-[#bacfd7]">
                        {dict.common.nav.notifications.noLiveNotifications}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

