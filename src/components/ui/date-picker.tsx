"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

export interface DatePickerProps {
  readonly id?: string;
  readonly name?: string;
  readonly value: string; // YYYY-MM-DD or ""
  readonly onChange: (isoDate: string) => void;
  readonly min?: string; // YYYY-MM-DD
  readonly max?: string; // YYYY-MM-DD
  readonly placeholder?: string;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly ariaLabel?: string;
  readonly ariaInvalid?: boolean;
  readonly className?: string;
  readonly autoFocus?: boolean;
  readonly showClearButton?: boolean;
}

const WEEKDAYS_EN = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;
const WEEKDAYS_AR = ["أح", "إث", "ثل", "أر", "خم", "جم", "سب"] as const;

const MONTHS_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const MONTHS_AR = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
] as const;

function parseIsoDate(iso?: string): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return null;
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return null;
  }
  return dt;
}

function toIsoDate(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getTodayIso(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function isOutOfRange(iso: string, min?: string, max?: string): boolean {
  if (min && /^\d{4}-\d{2}-\d{2}$/.test(min.slice(0, 10)) && iso < min.slice(0, 10)) {
    return true;
  }
  if (max && /^\d{4}-\d{2}-\d{2}$/.test(max.slice(0, 10)) && iso > max.slice(0, 10)) {
    return true;
  }
  return false;
}

/**
 * Shared PulseID DatePicker component:
 * - Portals its calendar popover to document.body (position: fixed, z-[200])
 *   so it floats cleanly above cards and modals without clipping or scrollbars.
 * - Instant Month & Year <select> dropdowns, keyboard navigation, min/max clamping, EN/AR RTL.
 */
export function DatePicker({
  id,
  name,
  value,
  onChange,
  min,
  max,
  placeholder,
  required = false,
  disabled = false,
  ariaLabel,
  ariaInvalid,
  className = "",
  autoFocus = false,
  showClearButton = true,
}: DatePickerProps) {
  const { language, isRtl, dir } = useLanguage();
  const isAr = language === "ar";
  const generatedId = useId();
  const triggerId = id || generatedId;

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const normalizedValue = value ? value.slice(0, 10) : "";
  const parsedValue = useMemo(() => parseIsoDate(normalizedValue), [normalizedValue]);
  const todayIso = useMemo(() => getTodayIso(), []);
  const minDate = useMemo(() => parseIsoDate(min), [min]);
  const maxDate = useMemo(() => parseIsoDate(max), [max]);

  const currentYear = new Date().getFullYear();
  const minYear = minDate ? minDate.getFullYear() : 1900;
  const maxYear = maxDate ? maxDate.getFullYear() : currentYear + 15;

  const yearOptions = useMemo(() => {
    const start = Math.min(minYear, maxYear);
    const end = Math.max(minYear, maxYear);
    const list: number[] = [];
    for (let y = end; y >= start; y -= 1) {
      list.push(y);
    }
    return list;
  }, [minYear, maxYear]);

  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState<number>(
    () => parsedValue?.getFullYear() ?? Math.min(currentYear, maxYear)
  );
  const [viewMonth, setViewMonth] = useState<number>(
    () => parsedValue?.getMonth() ?? new Date().getMonth()
  );
  const [coords, setCoords] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: 304,
  });
  const [focusedDay, setFocusedDay] = useState<number | null>(null);

  const updatePopoverPosition = useCallback(() => {
    if (typeof window === "undefined" || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const popWidth = Math.min(308, window.innerWidth - 16);
    const estimatedHeight = 356;

    const spaceBelow = window.innerHeight - rect.bottom;
    const openAbove = spaceBelow < estimatedHeight && rect.top > estimatedHeight;
    const top = openAbove
      ? Math.max(8, rect.top - estimatedHeight - 8)
      : Math.min(window.innerHeight - estimatedHeight - 8, rect.bottom + 8);

    const preferredLeft = isRtl ? rect.right - popWidth : rect.left;
    const left = Math.max(8, Math.min(preferredLeft, window.innerWidth - popWidth - 8));

    setCoords({ top, left, width: popWidth });
  }, [isRtl]);

  const openPopover = () => {
    if (disabled) return;
    const base =
      parsedValue ??
      (maxDate && maxDate.getTime() < Date.now()
        ? maxDate
        : minDate && minDate.getTime() > Date.now()
          ? minDate
          : new Date());
    setViewYear(base.getFullYear());
    setViewMonth(base.getMonth());
    setFocusedDay(base.getDate());
    updatePopoverPosition();
    setIsOpen(true);
  };

  useEffect(() => {
    if (autoFocus && !disabled) {
      triggerRef.current?.focus();
    }
  }, [autoFocus, disabled]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        containerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    const handleReposition = () => updatePopoverPosition();

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape, true);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape, true);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [isOpen, updatePopoverPosition]);

  const daysInMonth = useMemo(
    () => new Date(viewYear, viewMonth + 1, 0).getDate(),
    [viewYear, viewMonth]
  );
  const firstDayWeekday = useMemo(
    () => new Date(viewYear, viewMonth, 1).getDay(),
    [viewYear, viewMonth]
  );

  const monthNames = isAr ? MONTHS_AR : MONTHS_EN;
  const weekdayNames = isAr ? WEEKDAYS_AR : WEEKDAYS_EN;

  const formattedDisplay = useMemo(() => {
    if (!parsedValue) return "";
    try {
      return new Intl.DateTimeFormat(isAr ? "ar-EG" : "en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(parsedValue);
    } catch {
      return normalizedValue;
    }
  }, [parsedValue, isAr, normalizedValue]);

  const stepMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    const nextY = next.getFullYear();
    if (nextY < Math.min(minYear, maxYear) || nextY > Math.max(minYear, maxYear)) {
      return;
    }
    setViewYear(nextY);
    setViewMonth(next.getMonth());
    setFocusedDay(1);
  };

  const handleSelectDay = (day: number) => {
    const iso = toIsoDate(viewYear, viewMonth, day);
    if (isOutOfRange(iso, min, max)) return;
    onChange(iso);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleGridKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const current = focusedDay ?? parsedValue?.getDate() ?? 1;
    let targetDate: Date | null = null;
    if (e.key === "ArrowRight") {
      targetDate = new Date(viewYear, viewMonth, current + (isRtl ? -1 : 1));
    } else if (e.key === "ArrowLeft") {
      targetDate = new Date(viewYear, viewMonth, current + (isRtl ? 1 : -1));
    } else if (e.key === "ArrowDown") {
      targetDate = new Date(viewYear, viewMonth, current + 7);
    } else if (e.key === "ArrowUp") {
      targetDate = new Date(viewYear, viewMonth, current - 7);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleSelectDay(current);
      return;
    } else {
      return;
    }

    e.preventDefault();
    const y = targetDate.getFullYear();
    if (y < Math.min(minYear, maxYear) || y > Math.max(minYear, maxYear)) return;
    setViewYear(y);
    setViewMonth(targetDate.getMonth());
    setFocusedDay(targetDate.getDate());
  };

  const todayAllowed = !isOutOfRange(todayIso, min, max);

  const defaultTriggerClasses =
    "h-[40px] w-full rounded-[8px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] px-[12px] text-[13px] text-[#01091E] dark:text-[#fbfeff] hover:border-[#078BDE] focus:outline-none focus:border-[#078BDE] focus:ring-2 focus:ring-[#078BDE]/20";

  const popoverNode =
    isOpen && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={popoverRef}
            dir={dir}
            role="dialog"
            aria-label={isAr ? "اختيار التاريخ" : "Choose date"}
            onKeyDown={handleGridKeyDown}
            style={{
              position: "fixed",
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
            }}
            className="z-[200] rounded-[14px] border border-[#D0DEFF] dark:border-[#3b4252] bg-white dark:bg-[#1e2433] shadow-[0_20px_50px_rgba(2,48,125,0.2)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)] overflow-hidden animate-in fade-in zoom-in-95 duration-150"
          >
            {/* Accent Top Strip */}
            <div className="h-[3px] w-full bg-gradient-to-r from-[#02307D] via-[#078BDE] to-[#0DE1F1]" />

            <div className="p-3.5 flex flex-col gap-3">
              {/* Header: Prev | Month Select | Year Select | Next */}
              <div className="flex items-center gap-1.5 w-full">
                <button
                  type="button"
                  onClick={() => stepMonth(-1)}
                  aria-label={isAr ? "الشهر السابق" : "Previous month"}
                  className="size-8 rounded-[8px] border border-[#DDE7FF] dark:border-[#334155] bg-[#F8FBFF] dark:bg-[#151b28] flex items-center justify-center text-[#02307D] dark:text-[#7cc1f3] hover:bg-[#E5EFFF] dark:hover:bg-[#2a3347] cursor-pointer shrink-0 transition-colors"
                >
                  {isRtl ? (
                    <ChevronRight className="size-4" />
                  ) : (
                    <ChevronLeft className="size-4" />
                  )}
                </button>

                <select
                  aria-label={isAr ? "الشهر" : "Month"}
                  value={viewMonth}
                  onChange={(e) => setViewMonth(Number(e.target.value))}
                  className="h-8 flex-1 min-w-0 rounded-[8px] border border-[#DDE7FF] dark:border-[#334155] bg-[#F8FBFF] dark:bg-[#151b28] px-2 text-[12px] font-bold text-[#02307D] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE] cursor-pointer"
                >
                  {monthNames.map((label, idx) => (
                    <option key={label} value={idx}>
                      {label}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={isAr ? "السنة" : "Year"}
                  value={viewYear}
                  onChange={(e) => setViewYear(Number(e.target.value))}
                  className="h-8 w-[76px] shrink-0 rounded-[8px] border border-[#DDE7FF] dark:border-[#334155] bg-[#F8FBFF] dark:bg-[#151b28] px-1.5 text-[12px] font-bold text-[#02307D] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE] cursor-pointer"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => stepMonth(1)}
                  aria-label={isAr ? "الشهر التالي" : "Next month"}
                  className="size-8 rounded-[8px] border border-[#DDE7FF] dark:border-[#334155] bg-[#F8FBFF] dark:bg-[#151b28] flex items-center justify-center text-[#02307D] dark:text-[#7cc1f3] hover:bg-[#E5EFFF] dark:hover:bg-[#2a3347] cursor-pointer shrink-0 transition-colors"
                >
                  {isRtl ? (
                    <ChevronLeft className="size-4" />
                  ) : (
                    <ChevronRight className="size-4" />
                  )}
                </button>
              </div>

              {/* Weekday Headers */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {weekdayNames.map((wd) => (
                  <div
                    key={wd}
                    className="text-[11px] font-semibold text-[#64748b] dark:text-[#94a3b8] py-1"
                  >
                    {wd}
                  </div>
                ))}
              </div>

              {/* Day Grid */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {Array.from({ length: firstDayWeekday }).map((_, idx) => (
                  <div key={`pad-${idx}`} className="size-9" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const day = idx + 1;
                  const iso = toIsoDate(viewYear, viewMonth, day);
                  const isSelected = iso === normalizedValue;
                  const isToday = iso === todayIso;
                  const disabledDay = isOutOfRange(iso, min, max);
                  const isFocused = focusedDay === day;
                  return (
                    <button
                      key={iso}
                      type="button"
                      disabled={disabledDay}
                      onClick={() => handleSelectDay(day)}
                      aria-label={iso}
                      aria-pressed={isSelected}
                      className={`size-9 mx-auto rounded-[9px] text-[12.5px] font-medium transition-all flex items-center justify-center ${
                        isSelected
                          ? "bg-[#078BDE] text-white font-bold shadow-[0_4px_10px_rgba(7,139,222,0.35)] cursor-pointer"
                          : disabledDay
                            ? "text-slate-300 dark:text-slate-600 cursor-not-allowed"
                            : isToday
                              ? "border-[1.5px] border-[#078BDE] bg-[#EFF8FE] dark:bg-[#078BDE]/15 text-[#02307D] dark:text-[#7cc1f3] font-bold hover:bg-[#DCEEFF] cursor-pointer"
                              : isFocused
                                ? "bg-[#F1F3FF] dark:bg-[#2a3347] text-[#01091E] dark:text-[#fbfeff] cursor-pointer"
                                : "text-[#01091E] dark:text-[#fbfeff] hover:bg-[#F1F3FF] dark:hover:bg-[#2a3347] cursor-pointer"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              {/* Footer Quick Actions */}
              <div className="flex items-center justify-between pt-2.5 border-t border-[#E9EFFD] dark:border-[#334155]">
                <button
                  type="button"
                  disabled={!todayAllowed}
                  onClick={() => {
                    onChange(todayIso);
                    setIsOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className="px-2.5 py-1 rounded-[6px] text-[12px] font-bold text-[#078BDE] dark:text-[#7cc1f3] hover:bg-[#EFF8FE] dark:hover:bg-[#078BDE]/15 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  {isAr ? "اليوم" : "Today"}
                </button>
                {normalizedValue && !required ? (
                  <button
                    type="button"
                    onClick={() => {
                      onChange("");
                      setIsOpen(false);
                      triggerRef.current?.focus();
                    }}
                    className="px-2.5 py-1 rounded-[6px] text-[12px] font-semibold text-[#64748b] dark:text-[#bacfd7] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer transition-colors"
                  >
                    {isAr ? "مسح" : "Clear"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      triggerRef.current?.focus();
                    }}
                    className="px-2.5 py-1 rounded-[6px] text-[12px] font-semibold text-[#64748b] dark:text-[#bacfd7] hover:text-[#01091E] dark:hover:text-white cursor-pointer transition-colors"
                  >
                    {isAr ? "إغلاق" : "Close"}
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Hidden input preserves native form name & required semantics cleanly */}
      {name || required ? (
        <input
          type="text"
          name={name}
          value={normalizedValue}
          required={required}
          readOnly
          tabIndex={-1}
          aria-hidden="true"
          onChange={() => {}}
          className="sr-only pointer-events-none"
        />
      ) : null}

      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        data-invalid={ariaInvalid ? "true" : undefined}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onClick={() => (isOpen ? setIsOpen(false) : openPopover())}
        className={`flex items-center justify-between gap-2 text-start transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
          className || defaultTriggerClasses
        }`}
      >
        <span
          className={`truncate flex-1 ${
            formattedDisplay
              ? "text-[#01091E] dark:text-[#fbfeff]"
              : "text-[#64748b] dark:text-[#94a3b8]"
          }`}
        >
          {formattedDisplay || placeholder || (isAr ? "اختر التاريخ" : "Select date")}
        </span>
        <span className="flex items-center gap-1 shrink-0">
          {showClearButton && normalizedValue && !disabled && !required && (
            <span
              role="button"
              tabIndex={-1}
              aria-label={isAr ? "مسح التاريخ" : "Clear date"}
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-[#3f4042] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="size-3.5" />
            </span>
          )}
          <Calendar className="size-4 text-[#078BDE] dark:text-[#7cc1f3] shrink-0" />
        </span>
      </button>

      {popoverNode}
    </div>
  );
}
