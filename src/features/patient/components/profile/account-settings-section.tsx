"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { useLanguage } from "@/lib/i18n/language-context";

interface AccountSettingsSectionProps {
  readonly onDeleteAccount: () => void;
  readonly deleteError?: string | null;
}

export function AccountSettingsSection({
  onDeleteAccount,
  deleteError,
}: AccountSettingsSectionProps) {
  const { dict } = useLanguage();

  return (
    <section
      className="bg-white dark:bg-[#3f4042] border border-[#bfc7d3]/70 dark:border-[#292b2f] rounded-[8px] p-[24px] shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] flex flex-col gap-[24px] w-full text-start"
      data-node-id="1004:6622"
      data-name="Account Settings"
      aria-labelledby="patient-account-settings-heading"
    >
      {/* Card heading matching Figma Node 1004:6623 */}
      <div
        className="border-b border-[#bfc7d3]/30 dark:border-[#292b2f] pb-[16px] flex items-center justify-between w-full"
        data-node-id="1004:6623"
        data-name="Card heading"
      >
        <div
          className="flex items-center gap-[12px]"
          data-node-id="1004:6624"
          data-name="Section identity"
        >
          <div
            className="bg-[#f1f3ff] dark:bg-[#2b2b2b] rounded-[8px] size-[36px] flex items-center justify-center shrink-0"
            data-node-id="1004:6625"
            data-name="Section symbol"
          >
            <Image
              src="/assets/figma/updates/profile-delete-settings.svg"
              alt=""
              width={19}
              height={19}
              unoptimized
              className="shrink-0"
              data-node-id="1004:6626"
            />
          </div>
          <h2
            id="patient-account-settings-heading"
            className="font-bold text-[20px] leading-[26px] text-[#01091e] dark:text-[#fbfeff] font-heading whitespace-nowrap"
            data-node-id="1004:6628"
          >
            {dict.patient.messages["Account Settings"]}
          </h2>
        </div>
      </div>

      {/* Danger zone matching Figma Node 1004:6629 */}
      <div
        className="bg-[#fef2f2] dark:bg-rose-950/60 border border-[#fecaca] dark:border-rose-800/60 rounded-[12px] p-[20px] flex flex-col gap-[16px] items-start w-full"
        data-node-id="1004:6629"
        data-name="Danger zone"
      >
        <div
          className="flex items-start sm:items-center gap-[12px] w-full"
          data-node-id="1004:6630"
          data-name="Danger header"
        >
          <div
            className="bg-[#fee2e2] dark:bg-rose-950/80 rounded-[12px] size-[40px] flex items-center justify-center shrink-0"
            data-node-id="1004:6631"
            data-name="Alert icon"
          >
            <Image
              src="/assets/figma/updates/profile-delete-alert-triangle.svg"
              alt=""
              width={20}
              height={20}
              unoptimized
              className="shrink-0"
              data-node-id="1004:6632"
            />
          </div>
          <div
            className="flex flex-1 flex-col gap-[4px] items-start min-w-0"
            data-node-id="1004:6634"
            data-name="Danger copy"
          >
            <h3
              className="font-bold text-[16px] leading-[22px] text-[#991b1b] dark:text-rose-200 font-sans w-full"
              data-node-id="1004:6635"
            >
              {dict.patient.messages["Delete Account"]}
            </h3>
            <p
              className="font-normal text-[14px] leading-[20px] text-[#b91c1c] dark:text-rose-300 font-sans w-full"
              data-node-id="1004:6636"
            >
              {
                dict.patient.messages[
                  "Deleting your account is permanent and will remove your profile, verification history, and access to PulseID."
                ]
              }
            </p>
          </div>
        </div>

        {deleteError && (
          <div
            role="alert"
            className="w-full rounded-[8px] border border-[#fca5a5] dark:border-rose-700/70 bg-white/80 dark:bg-rose-950/80 px-4 py-2.5 text-[13px] leading-[19px] font-medium text-[#991b1b] dark:text-rose-200"
          >
            {deleteError}
          </div>
        )}

        <button
          type="button"
          onClick={onDeleteAccount}
          className="bg-[#dc2626] hover:bg-[#b91c1c] active:scale-[0.99] transition-colors flex items-center justify-center px-[20px] py-[10px] h-[40px] rounded-[8px] shrink-0 cursor-pointer text-white font-bold text-[14px] leading-[20px] font-sans"
          data-node-id="1004:6637"
          data-name="Delete button"
        >
          <span data-node-id="1004:6638">
            {dict.patient.messages["Delete Account"]}
          </span>
        </button>
      </div>
    </section>
  );
}

interface DeletePatientAccountModalProps {
  readonly isOpen: boolean;
  readonly isDeleting: boolean;
  readonly error?: string | null;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

export function DeletePatientAccountModal({
  isOpen,
  isDeleting,
  error,
  onConfirm,
  onClose,
}: DeletePatientAccountModalProps) {
  const { dict } = useLanguage();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isDeleting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isDeleting, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] bg-[#01091e]/55 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) {
          onClose();
        }
      }}
      data-name="Delete account confirmation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-patient-account-title"
        aria-describedby="delete-patient-account-description"
        className="bg-white dark:bg-[#3f4042] border border-[#e2e7ef] dark:border-[#292b2f] rounded-[8px] shadow-[0px_20px_56px_-12px_rgba(1,9,30,0.2)] w-full max-w-[536px] flex flex-col text-start animate-in zoom-in-95 duration-200"
        data-name="Confirmation dialog"
      >
        <div className="flex flex-col gap-[24px] items-start p-[24px] sm:p-[32px] w-full">
          <div className="flex items-start justify-between gap-4 w-full">
            <div
              className="bg-[#fee2e2] dark:bg-rose-950/80 rounded-[12px] size-[48px] flex items-center justify-center shrink-0"
              data-name="Danger symbol"
            >
              <Image
                src="/assets/figma/updates/profile-delete-trash.svg"
                alt=""
                width={24}
                height={24}
                unoptimized
                className="shrink-0"
              />
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              aria-label={dict.patient.messages["Close modal"]}
              className="p-1.5 rounded-[8px] text-slate-400 dark:text-[#8b8b8b] hover:text-slate-600 dark:hover:text-[#fbfeff] hover:bg-slate-100 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ✕
            </button>
          </div>

          <div
            className="flex flex-col gap-[16px] items-start w-full"
            data-name="Deletion warning"
          >
            <h3
              id="delete-patient-account-title"
              className="font-bold text-[22px] sm:text-[24px] leading-[30px] sm:leading-[32px] tracking-[-0.4px] text-[#01091e] dark:text-[#fbfeff] font-heading w-full"
            >
              {dict.patient.messages["Permanently delete your patient account?"]}
            </h3>
            <p
              id="delete-patient-account-description"
              className="font-normal text-[15px] leading-[24px] text-[#41474f] dark:text-[#bacfd7] font-sans w-full"
            >
              {
                dict.patient.messages[
                  "Deleting your account will remove your profile, verification history, and access to PulseID."
                ]
              }
            </p>
            <p className="font-semibold text-[14px] leading-[20px] text-[#b91c1c] dark:text-rose-300 font-sans w-full">
              {dict.patient.messages["This action is permanent and cannot be undone."]}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="w-full rounded-[8px] border border-[#fecaca] dark:border-rose-800/70 bg-[#fef2f2] dark:bg-rose-950/70 px-4 py-3 text-[13px] leading-[19px] font-medium text-[#991b1b] dark:text-rose-200"
            >
              {error}
            </div>
          )}
        </div>

        <div
          className="border-t border-[#e9effd] dark:border-[#292b2f] bg-slate-50/50 dark:bg-[#2b2b2b]/80 px-[24px] sm:px-[32px] py-[20px] sm:py-[24px] flex items-center justify-end gap-[12px] w-full rounded-b-[8px]"
          data-name="Confirmation actions"
        >
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] h-[44px] px-[20px] sm:px-[24px] rounded-[8px] flex items-center justify-center text-[14px] font-semibold leading-[20px] text-[#02307d] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed font-sans"
            data-name="Cancel button"
          >
            {dict.patient.messages.Cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="bg-[#dc2626] hover:bg-[#b91c1c] active:scale-[0.99] h-[44px] px-[20px] sm:px-[24px] rounded-[8px] flex items-center justify-center text-[14px] font-bold leading-[20px] text-white transition-colors shadow-xs cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed font-sans"
            data-name="Confirm delete button"
          >
            {isDeleting
              ? dict.patient.messages["Deleting..."]
              : dict.patient.messages["Confirm Delete"]}
          </button>
        </div>
      </div>
    </div>
  );
}
