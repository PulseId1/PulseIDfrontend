"use client";

import React, { useState } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import { X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";

export interface PersonalContactInfoCardsProps {
  readonly isDemo?: boolean;
  readonly initialPersonal?: {
    fullName?: string;
    dob?: string;
    gender?: string;
    nationalId?: string;
    address?: string;
  };
  readonly initialContact?: {
    phone?: string;
    email?: string;
  };
  readonly onSaveLive?: (updated: {
    fullName?: string;
    dob?: string;
    gender?: string;
    nationalId?: string;
    address?: string;
    phone?: string;
    email?: string;
  }) => Promise<void>;
}

export function PersonalContactInfoCards({
  isDemo = true,
  initialPersonal,
  initialContact,
  onSaveLive,
}: PersonalContactInfoCardsProps = {}) {
  const { dict, dir, language } = useLanguage();
  const t = dict.pharmacist.profile;
  const patientText = dict.pharmacist.patient;
  const common = dict.common;
  const [personal, setPersonal] = useState({
    fullName: initialPersonal?.fullName || (isDemo ? "Dr. Ahmed Hassan" : "Signed-in Pharmacist"),
    dob: initialPersonal?.dob || (isDemo ? "15 March 1992" : "Not provided"),
    gender: initialPersonal?.gender || (isDemo ? "Male" : "Not provided"),
    nationalId: initialPersonal?.nationalId || (isDemo ? "29203150101234" : "Not provided"),
    address:
      initialPersonal?.address ||
      (isDemo ? "24 El Nozha Street, Heliopolis, Cairo, Egypt" : "Not provided"),
  });
  const [contact, setContact] = useState({
    phone: initialContact?.phone || (isDemo ? "+20 100 123 4567" : "Not provided"),
    email: initialContact?.email || (isDemo ? "Ahmed.mostafa@gmail.com" : "Not provided"),
  });
  const [editingModal, setEditingModal] = useState<"personal" | "contact" | null>(null);
  const [draftPersonal, setDraftPersonal] = useState(personal);
  const [draftContact, setDraftContact] = useState(contact);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const displayProfileValue = (value: string) => {
    if (value === "Not provided") return patientText.notProvided;
    if (value === "Not assigned") return t.notAssigned;
    if (value === "Signed-in Pharmacist") return t.signedInPharmacist;
    if (value === "Male") return t.male;
    if (value === "Female") return t.female;
    return value;
  };
  const editableProfileValue = (value: string) =>
    value === "Not provided" ||
    value === patientText.notProvided ||
    value === "Not assigned" ||
    value === t.notAssigned ||
    value === "Signed-in Pharmacist" ||
    value === t.signedInPharmacist
      ? ""
      : value;

  const showSaved = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <>
      {toastMsg && (
        <div dir={dir} role="status" aria-live="polite" className="fixed bottom-6 end-6 z-50 bg-[#02307D] text-white px-4 py-2.5 rounded-xl shadow-xl text-xs font-medium">
          ✓ {toastMsg}
        </div>
      )}
      <div
        dir={dir}
        className="flex flex-col lg:flex-row gap-[24px] items-start w-full"
        data-node-id="609:12314"
        data-name="Personal and contact information"
      >
      {/* Left Card: Personal Information */}
      <div
        className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] flex flex-col gap-[24px] items-start overflow-hidden p-[24px] relative rounded-[8px] shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] w-full lg:w-[744px] shrink-0"
        data-node-id="609:12315"
        data-name="Personal Information"
      >
        <div
          className="border-b border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] flex items-center justify-between pb-[16px] relative shrink-0 w-full"
          data-node-id="609:12316"
          data-name="Card heading"
        >
          <div
            className="flex gap-[12px] items-center relative shrink-0"
            data-node-id="609:12317"
            data-name="Section identity"
          >
            <div
              className="bg-[#f1f3ff] dark:bg-[#078bde]/15 flex items-center justify-center rounded-[8px] shrink-0 size-[36px]"
              data-node-id="609:12318"
              data-name="Section symbol"
            >
              <div
                className="relative shrink-0 size-[19px]"
                data-node-id="609:12319"
                data-name="user-round"
              >
                <img
                  alt=""
                  className="absolute inset-0 size-full block max-w-none"
                  src="/assets/pharmacist/60e2b7a4605023a5c79e7f9f77eee918a6091644.svg"
                />
              </div>
            </div>
            <p
              className="font-bold leading-[26px] text-[20px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap"
              data-node-id="609:12321"
            >
              {t.personalInformation}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDraftPersonal(personal);
              setEditingModal("personal");
            }}
            className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] flex gap-[8px] items-center px-[16px] py-[9px] rounded-[8px] shrink-0 hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
            data-node-id="609:12322"
            data-name="Action"
          >
            <div
              className="relative shrink-0 size-[14px]"
              data-node-id="609:12323"
              data-name="pencil"
            >
              <img
                alt=""
                className="absolute inset-0 size-full block max-w-none"
                src="/assets/pharmacist/a9be4a17a3466ccd3e9d51df7b2e09eaa451ad1a.svg"
              />
            </div>
            <span
              className="font-bold leading-[18px] text-[13px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap"
              data-node-id="609:12325"
            >
              {t.edit}
            </span>
          </button>
        </div>

        {/* Row 1: Full Name & Date of Birth */}
        <div
          className="flex flex-col sm:flex-row gap-[32px] items-start w-full"
          data-node-id="609:12326"
          data-name="Personal details"
        >
          <div
            className="flex flex-1 flex-col gap-[8px] items-start min-w-px w-full"
            data-node-id="609:12327"
            data-name="Information field"
          >
            <p
              className="font-normal leading-[18px] text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
              data-node-id="609:12328"
            >
              {t.fullName}
            </p>
            <p
              className="font-semibold leading-[21px] text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
              data-node-id="609:12329"
            >
              {displayProfileValue(personal.fullName)}
            </p>
          </div>
          <div
            className="flex flex-1 flex-col gap-[8px] items-start min-w-px w-full"
            data-node-id="609:12330"
            data-name="Information field"
          >
            <p
              className="font-normal leading-[18px] text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
              data-node-id="609:12331"
            >
              {t.dateOfBirth}
            </p>
            <p
              className="font-semibold leading-[21px] text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
              data-node-id="609:12332"
            >
              {personal.dob === "Not provided" || personal.dob === patientText.notProvided
                ? patientText.notProvided
                : formatDate(personal.dob, language)}
            </p>
          </div>
        </div>

        {/* Row 2: Gender & National ID */}
        <div
          className="flex flex-col sm:flex-row gap-[32px] items-start w-full"
          data-node-id="609:12333"
          data-name="Identity details"
        >
          <div
            className="flex flex-1 flex-col gap-[8px] items-start min-w-px w-full"
            data-node-id="609:12334"
            data-name="Information field"
          >
            <p
              className="font-normal leading-[18px] text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
              data-node-id="609:12335"
            >
              {t.gender}
            </p>
            <p
              className="font-semibold leading-[21px] text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
              data-node-id="609:12336"
            >
              {displayProfileValue(personal.gender)}
            </p>
          </div>
          <div
            className="flex flex-1 flex-col gap-[8px] items-start min-w-px w-full"
            data-node-id="609:12337"
            data-name="Information field"
          >
            <p
              className="font-normal leading-[18px] text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
              data-node-id="609:12338"
            >
              {t.nationalId}
            </p>
            <p
              className="font-semibold leading-[21px] text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
              data-node-id="609:12339"
            >
              {displayProfileValue(personal.nationalId)}
            </p>
          </div>
        </div>

        {/* Row 3: Address */}
        <div
          className="flex flex-col gap-[8px] items-start w-full"
          data-node-id="609:12340"
          data-name="Information field"
        >
          <p
            className="font-normal leading-[18px] text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
            data-node-id="609:12341"
          >
            {t.address}
          </p>
          <p
            className="font-semibold leading-[21px] text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
            data-node-id="609:12342"
          >
            {displayProfileValue(personal.address)}
          </p>
        </div>
      </div>

      {/* Right Card: Contact Information */}
      <div
        className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] flex flex-1 flex-col gap-[24px] items-start min-w-px overflow-hidden p-[24px] relative rounded-[8px] self-stretch shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] w-full"
        data-node-id="609:12343"
        data-name="Contact Information"
      >
        <div
          className="border-b border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] flex items-center justify-between pb-[16px] relative shrink-0 w-full"
          data-node-id="609:12344"
          data-name="Card heading"
        >
          <div
            className="flex gap-[12px] items-center relative shrink-0"
            data-node-id="609:12345"
            data-name="Section identity"
          >
            <div
              className="bg-[#f1f3ff] dark:bg-[#078bde]/15 flex items-center justify-center rounded-[8px] shrink-0 size-[36px]"
              data-node-id="609:12346"
              data-name="Section symbol"
            >
              <div
                className="relative shrink-0 size-[19px]"
                data-node-id="609:12347"
                data-name="phone"
              >
                <img
                  alt=""
                  className="absolute inset-0 size-full block max-w-none"
                  src="/assets/pharmacist/b38ddb670113dc7477d21188ba53154a0051e50e.svg"
                />
              </div>
            </div>
            <p
              className="font-bold leading-[26px] text-[20px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap"
              data-node-id="609:12349"
            >
              {t.contactInformation}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDraftContact(contact);
              setEditingModal("contact");
            }}
            className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] flex gap-[8px] items-center px-[16px] py-[9px] rounded-[8px] shrink-0 hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
            data-node-id="609:12350"
            data-name="Action"
          >
            <div
              className="relative shrink-0 size-[14px]"
              data-node-id="609:12351"
              data-name="pencil"
            >
              <img
                alt=""
                className="absolute inset-0 size-full block max-w-none"
                src="/assets/pharmacist/a9be4a17a3466ccd3e9d51df7b2e09eaa451ad1a.svg"
              />
            </div>
            <span
              className="font-bold leading-[18px] text-[13px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap"
              data-node-id="609:12353"
            >
              {t.edit}
            </span>
          </button>
        </div>

        {/* Phone Number */}
        <div
          className="flex flex-col gap-[8px] items-start w-full"
          data-node-id="609:12354"
          data-name="Information field"
        >
          <p
            className="font-normal leading-[18px] text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
            data-node-id="609:12355"
          >
            {t.phoneNumber}
          </p>
          <p
            className="font-semibold leading-[21px] text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
            data-node-id="609:12356"
          >
            {displayProfileValue(contact.phone)}
          </p>
        </div>

        {/* Email Address */}
        <div
          className="flex flex-col gap-[8px] items-start w-full"
          data-node-id="609:12357"
          data-name="Information field"
        >
          <p
            className="font-normal leading-[18px] text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
            data-node-id="609:12358"
          >
            {t.professionalEmailAddress}
          </p>
          <p
            className="font-semibold leading-[21px] text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
            data-node-id="609:12359"
          >
            {displayProfileValue(contact.email)}
          </p>
        </div>

        {/* Privacy Note */}
        <div
          className="border-t border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] flex gap-[8px] items-center pt-[16px] w-full mt-auto"
          data-node-id="609:12360"
          data-name="Privacy note"
        >
          <div
            className="h-[16px] w-[14px] relative shrink-0"
            data-node-id="609:12361"
            data-name="lock-keyhole"
          >
            <img
              alt=""
              className="absolute inset-0 size-full block max-w-none"
              src="/assets/pharmacist/53e51add055a0888799d0b8bab9ba24017251510.svg"
            />
          </div>
          <p
            className="flex-1 font-normal leading-[18px] text-[12px] text-[#41474f] dark:text-[#bacfd7]"
            data-node-id="609:12363"
          >
            {t.contactPrivacy}
          </p>
        </div>
      </div>
    </div>

      {/* Edit Modal */}
      {editingModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div dir={dir} role="dialog" aria-modal="true" aria-labelledby="pharmacist-personal-dialog-title" className="bg-white dark:bg-[#3f4042] rounded-xl border border-[#d0deff] dark:border-[#292b2f] shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 bg-[#02307D] text-white flex items-center justify-between">
              <h3 className="text-sm font-bold">
                {editingModal === "personal" ? t.editPersonal : t.editContact}
              </h3>
              <button type="button" onClick={() => setEditingModal(null)} className="cursor-pointer" aria-label={common.actions.close}>
                <X className="size-4" />
              </button>
            </div>
            {editingModal === "personal" ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!isDemo && onSaveLive) {
                    try {
                      await onSaveLive({
                        fullName: draftPersonal.fullName,
                        dob:
                          draftPersonal.dob && draftPersonal.dob !== "Not provided"
                            ? draftPersonal.dob
                            : undefined,
                        gender:
                          draftPersonal.gender && draftPersonal.gender !== "Not provided"
                            ? draftPersonal.gender
                            : undefined,
                        nationalId:
                          draftPersonal.nationalId && draftPersonal.nationalId !== "Not provided"
                            ? draftPersonal.nationalId
                            : undefined,
                        address:
                          draftPersonal.address && draftPersonal.address !== "Not provided"
                            ? draftPersonal.address
                            : undefined,
                        phone: contact.phone !== "Not provided" ? contact.phone : undefined,
                        email: contact.email !== "Not provided" ? contact.email : undefined,
                      });
                    } catch (err) {
                      showSaved(err instanceof Error ? err.message : t.personalSaveFailure);
                      return;
                    }
                  }
                  setPersonal(draftPersonal);
                  setEditingModal(null);
                  showSaved(t.personalUpdated);
                }}
                className="p-5 space-y-3"
              >
                <div>
                  <label className="block text-xs font-semibold text-[#41474f] dark:text-[#bacfd7] mb-1">{t.fullName}</label>
                  <input
                    type="text"
                    required
                    value={editableProfileValue(draftPersonal.fullName)}
                    placeholder={displayProfileValue(draftPersonal.fullName)}
                    onChange={(e) => setDraftPersonal({ ...draftPersonal, fullName: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border bg-white dark:bg-[#2b2b2b] dark:text-[#fbfeff] border-[#d0deff] dark:border-[#292b2f] text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#41474f] dark:text-[#bacfd7] mb-1">{t.dateOfBirth}</label>
                    <DatePicker
                      value={/^\d{4}-\d{2}-\d{2}/.test(draftPersonal.dob) ? draftPersonal.dob.slice(0, 10) : ""}
                      max={new Date().toISOString().slice(0, 10)}
                      onChange={(val) => setDraftPersonal({ ...draftPersonal, dob: val })}
                      className="w-full h-9 px-3 rounded-lg border bg-white dark:bg-[#2b2b2b] dark:text-[#fbfeff] border-[#d0deff] dark:border-[#292b2f] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41474f] dark:text-[#bacfd7] mb-1">{t.gender}</label>
                    <select
                      value={draftPersonal.gender}
                      onChange={(e) => setDraftPersonal({ ...draftPersonal, gender: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg border border-[#d0deff] dark:border-[#292b2f] text-sm dark:text-[#fbfeff] bg-white dark:bg-[#2b2b2b]"
                    >
                      {(draftPersonal.gender === "Not provided" ||
                        draftPersonal.gender === patientText.notProvided) && (
                        <option value={draftPersonal.gender}>{patientText.notProvided}</option>
                      )}
                      <option value="Male">{t.male}</option>
                      <option value="Female">{t.female}</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#41474f] dark:text-[#bacfd7] mb-1">{t.nationalId}</label>
                  <input
                    type="text"
                    value={editableProfileValue(draftPersonal.nationalId)}
                    placeholder={displayProfileValue(draftPersonal.nationalId)}
                    onChange={(e) => setDraftPersonal({ ...draftPersonal, nationalId: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border bg-white dark:bg-[#2b2b2b] dark:text-[#fbfeff] border-[#d0deff] dark:border-[#292b2f] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#41474f] dark:text-[#bacfd7] mb-1">{t.address}</label>
                  <input
                    type="text"
                    value={editableProfileValue(draftPersonal.address)}
                    placeholder={displayProfileValue(draftPersonal.address)}
                    onChange={(e) => setDraftPersonal({ ...draftPersonal, address: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border bg-white dark:bg-[#2b2b2b] dark:text-[#fbfeff] border-[#d0deff] dark:border-[#292b2f] text-sm"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-[#292b2f]">
                  <button
                    type="button"
                    onClick={() => setEditingModal(null)}
                    className="px-4 h-9 rounded-lg border border-[#d0deff] dark:border-[#292b2f] text-xs font-semibold text-[#02307D] dark:text-[#7cc1f3] cursor-pointer"
                  >
                    {common.actions.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-4 h-9 rounded-lg bg-[#078bde] text-white text-xs font-bold cursor-pointer"
                  >
                    {common.actions.saveChanges}
                  </button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!isDemo && onSaveLive) {
                    try {
                      await onSaveLive({
                        fullName: personal.fullName,
                        address: personal.address !== "Not provided" ? personal.address : undefined,
                        phone: draftContact.phone,
                        email: draftContact.email,
                      });
                    } catch {
                      showSaved(t.contactSaveFailure);
                      return;
                    }
                  }
                  setContact(draftContact);
                  setEditingModal(null);
                  showSaved(t.contactUpdated);
                }}
                className="p-5 space-y-3"
              >
                <div>
                  <label className="block text-xs font-semibold text-[#41474f] dark:text-[#bacfd7] mb-1">{t.phoneNumber}</label>
                  <input
                    type="tel"
                    required
                    value={editableProfileValue(draftContact.phone)}
                    placeholder={displayProfileValue(draftContact.phone)}
                    onChange={(e) => setDraftContact({ ...draftContact, phone: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border bg-white dark:bg-[#2b2b2b] dark:text-[#fbfeff] border-[#d0deff] dark:border-[#292b2f] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#41474f] dark:text-[#bacfd7] mb-1">{t.professionalEmail}</label>
                  <input
                    type="email"
                    required
                    value={editableProfileValue(draftContact.email)}
                    placeholder={displayProfileValue(draftContact.email)}
                    onChange={(e) => setDraftContact({ ...draftContact, email: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border bg-white dark:bg-[#2b2b2b] dark:text-[#fbfeff] border-[#d0deff] dark:border-[#292b2f] text-sm"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-[#292b2f]">
                  <button
                    type="button"
                    onClick={() => setEditingModal(null)}
                    className="px-4 h-9 rounded-lg border border-[#d0deff] dark:border-[#292b2f] text-xs font-semibold text-[#02307D] dark:text-[#7cc1f3] cursor-pointer"
                  >
                    {common.actions.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-4 h-9 rounded-lg bg-[#078bde] text-white text-xs font-bold cursor-pointer"
                  >
                    {common.actions.saveChanges}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
