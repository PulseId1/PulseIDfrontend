"use client";

import React from "react";
import { DoctorNavbar, DoctorFooter } from "@/features/doctor";
import { useLanguage } from "@/lib/i18n/language-context";
import { getDoctorCopy, type DoctorCopyKey } from "@/lib/i18n/dictionaries/doctor";
import { useDoctorProfile } from "@/features/doctor/hooks/use-doctor-profile";
import { DoctorProfileBanner } from "@/features/doctor/components/profile/doctor-profile-banner";
import { DoctorInfoCards } from "@/features/doctor/components/profile/doctor-info-cards";
import { DoctorEditModals } from "@/features/doctor/components/profile/doctor-edit-modals";
import { DoctorDocumentModals } from "@/features/doctor/components/profile/doctor-document-modals";

export default function DoctorProfilePage() {
  const { dict } = useLanguage();
  const t = (key: DoctorCopyKey) => getDoctorCopy(dict.doctor, key);
  const profile = useDoctorProfile();

  return (
    <div
      className="bg-white dark:bg-[#01091e] min-h-screen flex flex-col text-slate-900 dark:text-[#fbfeff] selection:bg-[#078BDE]/30 selection:text-[#078BDE]"
      data-node-id="423:5199"
      data-name="doctor info"
    >
      <DoctorNavbar />

      {profile.toastMessage && (
        <div className="fixed bottom-6 end-6 z-50 bg-[#02307D] text-white px-5 py-3 rounded-2xl shadow-2xl border border-sky-400/30 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <p className="text-xs sm:text-sm font-medium">{profile.toastMessage}</p>
        </div>
      )}

      <main className="w-full flex-1 flex flex-col">
        <div
          className="flex flex-col gap-[40px] items-start pb-[80px] pt-[36px] px-4 sm:px-[32px] w-full max-w-[1280px] mx-auto"
          data-node-id="423:5240"
          data-name="Profile content"
        >
          <div
            className="border-[#e9effd] dark:border-[#292b2f] border-b flex flex-col gap-[8px] items-start pb-[16px] w-full"
            data-node-id="423:5241"
            data-name="Page heading"
          >
            <h1 className="font-['Inter'] font-bold leading-[39px] text-[28px] sm:text-[32px] text-[#01091e] dark:text-[#fbfeff]">
              {t("Doctor Information")}
            </h1>
            <p className="font-['Inter'] font-normal leading-[21px] text-[15px] text-[#41474f] dark:text-[#bacfd7]">
              {t(
                "Manage your professional profile, verification credentials, and contact details securely."
              )}
            </p>
          </div>

          {profile.profileLoadError && !profile.isDemo && (
            <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 rounded-xl px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200 font-medium w-full">
              {profile.profileLoadError}
            </div>
          )}

          <DoctorProfileBanner
            fullName={profile.doctorFullName}
            specialty={profile.doctorSpecialty}
            pulseIdDisplay={profile.pulseIdDisplay}
            verificationStatusId={profile.verificationStatusId}
            avatarUrl={profile.doctorAvatarUrl}
            isUploadingAvatar={profile.isUploadingAvatar}
            avatarFeedback={profile.avatarFeedback}
            onAvatarSelect={profile.handleDoctorAvatarSelect}
            onRemoveAvatar={profile.handleRemoveDoctorAvatar}
          />

          <DoctorInfoCards
            doctorFullName={profile.doctorFullName}
            doctorDateOfBirth={profile.doctorDateOfBirth}
            doctorGender={profile.doctorGender}
            doctorNationalId={profile.doctorNationalId}
            clinicAddress={profile.clinicAddress}
            doctorPhone={profile.doctorPhone}
            doctorEmail={profile.doctorEmail}
            doctorSpecialty={profile.doctorSpecialty}
            professionalTitle={profile.professionalTitle}
            licenseNumber={profile.licenseNumber}
            professionalIdNumber={profile.professionalIdNumber}
            hospitalAffiliation={profile.hospitalAffiliation}
            documents={profile.documents}
            onOpenSectionModal={profile.openSectionModal}
            onOpenUploadModal={profile.openUploadModal}
            onOpenViewDocument={profile.openViewDocumentModal}
            onOpenDeleteModal={() => profile.setDeleteModalOpen(true)}
          />
        </div>
      </main>

      <DoctorEditModals
        editSection={profile.editSection}
        onCloseEditSection={() => profile.setEditSection(null)}
        draftPersonal={profile.draftPersonal}
        onChangePersonal={profile.setDraftPersonal}
        draftContact={profile.draftContact}
        onChangeContact={profile.setDraftContact}
        draftProfessional={profile.draftProfessional}
        onChangeProfessional={profile.setDraftProfessional}
        onSavePersonal={profile.handleSavePersonal}
        onSaveContact={profile.handleSaveContact}
        onSaveProfessional={profile.handleSaveProfessional}
        deleteModalOpen={profile.deleteModalOpen}
        onCloseDeleteModal={() => profile.setDeleteModalOpen(false)}
        onConfirmDelete={profile.handleConfirmDelete}
      />

      <DoctorDocumentModals
        doctorFullName={profile.doctorFullName}
        docUploadModal={profile.docUploadModal}
        onCloseUploadModal={() => profile.setDocUploadModal(null)}
        docForm={profile.docForm}
        setDocForm={profile.setDocForm}
        isSavingDoc={profile.isSavingDoc}
        onMultiFilePick={profile.handleMultiFilePick}
        onReplaceAttachment={profile.handleReplaceAttachmentInUpload}
        onSubmitUpload={profile.handleSaveDocument}
        viewingDoc={profile.viewingDoc}
        viewDocDraft={profile.viewDocDraft}
        setViewDocDraft={profile.setViewDocDraft}
        viewDocEditMode={profile.viewDocEditMode}
        setViewDocEditMode={profile.setViewDocEditMode}
        onCloseViewModal={() => {
          profile.setViewingDoc(null);
          profile.setViewDocDraft(null);
          profile.setViewDocEditMode(false);
        }}
        onSaveViewChanges={profile.handleSaveViewDocumentChanges}
        buildAttachmentFromFile={profile.buildAttachmentFromFile}
        onErrorToast={profile.showToast}
      />

      <DoctorFooter />
    </div>
  );
}
