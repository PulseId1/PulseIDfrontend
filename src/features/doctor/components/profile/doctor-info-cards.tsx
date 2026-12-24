"use client";

import React from "react";
import Image from "next/image";
import { getDoctorCopy, type DoctorCopyKey } from "@/lib/i18n/dictionaries/doctor";
import { useLanguage } from "@/lib/i18n/language-context";
import type { DoctorDocumentItem, DoctorEditSection } from "../../types/profile";

const imgUserRound = "/assets/doctor/profile/imgUserRound.svg";
const imgPencil = "/assets/doctor/profile/imgPencil.svg";
const imgPhone = "/assets/doctor/profile/imgPhone.svg";
const imgLockKeyhole = "/assets/doctor/profile/imgLockKeyhole.svg";
const imgStethoscope = "/assets/doctor/profile/imgStethoscope.svg";
const imgPencil1 = "/assets/doctor/profile/imgPencil1.svg";
const imgFileText = "/assets/doctor/profile/imgFileText.svg";
const imgPlus = "/assets/doctor/profile/imgPlus.svg";
const imgPencil2 = "/assets/doctor/profile/imgPencil2.svg";
const imgSettings = "/assets/doctor/profile/imgSettings.svg";
const imgAlertTriangle = "/assets/doctor/profile/imgAlertTriangle.svg";

interface DoctorInfoCardsProps {
  readonly doctorFullName: string;
  readonly doctorDateOfBirth: string;
  readonly doctorGender: string;
  readonly doctorNationalId: string;
  readonly clinicAddress: string;
  readonly doctorPhone: string;
  readonly doctorEmail: string;
  readonly doctorSpecialty: string;
  readonly professionalTitle: string;
  readonly licenseNumber: string;
  readonly professionalIdNumber: string;
  readonly hospitalAffiliation: string;
  readonly documents: DoctorDocumentItem[];
  readonly onOpenSectionModal: (section: Exclude<DoctorEditSection, null>) => void;
  readonly onOpenUploadModal: (mode: "new" | "update", targetDoc?: DoctorDocumentItem) => void;
  readonly onOpenViewDocument: (doc: DoctorDocumentItem) => void;
  readonly onOpenDeleteModal: () => void;
}

export function DoctorInfoCards({
  doctorFullName,
  doctorDateOfBirth,
  doctorGender,
  doctorNationalId,
  clinicAddress,
  doctorPhone,
  doctorEmail,
  doctorSpecialty,
  professionalTitle,
  licenseNumber,
  professionalIdNumber,
  hospitalAffiliation,
  documents,
  onOpenSectionModal,
  onOpenUploadModal,
  onOpenViewDocument,
  onOpenDeleteModal,
}: DoctorInfoCardsProps) {
  const { dict } = useLanguage();
  const t = (key: DoctorCopyKey) => getDoctorCopy(dict.doctor, key);

  return (
    <>
      {/* Personal + Contact row */}
      <div
        className="flex flex-col lg:flex-row gap-[24px] items-stretch w-full"
        data-node-id="353:11065"
        data-name="Personal and contact information"
      >
        {/* Card 1: Personal Information */}
        <div
          className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] flex flex-col gap-[24px] p-[24px] rounded-[8px] shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] w-full lg:flex-1"
          data-node-id="353:11066"
          data-name="Personal Information"
        >
          <div className="border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] border-b flex items-center justify-between pb-[16px] w-full gap-3">
            <div className="flex gap-[12px] items-center min-w-0">
              <div className="bg-[#f1f3ff] dark:bg-[#2b2b2b] flex items-center justify-center rounded-[8px] shrink-0 size-[36px]">
                <Image alt="" className="size-[19px]" src={imgUserRound} width={19} height={19} />
              </div>
              <h2 className="font-bold text-[18px] sm:text-[20px] leading-[26px] text-[#01091e] dark:text-[#fbfeff] truncate">
                {t("Personal Information")}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenSectionModal("personal")}
              className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] flex gap-[8px] items-center px-[16px] py-[9px] rounded-[8px] shrink-0 hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
            >
              <Image alt="" className="size-[14px]" src={imgPencil} width={14} height={14} />
              <span className="font-bold text-[13px] text-[#01091e] dark:text-[#fbfeff]">
                {t("Edit")}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 w-full">
            <InfoField label={t("Full Name")} value={doctorFullName} />
            <InfoField label="Date of Birth" value={doctorDateOfBirth} />
            <InfoField label="Gender" value={doctorGender} />
            <InfoField label="National ID" value={doctorNationalId} />
          </div>

          <InfoField label="Clinic Address" value={clinicAddress} />
        </div>

        {/* Card 2: Contact Details */}
        <div
          className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] flex flex-col justify-between gap-[24px] p-[24px] rounded-[8px] shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] w-full lg:w-[400px] lg:shrink-0"
          data-node-id="353:11092"
          data-name="Contact Information"
        >
          <div className="flex flex-col gap-[24px] w-full">
            <div className="border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] border-b flex items-center justify-between pb-[16px] w-full gap-3">
              <div className="flex gap-[12px] items-center min-w-0">
                <div className="bg-[#f1f3ff] dark:bg-[#2b2b2b] flex items-center justify-center rounded-[8px] shrink-0 size-[36px]">
                  <Image alt="" className="size-[19px]" src={imgPhone} width={19} height={19} />
                </div>
                <h2 className="font-bold text-[18px] sm:text-[20px] leading-[26px] text-[#01091e] dark:text-[#fbfeff] truncate">
                  Contact Details
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onOpenSectionModal("contact")}
                className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] flex gap-[8px] items-center px-[16px] py-[9px] rounded-[8px] shrink-0 hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
              >
                <Image alt="" className="size-[14px]" src={imgPencil} width={14} height={14} />
                <span className="font-bold text-[13px] text-[#01091e] dark:text-[#fbfeff]">
                  {t("Edit")}
                </span>
              </button>
            </div>

            <InfoField label={t("Phone Number")} value={doctorPhone} />
            <InfoField label="Professional Email Address" value={doctorEmail} />
          </div>

          <div className="border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] border-t flex gap-[8px] items-start pt-[16px] w-full">
            <Image alt="" className="h-[16px] w-[14px] shrink-0 mt-0.5" src={imgLockKeyhole} width={14} height={16} />
            <p className="text-[12px] leading-[18px] text-[#41474f] dark:text-[#bacfd7]">
              Your contact details are kept private and secure.
            </p>
          </div>
        </div>
      </div>

      {/* Card 3: Professional Information */}
      <div
        className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] flex flex-col gap-[24px] p-[24px] rounded-[8px] shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] w-full"
        data-node-id="353:11115"
        data-name="Professional Information"
      >
        <div className="border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] border-b flex items-center justify-between pb-[16px] w-full gap-3">
          <div className="flex gap-[12px] items-center min-w-0">
            <div className="bg-[#f1f3ff] dark:bg-[#2b2b2b] flex items-center justify-center rounded-[8px] shrink-0 size-[36px]">
              <Image alt="" className="size-[19px]" src={imgStethoscope} width={19} height={19} />
            </div>
            <h2 className="font-bold text-[18px] sm:text-[20px] leading-[26px] text-[#01091e] dark:text-[#fbfeff] truncate">
              Professional Information
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenSectionModal("professional")}
            className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] flex gap-[8px] items-center px-[16px] py-[9px] rounded-[8px] shrink-0 hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
          >
            <Image alt="" className="size-[14px]" src={imgPencil1} width={14} height={14} />
            <span className="font-bold text-[13px] text-[#01091e] dark:text-[#fbfeff]">
              {t("Edit")}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 w-full">
          <InfoField label="Medical Specialty" value={doctorSpecialty} />
          <InfoField label="Professional Title" value={professionalTitle} />
          <InfoField label="Medical License Number" value={licenseNumber} />
          <InfoField label="Professional ID" value={professionalIdNumber} />
          <InfoField label="Hospital or Clinic Affiliation" value={hospitalAffiliation} />
          <InfoField label="Verification Status" value={t("Pending Review")} />
        </div>
      </div>

      {/* Card 4: Professional Documents */}
      <div
        className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] flex flex-col gap-[24px] p-[24px] rounded-[8px] shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] w-full"
        data-node-id="423:5341"
        data-name="Professional Documents"
      >
        <div className="border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] border-b flex flex-col md:flex-row gap-4 items-start md:items-center justify-between pb-[20px] w-full">
          <div className="flex flex-col gap-[8px]">
            <div className="flex gap-[12px] items-center">
              <div className="bg-[#f1f3ff] dark:bg-[#2b2b2b] flex items-center justify-center rounded-[8px] shrink-0 size-[36px]">
                <Image alt="" className="size-[19px]" src={imgFileText} width={19} height={19} />
              </div>
              <h2 className="font-bold text-[18px] sm:text-[20px] leading-[26px] text-[#01091e] dark:text-[#fbfeff]">
                Professional Documents
              </h2>
            </div>
            <p className="text-[14px] leading-[20px] text-[#41474f] dark:text-[#bacfd7]">
              Upload and verify your medical license, professional ID, and supporting documents for Pulse ID practitioner verification.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenUploadModal("new")}
            className="bg-[#078bde] hover:bg-[#0079c3] border border-[#078bde] flex gap-[8px] items-center px-[16px] py-[9px] rounded-[8px] shrink-0 cursor-pointer transition-colors shadow-xs"
            data-node-id="353:11156"
          >
            <Image alt="" className="size-[14px]" src={imgPlus} width={14} height={14} />
            <span className="font-bold text-[13px] text-white whitespace-nowrap">
              Upload Document
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-[12px] w-full" data-node-id="353:11160">
          {documents.length === 0 ? (
            <div className="rounded-[8px] border border-dashed border-[#d0deff] dark:border-[#292b2f] bg-[#f8fbff] dark:bg-[#2b2b2b]/60 p-6 text-center text-sm text-[#41474f] dark:text-[#bacfd7]">
              No verification documents uploaded yet. Use &ldquo;Upload Document&rdquo; to add your license or professional ID.
            </div>
          ) : (
            documents.map((doc) => (
              <div
                key={doc.id}
                className="bg-[#eff5ff] dark:bg-[#2b2b2b] border border-[#d0deff] dark:border-[#292b2f] flex flex-col sm:flex-row gap-[16px] items-start sm:items-center justify-between p-[16px] rounded-[8px] w-full"
              >
                <div className="flex flex-1 flex-col gap-[6px] min-w-0">
                  <p className="font-semibold text-[15px] leading-[21px] text-[#01091e] dark:text-[#fbfeff] break-words">
                    {doc.title}
                  </p>
                  <p className="text-[13px] leading-[18px] text-[#41474f] dark:text-[#bacfd7] break-words">
                    {doc.subtitle}
                  </p>
                </div>
                <div className="flex flex-wrap gap-[8px] items-center shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenUploadModal("update", doc)}
                    className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] flex gap-[8px] items-center px-[16px] py-[9px] rounded-[8px] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
                  >
                    <Image alt="" className="size-[14px]" src={imgPencil2} width={14} height={14} />
                    <span className="font-bold text-[13px] text-[#01091e] dark:text-[#fbfeff]">
                      Update
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenViewDocument(doc)}
                    className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] flex items-center px-[16px] py-[9px] rounded-[8px] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
                  >
                    <span className="font-bold text-[13px] text-[#01091e] dark:text-[#fbfeff]">
                      View
                    </span>
                  </button>
                  <span
                    className={
                      doc.pillTone === "sky"
                        ? "bg-[rgba(142,191,222,0.2)] dark:bg-[#078bde]/15 border border-[rgba(142,191,222,0.2)] px-[12px] py-[6px] rounded-full font-bold text-[#078bde] dark:text-[#34d8e1] text-[12px] whitespace-nowrap"
                        : "bg-[rgba(68,239,99,0.1)] border border-[rgba(68,239,99,0.1)] px-[12px] py-[6px] rounded-full font-bold text-[#074e94] dark:text-[#7cc1f3] text-[12px] whitespace-nowrap"
                    }
                  >
                    {doc.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Card 5: Account Settings */}
      <div
        className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] flex flex-col gap-[24px] p-[24px] rounded-[8px] shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] w-full"
        data-node-id="353:11200"
        data-name="Account Settings"
      >
        <div className="border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] border-b flex items-center pb-[16px] w-full gap-[12px]">
          <div className="bg-[#f1f3ff] dark:bg-[#2b2b2b] flex items-center justify-center rounded-[8px] shrink-0 size-[36px]">
            <Image alt="" className="size-[19px]" src={imgSettings} width={19} height={19} />
          </div>
          <h2 className="font-bold text-[18px] sm:text-[20px] leading-[26px] text-[#01091e] dark:text-[#fbfeff]">
            Account Settings
          </h2>
        </div>

        <div className="bg-[#fef2f2] dark:bg-rose-950/60 border border-[#fecaca] dark:border-rose-800/60 flex flex-col gap-[16px] p-[20px] rounded-[12px] w-full">
          <div className="flex gap-[12px] items-start w-full">
            <div className="bg-[#fee2e2] dark:bg-rose-950/60 flex items-center justify-center rounded-[12px] shrink-0 size-[40px]">
              <Image alt="" className="size-[20px]" src={imgAlertTriangle} width={20} height={20} />
            </div>
            <div className="flex flex-1 flex-col gap-[4px] min-w-0">
              <p className="font-bold text-[16px] text-[#991b1b] dark:text-rose-300">
                Delete Account
              </p>
              <p className="text-[14px] leading-[20px] text-[#b91c1c] dark:text-rose-300">
                Deleting your account is permanent and will remove your profile, verification history, and access to Pulse ID.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenDeleteModal}
            className="bg-[#dc2626] hover:bg-[#b91c1c] self-start px-[20px] py-[10px] rounded-[8px] cursor-pointer transition-colors shadow-xs"
            data-node-id="353:11215"
          >
            <span className="font-bold text-[14px] text-white whitespace-nowrap">
              Delete Account
            </span>
          </button>
        </div>
      </div>
    </>
  );
}

function InfoField({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div className="flex flex-col gap-[6px] min-w-0 w-full">
      <p className="text-[13px] leading-[18px] text-[#41474f] dark:text-[#bacfd7]">{label}</p>
      <p className="font-semibold text-[15px] leading-[21px] text-[#01091e] dark:text-[#fbfeff] break-words">
        {value}
      </p>
    </div>
  );
}
