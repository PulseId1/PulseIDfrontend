"use client";

import React from "react";
import {
  PatientNavbar,
  PatientFooter,
  PatientInfoCard,
  mapProfileToPatientIdentity,
  isPatientHealthProfileIncomplete,
} from "@/features/patient";
import { usePatientProfile } from "@/features/patient/hooks/use-patient-profile";
import {
  PersonalInfoCard,
  ContactInfoCard,
  EmergencyContactSection,
  AddEmergencyContactModal,
  EditEmergencyContactModal,
  AccountSettingsSection,
  DeletePatientAccountModal,
  PatientHealthInfoOnboarding,
} from "@/features/patient/components/profile";
import { useLanguage } from "@/lib/i18n/language-context";

export default function PatientProfilePage() {
  const { dict, language } = useLanguage();
  const {
    isDemo,
    userId,
    profile,
    isLoading,
    profileLoadError,
    refreshProfile,
    isAddContactModalOpen,
    setIsAddContactModalOpen,
    editingContact,
    setEditingContact,
    newContact,
    setNewContact,
    handleAddEmergencyContact,
    handleUpdateEmergencyContact,
    handleDeleteEmergencyContact,
    contactError,
    isUploadingAvatar,
    avatarStatus,
    handleAvatarSelect,
    isDeleteAccountModalOpen,
    openDeleteAccountModal,
    closeDeleteAccountModal,
    isDeletingAccount,
    deleteAccountError,
    handleDeleteAccount,
  } = usePatientProfile();

  const patientIdentity = mapProfileToPatientIdentity(profile, isDemo, language);
  const showOnboarding =
    !isDemo &&
    !isLoading &&
    !profileLoadError &&
    isPatientHealthProfileIncomplete(profile);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] selection:bg-[#0080DF]/30 selection:text-[#0080DF] transition-colors">
      {/* 1. Header Navigation matching Figma Node 353:10098 (Desktop) & 364:4446 (Mobile) */}
      <PatientNavbar />

      {/* 2. Main Profile Content */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 flex flex-col gap-6 lg:gap-8">
        {!isDemo && isLoading ? (
          <div className="w-full max-w-[896px] mx-auto flex flex-col gap-6 animate-pulse">
            <div className="h-10 w-64 rounded-lg bg-slate-200 dark:bg-[#2b2b2b]" />
            <div className="h-44 w-full rounded-[16px] bg-slate-200 dark:bg-[#2b2b2b]" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-56 rounded-[16px] bg-slate-200 dark:bg-[#2b2b2b]" />
              <div className="h-56 rounded-[16px] bg-slate-200 dark:bg-[#2b2b2b]" />
            </div>
          </div>
        ) : !isDemo && profileLoadError ? (
          <div className="w-full max-w-[720px] mx-auto bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 rounded-[16px] p-6 flex flex-col gap-4 text-start">
            <p className="text-sm sm:text-base font-semibold text-rose-800 dark:text-rose-200">
              {profileLoadError}
            </p>
            <div>
              <button
                type="button"
                onClick={() => void refreshProfile()}
                className="px-5 py-2.5 rounded-xl bg-[#078BDE] hover:bg-[#0677BE] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {dict.common.actions.retry}
              </button>
            </div>
          </div>
        ) : showOnboarding ? (
          <PatientHealthInfoOnboarding
            profile={profile}
            isDemo={isDemo}
            userId={profile.id || userId}
            onCompleted={refreshProfile}
          />
        ) : (
          <>
            {/* Page Introduction matching Figma Node 299:6581 */}
            <div className="flex flex-col gap-1.5 text-start">
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#01091E] dark:text-[#fbfeff] tracking-tight font-heading">
                {dict.patient.messages["Patient Information"]}
              </h1>
              <p className="text-sm sm:text-base text-[#41474F] dark:text-[#bacfd7] leading-normal font-sans">
                {dict.patient.messages["Manage your personal details and emergency contact information securely."]}
              </p>
            </div>

            {/* Hero Identity Banner matching Figma Node 299:6586 / 299:6584 */}
            <PatientInfoCard
              patient={patientIdentity}
              variant="profile"
              isDemoPreview={isDemo}
              nodeId="299:6584"
              onAvatarSelect={handleAvatarSelect}
              isUploadingAvatar={isUploadingAvatar}
              avatarStatus={avatarStatus}
            />

            {/* 2-Column Grid: Personal Information & Contact Information */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
              <PersonalInfoCard profile={profile} />
              <ContactInfoCard profile={profile} />
            </div>

            {contactError && !isDemo && (
              <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 rounded-[10px] px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300 font-medium">
                {contactError}
              </div>
            )}

            {/* Emergency Contact Section matching Exact Figma Node 299:6649 */}
            <EmergencyContactSection
              emergencyContacts={profile.emergencyContacts}
              isDemo={isDemo}
              onAddContact={() => setIsAddContactModalOpen(true)}
              onEditContact={(contact) => setEditingContact(contact)}
              onDeleteContact={handleDeleteEmergencyContact}
            />

            {/* Account Settings / Danger Zone matching Exact Figma Node 1004:6622 */}
            <AccountSettingsSection
              onDeleteAccount={openDeleteAccountModal}
              deleteError={!isDeleteAccountModalOpen ? deleteAccountError : null}
            />
          </>
        )}
      </main>

      {/* Delete Patient Account Confirmation Modal */}
      <DeletePatientAccountModal
        isOpen={isDeleteAccountModalOpen}
        isDeleting={isDeletingAccount}
        error={deleteAccountError}
        onConfirm={handleDeleteAccount}
        onClose={closeDeleteAccountModal}
      />

      {/* Add Emergency Contact Modal */}
      <AddEmergencyContactModal
        isOpen={isAddContactModalOpen}
        newContact={newContact}
        onChange={setNewContact}
        onSubmit={handleAddEmergencyContact}
        onClose={() => setIsAddContactModalOpen(false)}
      />

      {/* Edit Emergency Contact Modal */}
      <EditEmergencyContactModal
        editingContact={editingContact}
        onChange={setEditingContact}
        onSubmit={handleUpdateEmergencyContact}
        onDelete={handleDeleteEmergencyContact}
        onClose={() => setEditingContact(null)}
      />

      {/* 3. Footer */}
      <PatientFooter />
    </div>
  );
}
