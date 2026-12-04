"use client";

import React from "react";
import { HealthSubcategory } from "../../hooks/use-medical-info";
import { useLanguage } from "@/lib/i18n/language-context";

interface AddMedicalItemModalProps {
  readonly activeModal: HealthSubcategory | null;
  readonly newItemName: string;
  readonly newItemDetail: string;
  readonly onNameChange: (val: string) => void;
  readonly onDetailChange: (val: string) => void;
  readonly onClose: () => void;
  readonly onSubmit: (e: React.FormEvent) => void;
}

export function AddMedicalItemModal({
  activeModal,
  newItemName,
  newItemDetail,
  onNameChange,
  onDetailChange,
  onClose,
  onSubmit,
}: AddMedicalItemModalProps) {
  const { dict } = useLanguage();
  const messages = dict.patient.messages;
  if (!activeModal) return null;

  const title =
    activeModal === "chronic"
      ? messages["Add Chronic Condition"]
      : activeModal === "allergies"
      ? messages["Add Allergy"]
      : activeModal === "medications"
      ? messages["Add Medication"]
      : messages["Add Surgical Record"];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm flex justify-center items-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-[#3f4042] border border-transparent dark:border-[#292b2f] rounded-2xl p-6 shadow-2xl flex flex-col gap-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#292b2f]">
          <h3 className="text-lg font-bold text-[#01091E] dark:text-[#fbfeff] font-heading">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 dark:text-[#8b8b8b] hover:text-slate-600 dark:hover:text-[#fbfeff] cursor-pointer"
            aria-label={messages.Close}
          >
            ✕
          </button>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-[#bacfd7] block mb-1">{messages.Name}</label>
            <input
              type="text"
              required
              placeholder={messages["e.g. Asthma, Lisinopril..."]}
              value={newItemName}
              onChange={(e) => onNameChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-slate-900 dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] text-sm focus:outline-none focus:ring-2 focus:ring-[#0080DF]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-[#bacfd7] block mb-1">{messages["Details / Notes"]}</label>
            <input
              type="text"
              placeholder={messages["Dosage, reaction, facility notes..."]}
              value={newItemDetail}
              onChange={(e) => onDetailChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-slate-900 dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] text-sm focus:outline-none focus:ring-2 focus:ring-[#0080DF]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-[#292b2f]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-[#bacfd7] hover:bg-slate-100 dark:hover:bg-[#2b2b2b] cursor-pointer"
            >
              {messages.Cancel}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#0080DF] hover:bg-[#0070C5] shadow-sm cursor-pointer"
            >
              {messages["Save Entry"]}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
