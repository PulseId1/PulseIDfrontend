"use client";

import React from "react";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import { useLanguage } from "@/lib/i18n/language-context";

interface UploadReportModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export function UploadReportModal({ isOpen, onClose }: UploadReportModalProps) {
  const { dict } = useLanguage();
  const messages = dict.patient.messages;
  useLockBodyScroll(isOpen);
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#3f4042] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 dark:border-[#292b2f] flex flex-col gap-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#292b2f]">
          <h3 className="text-lg font-bold text-[#02307D] dark:text-[#fbfeff]">{messages["Upload Diagnostic Report"]}</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 dark:text-[#8b8b8b] hover:text-slate-600 dark:hover:text-[#fbfeff] cursor-pointer"
            aria-label={messages["Close modal"]}
          >
            ✕
          </button>
        </div>

        <div className="border-2 border-dashed border-slate-200 dark:border-[#4b5563] rounded-xl p-8 text-center flex flex-col items-center gap-3 bg-slate-50 dark:bg-[#2b2b2b] w-full">
          <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-[#078bde]/15 flex items-center justify-center text-[#0080DF] dark:text-[#34d8e1]">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-[#02307D] dark:text-[#fbfeff]">{messages["Click or drag & drop diagnostic file"]}</p>
            <p className="text-xs text-slate-500 dark:text-[#bacfd7] mt-1">{messages["PDF, DICOM (.dcm), JPG, PNG up to 50MB"]}</p>
          </div>
          <input type="file" className="hidden" id="report-upload-input" />
          <label
            htmlFor="report-upload-input"
            className="px-4 py-2 rounded-xl bg-[#0080DF] text-white text-xs font-semibold cursor-pointer shadow-sm hover:bg-[#0070C5]"
          >
            {messages["Select File"]}
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-[#292b2f]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-[#bacfd7] hover:bg-slate-100 dark:hover:bg-[#2b2b2b] cursor-pointer"
          >
            {messages.Cancel}
          </button>
        </div>
      </div>
    </div>
  );
}
