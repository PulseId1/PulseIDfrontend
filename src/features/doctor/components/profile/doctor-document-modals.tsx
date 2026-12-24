"use client";

import React from "react";
import { X } from "lucide-react";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import type {
  DoctorAttachmentItem,
  DoctorDocFormState,
  DoctorDocumentItem,
  DoctorDocumentType,
} from "../../types/profile";

interface DoctorDocumentModalsProps {
  readonly doctorFullName: string;
  readonly docUploadModal: { mode: "new" | "update"; targetId?: string } | null;
  readonly onCloseUploadModal: () => void;
  readonly docForm: DoctorDocFormState;
  readonly setDocForm: React.Dispatch<React.SetStateAction<DoctorDocFormState>>;
  readonly isSavingDoc: boolean;
  readonly onMultiFilePick: (e: React.ChangeEvent<HTMLInputElement>) => void;
  readonly onReplaceAttachment: (id: string, e: React.ChangeEvent<HTMLInputElement>) => void;
  readonly onSubmitUpload: (e: React.FormEvent) => void;
  readonly viewingDoc: DoctorDocumentItem | null;
  readonly viewDocDraft: DoctorDocumentItem | null;
  readonly setViewDocDraft: React.Dispatch<React.SetStateAction<DoctorDocumentItem | null>>;
  readonly viewDocEditMode: boolean;
  readonly setViewDocEditMode: React.Dispatch<React.SetStateAction<boolean>>;
  readonly onCloseViewModal: () => void;
  readonly onSaveViewChanges: () => void;
  readonly buildAttachmentFromFile: (file: File) => DoctorAttachmentItem | { error: string };
  readonly onErrorToast: (msg: string) => void;
}

export function DoctorDocumentModals({
  doctorFullName,
  docUploadModal,
  onCloseUploadModal,
  docForm,
  setDocForm,
  isSavingDoc,
  onMultiFilePick,
  onReplaceAttachment,
  onSubmitUpload,
  viewingDoc,
  viewDocDraft,
  setViewDocDraft,
  viewDocEditMode,
  setViewDocEditMode,
  onCloseViewModal,
  onSaveViewChanges,
  buildAttachmentFromFile,
  onErrorToast,
}: DoctorDocumentModalsProps) {
  useLockBodyScroll(Boolean(docUploadModal || viewingDoc));

  return (
    <>
      {/* 1. Upload / Update Document Modal (Figma 1041:15220) — single inner scroll */}
      {docUploadModal && (
        <div
          className="fixed inset-0 z-50 bg-[#01091E]/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden animate-in fade-in duration-150"
          data-node-id="1041:15220"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white dark:bg-[#3f4042] border border-[#bfc7d3] dark:border-[#292b2f] rounded-[12px] shadow-[0px_20px_56px_-12px_rgba(1,9,30,0.2)] w-full max-w-[540px] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col overflow-hidden"
            data-node-id="1041:15221"
          >
            <div
              className="flex items-start justify-between px-[24px] py-[20px] border-b border-[#bfc7d3] dark:border-[#292b2f] shrink-0"
              data-node-id="1041:15222"
            >
              <div>
                <h3 className="font-bold text-[19px] leading-[26px] text-[#01091e] dark:text-[#fbfeff]">
                  {docUploadModal.mode === "update" ? "Update Document" : "Upload New Document"}
                </h3>
                <p className="text-[13px] leading-[18px] text-[#41474f] dark:text-[#bacfd7] mt-0.5">
                  Choose a document type and attach the supporting files.
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseUploadModal}
                className="size-[32px] rounded-[6px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] flex items-center justify-center text-[#01091e] dark:text-[#fbfeff] hover:bg-slate-50 cursor-pointer shrink-0"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={onSubmitUpload}
              className="flex-1 min-h-0 flex flex-col overflow-hidden"
            >
              <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-[24px] py-[20px] flex flex-col gap-[16px]">
                <div className="flex flex-col gap-[6px]">
                  <label className="text-[14px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                    Document Type
                  </label>
                  <select
                    value={docForm.documentType}
                    onChange={(e) =>
                      setDocForm({
                        ...docForm,
                        documentType: e.target.value as DoctorDocumentType,
                        validationError: null,
                      })
                    }
                    className="h-[38px] w-full px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                  >
                    <option value="Medical License">Medical License</option>
                    <option value="Professional ID">Professional ID</option>
                    <option value="Verification Documents">Verification Documents</option>
                  </select>
                </div>

                <div className="flex flex-col gap-[6px]">
                  <label className="text-[14px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                    Document Name
                  </label>
                  <input
                    type="text"
                    required
                    value={docForm.title}
                    onChange={(e) =>
                      setDocForm({ ...docForm, title: e.target.value, validationError: null })
                    }
                    placeholder="Enter document name"
                    className="h-[38px] w-full px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#64748b] focus:outline-none focus:border-[#078BDE]"
                    data-node-id="1041:15245"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                  <div className="flex flex-col gap-[6px]">
                    <label className="text-[14px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                      Document Number
                    </label>
                    <input
                      type="text"
                      value={docForm.referenceCode}
                      onChange={(e) => setDocForm({ ...docForm, referenceCode: e.target.value })}
                      placeholder="Enter document number"
                      className="h-[38px] w-full px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#64748b] focus:outline-none focus:border-[#078BDE]"
                      data-node-id="1041:15251"
                    />
                  </div>
                  <div className="flex flex-col gap-[6px]">
                    <label className="text-[14px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                      Issuing Authority
                    </label>
                    <input
                      type="text"
                      value={docForm.issuingAuthority}
                      onChange={(e) => setDocForm({ ...docForm, issuingAuthority: e.target.value })}
                      placeholder="Enter issuing authority"
                      className="h-[38px] w-full px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#64748b] focus:outline-none focus:border-[#078BDE]"
                      data-node-id="1041:15255"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                  <div className="flex flex-col gap-[6px]">
                    <label className="text-[14px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                      Issue Date
                    </label>
                    <input
                      type="date"
                      value={docForm.issueDate}
                      onChange={(e) => setDocForm({ ...docForm, issueDate: e.target.value })}
                      className="h-[38px] w-full px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                      data-node-id="1041:15260"
                    />
                  </div>
                  <div className="flex flex-col gap-[6px]">
                    <label className="text-[14px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                      Expiry Date (if applicable)
                    </label>
                    <input
                      type="date"
                      value={docForm.expiryDate}
                      onChange={(e) => setDocForm({ ...docForm, expiryDate: e.target.value })}
                      className="h-[38px] w-full px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                      data-node-id="1041:15264"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-[8px]" data-node-id="1041:15266">
                  <span className="text-[14px] font-bold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                    Attachments
                  </span>
                  <div
                    className="bg-[#f1f3ff] dark:bg-[#2b2b2b] border border-dashed border-[#bfc7d3] dark:border-[#4b5563] rounded-[8px] px-[12px] py-[10px] flex flex-col gap-[8px]"
                    data-node-id="1041:15269"
                  >
                    <p className="text-[13px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                      Add one or more images or PDFs
                    </p>
                    <div className="flex flex-wrap gap-[8px] items-center" data-node-id="1041:15271">
                      <label className="bg-white dark:bg-[#3f4042] border border-[#bfc7d3] dark:border-[#292b2f] h-[28px] px-[10px] rounded-[4px] inline-flex items-center justify-center text-[12px] font-semibold text-[#01091e] dark:text-[#fbfeff] hover:bg-slate-50 cursor-pointer">
                        Upload Image
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={onMultiFilePick}
                          className="hidden"
                        />
                      </label>
                      <label className="bg-white dark:bg-[#3f4042] border border-[#bfc7d3] dark:border-[#292b2f] h-[28px] px-[10px] rounded-[4px] inline-flex items-center justify-center text-[12px] font-semibold text-[#01091e] dark:text-[#fbfeff] hover:bg-slate-50 cursor-pointer">
                        Upload PDF
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          multiple
                          onChange={onMultiFilePick}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {docForm.validationError && (
                    <p className="text-[12px] text-rose-600 dark:text-rose-400 font-medium">
                      {docForm.validationError}
                    </p>
                  )}

                  {docForm.attachments.length > 0 && (
                    <div className="flex flex-col gap-[6px] mt-1">
                      <span className="text-[12px] font-bold leading-[16px] text-[#41474f] dark:text-[#bacfd7] uppercase tracking-wider">
                        ATTACHMENTS ({docForm.attachments.length})
                      </span>
                      {docForm.attachments.map((att) => (
                        <div
                          key={att.id}
                          className="bg-white dark:bg-[#2b2b2b] border border-[#bfc7d3] dark:border-[#4b5563] rounded-[8px] px-[10px] py-[8px] flex items-center gap-[12px]"
                        >
                          <div className="bg-[#f1f3ff] dark:bg-[#3f4042] h-[38px] w-[44px] rounded-[6px] flex items-center justify-center shrink-0 overflow-hidden">
                            {att.url && att.kind === "image" ? (
                              <img src={att.url} alt={att.name} className="size-full object-cover" />
                            ) : (
                              <span className="text-[12px] font-bold text-[#02307d] dark:text-[#7cc1f3] uppercase">
                                {att.kind === "pdf" ? "PDF" : att.kind === "image" ? "IMG" : "FILE"}
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff] truncate">
                              {att.name}
                            </p>
                            <p className="text-[12px] leading-[16px] text-[#41474f] dark:text-[#bacfd7]">
                              {att.size || (att.kind === "pdf" ? "PDF attached" : "Image attached")}
                            </p>
                          </div>
                          <label className="h-[28px] px-[8px] inline-flex items-center text-[12px] font-semibold text-[#02307d] dark:text-[#7cc1f3] hover:underline cursor-pointer">
                            Replace
                            <input
                              type="file"
                              accept=".pdf,image/*"
                              onChange={(e) => onReplaceAttachment(att.id, e)}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setDocForm((prev) => ({
                                ...prev,
                                attachments: prev.attachments.filter((item) => item.id !== att.id),
                              }))
                            }
                            className="h-[28px] px-[8px] inline-flex items-center text-[12px] font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div
                className="border-t border-[#bfc7d3] dark:border-[#292b2f] px-[24px] py-[14px] flex items-center justify-end gap-[8px] shrink-0"
                data-node-id="1041:15298"
              >
                <button
                  type="button"
                  onClick={onCloseUploadModal}
                  className="bg-white dark:bg-[#2b2b2b] border border-[#bfc7d3] dark:border-[#4b5563] h-[36px] px-[14px] rounded-[4px] text-[14px] font-semibold text-[#01091e] dark:text-[#fbfeff] hover:bg-slate-50 cursor-pointer"
                  data-node-id="1041:15299"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingDoc}
                  className="bg-[#02307d] hover:bg-[#02255f] h-[36px] px-[14px] rounded-[4px] text-[14px] font-bold text-white cursor-pointer disabled:opacity-60"
                  data-node-id="1041:15301"
                >
                  {isSavingDoc ? "Saving..." : "Upload Document"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. View / Edit Document Modal (Figma 1041:15304, 1041:15348, 1041:15401) — single inner scroll */}
      {viewingDoc && viewDocDraft && (
        <div
          className="fixed inset-0 z-50 bg-[#01091E]/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden animate-in fade-in duration-150"
          data-node-id={
            viewingDoc.documentType === "Verification Documents"
              ? "1041:15304"
              : viewingDoc.documentType === "Professional ID"
              ? "1041:15401"
              : "1041:15348"
          }
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#3f4042] border border-[#bfc7d3] dark:border-[#292b2f] rounded-[12px] shadow-[0px_20px_56px_-12px_rgba(1,9,30,0.2)] w-full max-w-[540px] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col overflow-hidden">
            <div className="flex items-start justify-between px-[24px] py-[20px] border-b border-[#bfc7d3] dark:border-[#292b2f] shrink-0">
              <div>
                <h3 className="font-bold text-[19px] leading-[26px] text-[#01091e] dark:text-[#fbfeff]">
                  {viewingDoc.documentType === "Verification Documents"
                    ? "View Verification Documents"
                    : viewingDoc.documentType === "Professional ID"
                    ? "View Professional ID"
                    : "View Medical License"}
                </h3>
                <p className="text-[13px] leading-[18px] text-[#41474f] dark:text-[#bacfd7] mt-0.5">
                  {viewingDoc.documentType === "Verification Documents"
                    ? "Review uploaded verification files or upload new supporting files."
                    : viewingDoc.documentType === "Professional ID"
                    ? "Review or edit your professional ID information and add a file."
                    : "Review or edit your license information and add a file."}
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseViewModal}
                className="size-[32px] rounded-[6px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] flex items-center justify-center text-[#01091e] dark:text-[#fbfeff] hover:bg-slate-50 cursor-pointer shrink-0"
                aria-label="Close document preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-[24px] py-[20px] flex flex-col gap-[16px]">
              {viewingDoc.documentType === "Verification Documents" ? (
                <div className="flex flex-col gap-[10px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-bold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                      Attachments
                    </span>
                    <button
                      type="button"
                      onClick={() => setViewDocEditMode((prev) => !prev)}
                      className="bg-white dark:bg-[#2b2b2b] border border-[#bfc7d3] dark:border-[#4b5563] h-[28px] px-[8px] rounded-[4px] text-[12px] font-semibold text-[#01091e] dark:text-[#fbfeff] hover:bg-slate-50 cursor-pointer"
                      data-node-id="1041:15316"
                    >
                      {viewDocEditMode ? "Done Editing" : "Edit Document Information"}
                    </button>
                  </div>

                  {viewDocDraft.attachments.every((a) => !a.url) && (
                    <p className="text-[12px] leading-[16px] text-[#41474f] dark:text-[#bacfd7]">
                      File names, individual upload dates and previews are unavailable.
                    </p>
                  )}

                  <div className="flex flex-col gap-[8px] mt-1">
                    {viewDocDraft.attachments.length === 0 ? (
                      <div className="bg-[#f1f3ff] dark:bg-[#2b2b2b] rounded-[8px] p-[12px] text-[12px] text-[#41474f] dark:text-[#bacfd7]">
                        No files attached yet. Add a file below to attach supporting verification documents.
                      </div>
                    ) : (
                      viewDocDraft.attachments.map((att, idx) => (
                        <div
                          key={att.id}
                          className="bg-white dark:bg-[#2b2b2b] border border-[#bfc7d3] dark:border-[#4b5563] rounded-[8px] px-[10px] py-[8px] flex items-center gap-[12px]"
                        >
                          <div className="bg-[#f1f3ff] dark:bg-[#3f4042] h-[38px] w-[44px] rounded-[6px] flex items-center justify-center shrink-0 overflow-hidden">
                            {att.url && att.kind === "image" ? (
                              <img src={att.url} alt={att.name} className="size-full object-cover" />
                            ) : (
                              <span className="text-[12px] font-bold text-[#02307d] dark:text-[#7cc1f3] uppercase">
                                {att.kind === "pdf" ? "PDF" : att.kind === "image" ? "IMG" : "FILE"}
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            {viewDocEditMode ? (
                              <input
                                type="text"
                                value={att.name}
                                onChange={(e) =>
                                  setViewDocDraft((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          attachments: prev.attachments.map((item) =>
                                            item.id === att.id ? { ...item, name: e.target.value } : item
                                          ),
                                        }
                                      : prev
                                  )
                                }
                                className="h-[30px] w-full px-2 rounded border border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#3f4042] text-[13px] font-semibold text-[#01091e] dark:text-[#fbfeff]"
                              />
                            ) : (
                              <p className="text-[13px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff] truncate">
                                {att.name || `Document ${idx + 1}`}
                              </p>
                            )}
                            <p className="text-[12px] leading-[16px] text-[#41474f] dark:text-[#bacfd7]">
                              {att.url
                                ? `${att.uploadedAt || "Attached"} · ${att.size || "Preview ready"}`
                                : "Upload date not provided · Preview unavailable"}
                            </p>
                          </div>
                          {att.url && (
                            <a
                              href={att.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[12px] font-semibold text-[#078bde] hover:underline shrink-0"
                            >
                              Open
                            </a>
                          )}
                          {viewDocEditMode && (
                            <button
                              type="button"
                              onClick={() =>
                                setViewDocDraft((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        attachments: prev.attachments.filter((item) => item.id !== att.id),
                                      }
                                    : prev
                                )
                              }
                              className="text-[12px] font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer shrink-0"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  <div className="pt-1">
                    <label
                      className="bg-white dark:bg-[#2b2b2b] border border-[#bfc7d3] dark:border-[#4b5563] h-[28px] px-[8px] rounded-[4px] inline-flex items-center justify-center text-[12px] font-semibold text-[#01091e] dark:text-[#fbfeff] hover:bg-slate-50 cursor-pointer"
                      data-node-id="1041:15341"
                    >
                      Add New Image / File
                      <input
                        type="file"
                        accept=".pdf,image/*"
                        multiple
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          e.target.value = "";
                          const added: DoctorAttachmentItem[] = [];
                          for (const file of files) {
                            const parsed = buildAttachmentFromFile(file);
                            if (!("error" in parsed)) added.push(parsed);
                            else onErrorToast(parsed.error);
                          }
                          if (added.length > 0) {
                            setViewDocDraft((prev) =>
                              prev ? { ...prev, attachments: [...prev.attachments, ...added] } : prev
                            );
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-col gap-[12px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-bold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                        Document information
                      </span>
                      <button
                        type="button"
                        onClick={() => setViewDocEditMode((prev) => !prev)}
                        className="bg-white dark:bg-[#2b2b2b] border border-[#bfc7d3] dark:border-[#4b5563] h-[28px] px-[8px] rounded-[4px] text-[12px] font-semibold text-[#01091e] dark:text-[#fbfeff] hover:bg-slate-50 cursor-pointer"
                      >
                        {viewDocEditMode ? "Done Editing" : "Edit Information"}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                      <div className="flex flex-col gap-[6px]">
                        <label className="text-[14px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                          Document Name
                        </label>
                        {viewDocEditMode ? (
                          <input
                            type="text"
                            value={viewDocDraft.title}
                            onChange={(e) => setViewDocDraft({ ...viewDocDraft, title: e.target.value })}
                            className="h-[38px] px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff]"
                          />
                        ) : (
                          <div className="h-[38px] px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] flex items-center text-[13px] text-[#01091e] dark:text-[#fbfeff]">
                            {viewDocDraft.title}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-[6px]">
                        <label className="text-[14px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                          {viewingDoc.documentType === "Professional ID"
                            ? "Professional ID Number"
                            : "License Number"}
                        </label>
                        {viewDocEditMode ? (
                          <input
                            type="text"
                            value={
                              viewDocDraft.referenceCode === "Not provided" ? "" : viewDocDraft.referenceCode
                            }
                            onChange={(e) =>
                              setViewDocDraft({ ...viewDocDraft, referenceCode: e.target.value })
                            }
                            placeholder="Not provided"
                            className="h-[38px] px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff]"
                          />
                        ) : (
                          <div className="h-[38px] px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] flex items-center text-[13px] text-[#41474f] dark:text-[#bacfd7]">
                            {viewDocDraft.referenceCode || "Not provided"}
                          </div>
                        )}
                      </div>
                    </div>

                    {viewingDoc.documentType === "Professional ID" ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                        <div className="flex flex-col gap-[6px]">
                          <label className="text-[14px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                            Full Name
                          </label>
                          {viewDocEditMode ? (
                            <input
                              type="text"
                              value={viewDocDraft.fullName || doctorFullName}
                              onChange={(e) =>
                                setViewDocDraft({ ...viewDocDraft, fullName: e.target.value })
                              }
                              className="h-[38px] px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff]"
                            />
                          ) : (
                            <div className="h-[38px] px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] flex items-center text-[13px] text-[#01091e] dark:text-[#fbfeff]">
                              {viewDocDraft.fullName || doctorFullName}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col gap-[6px]">
                          <label className="text-[14px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                            Issuing Authority
                          </label>
                          {viewDocEditMode ? (
                            <input
                              type="text"
                              value={
                                viewDocDraft.issuingAuthority === "Not provided"
                                  ? ""
                                  : viewDocDraft.issuingAuthority || ""
                              }
                              onChange={(e) =>
                                setViewDocDraft({ ...viewDocDraft, issuingAuthority: e.target.value })
                              }
                              placeholder="Not provided"
                              className="h-[38px] px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff]"
                            />
                          ) : (
                            <div className="h-[38px] px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] flex items-center text-[13px] text-[#41474f] dark:text-[#bacfd7]">
                              {viewDocDraft.issuingAuthority || "Not provided"}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-[6px]">
                        <label className="text-[14px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                          Issuing Authority
                        </label>
                        {viewDocEditMode ? (
                          <input
                            type="text"
                            value={
                              viewDocDraft.issuingAuthority === "Not provided"
                                ? ""
                                : viewDocDraft.issuingAuthority || ""
                            }
                            onChange={(e) =>
                              setViewDocDraft({ ...viewDocDraft, issuingAuthority: e.target.value })
                            }
                            placeholder="Not provided"
                            className="h-[38px] px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff]"
                          />
                        ) : (
                          <div className="h-[38px] px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] flex items-center text-[13px] text-[#41474f] dark:text-[#bacfd7]">
                            {viewDocDraft.issuingAuthority || "Not provided"}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                      <div className="flex flex-col gap-[6px]">
                        <label className="text-[14px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                          Issue Date
                        </label>
                        {viewDocEditMode ? (
                          <input
                            type="date"
                            value={viewDocDraft.issueDate || ""}
                            onChange={(e) =>
                              setViewDocDraft({ ...viewDocDraft, issueDate: e.target.value })
                            }
                            className="h-[38px] px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff]"
                          />
                        ) : (
                          <div className="h-[38px] px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] flex items-center text-[13px] text-[#41474f] dark:text-[#bacfd7]">
                            {viewDocDraft.issueDate || "Not provided"}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col gap-[6px]">
                        <label className="text-[14px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                          {viewingDoc.documentType === "Professional ID"
                            ? "Expiry Date (if applicable)"
                            : "Expiry Date"}
                        </label>
                        {viewDocEditMode ? (
                          <input
                            type="date"
                            value={viewDocDraft.expiryDate || ""}
                            onChange={(e) =>
                              setViewDocDraft({ ...viewDocDraft, expiryDate: e.target.value })
                            }
                            className="h-[38px] px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff]"
                          />
                        ) : (
                          <div className="h-[38px] px-[11px] rounded-[4px] border border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] flex items-center text-[13px] text-[#41474f] dark:text-[#bacfd7]">
                            {viewDocDraft.expiryDate || "Not provided"}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-[8px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-bold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                        {viewingDoc.documentType === "Professional ID"
                          ? "Uploaded ID image preview"
                          : "Uploaded document preview"}
                      </span>
                      <label className="bg-white dark:bg-[#2b2b2b] border border-[#bfc7d3] dark:border-[#4b5563] h-[28px] px-[8px] rounded-[4px] inline-flex items-center justify-center text-[12px] font-semibold text-[#01091e] dark:text-[#fbfeff] hover:bg-slate-50 cursor-pointer">
                        Add New Image / File
                        <input
                          type="file"
                          accept=".pdf,image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            if (!file) return;
                            const parsed = buildAttachmentFromFile(file);
                            if ("error" in parsed) {
                              onErrorToast(parsed.error);
                              return;
                            }
                            setViewDocDraft((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    fileName: parsed.name,
                                    fileSize: parsed.size,
                                    fileUrl: parsed.url,
                                    attachments: [
                                      parsed,
                                      ...prev.attachments.filter(
                                        (x) => x.id !== "live-lic" && x.id !== "live-pid"
                                      ),
                                    ],
                                  }
                                : prev
                            );
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {viewDocDraft.fileUrl && viewDocDraft.attachments[0]?.kind !== "pdf" ? (
                      <div className="bg-[#f1f3ff] dark:bg-[#2b2b2b] rounded-[8px] p-[12px] flex flex-col gap-2">
                        <img
                          src={viewDocDraft.fileUrl}
                          alt={viewDocDraft.title}
                          className="max-h-52 rounded-[6px] border border-[#bfc7d3] object-contain mx-auto bg-white"
                        />
                        <p className="text-[12px] text-center text-[#41474f] dark:text-[#bacfd7]">
                          {viewDocDraft.fileName}
                        </p>
                      </div>
                    ) : viewDocDraft.fileUrl ? (
                      <div className="bg-[#f1f3ff] dark:bg-[#2b2b2b] rounded-[8px] p-[12px] flex items-center gap-[12px]">
                        <div className="bg-white dark:bg-[#3f4042] h-[38px] w-[44px] rounded-[6px] flex items-center justify-center shrink-0">
                          <span className="text-[12px] font-bold text-[#02307d] dark:text-[#7cc1f3]">
                            PDF
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-semibold text-[#01091e] dark:text-[#fbfeff] truncate">
                            {viewDocDraft.fileName}
                          </p>
                          <p className="text-[12px] text-[#41474f] dark:text-[#bacfd7]">
                            {viewDocDraft.fileSize || "PDF document ready"}
                          </p>
                        </div>
                        <a
                          href={viewDocDraft.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[12px] font-semibold text-[#078bde] hover:underline"
                        >
                          Open PDF
                        </a>
                      </div>
                    ) : (
                      <div className="bg-[#f1f3ff] dark:bg-[#2b2b2b] rounded-[8px] p-[12px] flex items-center gap-[12px]">
                        <div className="bg-white dark:bg-[#3f4042] h-[38px] w-[44px] rounded-[6px] flex items-center justify-center shrink-0">
                          <span className="text-[12px] font-bold text-[#02307d] dark:text-[#7cc1f3]">
                            {viewingDoc.documentType === "Professional ID" ? "IMG" : "FILE"}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-semibold leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                            Preview unavailable
                          </p>
                          <p className="text-[12px] leading-[16px] text-[#41474f] dark:text-[#bacfd7]">
                            {viewingDoc.documentType === "Professional ID"
                              ? "The uploaded ID image is not available here."
                              : "The uploaded image or PDF is not available here."}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="border-t border-[#bfc7d3] dark:border-[#292b2f] px-[24px] py-[14px] flex items-center justify-end gap-[8px] shrink-0">
              <button
                type="button"
                onClick={onCloseViewModal}
                className="bg-white dark:bg-[#2b2b2b] border border-[#bfc7d3] dark:border-[#4b5563] h-[36px] px-[14px] rounded-[4px] text-[14px] font-semibold text-[#01091e] dark:text-[#fbfeff] hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={isSavingDoc}
                onClick={onSaveViewChanges}
                className="bg-[#02307d] hover:bg-[#02255f] h-[36px] px-[14px] rounded-[4px] text-[14px] font-bold text-white cursor-pointer disabled:opacity-60"
              >
                {isSavingDoc ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
