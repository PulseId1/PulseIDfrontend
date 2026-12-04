"use client";

import React from "react";
import { EmergencyContactDTO } from "@/lib/api/patient-types";
import { useLanguage } from "@/lib/i18n/language-context";

interface AddEmergencyContactModalProps {
  readonly isOpen: boolean;
  readonly newContact: EmergencyContactDTO;
  readonly onChange: (contact: EmergencyContactDTO) => void;
  readonly onSubmit: (e: React.FormEvent) => void;
  readonly onClose: () => void;
}

export function AddEmergencyContactModal({
  isOpen,
  newContact,
  onChange,
  onSubmit,
  onClose,
}: AddEmergencyContactModalProps) {
  const { dict } = useLanguage();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#3f4042] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 dark:border-[#292b2f] flex flex-col gap-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#292b2f]">
          <h3 className="text-lg font-bold text-[#02307D] dark:text-[#fbfeff]">{dict.patient.messages["Add Emergency Contact title"]}</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 dark:text-[#8b8b8b] hover:text-slate-600 dark:hover:text-[#fbfeff] cursor-pointer"
            aria-label={dict.patient.messages["Close modal"]}
          >
            ✕
          </button>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-[#bacfd7] block mb-1">{dict.patient.messages["Full Name"]}</label>
            <input
              type="text"
              required
              placeholder={dict.patient.messages["e.g. Mahmoud Hassan"]}
              value={newContact.fullName}
              onChange={(e) => onChange({ ...newContact, fullName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-slate-900 dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] text-sm focus:outline-none focus:ring-2 focus:ring-[#0080DF]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-[#bacfd7] block mb-1">{dict.patient.messages["Phone Number"]}</label>
            <input
              type="tel"
              required
              placeholder={dict.patient.messages["e.g. +20 122 345 6789"]}
              value={newContact.phone}
              onChange={(e) => onChange({ ...newContact, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-slate-900 dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] text-sm focus:outline-none focus:ring-2 focus:ring-[#0080DF]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-[#bacfd7] block mb-1">{dict.patient.messages.Relationship}</label>
            <select
              value={newContact.relationship}
              onChange={(e) => onChange({ ...newContact, relationship: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#292b2f] text-slate-900 dark:text-[#fbfeff] text-sm focus:outline-none focus:ring-2 focus:ring-[#0080DF] bg-white dark:bg-[#2b2b2b]"
            >
              <option value="Father">{dict.patient.messages.Father}</option>
              <option value="Mother">{dict.patient.messages.Mother}</option>
              <option value="Spouse">{dict.patient.messages.Spouse}</option>
              <option value="Brother">{dict.patient.messages.Brother}</option>
              <option value="Sister">{dict.patient.messages.Sister}</option>
              <option value="Other">{dict.patient.messages.Other}</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-[#292b2f]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-[#bacfd7] hover:bg-slate-100 dark:hover:bg-[#2b2b2b] cursor-pointer"
            >
              {dict.patient.messages.Cancel}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#0080DF] hover:bg-[#0070C5] shadow-sm cursor-pointer"
            >
              {dict.patient.messages["Save Contact"]}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface EditEmergencyContactModalProps {
  readonly editingContact: EmergencyContactDTO | null;
  readonly onChange: (contact: EmergencyContactDTO) => void;
  readonly onSubmit: (e: React.FormEvent) => void;
  readonly onClose: () => void;
}

export function EditEmergencyContactModal({
  editingContact,
  onChange,
  onSubmit,
  onClose,
}: EditEmergencyContactModalProps) {
  const { dict } = useLanguage();
  if (!editingContact) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#3f4042] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 dark:border-[#292b2f] flex flex-col gap-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#292b2f]">
          <h3 className="text-lg font-bold text-[#02307D] dark:text-[#fbfeff]">{dict.patient.messages["Edit Emergency Contact"]}</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 dark:text-[#8b8b8b] hover:text-slate-600 dark:hover:text-[#fbfeff] cursor-pointer"
            aria-label={dict.patient.messages["Close modal"]}
          >
            ✕
          </button>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-[#bacfd7] block mb-1">{dict.patient.messages["Full Name"]}</label>
            <input
              type="text"
              required
              placeholder={dict.patient.messages["e.g. Mahmoud Hassan"]}
              value={editingContact.fullName}
              onChange={(e) => onChange({ ...editingContact, fullName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-slate-900 dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] text-sm focus:outline-none focus:ring-2 focus:ring-[#0080DF]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-[#bacfd7] block mb-1">{dict.patient.messages["Phone Number"]}</label>
            <input
              type="tel"
              required
              placeholder={dict.patient.messages["e.g. +20 122 345 6789"]}
              value={editingContact.phone}
              onChange={(e) => onChange({ ...editingContact, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-slate-900 dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] text-sm focus:outline-none focus:ring-2 focus:ring-[#0080DF]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-[#bacfd7] block mb-1">{dict.patient.messages.Relationship}</label>
            <select
              value={editingContact.relationship}
              onChange={(e) => onChange({ ...editingContact, relationship: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#292b2f] text-slate-900 dark:text-[#fbfeff] text-sm focus:outline-none focus:ring-2 focus:ring-[#0080DF] bg-white dark:bg-[#2b2b2b]"
            >
              <option value="Father">{dict.patient.messages.Father}</option>
              <option value="Mother">{dict.patient.messages.Mother}</option>
              <option value="Spouse">{dict.patient.messages.Spouse}</option>
              <option value="Brother">{dict.patient.messages.Brother}</option>
              <option value="Sister">{dict.patient.messages.Sister}</option>
              <option value="Other">{dict.patient.messages.Other}</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-[#292b2f]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-[#bacfd7] hover:bg-slate-100 dark:hover:bg-[#2b2b2b] cursor-pointer"
            >
              {dict.patient.messages.Cancel}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#0080DF] hover:bg-[#0070C5] shadow-sm cursor-pointer"
            >
              {dict.patient.messages["Update Contact"]}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
