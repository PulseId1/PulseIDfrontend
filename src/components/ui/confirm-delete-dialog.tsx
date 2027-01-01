"use client";

import React, { useEffect } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { useLockBodyScroll } from "./modal-shell";

export interface ConfirmDeleteDialogProps {
  readonly isOpen: boolean;
  readonly title?: string;
  readonly itemLabel: string;
  readonly description?: string;
  readonly isDeleting?: boolean;
  readonly error?: string | null;
  readonly onCancel: () => void;
  readonly onConfirm: () => void | Promise<void>;
}

/**
 * Shared confirmation modal for destructive record deletions.
 * Layered at z-[135] so it safely appears above standard z-[120] edit modals.
 */
export function ConfirmDeleteDialog({
  isOpen,
  title,
  itemLabel,
  description,
  isDeleting = false,
  error = null,
  onCancel,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  useLockBodyScroll(isOpen);
  const { language } = useLanguage();
  const isAr = language === "ar";

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, isDeleting, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[135] bg-slate-900/65 dark:bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      onClick={() => {
        if (!isDeleting) onCancel();
      }}
    >
      <div
        className="w-full max-w-[440px] rounded-[14px] bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] shadow-2xl p-6 flex flex-col gap-4 text-start"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-10 rounded-[10px] bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
              <AlertTriangle className="size-5" />
            </div>
            <h2
              id="confirm-delete-title"
              className="text-[17px] font-bold text-[#01091E] dark:text-[#fbfeff] leading-snug"
            >
              {title || (isAr ? "تأكيد الحذف" : "Confirm Delete")}
            </h2>
          </div>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            aria-label={isAr ? "إغلاق" : "Close"}
            className="size-8 rounded-[6px] bg-[#F1F3FF] dark:bg-[#2b2b2b] hover:bg-slate-200 dark:hover:bg-[#4b5563] text-[#01091E] dark:text-[#fbfeff] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
          >
            <X className="size-4" />
          </button>
        </div>

        <p className="text-[13.5px] text-[#41474F] dark:text-[#bacfd7] leading-relaxed break-words">
          {description ||
            (isAr
              ? `هل أنت متأكد من حذف «${itemLabel}»؟ لا يمكن التراجع عن هذا الإجراء بعد التنفيذ.`
              : `Are you sure you want to delete "${itemLabel}"? This action cannot be undone.`)}
        </p>

        {error && (
          <div className="p-3 rounded-[8px] bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs font-medium break-words [overflow-wrap:anywhere] whitespace-normal">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E9EFFD] dark:border-[#292b2f]">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="h-[38px] px-4 rounded-[8px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff] hover:bg-slate-50 dark:hover:bg-[#3f4042] cursor-pointer disabled:opacity-50"
          >
            {isAr ? "إلغاء" : "Cancel"}
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => void onConfirm()}
            className="h-[38px] px-4 rounded-[8px] bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Trash2 className="size-3.5 shrink-0" />
            <span>
              {isDeleting
                ? isAr
                  ? "جارٍ الحذف..."
                  : "Deleting..."
                : isAr
                  ? "حذف السجل"
                  : "Delete Record"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
