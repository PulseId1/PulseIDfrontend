"use client";

import React, { useEffect } from "react";
import { cn } from "@/lib/utils";

let activeModalLockCount = 0;
let previousHtmlOverflow = "";

/**
 * Prevents background document scroll while any modal is open.
 * Uses a ref-counted counter so nested modals restore scroll only when all close.
 */
export function useLockBodyScroll(locked: boolean) {
  useEffect(() => {
    if (!locked || typeof document === "undefined") return;
    if (activeModalLockCount === 0) {
      previousHtmlOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = "hidden";
    }
    activeModalLockCount += 1;

    return () => {
      activeModalLockCount = Math.max(0, activeModalLockCount - 1);
      if (activeModalLockCount === 0) {
        document.documentElement.style.overflow = previousHtmlOverflow;
      }
    };
  }, [locked]);
}

export interface ModalShellProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly children: React.ReactNode;
  readonly maxWidthClass?: string;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly showTopAccent?: boolean;
  readonly backdropClassName?: string;
  readonly dataNodeId?: string;
}

/**
 * Unified single-scroll modal shell:
 * - Locks background page scroll while open
 * - Never scrolls the backdrop itself (zero double/triple scrollbars)
 * - Constrains card height cleanly to `calc(100dvh - 2rem)` with flex column layout
 */
export function ModalShell({
  isOpen,
  onClose,
  children,
  maxWidthClass = "max-w-[560px]",
  ariaLabel,
  className,
  showTopAccent = false,
  backdropClassName,
  dataNodeId,
}: ModalShellProps) {
  useLockBodyScroll(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-[120] bg-[#01091E]/50 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-hidden animate-in fade-in duration-150",
        backdropClassName
      )}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-node-id={dataNodeId}
        className={cn(
          "relative w-full max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[12px] shadow-2xl flex flex-col overflow-hidden text-start animate-in zoom-in-95 duration-150",
          maxWidthClass,
          className
        )}
      >
        {showTopAccent && (
          <div className="h-[4px] w-full shrink-0 bg-[#078BDE]" aria-hidden="true" />
        )}
        {children}
      </div>
    </div>
  );
}
