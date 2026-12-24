"use client";

import React from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import type {
  DoctorDraftContact,
  DoctorDraftPersonal,
  DoctorDraftProfessional,
  DoctorEditSection,
} from "../../types/profile";

const imgTrash2 = "/assets/doctor/profile/imgTrash2.svg";

interface DoctorEditModalsProps {
  readonly editSection: DoctorEditSection;
  readonly onCloseEditSection: () => void;
  readonly draftPersonal: DoctorDraftPersonal;
  readonly onChangePersonal: (next: DoctorDraftPersonal) => void;
  readonly draftContact: DoctorDraftContact;
  readonly onChangeContact: (next: DoctorDraftContact) => void;
  readonly draftProfessional: DoctorDraftProfessional;
  readonly onChangeProfessional: (next: DoctorDraftProfessional) => void;
  readonly onSavePersonal: (e: React.FormEvent) => void;
  readonly onSaveContact: (e: React.FormEvent) => void;
  readonly onSaveProfessional: (e: React.FormEvent) => void;
  readonly deleteModalOpen: boolean;
  readonly onCloseDeleteModal: () => void;
  readonly onConfirmDelete: () => void;
}

export function DoctorEditModals({
  editSection,
  onCloseEditSection,
  draftPersonal,
  onChangePersonal,
  draftContact,
  onChangeContact,
  draftProfessional,
  onChangeProfessional,
  onSavePersonal,
  onSaveContact,
  onSaveProfessional,
  deleteModalOpen,
  onCloseDeleteModal,
  onConfirmDelete,
}: DoctorEditModalsProps) {
  useLockBodyScroll(Boolean(editSection || deleteModalOpen));

  return (
    <>
      {editSection && (
        <div
          className="fixed inset-0 z-50 bg-[#01091E]/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-2xl shadow-2xl w-full max-w-lg max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col overflow-hidden">
            <div className="h-1.5 w-full bg-[#078BDE] shrink-0" />
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#e9effd] dark:border-[#292b2f] shrink-0">
              <h3 className="font-bold text-lg text-[#01091E] dark:text-[#fbfeff]">
                {editSection === "personal"
                  ? "Edit Personal Information"
                  : editSection === "contact"
                  ? "Edit Contact Details"
                  : "Edit Professional Information"}
              </h3>
              <button
                type="button"
                onClick={onCloseEditSection}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-[#fbfeff] hover:bg-slate-100 dark:hover:bg-[#2b2b2b] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editSection === "personal" && (
              <form
                onSubmit={onSavePersonal}
                className="flex-1 min-h-0 flex flex-col overflow-hidden"
              >
                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-6 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={draftPersonal.fullName}
                      onChange={(e) =>
                        onChangePersonal({ ...draftPersonal, fullName: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">
                        Date of Birth
                      </label>
                      <input
                        type="text"
                        value={draftPersonal.dateOfBirth}
                        onChange={(e) =>
                          onChangePersonal({ ...draftPersonal, dateOfBirth: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">
                        Gender
                      </label>
                      <select
                        value={draftPersonal.gender}
                        onChange={(e) =>
                          onChangePersonal({ ...draftPersonal, gender: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">
                      National ID
                    </label>
                    <input
                      type="text"
                      value={draftPersonal.nationalId}
                      onChange={(e) =>
                        onChangePersonal({ ...draftPersonal, nationalId: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">
                      Clinic Address
                    </label>
                    <input
                      type="text"
                      value={draftPersonal.clinicAddress}
                      onChange={(e) =>
                        onChangePersonal({ ...draftPersonal, clinicAddress: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3 px-6 py-4 border-t border-[#e9effd] dark:border-[#292b2f] shrink-0">
                  <button
                    type="button"
                    onClick={onCloseEditSection}
                    className="px-4 h-10 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] text-sm font-semibold text-[#02307D] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 h-10 rounded-lg bg-[#078BDE] hover:bg-[#0079C3] text-sm font-bold text-white cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}

            {editSection === "contact" && (
              <form
                onSubmit={onSaveContact}
                className="flex-1 min-h-0 flex flex-col overflow-hidden"
              >
                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-6 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={draftContact.phone}
                      onChange={(e) =>
                        onChangeContact({ ...draftContact, phone: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">
                      Professional Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={draftContact.email}
                      onChange={(e) =>
                        onChangeContact({ ...draftContact, email: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3 px-6 py-4 border-t border-[#e9effd] dark:border-[#292b2f] shrink-0">
                  <button
                    type="button"
                    onClick={onCloseEditSection}
                    className="px-4 h-10 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] text-sm font-semibold text-[#02307D] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 h-10 rounded-lg bg-[#078BDE] hover:bg-[#0079C3] text-sm font-bold text-white cursor-pointer"
                  >
                    Save Contact Details
                  </button>
                </div>
              </form>
            )}

            {editSection === "professional" && (
              <form
                onSubmit={onSaveProfessional}
                className="flex-1 min-h-0 flex flex-col overflow-hidden"
              >
                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">
                        Medical Specialty
                      </label>
                      <input
                        type="text"
                        required
                        value={draftProfessional.specialty}
                        onChange={(e) =>
                          onChangeProfessional({ ...draftProfessional, specialty: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">
                        Professional Title
                      </label>
                      <input
                        type="text"
                        value={draftProfessional.professionalTitle}
                        onChange={(e) =>
                          onChangeProfessional({
                            ...draftProfessional,
                            professionalTitle: e.target.value,
                          })
                        }
                        className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">
                        Medical License Number
                      </label>
                      <input
                        type="text"
                        value={draftProfessional.licenseNumber}
                        onChange={(e) =>
                          onChangeProfessional({
                            ...draftProfessional,
                            licenseNumber: e.target.value,
                          })
                        }
                        placeholder="e.g. EMS-884201"
                        className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">
                        Professional ID
                      </label>
                      <input
                        type="text"
                        value={draftProfessional.professionalIdNumber}
                        onChange={(e) =>
                          onChangeProfessional({
                            ...draftProfessional,
                            professionalIdNumber: e.target.value,
                          })
                        }
                        placeholder="e.g. PID-DOC-8842"
                        className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">
                      Hospital or Clinic Affiliation
                    </label>
                    <input
                      type="text"
                      value={draftProfessional.hospitalAffiliation}
                      onChange={(e) =>
                        onChangeProfessional({
                          ...draftProfessional,
                          hospitalAffiliation: e.target.value,
                        })
                      }
                      placeholder="e.g. Cairo Heart & Vascular Institute"
                      className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3 px-6 py-4 border-t border-[#e9effd] dark:border-[#292b2f] shrink-0">
                  <button
                    type="button"
                    onClick={onCloseEditSection}
                    className="px-4 h-10 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] text-sm font-semibold text-[#02307D] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 h-10 rounded-lg bg-[#078BDE] hover:bg-[#0079C3] text-sm font-bold text-white cursor-pointer"
                  >
                    Save Credentials
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {deleteModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#8d99ad]/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden animate-in fade-in duration-150"
          data-node-id="423:5484"
          data-name="Delete account confirmation"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white dark:bg-[#3f4042] border border-[#e2e7ef] dark:border-[#292b2f] flex flex-col rounded-[8px] shadow-[0px_20px_56px_-12px_rgba(1,9,30,0.2)] w-full max-w-[536px] max-h-[calc(100dvh-2rem)] overflow-hidden"
            data-node-id="423:5485"
          >
            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar flex flex-col gap-[24px] p-[32px]">
              <div className="bg-[#fee2e2] dark:bg-rose-950/60 flex items-center justify-center rounded-[12px] shrink-0 size-[48px]">
                <Image alt="" className="size-[24px]" src={imgTrash2} width={24} height={24} />
              </div>
              <div className="flex flex-col gap-[16px] w-full">
                <h3 className="font-bold leading-[32px] text-[24px] text-[#01091e] dark:text-[#fbfeff] tracking-[-0.4px]">
                  Permanently delete your doctor account?
                </h3>
                <p className="leading-[24px] text-[15px] text-[#41474f] dark:text-[#bacfd7]">
                  Deleting your account will remove your profile, verification history, and access to Pulse ID.
                </p>
                <p className="font-semibold leading-[20px] text-[#b91c1c] dark:text-rose-300 text-[14px]">
                  This action is permanent and cannot be undone.
                </p>
              </div>
            </div>
            <div className="border-[#e9effd] dark:border-[#292b2f] border-t flex gap-[12px] items-center justify-end px-[32px] py-[20px] shrink-0 bg-slate-50/50 dark:bg-[#2b2b2b]/80">
              <button
                type="button"
                onClick={onCloseDeleteModal}
                className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] h-[44px] px-[24px] rounded-[8px] font-semibold text-[#02307d] dark:text-[#7cc1f3] text-[14px] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirmDelete}
                className="bg-[#dc2626] hover:bg-[#b91c1c] h-[44px] px-[24px] rounded-[8px] font-bold text-white text-[14px] cursor-pointer shadow-xs"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
