"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { AccountService, DoctorService } from "@/lib/api";
import type { UserAddUpdateDoctorDTO } from "@/lib/api/types";
import { DemoService } from "@/lib/demo/demo-service";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";
import type {
  DoctorAttachmentItem,
  DoctorAvatarFeedback,
  DoctorDocFormState,
  DoctorDocumentItem,
  DoctorDraftContact,
  DoctorDraftPersonal,
  DoctorDraftProfessional,
  DoctorEditSection,
} from "../types/profile";

export const DEFAULT_DOCTOR_DOCS: DoctorDocumentItem[] = [
  {
    id: "doc-license",
    documentType: "Medical License",
    title: "Medical License",
    subtitle: "Uploaded: 12 Oct 2026 • Verification pending",
    uploadedAt: "12 Oct 2026",
    fileName: "EMS-Medical-License-2026.pdf",
    fileSize: "1.4 MB",
    status: "Unverified",
    pillTone: "mint",
    referenceCode: "Not provided",
    issuingAuthority: "Not provided",
    issueDate: "",
    expiryDate: "",
    notes: "Egyptian Medical Syndicate active practitioner license renewal certificate.",
    attachments: [],
  },
  {
    id: "doc-prof-id",
    documentType: "Professional ID",
    title: "Professional ID",
    subtitle: "Uploaded: 10 Oct 2026 • Verification in progress",
    uploadedAt: "10 Oct 2026",
    fileName: "PulseID-Practitioner-Card-Front.png",
    fileSize: "840 KB",
    status: "Unverified",
    pillTone: "sky",
    referenceCode: "Not provided",
    issuingAuthority: "Not provided",
    issueDate: "",
    expiryDate: "",
    fullName: "Dr. Laila Mostafa",
    notes: "Syndicate consultant identification card submitted for KYC check.",
    attachments: [],
  },
  {
    id: "doc-supporting",
    documentType: "Verification Documents",
    title: "Uploaded Verification Documents",
    subtitle: "Uploaded: 08 Oct 2026 • 3 files • Verification pending",
    uploadedAt: "08 Oct 2026",
    fileName: "Verification-Documents-Bundle",
    fileSize: "3.2 MB",
    status: "Unverified",
    pillTone: "mint",
    referenceCode: "VER-EG-33091",
    notes: "Includes supporting practitioner verification certificates.",
    attachments: [
      { id: "att-1", name: "Document 1", kind: "file", uploadedAt: "08 Oct 2026" },
      { id: "att-2", name: "Document 2", kind: "file", uploadedAt: "08 Oct 2026" },
      { id: "att-3", name: "Document 3", kind: "file", uploadedAt: "08 Oct 2026" },
    ],
  },
];

interface PersistedDoctorProfile {
  doctorFullName?: string;
  doctorDateOfBirth?: string;
  doctorGender?: string;
  doctorNationalId?: string;
  clinicAddress?: string;
  doctorPhone?: string;
  doctorEmail?: string;
  doctorSpecialty?: string;
  professionalTitle?: string;
  licenseNumber?: string;
  professionalIdNumber?: string;
  hospitalAffiliation?: string;
  doctorAvatarDataUrl?: string | null;
  documents?: DoctorDocumentItem[];
}

export function useDoctorProfile() {
  const { logout, isDemo, userId, userName } = useAuth();
  const { language } = useLanguage();

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [profileLoadError, setProfileLoadError] = useState<string | null>(null);
  const [verificationStatusId, setVerificationStatusId] = useState<number | null>(null);
  const [avatarFeedback, setAvatarFeedback] = useState<DoctorAvatarFeedback | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const activeDocAccount =
    isDemo && typeof window !== "undefined" ? DemoService.getActiveAccount() : null;
  const isCustomDoctor =
    activeDocAccount?.role === "doctor" && activeDocAccount.id !== "DOC-DEMO-8842";
  const storageKey = `pulseid_doctor_profile_${activeDocAccount?.id ?? userId ?? "default"}`;

  const initialFullName =
    isDemo && isCustomDoctor && activeDocAccount?.fullName
      ? activeDocAccount.fullName
      : isDemo
      ? "Dr. Ahmed Hassan"
      : userName || "Signed-in Doctor";
  const initialSpecialty =
    isDemo && isCustomDoctor && activeDocAccount?.specialty
      ? activeDocAccount.specialty
      : isDemo
      ? "Cardiology"
      : "Not provided";
  const initialPhone =
    isDemo && isCustomDoctor && activeDocAccount?.phone
      ? activeDocAccount.phone
      : isDemo
      ? "+20 100 123 4567"
      : "Not provided";
  const initialEmail =
    isDemo && isCustomDoctor && activeDocAccount?.email
      ? activeDocAccount.email
      : isDemo
      ? "ahmed.hassan@pulseid.health"
      : "Not provided";
  const initialAddress =
    isDemo && isCustomDoctor && activeDocAccount?.clinicAddress
      ? activeDocAccount.clinicAddress
      : isDemo
      ? "24 El Nozha Street, Heliopolis, Cairo, Egypt"
      : "Not provided";
  const initialLicense =
    isDemo && isCustomDoctor && (activeDocAccount?.license || activeDocAccount?.medicalLicenseName)
      ? activeDocAccount?.license || activeDocAccount?.medicalLicenseName || "Not provided"
      : "Not provided";

  const [doctorFullName, setDoctorFullName] = useState(initialFullName);
  const [doctorDateOfBirth, setDoctorDateOfBirth] = useState(
    isDemo ? "15 March 1992" : "Not provided"
  );
  const [doctorGender, setDoctorGender] = useState(isDemo ? "Male" : "Not provided");
  const [doctorNationalId, setDoctorNationalId] = useState(
    isDemo ? "29203150101234" : "Not provided"
  );
  const [clinicAddress, setClinicAddress] = useState(initialAddress);
  const [doctorPhone, setDoctorPhone] = useState(initialPhone);
  const [doctorEmail, setDoctorEmail] = useState(initialEmail);
  const [doctorSpecialty, setDoctorSpecialty] = useState(initialSpecialty);
  const [professionalTitle, setProfessionalTitle] = useState(isDemo ? "Consultant" : "Doctor");
  const [licenseNumber, setLicenseNumber] = useState(initialLicense);
  const [professionalIdNumber, setProfessionalIdNumber] = useState("Not provided");
  const [hospitalAffiliation, setHospitalAffiliation] = useState("Not provided");
  const [doctorAvatarUrl, setDoctorAvatarUrl] = useState<string | null>(null);
  const [documents, setDocuments] = useState<DoctorDocumentItem[]>(() =>
    isDemo ? DEFAULT_DOCTOR_DOCS : []
  );

  const [editSection, setEditSection] = useState<DoctorEditSection>(null);
  const [draftPersonal, setDraftPersonal] = useState<DoctorDraftPersonal>({
    fullName: initialFullName,
    dateOfBirth: isDemo ? "15 March 1992" : "",
    gender: isDemo ? "Male" : "",
    nationalId: isDemo ? "29203150101234" : "",
    clinicAddress: isDemo ? initialAddress : "",
  });
  const [draftContact, setDraftContact] = useState<DoctorDraftContact>({
    phone: isDemo ? initialPhone : "",
    email: isDemo ? initialEmail : "",
  });
  const [draftProfessional, setDraftProfessional] = useState<DoctorDraftProfessional>({
    specialty: isDemo ? initialSpecialty : "",
    professionalTitle: isDemo ? "Consultant" : "Doctor",
    licenseNumber: isDemo ? initialLicense : "",
    professionalIdNumber: "Not provided",
    hospitalAffiliation: "Not provided",
  });

  const [docUploadModal, setDocUploadModal] = useState<{
    mode: "new" | "update";
    targetId?: string;
  } | null>(null);
  const [docForm, setDocForm] = useState<DoctorDocFormState>({
    documentType: "Medical License",
    title: "",
    referenceCode: "",
    issuingAuthority: "",
    issueDate: "",
    expiryDate: "",
    notes: "",
    attachments: [],
    validationError: null,
  });
  const [viewingDoc, setViewingDoc] = useState<DoctorDocumentItem | null>(null);
  const [viewDocEditMode, setViewDocEditMode] = useState(false);
  const [viewDocDraft, setViewDocDraft] = useState<DoctorDocumentItem | null>(null);
  const [isSavingDoc, setIsSavingDoc] = useState(false);
  const docSeqRef = useRef(10420);
  const rawProfileRef = useRef<UserAddUpdateDoctorDTO | null>(null);

  const resetKey = `${isDemo}:${userId ?? ""}:${userName ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setProfileLoadError(null);
    setVerificationStatusId(null);
    setAvatarFeedback(null);
    setDoctorFullName(initialFullName);
    setDoctorDateOfBirth(isDemo ? "15 March 1992" : "Not provided");
    setDoctorGender(isDemo ? "Male" : "Not provided");
    setDoctorNationalId(isDemo ? "29203150101234" : "Not provided");
    setClinicAddress(initialAddress);
    setDoctorPhone(initialPhone);
    setDoctorEmail(initialEmail);
    setDoctorSpecialty(initialSpecialty);
    setProfessionalTitle(isDemo ? "Consultant" : "Doctor");
    setLicenseNumber(initialLicense);
    setProfessionalIdNumber("Not provided");
    setHospitalAffiliation("Not provided");
    setDoctorAvatarUrl(null);
    setDocuments(isDemo ? DEFAULT_DOCTOR_DOCS : []);
  }

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }, []);

  const persistProfileOverrides = useCallback(
    (overrides: PersistedDoctorProfile) => {
      if (typeof window === "undefined" || !isDemo) return;
      try {
        const raw = localStorage.getItem(storageKey);
        const existing = raw ? (JSON.parse(raw) as PersistedDoctorProfile) : {};
        localStorage.setItem(storageKey, JSON.stringify({ ...existing, ...overrides }));
      } catch {
        // ignore storage quota errors
      }
    },
    [isDemo, storageKey]
  );

  useEffect(() => {
    if (!isDemo || typeof window === "undefined") return;
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const p = JSON.parse(saved) as PersistedDoctorProfile;
          if (p.doctorFullName) setDoctorFullName(p.doctorFullName);
          if (p.doctorDateOfBirth) setDoctorDateOfBirth(p.doctorDateOfBirth);
          if (p.doctorGender) setDoctorGender(p.doctorGender);
          if (p.doctorNationalId) setDoctorNationalId(p.doctorNationalId);
          if (p.clinicAddress) setClinicAddress(p.clinicAddress);
          if (p.doctorPhone) setDoctorPhone(p.doctorPhone);
          if (p.doctorEmail) setDoctorEmail(p.doctorEmail);
          if (p.doctorSpecialty) setDoctorSpecialty(p.doctorSpecialty);
          if (p.professionalTitle) setProfessionalTitle(p.professionalTitle);
          if (p.licenseNumber) setLicenseNumber(p.licenseNumber);
          if (p.professionalIdNumber) setProfessionalIdNumber(p.professionalIdNumber);
          if (p.hospitalAffiliation) setHospitalAffiliation(p.hospitalAffiliation);
          if (typeof p.doctorAvatarDataUrl === "string" && p.doctorAvatarDataUrl) {
            setDoctorAvatarUrl(p.doctorAvatarDataUrl);
          }
          if (Array.isArray(p.documents) && p.documents.length > 0) setDocuments(p.documents);
        }
      } catch {
        // ignore corrupted storage
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [isDemo, storageKey]);

  useEffect(() => {
    if (isDemo || !userId) return;
    let cancelled = false;
    DoctorService.getDoctorById(userId)
      .then((d) => {
        if (cancelled) return;
        if (!d) {
          setProfileLoadError("Unable to load doctor profile from backend.");
          return;
        }
        setProfileLoadError(null);
        rawProfileRef.current = d;
        const resolvedName =
          language === "ar"
            ? d.nameAr || d.nameEn || userName || "Signed-in Doctor"
            : d.nameEn || d.nameAr || userName || "Signed-in Doctor";
        setDoctorFullName(resolvedName);
        if (d.birthDate) {
          const parsedDob = new Date(d.birthDate);
          setDoctorDateOfBirth(
            Number.isNaN(parsedDob.getTime())
              ? d.birthDate
              : formatDate(parsedDob, language, {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })
          );
        }
        if (d.genderTypeId === 1 || d.genderTypeId === 2) {
          setDoctorGender(d.genderTypeId === 1 ? "Male" : "Female");
        }
        if (d.nationalId) setDoctorNationalId(d.nationalId);
        if (d.address) setClinicAddress(d.address);
        if (d.phone) setDoctorPhone(d.phone);
        if (d.email) setDoctorEmail(d.email);
        if (d.license) setLicenseNumber(d.license);
        if (d.professionalIDName) setProfessionalIdNumber(d.professionalIDName);
        const extra = d as unknown as Record<string, unknown>;
        if (typeof extra.specialization === "string" && extra.specialization.trim()) {
          setDoctorSpecialty(extra.specialization.trim());
        }
        if (typeof extra.clinic_Hospital === "string" && extra.clinic_Hospital.trim()) {
          setHospitalAffiliation(extra.clinic_Hospital.trim());
        }
        if (typeof extra.verificationStatusId === "number") {
          setVerificationStatusId(extra.verificationStatusId);
        }
        if (typeof extra.profileImageUrl === "string" && extra.profileImageUrl.trim()) {
          setDoctorAvatarUrl(extra.profileImageUrl.trim());
        } else if (typeof extra.profileImageName === "string" && extra.profileImageName.trim()) {
          setDoctorAvatarUrl(extra.profileImageName.trim());
        }
        const clinicFallback =
          typeof extra.clinic_Hospital === "string" && extra.clinic_Hospital.trim()
            ? extra.clinic_Hospital.trim()
            : "Not provided";

        const liveDocs: DoctorDocumentItem[] = [];
        if (d.medicalLicenseName || d.license) {
          liveDocs.push({
            id: "doc-live-license",
            documentType: "Medical License",
            title: "Medical License",
            subtitle: `Uploaded • ${d.medicalLicenseName || d.license}`,
            uploadedAt: "On record",
            fileName: d.medicalLicenseName || "Medical-License-Document",
            status: "Pending Review",
            pillTone: "mint",
            referenceCode: d.license || "Not provided",
            issuingAuthority: clinicFallback,
            notes: "Credential linked from your doctor registration.",
            attachments: d.medicalLicenseName
              ? [{ id: "live-lic", name: d.medicalLicenseName, kind: "file" }]
              : [],
          });
        }
        if (d.professionalIDName) {
          liveDocs.push({
            id: "doc-live-prof-id",
            documentType: "Professional ID",
            title: "Professional ID",
            subtitle: `Uploaded • ${d.professionalIDName}`,
            uploadedAt: "On record",
            fileName: d.professionalIDName,
            status: "Pending Review",
            pillTone: "sky",
            referenceCode: d.professionalIDName,
            fullName: resolvedName,
            issuingAuthority: clinicFallback,
            notes: "Professional ID reference linked from your doctor registration.",
            attachments: [{ id: "live-pid", name: d.professionalIDName, kind: "file" }],
          });
        }
        setDocuments(liveDocs);
      })
      .catch(() => {
        if (!cancelled) {
          setProfileLoadError("Unable to load doctor profile from backend.");
        }
      });
    AccountService.getVerification()
      .then((ver) => {
        if (!cancelled && ver && typeof ver.verificationStatusId === "number") {
          setVerificationStatusId(ver.verificationStatusId);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isDemo, language, userId, userName]);

  const handleDoctorAvatarSelect = async (file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const isImage =
      file.type.startsWith("image/") || ["png", "jpg", "jpeg", "webp"].includes(ext);
    if (!isImage) {
      setAvatarFeedback({
        tone: "error",
        text: "Please select a PNG, JPG, or WEBP profile image.",
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarFeedback({
        tone: "error",
        text: "Profile picture must be 5 MB or smaller.",
      });
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") resolve(reader.result);
          else reject(new Error("Could not read selected image."));
        };
        reader.onerror = () => reject(new Error("Could not read selected image."));
        reader.readAsDataURL(file);
      });

      if (isDemo) {
        setDoctorAvatarUrl(dataUrl);
        persistProfileOverrides({ doctorAvatarDataUrl: dataUrl });
        setAvatarFeedback({
          tone: "success",
          text: "Profile photo updated.",
        });
        showToast("Profile photo updated.");
      } else {
        const res = await AccountService.uploadProfileImage(file);
        if (!res.success) {
          setAvatarFeedback({
            tone: "error",
            text: res.error || "Failed to upload profile photo to backend.",
          });
          return;
        }
        setDoctorAvatarUrl(res.url || dataUrl);
        setAvatarFeedback({
          tone: "success",
          text: "Profile photo uploaded successfully.",
        });
        showToast("Profile photo uploaded successfully.");
      }
    } catch (err) {
      setAvatarFeedback({
        tone: "error",
        text: err instanceof Error ? err.message : "Failed to load selected profile photo.",
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleRemoveDoctorAvatar = async () => {
    if (!isDemo) {
      const res = await AccountService.deleteProfileImage();
      if (!res.success) {
        setAvatarFeedback({
          tone: "error",
          text: res.error || "Failed to remove profile photo.",
        });
        return;
      }
      setDoctorAvatarUrl(null);
      setAvatarFeedback({ tone: "success", text: "Profile photo removed." });
      showToast("Profile photo removed.");
      return;
    }
    setDoctorAvatarUrl(null);
    persistProfileOverrides({ doctorAvatarDataUrl: null });
    setAvatarFeedback({ tone: "success", text: "Custom profile photo removed." });
    showToast("Profile photo reset.");
  };

  const openSectionModal = (section: Exclude<DoctorEditSection, null>) => {
    if (section === "personal") {
      setDraftPersonal({
        fullName: doctorFullName,
        dateOfBirth: doctorDateOfBirth,
        gender: doctorGender,
        nationalId: doctorNationalId,
        clinicAddress,
      });
    } else if (section === "contact") {
      setDraftContact({ phone: doctorPhone, email: doctorEmail });
    } else {
      setDraftProfessional({
        specialty: doctorSpecialty,
        professionalTitle,
        licenseNumber,
        professionalIdNumber,
        hospitalAffiliation,
      });
    }
    setEditSection(section);
  };

  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = draftPersonal.fullName.trim() || doctorFullName;
    const trimmedDob = draftPersonal.dateOfBirth.trim() || doctorDateOfBirth;
    const trimmedGender = draftPersonal.gender.trim() || doctorGender;
    const trimmedNationalId = draftPersonal.nationalId.trim() || doctorNationalId;
    const trimmedAddr = draftPersonal.clinicAddress.trim() || clinicAddress;
    if (!isDemo && userId) {
      try {
        const cached = rawProfileRef.current;
        const parsedDob = draftPersonal.dateOfBirth.trim()
          ? new Date(draftPersonal.dateOfBirth.trim())
          : null;
        const isoDob =
          parsedDob && !Number.isNaN(parsedDob.getTime())
            ? parsedDob.toISOString()
            : cached?.birthDate || undefined;
        const genderTypeId =
          trimmedGender.toLowerCase() === "female"
            ? 2
            : trimmedGender.toLowerCase() === "male"
            ? 1
            : cached?.genderTypeId ?? undefined;
        const res = await DoctorService.updateDoctor({
          ...cached,
          id: userId,
          nameAr: cached?.nameAr || trimmedName,
          nameEn: trimmedName,
          birthDate: isoDob,
          genderTypeId,
          address: trimmedAddr !== "Not provided" ? trimmedAddr : cached?.address ?? undefined,
          nationalId: trimmedNationalId !== "Not provided" ? trimmedNationalId : cached?.nationalId ?? undefined,
          phone: doctorPhone !== "Not provided" ? doctorPhone : cached?.phone ?? undefined,
          email: doctorEmail !== "Not provided" ? doctorEmail : cached?.email ?? undefined,
          typeId: 2,
        });
        if (!res.success) {
          showToast(res.error || "Failed to update doctor profile.");
          return;
        }
        if (res.data) rawProfileRef.current = res.data;
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Failed to update doctor profile.");
        return;
      }
    }
    setDoctorFullName(trimmedName);
    setDoctorDateOfBirth(trimmedDob);
    setDoctorGender(trimmedGender);
    setDoctorNationalId(trimmedNationalId);
    setClinicAddress(trimmedAddr);
    persistProfileOverrides({
      doctorFullName: trimmedName,
      doctorDateOfBirth: trimmedDob,
      doctorGender: trimmedGender,
      doctorNationalId: trimmedNationalId,
      clinicAddress: trimmedAddr,
    });
    setEditSection(null);
    showToast("Personal information saved successfully.");
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextPhone = draftContact.phone.trim() || doctorPhone;
    const nextEmail = draftContact.email.trim() || doctorEmail;
    if (!isDemo && userId) {
      try {
        const cached = rawProfileRef.current;
        const res = await DoctorService.updateDoctor({
          ...cached,
          id: userId,
          nameAr: cached?.nameAr || doctorFullName,
          nameEn: cached?.nameEn || doctorFullName,
          phone: nextPhone,
          email: nextEmail,
          address: clinicAddress !== "Not provided" ? clinicAddress : cached?.address ?? undefined,
          typeId: 2,
        });
        if (!res.success) {
          showToast(res.error || "Failed to update contact details.");
          return;
        }
        if (res.data) rawProfileRef.current = res.data;
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Failed to update contact details.");
        return;
      }
    }
    setDoctorPhone(nextPhone);
    setDoctorEmail(nextEmail);
    persistProfileOverrides({ doctorPhone: nextPhone, doctorEmail: nextEmail });
    setEditSection(null);
    showToast("Contact information updated.");
  };

  const handleSaveProfessional = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextSpecialty = draftProfessional.specialty.trim() || doctorSpecialty;
    const nextTitle = draftProfessional.professionalTitle.trim() || professionalTitle;
    const nextLicense = draftProfessional.licenseNumber.trim() || "Not provided";
    const nextProfId = draftProfessional.professionalIdNumber.trim() || "Not provided";
    const nextAffil = draftProfessional.hospitalAffiliation.trim() || "Not provided";
    if (!isDemo && userId) {
      try {
        const cached = rawProfileRef.current;
        const res = await DoctorService.updateDoctor({
          ...cached,
          id: userId,
          nameAr: cached?.nameAr || doctorFullName,
          nameEn: cached?.nameEn || doctorFullName,
          license: nextLicense !== "Not provided" ? nextLicense : cached?.license ?? undefined,
          specialization: nextSpecialty !== "Not provided" ? nextSpecialty : cached?.specialization ?? undefined,
          clinic_Hospital: nextAffil !== "Not provided" ? nextAffil : cached?.clinic_Hospital ?? undefined,
          professionalIDName: nextProfId !== "Not provided" ? nextProfId : cached?.professionalIDName ?? undefined,
          phone: doctorPhone !== "Not provided" ? doctorPhone : cached?.phone ?? undefined,
          email: doctorEmail !== "Not provided" ? doctorEmail : cached?.email ?? undefined,
          typeId: 2,
        });
        if (!res.success) {
          showToast(res.error || "Failed to update professional credentials.");
          return;
        }
        if (res.data) rawProfileRef.current = res.data;
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Failed to update professional credentials."
        );
        return;
      }
    }
    setDoctorSpecialty(nextSpecialty);
    setProfessionalTitle(nextTitle);
    setLicenseNumber(nextLicense);
    setProfessionalIdNumber(nextProfId);
    setHospitalAffiliation(nextAffil);
    persistProfileOverrides({
      doctorSpecialty: nextSpecialty,
      professionalTitle: nextTitle,
      licenseNumber: nextLicense,
      professionalIdNumber: nextProfId,
      hospitalAffiliation: nextAffil,
    });
    setEditSection(null);
    showToast("Professional credentials updated.");
  };

  const buildAttachmentFromFile = useCallback(
    (file: File): DoctorAttachmentItem | { error: string } => {
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      const isPdf = file.type === "application/pdf" || ext === "pdf";
      const isImg =
        file.type.startsWith("image/") || ["png", "jpg", "jpeg", "webp"].includes(ext);
      if (!isPdf && !isImg) {
        return {
          error: `Unsupported file type "${file.name}". Please upload PNG, JPG, WEBP, or PDF files.`,
        };
      }
      if (file.size > 10 * 1024 * 1024) {
        return { error: `"${file.name}" exceeds the 10 MB limit.` };
      }
      const sizeKb = Math.max(1, Math.round(file.size / 1024));
      const formattedSize = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
      const previewUrl = typeof URL !== "undefined" ? URL.createObjectURL(file) : undefined;
      docSeqRef.current += 1;
      return {
        id: `att-${docSeqRef.current}`,
        name: file.name,
        kind: isPdf ? "pdf" : "image",
        size: formattedSize,
        url: previewUrl,
        uploadedAt: formatDate(new Date(), language, {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
      };
    },
    [language]
  );

  const openUploadModal = (mode: "new" | "update", targetDoc?: DoctorDocumentItem) => {
    if (mode === "update" && targetDoc) {
      setDocForm({
        documentType: targetDoc.documentType || "Medical License",
        title: targetDoc.title,
        referenceCode: targetDoc.referenceCode === "Not provided" ? "" : targetDoc.referenceCode,
        issuingAuthority:
          targetDoc.issuingAuthority === "Not provided" ? "" : targetDoc.issuingAuthority || "",
        issueDate: targetDoc.issueDate || "",
        expiryDate: targetDoc.expiryDate || "",
        notes: targetDoc.notes || "",
        attachments: targetDoc.attachments ? [...targetDoc.attachments] : [],
        validationError: null,
      });
      setDocUploadModal({ mode: "update", targetId: targetDoc.id });
    } else {
      docSeqRef.current += 1;
      setDocForm({
        documentType: "Medical License",
        title: "",
        referenceCode: "",
        issuingAuthority: "",
        issueDate: "",
        expiryDate: "",
        notes: "",
        attachments: [],
        validationError: null,
      });
      setDocUploadModal({ mode: "new" });
    }
  };

  const openViewDocumentModal = (doc: DoctorDocumentItem) => {
    setViewingDoc(doc);
    setViewDocDraft({
      ...doc,
      attachments: doc.attachments ? [...doc.attachments] : [],
    });
    setViewDocEditMode(false);
  };

  const handleMultiFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;
    const added: DoctorAttachmentItem[] = [];
    for (const file of files) {
      const parsed = buildAttachmentFromFile(file);
      if ("error" in parsed) {
        setDocForm((prev) => ({ ...prev, validationError: parsed.error }));
        return;
      }
      added.push(parsed);
    }
    setDocForm((prev) => ({
      ...prev,
      validationError: null,
      attachments: [...prev.attachments, ...added],
    }));
  };

  const handleReplaceAttachmentInUpload = (
    attachmentId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const parsed = buildAttachmentFromFile(file);
    if ("error" in parsed) {
      setDocForm((prev) => ({ ...prev, validationError: parsed.error }));
      return;
    }
    setDocForm((prev) => ({
      ...prev,
      validationError: null,
      attachments: prev.attachments.map((att) => (att.id === attachmentId ? parsed : att)),
    }));
  };

  const handleSaveDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docUploadModal) return;
    const trimmedTitle = docForm.title.trim();
    if (!trimmedTitle) {
      setDocForm((prev) => ({ ...prev, validationError: "Please enter a document name." }));
      return;
    }
    if (docForm.attachments.length === 0) {
      setDocForm((prev) => ({
        ...prev,
        validationError: "Please attach at least one image or PDF file.",
      }));
      return;
    }

    const todayStr = formatDate(new Date(), language, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const primaryAtt = docForm.attachments[0];
    const fileLabel = primaryAtt?.name || `${trimmedTitle.replace(/\s+/g, "-")}.pdf`;
    const fileCountLabel =
      docForm.attachments.length > 1 ? `${docForm.attachments.length} files` : fileLabel;

    setIsSavingDoc(true);
    let backendSynced = false;
    if (!isDemo && userId) {
      const updateRes = await DoctorService.updateDoctor({
        id: userId,
        ...(docForm.documentType === "Medical License"
          ? {
              license: docForm.referenceCode.trim() || licenseNumber,
              medicalLicenseName: fileLabel,
            }
          : docForm.documentType === "Professional ID"
          ? {
              professionalIDName: docForm.referenceCode.trim() || fileLabel,
            }
          : {}),
      });
      backendSynced = updateRes.success;
      if (
        !updateRes.success &&
        (docForm.documentType === "Medical License" || docForm.documentType === "Professional ID")
      ) {
        setIsSavingDoc(false);
        setDocForm((prev) => ({
          ...prev,
          validationError: updateRes.error || "Failed to save document metadata to backend.",
        }));
        return;
      }
    }
    setIsSavingDoc(false);

    let nextDocs: DoctorDocumentItem[];
    if (docUploadModal.mode === "update" && docUploadModal.targetId) {
      nextDocs = documents.map((d) =>
        d.id === docUploadModal.targetId
          ? {
              ...d,
              documentType: docForm.documentType,
              title: trimmedTitle,
              uploadedAt: todayStr,
              fileName: fileLabel,
              fileSize: primaryAtt?.size || d.fileSize,
              fileUrl: primaryAtt?.url || d.fileUrl,
              referenceCode: docForm.referenceCode.trim() || "Not provided",
              issuingAuthority: docForm.issuingAuthority.trim() || "Not provided",
              issueDate: docForm.issueDate.trim(),
              expiryDate: docForm.expiryDate.trim(),
              fullName: doctorFullName,
              notes: docForm.notes.trim() || d.notes,
              status: "Pending Review",
              subtitle: `Uploaded: ${todayStr} • ${fileCountLabel} • Verification pending`,
              attachments: docForm.attachments,
            }
          : d
      );
      showToast(
        !isDemo && !backendSynced
          ? `Updated "${trimmedTitle}" locally. Note: backend file binary storage is not yet supported for this type.`
          : `Updated "${trimmedTitle}" and submitted for verification.`
      );
    } else {
      docSeqRef.current += 1;
      const nextSeq = docSeqRef.current;
      const created: DoctorDocumentItem = {
        id: `doc-${nextSeq}`,
        documentType: docForm.documentType,
        title: trimmedTitle,
        subtitle: `Uploaded: ${todayStr} • ${fileCountLabel} • Verification pending`,
        uploadedAt: todayStr,
        fileName: fileLabel,
        fileSize: primaryAtt?.size || "1.0 MB",
        fileUrl: primaryAtt?.url,
        status: "Pending Review",
        pillTone: documents.length % 2 === 0 ? "mint" : "sky",
        referenceCode: docForm.referenceCode.trim() || "Not provided",
        issuingAuthority: docForm.issuingAuthority.trim() || "Not provided",
        issueDate: docForm.issueDate.trim(),
        expiryDate: docForm.expiryDate.trim(),
        fullName: doctorFullName,
        notes: docForm.notes.trim() || "Submitted via PulseID Doctor Verification portal.",
        attachments: docForm.attachments,
      };
      nextDocs = [...documents, created];
      showToast(
        !isDemo
          ? `Added "${created.title}" in session. Note: backend multipart credential upload endpoint is pending.`
          : `Uploaded "${created.title}" to your credential vault.`
      );
    }

    if (docForm.documentType === "Medical License" && docForm.referenceCode.trim()) {
      setLicenseNumber(docForm.referenceCode.trim());
    }
    if (docForm.documentType === "Professional ID" && docForm.referenceCode.trim()) {
      setProfessionalIdNumber(docForm.referenceCode.trim());
    }

    setDocuments(nextDocs);
    if (isDemo) persistProfileOverrides({ documents: nextDocs });
    setDocUploadModal(null);
  };

  const handleSaveViewDocumentChanges = async () => {
    if (!viewDocDraft) return;
    setIsSavingDoc(true);
    if (!isDemo && userId) {
      if (viewDocDraft.documentType === "Medical License") {
        await DoctorService.updateDoctor({
          id: userId,
          license:
            viewDocDraft.referenceCode && viewDocDraft.referenceCode !== "Not provided"
              ? viewDocDraft.referenceCode
              : undefined,
          medicalLicenseName: viewDocDraft.attachments[0]?.name || viewDocDraft.title,
        });
      } else if (viewDocDraft.documentType === "Professional ID") {
        await DoctorService.updateDoctor({
          id: userId,
          professionalIDName:
            viewDocDraft.referenceCode && viewDocDraft.referenceCode !== "Not provided"
              ? viewDocDraft.referenceCode
              : viewDocDraft.attachments[0]?.name || viewDocDraft.title,
        });
      }
    }
    setIsSavingDoc(false);

    const todayStr = formatDate(new Date(), language, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const count = viewDocDraft.attachments.length;
    const updatedDoc: DoctorDocumentItem = {
      ...viewDocDraft,
      uploadedAt: count > 0 ? todayStr : viewDocDraft.uploadedAt,
      fileName: viewDocDraft.attachments[0]?.name || viewDocDraft.fileName,
      fileUrl: viewDocDraft.attachments[0]?.url || viewDocDraft.fileUrl,
      subtitle:
        viewDocDraft.documentType === "Verification Documents"
          ? `Uploaded: ${todayStr} • ${count} ${count === 1 ? "file" : "files"} • Verification pending`
          : `Uploaded: ${todayStr} • Verification pending`,
      status: "Pending Review",
    };

    const nextDocs = documents.map((d) => (d.id === updatedDoc.id ? updatedDoc : d));
    setDocuments(nextDocs);
    if (isDemo) persistProfileOverrides({ documents: nextDocs });
    if (updatedDoc.documentType === "Medical License" && updatedDoc.referenceCode !== "Not provided") {
      setLicenseNumber(updatedDoc.referenceCode);
    }
    if (updatedDoc.documentType === "Professional ID" && updatedDoc.referenceCode !== "Not provided") {
      setProfessionalIdNumber(updatedDoc.referenceCode);
    }
    setViewingDoc(null);
    setViewDocDraft(null);
    setViewDocEditMode(false);
    showToast(`Updated "${updatedDoc.title}" and submitted for verification.`);
  };

  const handleConfirmDelete = async () => {
    if (!isDemo && userId) {
      try {
        await DoctorService.deleteDoctor(userId);
      } catch (err) {
        setDeleteModalOpen(false);
        showToast(
          err instanceof Error
            ? err.message
            : "Unable to delete doctor account on backend right now."
        );
        return;
      }
    }
    setDeleteModalOpen(false);
    logout("/auth/login?role=doctor&deleted=true");
  };

  return {
    isDemo,
    pulseIdDisplay: isDemo ? activeDocAccount?.id || "PID-8924-EGY" : userId || "—",
    toastMessage,
    profileLoadError,
    verificationStatusId,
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
    doctorAvatarUrl,
    isUploadingAvatar,
    avatarFeedback,
    documents,
    editSection,
    setEditSection,
    draftPersonal,
    setDraftPersonal,
    draftContact,
    setDraftContact,
    draftProfessional,
    setDraftProfessional,
    openSectionModal,
    handleSavePersonal,
    handleSaveContact,
    handleSaveProfessional,
    handleDoctorAvatarSelect,
    handleRemoveDoctorAvatar,
    docUploadModal,
    setDocUploadModal,
    docForm,
    setDocForm,
    openUploadModal,
    handleMultiFilePick,
    handleReplaceAttachmentInUpload,
    handleSaveDocument,
    viewingDoc,
    setViewingDoc,
    viewDocDraft,
    setViewDocDraft,
    viewDocEditMode,
    setViewDocEditMode,
    isSavingDoc,
    openViewDocumentModal,
    handleSaveViewDocumentChanges,
    buildAttachmentFromFile,
    deleteModalOpen,
    setDeleteModalOpen,
    handleConfirmDelete,
    showToast,
  };
}
