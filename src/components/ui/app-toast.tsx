"use client";

import React, { useEffect, useState } from "react";
import { Check, Info, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

export type AppToastVariant = "success" | "info" | "error";

interface ToastEntry {
  id: number;
  message: string;
  variant: AppToastVariant;
}

const TOAST_EVENT = "pulseid:toast";

/**
 * Triggers a compact, PulseID-branded toast notification from any component or handler.
 */
export function showAppToast(
  message: string,
  variant: AppToastVariant = "success"
): void {
  if (typeof window === "undefined" || !message.trim()) return;
  window.dispatchEvent(
    new CustomEvent<{ message: string; variant: AppToastVariant }>(TOAST_EVENT, {
      detail: { message: message.trim(), variant },
    })
  );
}

/**
 * Global PulseID toast container mounted once in RootLayout.
 */
export function AppToastContainer() {
  const { dir } = useLanguage();
  const [toasts, setToasts] = useState<ToastEntry[]>([]);

  useEffect(() => {
    let seq = 0;
    const handleToast = (event: Event) => {
      const custom = event as CustomEvent<{
        message: string;
        variant?: AppToastVariant;
      }>;
      if (!custom.detail?.message) return;
      const id = ++seq;
      const variant = custom.detail.variant || "success";
      setToasts((prev) => [...prev.slice(-2), { id, message: custom.detail.message, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    };

    window.addEventListener(TOAST_EVENT, handleToast);
    return () => window.removeEventListener(TOAST_EVENT, handleToast);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      dir={dir}
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-5 end-5 z-[250] flex flex-col gap-2 max-w-[340px] w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const isError = toast.variant === "error";
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-center gap-2.5 rounded-[12px] px-3.5 py-2.5 text-[12.5px] font-semibold shadow-[0_10px_28px_rgba(2,48,125,0.28)] border backdrop-blur-xs animate-in fade-in slide-in-from-bottom-2 duration-150 ${
              isError
                ? "bg-rose-950/95 border-rose-500/60 text-rose-50"
                : "bg-[#02307D] border-[#078BDE] text-[#FBFEFF]"
            }`}
          >
            <span
              className={`size-6 rounded-full flex items-center justify-center shrink-0 ${
                isError ? "bg-rose-600 text-white" : "bg-[#078BDE] text-white"
              }`}
            >
              {toast.variant === "info" ? (
                <Info className="size-3.5" />
              ) : (
                <Check className="size-3.5" />
              )}
            </span>
            <span className="flex-1 min-w-0 leading-snug break-words">
              {toast.message}
            </span>
            <button
              type="button"
              onClick={() =>
                setToasts((prev) => prev.filter((item) => item.id !== toast.id))
              }
              aria-label="Dismiss notification"
              className="p-0.5 rounded text-white/70 hover:text-white cursor-pointer shrink-0"
            >
              <X className="size-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
