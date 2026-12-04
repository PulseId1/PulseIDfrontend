"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Pencil,
  Plus,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { DoctorNavbar, DoctorFooter } from "@/features/doctor";
import { useAuth } from "@/lib/auth/auth-context";
import { DoctorService } from "@/lib/api";
import { DemoService } from "@/lib/demo/demo-service";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";
import {
  getDoctorCopy,
  type DoctorCopyKey,
} from "@/lib/i18n/dictionaries/doctor";

interface DoctorDocumentItem {
  id: string;
  title: string;
  subtitle: string;
  uploadedAt: string;
  fileName: string;
  fileSize?: string;
  fileUrl?: string;
  status: "Unverified" | "Pending Review" | "Verified";
  pillTone: "mint" | "sky";
  referenceCode: string;
  notes?: string;
}

const DEFAULT_DOCTOR_DOCS: DoctorDocumentItem[] = [
  {
    id: "doc-license",
    title: "Medical License",
    subtitle: "Uploaded: 12 Oct 2026 • Verification pending",
    uploadedAt: "12 Oct 2026",
    fileName: "EMS-Medical-License-2026.pdf",
    fileSize: "1.4 MB",
    status: "Unverified",
    pillTone: "mint",
    referenceCode: "LIC-EG-884201",
    notes: "Egyptian Medical Syndicate active practitioner license renewal certificate.",
  },
  {
    id: "doc-prof-id",
    title: "Professional ID",
    subtitle: "Uploaded: 10 Oct 2026 • Verification in progress",
    uploadedAt: "10 Oct 2026",
    fileName: "PulseID-Practitioner-Card-Front.pdf",
    fileSize: "840 KB",
    status: "Unverified",
    pillTone: "sky",
    referenceCode: "PID-DOC-2026-8842",
    notes: "Syndicate consultant identification card submitted for KYC check.",
  },
  {
    id: "doc-supporting",
    title: "Uploaded Verification Documents",
    subtitle: "Uploaded: 08 Oct 2026 • 3 files • Verification pending",
    uploadedAt: "08 Oct 2026",
    fileName: "Board-Fellowship-Bundle.pdf",
    fileSize: "3.2 MB",
    status: "Unverified",
    pillTone: "mint",
    referenceCode: "VER-EG-33091",
    notes: "Includes Cardiology fellowship certificate, hospital letter, and clinic registration.",
  },
];

const imgDoctorPhoto = "/assets/doctor/profile/imgDoctorPhoto.png";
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
const imgTrash2 = "/assets/doctor/profile/imgTrash2.svg";

export default function DoctorProfilePage() {
  const router = useRouter();
  const { logout, isDemo, userId, userName } = useAuth();
  const { language, dict } = useLanguage();
  const t = (key: DoctorCopyKey) => getDoctorCopy(dict.doctor, key);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [profileLoadError, setProfileLoadError] = useState<string | null>(null);

  // Active doctor credentials
  const activeDocAccount = isDemo && typeof window !== "undefined" ? DemoService.getActiveAccount() : null;
  const isCustomDoctor = activeDocAccount?.role === "doctor" && activeDocAccount.id !== "DOC-DEMO-8842";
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
      ? (activeDocAccount?.license || activeDocAccount?.medicalLicenseName || "Not provided")
      : "Not provided";

  const [doctorFullName, setDoctorFullName] = useState(initialFullName);
  const [doctorDateOfBirth, setDoctorDateOfBirth] = useState(isDemo ? "15 March 1992" : "Not provided");
  const [doctorGender, setDoctorGender] = useState(isDemo ? "Male" : "Not provided");
  const [doctorNationalId, setDoctorNationalId] = useState(isDemo ? "29203150101234" : "Not provided");
  const [clinicAddress, setClinicAddress] = useState(initialAddress);

  const [doctorPhone, setDoctorPhone] = useState(initialPhone);
  const [doctorEmail, setDoctorEmail] = useState(initialEmail);

  const [doctorSpecialty, setDoctorSpecialty] = useState(initialSpecialty);
  const [professionalTitle, setProfessionalTitle] = useState(isDemo ? "Consultant" : "Doctor");
  const [licenseNumber, setLicenseNumber] = useState(initialLicense);
  const [professionalIdNumber, setProfessionalIdNumber] = useState("Not provided");
  const [hospitalAffiliation, setHospitalAffiliation] = useState("Not provided");

  const [documents, setDocuments] = useState<DoctorDocumentItem[]>(() =>
    isDemo ? DEFAULT_DOCTOR_DOCS : []
  );

  // Active modals
  const [editSection, setEditSection] = useState<"personal" | "contact" | "professional" | null>(null);
  const [draftPersonal, setDraftPersonal] = useState({
    fullName: initialFullName,
    dateOfBirth: isDemo ? "15 March 1992" : "",
    gender: isDemo ? "Male" : "",
    nationalId: isDemo ? "29203150101234" : "",
    clinicAddress: isDemo ? initialAddress : "",
  });
  const [draftContact, setDraftContact] = useState({
    phone: isDemo ? initialPhone : "",
    email: isDemo ? initialEmail : "",
  });
  const [draftProfessional, setDraftProfessional] = useState({
    specialty: isDemo ? initialSpecialty : "",
    professionalTitle: isDemo ? "Consultant" : "Doctor",
    licenseNumber: isDemo ? initialLicense : "",
    professionalIdNumber: isDemo ? "Not provided" : "",
    hospitalAffiliation: isDemo ? "Not provided" : "",
  });

  const [docUploadModal, setDocUploadModal] = useState<{ mode: "new" | "update"; targetId?: string } | null>(null);
  const [docForm, setDocForm] = useState({
    title: "Board Certification",
    referenceCode: "",
    notes: "",
    fileName: "",
    fileSize: "",
    fileUrl: "",
  });
  const [viewingDoc, setViewingDoc] = useState<DoctorDocumentItem | null>(null);
  const docSeqRef = useRef(10420);

  const resetKey = `${isDemo}:${userId ?? ""}:${userName ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setProfileLoadError(null);
    if (!isDemo) {
      setDoctorFullName(userName || "Signed-in Doctor");
      setDoctorDateOfBirth("Not provided");
      setDoctorGender("Not provided");
      setDoctorNationalId("Not provided");
      setClinicAddress("Not provided");
      setDoctorPhone("Not provided");
      setDoctorEmail("Not provided");
      setDoctorSpecialty("Not provided");
      setProfessionalTitle("Doctor");
      setLicenseNumber("Not provided");
      setProfessionalIdNumber("Not provided");
      setHospitalAffiliation("Not provided");
      setDocuments([]);
    }
  }

  useEffect(() => {
    if (!isDemo) {
      if (!userId) return;
      let active = true;
      DoctorService.getDoctorById(userId)
        .then((doc) => {
          if (!active || !doc) return;
          setProfileLoadError(null);
          const displayName = doc.nameEn || doc.nameAr;
          if (displayName) setDoctorFullName(displayName);
          if (doc.phone) setDoctorPhone(doc.phone);
          if (doc.email) setDoctorEmail(doc.email);
          if (doc.address) setClinicAddress(doc.address);
          if (doc.medicalLicenseName) setLicenseNumber(doc.medicalLicenseName);
          if (doc.professionalIDName) setProfessionalIdNumber(doc.professionalIDName);
        })
        .catch((err) => {
          if (active) {
            setProfileLoadError(
              err instanceof Error ? err.message : "Failed to load doctor profile from backend."
            );
          }
        });
      return () => {
        active = false;
      };
    }
    if (typeof window === "undefined") return;
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(storageKey);
        if (!saved) return;
        const parsed = JSON.parse(saved);
        if (parsed.doctorFullName) setDoctorFullName(parsed.doctorFullName);
        if (parsed.doctorDateOfBirth) setDoctorDateOfBirth(parsed.doctorDateOfBirth);
        if (parsed.doctorGender) setDoctorGender(parsed.doctorGender);
        if (parsed.doctorNationalId) setDoctorNationalId(parsed.doctorNationalId);
        if (parsed.clinicAddress) setClinicAddress(parsed.clinicAddress);
        if (parsed.doctorPhone) setDoctorPhone(parsed.doctorPhone);
        if (parsed.doctorEmail) setDoctorEmail(parsed.doctorEmail);
        if (parsed.doctorSpecialty) setDoctorSpecialty(parsed.doctorSpecialty);
        if (parsed.professionalTitle) setProfessionalTitle(parsed.professionalTitle);
        if (parsed.licenseNumber) setLicenseNumber(parsed.licenseNumber);
        if (parsed.professionalIdNumber) setProfessionalIdNumber(parsed.professionalIdNumber);
        if (parsed.hospitalAffiliation) setHospitalAffiliation(parsed.hospitalAffiliation);
        if (Array.isArray(parsed.documents) && parsed.documents.length > 0) {
          setDocuments(parsed.documents);
        }
      } catch {
        // Ignore malformed stored profile overrides
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [storageKey, isDemo, userId]);

  const persistProfileOverrides = (next: Partial<Record<string, unknown>>) => {
    if (typeof window === "undefined") return;
    try {
      const payload = {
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
        ...next,
      };
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  };

  const openSectionModal = (section: "personal" | "contact" | "professional") => {
    if (section === "personal") {
      setDraftPersonal({
        fullName: doctorFullName,
        dateOfBirth: doctorDateOfBirth,
        gender: doctorGender,
        nationalId: doctorNationalId,
        clinicAddress,
      });
    } else if (section === "contact") {
      setDraftContact({
        phone: doctorPhone,
        email: doctorEmail,
      });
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
        await DoctorService.updateDoctor({
          id: userId,
          nameAr: trimmedName,
          nameEn: trimmedName,
          address: trimmedAddr,
          phone: doctorPhone !== "Not provided" ? doctorPhone : undefined,
          email: doctorEmail !== "Not provided" ? doctorEmail : undefined,
          typeId: 2,
        });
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
        await DoctorService.updateDoctor({
          id: userId,
          nameAr: doctorFullName,
          nameEn: doctorFullName,
          phone: nextPhone,
          email: nextEmail,
          address: clinicAddress !== "Not provided" ? clinicAddress : undefined,
          typeId: 2,
        });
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
        await DoctorService.updateDoctor({
          id: userId,
          nameAr: doctorFullName,
          nameEn: doctorFullName,
          medicalLicenseName: nextLicense !== "Not provided" ? nextLicense : undefined,
          professionalIDName: nextProfId !== "Not provided" ? nextProfId : undefined,
          phone: doctorPhone !== "Not provided" ? doctorPhone : undefined,
          email: doctorEmail !== "Not provided" ? doctorEmail : undefined,
          typeId: 2,
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Failed to update professional credentials.");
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

  const openUploadModal = (mode: "new" | "update", targetDoc?: DoctorDocumentItem) => {
    if (mode === "update" && targetDoc) {
      setDocForm({
        title: targetDoc.title,
        referenceCode: targetDoc.referenceCode,
        notes: targetDoc.notes || "",
        fileName: targetDoc.fileName,
        fileSize: targetDoc.fileSize || "1.1 MB",
        fileUrl: targetDoc.fileUrl || "",
      });
      setDocUploadModal({ mode: "update", targetId: targetDoc.id });
    } else {
      docSeqRef.current += 1;
      setDocForm({
        title: "Board Certification",
        referenceCode: `DOC-EG-${docSeqRef.current}`,
        notes: "",
        fileName: "",
        fileSize: "",
        fileUrl: "",
      });
      setDocUploadModal({ mode: "new" });
    }
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const formattedSize = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    const previewUrl = typeof URL !== "undefined" ? URL.createObjectURL(file) : "";
    setDocForm((prev) => ({
      ...prev,
      fileName: file.name,
      fileSize: formattedSize,
      fileUrl: previewUrl,
    }));
  };

  const handleSaveDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docUploadModal) return;
    const todayStr = formatDate(new Date(), language, { day: "2-digit", month: "short", year: "numeric" });
    const fileLabel = docForm.fileName.trim() || `${docForm.title.replace(/\s+/g, "-")}.pdf`;

    let nextDocs: DoctorDocumentItem[];
    if (docUploadModal.mode === "update" && docUploadModal.targetId) {
      nextDocs = documents.map((d) =>
        d.id === docUploadModal.targetId
          ? {
              ...d,
              title: docForm.title.trim() || d.title,
              uploadedAt: todayStr,
              fileName: fileLabel,
              fileSize: docForm.fileSize || d.fileSize,
              fileUrl: docForm.fileUrl || d.fileUrl,
              referenceCode: docForm.referenceCode.trim() || d.referenceCode,
              notes: docForm.notes.trim() || d.notes,
              status: "Pending Review",
              subtitle: `Uploaded: ${todayStr} • ${fileLabel} • Verification in progress`,
            }
          : d
      );
      showToast(`Updated "${docForm.title}" and submitted for verification.`);
    } else {
      docSeqRef.current += 1;
      const nextSeq = docSeqRef.current;
      const created: DoctorDocumentItem = {
        id: `doc-${nextSeq}`,
        title: docForm.title.trim() || "Supporting Document",
        subtitle: `Uploaded: ${todayStr} • ${fileLabel} • Verification pending`,
        uploadedAt: todayStr,
        fileName: fileLabel,
        fileSize: docForm.fileSize || "1.0 MB",
        fileUrl: docForm.fileUrl || undefined,
        status: "Pending Review",
        pillTone: documents.length % 2 === 0 ? "mint" : "sky",
        referenceCode: docForm.referenceCode.trim() || `DOC-${nextSeq}`,
        notes: docForm.notes.trim() || "Submitted via PulseID Doctor Verification portal.",
      };
      nextDocs = [...documents, created];
      showToast(`Uploaded "${created.title}" to your credential vault.`);
    }

    setDocuments(nextDocs);
    persistProfileOverrides({ documents: nextDocs });
    setDocUploadModal(null);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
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
    logout();
    router.replace("/auth/login?role=doctor&deleted=true");
  };

  return (
    <div
      className="bg-white dark:bg-[#01091e] min-h-screen flex flex-col text-slate-900 dark:text-[#fbfeff] selection:bg-[#078BDE]/30 selection:text-[#078BDE]"
      data-node-id="423:5199"
      data-name="doctor info"
    >
      {/* 1. Unified Website Header matching Figma Node 423:5199 */}
      <DoctorNavbar />

      {/* Floating Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 end-6 z-50 bg-[#02307D] text-white px-5 py-3 rounded-2xl shadow-2xl border border-sky-400/30 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <p className="text-xs sm:text-sm font-medium">{toastMessage}</p>
        </div>
      )}

      {/* 2. Main Profile Content matching Figma Node 423:5240 */}
      <main className="w-full flex-1 flex flex-col">
        <div
          className="content-stretch flex flex-col gap-[44px] items-start pb-[80px] pt-[41px] px-[32px] relative shrink-0 w-full max-w-[1280px] mx-auto"
          data-node-id="423:5240"
          data-name="Profile content"
        >
          {/* Page heading matching Figma Node 423:5241 */}
          <div
            className="[word-break:break-word] border-[#e9effd] dark:border-[#292b2f] border-b border-solid content-stretch flex flex-col gap-[8px] items-start not-italic pb-[16px] relative shrink-0 w-full"
            data-node-id="423:5241"
            data-name="Page heading"
          >
            <h1
              className="font-['Inter'] font-bold leading-[39px] relative shrink-0 text-[32px] text-[#01091e] dark:text-[#fbfeff] w-full"
              data-node-id="423:5242"
            >
              {t("Doctor Information")}
            </h1>
            <p
              className="font-['Inter'] font-normal leading-[21px] relative shrink-0 text-[15px] text-[#41474f] dark:text-[#bacfd7] w-full"
              data-node-id="423:5243"
            >
              {t("Manage your professional profile, verification credentials, and contact details securely.")}
            </p>
          </div>

          {profileLoadError && !isDemo && (
            <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 rounded-xl px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200 font-medium w-full">
              {profileLoadError}
            </div>
          )}

          {/* Doctor overview banner matching Figma Node 423:5244 */}
          <div
            className="border border-[rgba(0,121,195,0.4)] border-solid content-stretch flex flex-col sm:flex-row h-auto sm:h-[146px] items-start sm:items-center justify-between p-[32px] relative rounded-[16px] shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] shrink-0 w-full gap-4"
            data-node-id="423:5244"
            style={{
              backgroundImage:
                "linear-gradient(134.11deg, rgb(2, 48, 125) 0.34%, rgb(10, 125, 197) 93.11%)",
            }}
            data-name="Doctor overview"
          >
            <div
              className="content-stretch flex gap-[20px] items-center relative shrink-0"
              data-node-id="423:5245"
              data-name="Doctor identity"
            >
              <div
                className="relative rounded-[50px] shrink-0 size-[80px] overflow-hidden bg-sky-900 border-2 border-white/20"
                data-node-id="353:11052"
                data-name="Doctor photo"
              >
                <Image
                  alt={doctorFullName}
                  className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[50px] size-full"
                  src={imgDoctorPhoto}
                  width={80}
                  height={80}
                  priority
                />
              </div>
              <div
                className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0"
                data-node-id="353:11053"
                data-name="Identification"
              >
                <div
                  className="content-stretch flex gap-[10px] items-center relative shrink-0"
                  data-node-id="353:11054"
                  data-name="Name and specialty"
                >
                  <p
                    className="[word-break:break-word] font-['Inter'] font-bold leading-[29px] not-italic relative shrink-0 text-[24px] text-white whitespace-nowrap"
                    data-node-id="353:11055"
                  >
                    {doctorFullName}
                  </p>
                  <div
                    className="bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.15)] border-solid content-stretch flex items-start px-[10px] py-[3px] relative rounded-[50px] shrink-0"
                    data-node-id="353:11056"
                    data-name="Specialty badge"
                  >
                    <span
                      className="[word-break:break-word] font-['Inter'] font-bold leading-[normal] not-italic relative shrink-0 text-[11px] text-white whitespace-nowrap"
                      data-node-id="353:11057"
                    >
                      {doctorSpecialty}
                    </span>
                  </div>
                </div>
                <div
                  className="[word-break:break-word] content-stretch flex gap-[6px] items-start leading-[normal] not-italic relative shrink-0 text-[13px] whitespace-nowrap"
                  data-node-id="353:11058"
                  data-name="Professional identification"
                >
                  <span
                    className="font-['Inter'] font-bold relative shrink-0 text-[#bacfd7]"
                    data-node-id="353:11059"
                  >
                    Pulse ID:
                  </span>
                  <span
                    className="font-['Inter'] font-normal relative shrink-0 text-white"
                    data-node-id="353:11060"
                  >
                    {isDemo ? activeDocAccount?.id || "PID-8924-EGY" : userId || "—"}
                  </span>
                </div>
              </div>
            </div>
            <div
              className="bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.15)] border-solid content-stretch flex gap-[8px] items-center px-[16px] py-[10px] relative rounded-[8px] shrink-0"
              data-node-id="423:5255"
              data-name="Verification status"
            >
              <div className="relative shrink-0 size-[18px]" data-node-id="609:3662" data-name="griddy-icons:check-verified-filled">
                <Image alt={t("Verified")} className="absolute block inset-0 max-w-none size-full" src="/assets/check-verified-filled.svg" width={18} height={18} />
              </div>
              <p
                className="[word-break:break-word] font-['Inter'] font-semibold leading-[normal] not-italic relative shrink-0 text-[13px] text-white whitespace-nowrap"
                data-node-id="423:5258"
              >
                {t("Pending Review")}
              </p>
            </div>
          </div>

          {/* Personal and contact information row matching Figma Node 353:11065 */}
          <div
            className="content-stretch flex flex-col lg:flex-row gap-[24px] items-start relative shrink-0 w-full"
            data-node-id="353:11065"
            data-name="Personal and contact information"
          >
            {/* Card 1: Personal Information matching Figma Node 353:11066 */}
            <div
              className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] border-solid content-stretch flex flex-col gap-[24px] items-start p-[24px] relative rounded-[8px] shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] shrink-0 w-full lg:w-[744px]"
              data-node-id="353:11066"
              data-name="Personal Information"
            >
              <div
                className="border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] border-b border-solid content-stretch flex items-center justify-between pb-[16px] relative shrink-0 w-full"
                data-node-id="353:11067"
                data-name="Card heading"
              >
                <div
                  className="content-stretch flex gap-[12px] items-center relative shrink-0"
                  data-node-id="353:11068"
                  data-name="Section identity"
                >
                  <div
                    className="bg-[#f1f3ff] dark:bg-[#2b2b2b] content-stretch flex items-center justify-center relative rounded-[8px] shrink-0 size-[36px]"
                    data-node-id="353:11069"
                    data-name="Section symbol"
                  >
                    <div className="relative shrink-0 size-[19px]" data-node-id="353:11070" data-name="user-round">
                      <Image alt="" className="absolute block inset-0 max-w-none size-full" src={imgUserRound} width={19} height={19} />
                    </div>
                  </div>
                  <h2
                    className="[word-break:break-word] font-['Inter'] font-bold leading-[26px] not-italic relative shrink-0 text-[20px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap"
                    data-node-id="353:11072"
                  >
                    {t("Personal Information")}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => openSectionModal("personal")}
                  className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] border-solid content-stretch flex gap-[8px] items-center px-[16px] py-[9px] relative rounded-[8px] shrink-0 hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
                  data-node-id="353:11073"
                  data-name="Action"
                >
                  <div className="relative shrink-0 size-[14px]" data-node-id="353:11074" data-name="pencil">
                    <Image alt="" className="absolute block inset-0 max-w-none size-full" src={imgPencil} width={14} height={14} />
                  </div>
                  <span
                    className="[word-break:break-word] font-['Inter'] font-bold leading-[18px] not-italic relative shrink-0 text-[13px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap"
                    data-node-id="353:11076"
                  >
                    {t("Edit")}
                  </span>
                </button>
              </div>

              {/* Personal details row 1 matching Figma Node 353:11077 */}
              <div
                className="[word-break:break-word] content-stretch flex flex-col sm:flex-row gap-[16px] sm:gap-[32px] items-start not-italic relative shrink-0 w-full"
                data-node-id="353:11077"
                data-name="Personal details"
              >
                <div
                  className="content-stretch flex flex-1 flex-col gap-[8px] items-start min-w-px relative w-full sm:w-auto"
                  data-node-id="353:11078"
                  data-name="Information field"
                >
                  <p
                    className="font-['Inter'] font-normal leading-[18px] relative shrink-0 text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
                    data-node-id="353:11079"
                  >
                    {t("Full Name")}
                  </p>
                  <p
                    className="font-['Inter'] font-semibold leading-[21px] relative shrink-0 text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
                    data-node-id="353:11080"
                  >
                    {doctorFullName}
                  </p>
                </div>
                <div
                  className="content-stretch flex flex-1 flex-col gap-[8px] items-start min-w-px relative w-full sm:w-auto"
                  data-node-id="353:11081"
                  data-name="Information field"
                >
                  <p
                    className="font-['Inter'] font-normal leading-[18px] relative shrink-0 text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
                    data-node-id="353:11082"
                  >
                    Date of Birth
                  </p>
                  <p
                    className="font-['Inter'] font-semibold leading-[21px] relative shrink-0 text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
                    data-node-id="353:11083"
                  >
                    {doctorDateOfBirth}
                  </p>
                </div>
              </div>

              {/* Identity details row 2 matching Figma Node 353:11084 */}
              <div
                className="[word-break:break-word] content-stretch flex flex-col sm:flex-row gap-[16px] sm:gap-[32px] items-start not-italic relative shrink-0 w-full"
                data-node-id="353:11084"
                data-name="Identity details"
              >
                <div
                  className="content-stretch flex flex-1 flex-col gap-[8px] items-start min-w-px relative w-full sm:w-auto"
                  data-node-id="353:11085"
                  data-name="Information field"
                >
                  <p
                    className="font-['Inter'] font-normal leading-[18px] relative shrink-0 text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
                    data-node-id="353:11086"
                  >
                    Gender
                  </p>
                  <p
                    className="font-['Inter'] font-semibold leading-[21px] relative shrink-0 text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
                    data-node-id="353:11087"
                  >
                    {doctorGender}
                  </p>
                </div>
                <div
                  className="content-stretch flex flex-1 flex-col gap-[8px] items-start min-w-px relative w-full sm:w-auto"
                  data-node-id="353:11088"
                  data-name="Information field"
                >
                  <p
                    className="font-['Inter'] font-normal leading-[18px] relative shrink-0 text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
                    data-node-id="353:11089"
                  >
                    National ID
                  </p>
                  <p
                    className="font-['Inter'] font-semibold leading-[21px] relative shrink-0 text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
                    data-node-id="353:11090"
                  >
                    {doctorNationalId}
                  </p>
                </div>
              </div>

              {/* Address row 3 matching Figma Node 353:11091 */}
              <div
                className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start not-italic relative shrink-0 w-full"
                data-node-id="353:11091"
                data-name="Information field"
              >
                <p
                  className="font-['Inter'] font-normal leading-[18px] relative shrink-0 text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
                  data-node-id="353:11092"
                >
                  Address
                </p>
                <p
                  className="font-['Inter'] font-semibold leading-[21px] relative shrink-0 text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
                  data-node-id="353:11093"
                >
                  {clinicAddress}
                </p>
              </div>
            </div>

            {/* Card 2: Contact Information matching Figma Node 353:11094 */}
            <div
              className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] border-solid content-stretch flex flex-1 flex-col gap-[24px] items-start min-w-px p-[24px] relative rounded-[8px] self-stretch shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] w-full"
              data-node-id="353:11094"
              data-name="Contact Information"
            >
              <div
                className="border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] border-b border-solid content-stretch flex items-center justify-between pb-[16px] relative shrink-0 w-full"
                data-node-id="353:11095"
                data-name="Card heading"
              >
                <div
                  className="content-stretch flex gap-[12px] items-center relative shrink-0"
                  data-node-id="353:11096"
                  data-name="Section identity"
                >
                  <div
                    className="bg-[#f1f3ff] dark:bg-[#2b2b2b] content-stretch flex items-center justify-center relative rounded-[8px] shrink-0 size-[36px]"
                    data-node-id="353:11097"
                    data-name="Section symbol"
                  >
                    <div className="relative shrink-0 size-[19px]" data-node-id="353:11098" data-name="phone">
                      <Image alt="" className="absolute block inset-0 max-w-none size-full" src={imgPhone} width={19} height={19} />
                    </div>
                  </div>
                  <h2
                    className="[word-break:break-word] font-['Inter'] font-bold leading-[26px] not-italic relative shrink-0 text-[20px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap"
                    data-node-id="353:11100"
                  >
                    Contact Information
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => openSectionModal("contact")}
                  className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] border-solid content-stretch flex gap-[8px] items-center px-[16px] py-[9px] relative rounded-[8px] shrink-0 hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
                  data-node-id="353:11101"
                  data-name="Action"
                >
                  <div className="relative shrink-0 size-[14px]" data-node-id="353:11102" data-name="pencil">
                    <Image alt="" className="absolute block inset-0 max-w-none size-full" src={imgPencil} width={14} height={14} />
                  </div>
                  <span
                    className="[word-break:break-word] font-['Inter'] font-bold leading-[18px] not-italic relative shrink-0 text-[13px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap"
                    data-node-id="353:11104"
                  >
                    {t("Edit")}
                  </span>
                </button>
              </div>

              {/* Phone number matching Figma Node 353:11105 */}
              <div
                className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start not-italic relative shrink-0 w-full"
                data-node-id="353:11105"
                data-name="Information field"
              >
                <p
                  className="font-['Inter'] font-normal leading-[18px] relative shrink-0 text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
                  data-node-id="353:11106"
                >
                  {t("Phone Number")}
                </p>
                <p
                  className="font-['Inter'] font-semibold leading-[21px] relative shrink-0 text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
                  data-node-id="353:11107"
                >
                  {doctorPhone}
                </p>
              </div>

              {/* Email matching Figma Node 353:11108 */}
              <div
                className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start not-italic relative shrink-0 w-full"
                data-node-id="353:11108"
                data-name="Information field"
              >
                <p
                  className="font-['Inter'] font-normal leading-[18px] relative shrink-0 text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
                  data-node-id="353:11109"
                >
                  Professional Email Address
                </p>
                <p
                  className="font-['Inter'] font-semibold leading-[21px] relative shrink-0 text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
                  data-node-id="353:11110"
                >
                  {doctorEmail}
                </p>
              </div>

              {/* Privacy note matching Figma Node 353:11111 */}
              <div
                className="border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] border-solid border-t content-stretch flex gap-[8px] items-start pt-[16px] relative shrink-0 w-full"
                data-node-id="353:11111"
                data-name="Privacy note"
              >
                <div className="h-[16px] relative shrink-0 w-[14px]" data-node-id="353:11112" data-name="lock-keyhole">
                  <Image alt="" className="absolute block inset-0 max-w-none size-full" src={imgLockKeyhole} width={14} height={16} />
                </div>
                <p
                  className="[word-break:break-word] flex-1 font-['Inter'] font-normal leading-[18px] min-w-px not-italic relative text-[12px] text-[#41474f] dark:text-[#bacfd7]"
                  data-node-id="353:11114"
                >
                  Your contact details are kept private and secure.
                </p>
              </div>
            </div>
          </div>

          {/* Card 3: Professional Information matching Figma Node 353:11115 */}
          <div
            className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] border-solid content-stretch flex flex-col gap-[24px] items-start p-[24px] relative rounded-[8px] shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] shrink-0 w-full"
            data-node-id="353:11115"
            data-name="Professional Information"
          >
            <div
              className="border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] border-b border-solid content-stretch flex items-center justify-between pb-[16px] relative shrink-0 w-full"
              data-node-id="353:11116"
              data-name="Card heading"
            >
              <div
                className="content-stretch flex gap-[12px] items-center relative shrink-0"
                data-node-id="353:11117"
                data-name="Section identity"
              >
                <div
                  className="bg-[#f1f3ff] dark:bg-[#2b2b2b] content-stretch flex items-center justify-center relative rounded-[8px] shrink-0 size-[36px]"
                  data-node-id="353:11118"
                  data-name="Section symbol"
                >
                  <div className="relative shrink-0 size-[19px]" data-node-id="353:11119" data-name="stethoscope">
                    <Image alt="" className="absolute block inset-0 max-w-none size-full" src={imgStethoscope} width={19} height={19} />
                  </div>
                </div>
                <h2
                  className="[word-break:break-word] font-['Inter'] font-bold leading-[26px] not-italic relative shrink-0 text-[20px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap"
                  data-node-id="353:11121"
                >
                  Professional Information
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openSectionModal("professional")}
                className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] border-solid content-stretch flex gap-[8px] items-center px-[16px] py-[9px] relative rounded-[8px] shrink-0 hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
                data-node-id="353:11122"
                data-name="Action"
              >
                <div className="relative shrink-0 size-[14px]" data-node-id="353:11123" data-name="pencil">
                  <Image alt="" className="absolute block inset-0 max-w-none size-full" src={imgPencil1} width={14} height={14} />
                </div>
                <span
                  className="[word-break:break-word] font-['Inter'] font-bold leading-[18px] not-italic relative shrink-0 text-[13px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap"
                  data-node-id="353:11125"
                >
                  {t("Edit")}
                </span>
              </button>
            </div>

            {/* Row 1 matching Figma Node 353:11126 */}
            <div
              className="[word-break:break-word] content-stretch flex flex-col sm:flex-row gap-[16px] sm:gap-[32px] items-start not-italic relative shrink-0 w-full"
              data-node-id="353:11126"
              data-name="Professional details"
            >
              <div
                className="content-stretch flex flex-1 flex-col gap-[8px] items-start min-w-px relative w-full sm:w-auto"
                data-node-id="353:11127"
                data-name="Information field"
              >
                <p
                  className="font-['Inter'] font-normal leading-[18px] relative shrink-0 text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
                  data-node-id="353:11128"
                >
                  Medical Specialty
                </p>
                <p
                  className="font-['Inter'] font-semibold leading-[21px] relative shrink-0 text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
                  data-node-id="353:11129"
                >
                  {doctorSpecialty}
                </p>
              </div>
              <div
                className="content-stretch flex flex-1 flex-col gap-[8px] items-start min-w-px relative w-full sm:w-auto"
                data-node-id="353:11130"
                data-name="Information field"
              >
                <p
                  className="font-['Inter'] font-normal leading-[18px] relative shrink-0 text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
                  data-node-id="353:11131"
                >
                  Professional Title
                </p>
                <p
                  className="font-['Inter'] font-semibold leading-[21px] relative shrink-0 text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
                  data-node-id="353:11132"
                >
                  {professionalTitle}
                </p>
              </div>
            </div>

            {/* Row 2 matching Figma Node 353:11133 */}
            <div
              className="[word-break:break-word] content-stretch flex flex-col sm:flex-row gap-[16px] sm:gap-[32px] items-start not-italic relative shrink-0 w-full"
              data-node-id="353:11133"
              data-name="Professional details"
            >
              <div
                className="content-stretch flex flex-1 flex-col gap-[8px] items-start min-w-px relative w-full sm:w-auto"
                data-node-id="353:11134"
                data-name="Information field"
              >
                <p
                  className="font-['Inter'] font-normal leading-[18px] relative shrink-0 text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
                  data-node-id="353:11135"
                >
                  Medical License Number
                </p>
                <p
                  className="font-['Inter'] font-semibold leading-[21px] relative shrink-0 text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
                  data-node-id="353:11136"
                >
                  {licenseNumber}
                </p>
              </div>
              <div
                className="content-stretch flex flex-1 flex-col gap-[8px] items-start min-w-px relative w-full sm:w-auto"
                data-node-id="353:11137"
                data-name="Information field"
              >
                <p
                  className="font-['Inter'] font-normal leading-[18px] relative shrink-0 text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
                  data-node-id="353:11138"
                >
                  Professional ID
                </p>
                <p
                  className="font-['Inter'] font-semibold leading-[21px] relative shrink-0 text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
                  data-node-id="353:11139"
                >
                  {professionalIdNumber}
                </p>
              </div>
            </div>

            {/* Row 3 matching Figma Node 353:11140 */}
            <div
              className="[word-break:break-word] content-stretch flex flex-col sm:flex-row gap-[16px] sm:gap-[32px] items-start not-italic relative shrink-0 w-full"
              data-node-id="353:11140"
              data-name="Professional details"
            >
              <div
                className="content-stretch flex flex-1 flex-col gap-[8px] items-start min-w-px relative w-full sm:w-auto"
                data-node-id="353:11141"
                data-name="Information field"
              >
                <p
                  className="font-['Inter'] font-normal leading-[18px] relative shrink-0 text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
                  data-node-id="353:11142"
                >
                  Hospital or Clinic Affiliation
                </p>
                <p
                  className="font-['Inter'] font-semibold leading-[21px] relative shrink-0 text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
                  data-node-id="353:11143"
                >
                  {hospitalAffiliation}
                </p>
              </div>
              <div
                className="content-stretch flex flex-1 flex-col gap-[8px] items-start min-w-px relative w-full sm:w-auto"
                data-node-id="353:11144"
                data-name="Information field"
              >
                <p
                  className="font-['Inter'] font-normal leading-[18px] relative shrink-0 text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
                  data-node-id="353:11145"
                >
                  Verification Status
                </p>
                <p
                  className="font-['Inter'] font-semibold leading-[21px] relative shrink-0 text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
                  data-node-id="353:11146"
                >
                  {t("Pending Review")}
                </p>
              </div>
            </div>
          </div>

          {/* Card 4: Professional Documents matching Figma Node 423:5341 */}
          <div
            className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] border-solid content-stretch flex flex-col gap-[24px] items-start p-[24px] relative rounded-[8px] shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] shrink-0 w-full"
            data-node-id="423:5341"
            data-name="Professional Documents"
          >
            <div
              className="border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] border-b border-solid content-stretch flex flex-col md:flex-row gap-4 items-start md:items-center justify-between pb-[20px] relative shrink-0 w-full"
              data-node-id="353:11148"
              data-name="Card heading"
            >
              <div
                className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0"
                data-node-id="353:11149"
                data-name="Introduction"
              >
                <div
                  className="content-stretch flex gap-[12px] items-center relative shrink-0"
                  data-node-id="353:11150"
                  data-name="Section identity"
                >
                  <div
                    className="bg-[#f1f3ff] dark:bg-[#2b2b2b] content-stretch flex items-center justify-center relative rounded-[8px] shrink-0 size-[36px]"
                    data-node-id="353:11151"
                    data-name="Section symbol"
                  >
                    <div className="relative shrink-0 size-[19px]" data-node-id="353:11152" data-name="file-text">
                      <Image alt="" className="absolute block inset-0 max-w-none size-full" src={imgFileText} width={19} height={19} />
                    </div>
                  </div>
                  <h2
                    className="[word-break:break-word] font-['Inter'] font-bold leading-[26px] not-italic relative shrink-0 text-[20px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap"
                    data-node-id="353:11154"
                  >
                    Professional Documents
                  </h2>
                </div>
                <p
                  className="[word-break:break-word] font-['Inter'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[#41474f] dark:text-[#bacfd7]"
                  data-node-id="353:11155"
                >
                  Upload and verify your medical license, professional ID, and supporting documents for Pulse ID practitioner verification.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openUploadModal("new")}
                className="bg-[#078bde] hover:bg-[#0079c3] border border-[#078bde] border-solid content-stretch flex gap-[8px] items-center px-[16px] py-[9px] relative rounded-[8px] shrink-0 cursor-pointer transition-colors shadow-xs active:scale-[0.99]"
                data-node-id="353:11156"
                data-name="Action"
              >
                <div className="relative shrink-0 size-[14px]" data-node-id="353:11157" data-name="plus">
                  <Image alt="" className="absolute block inset-0 max-w-none size-full" src={imgPlus} width={14} height={14} />
                </div>
                <span
                  className="[word-break:break-word] font-['Inter'] font-bold leading-[18px] not-italic relative shrink-0 text-[13px] text-white whitespace-nowrap"
                  data-node-id="353:11159"
                >
                  Upload Document
                </span>
              </button>
            </div>

            {/* Document list matching Figma Node 423:5341 */}
            <div
              className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full"
              data-node-id="353:11160"
              data-name="Document list"
            >
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-[#eff5ff] dark:bg-[#2b2b2b] border border-[#d0deff] dark:border-[#292b2f] border-solid content-stretch flex flex-col sm:flex-row gap-[16px] items-start sm:items-center justify-between p-[16px] relative rounded-[8px] shrink-0 w-full"
                  data-name="Document row"
                >
                  <div
                    className="[word-break:break-word] content-stretch flex flex-1 flex-col gap-[6px] items-start min-w-px not-italic relative"
                    data-name="Document details"
                  >
                    <p className="font-['Inter'] font-semibold leading-[21px] relative shrink-0 text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full">
                      {doc.title}
                    </p>
                    <p className="font-['Inter'] font-normal leading-[18px] relative shrink-0 text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full">
                      {doc.subtitle}
                    </p>
                  </div>
                  <div className="content-stretch flex flex-wrap gap-[8px] items-center relative shrink-0" data-name="Document actions">
                    <button
                      type="button"
                      onClick={() => openUploadModal("update", doc)}
                      className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] border-solid content-stretch flex gap-[8px] items-center px-[16px] py-[9px] relative rounded-[8px] shrink-0 hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
                      data-name="Action"
                    >
                      <div className="relative shrink-0 size-[14px]">
                        <Image alt="" className="absolute block inset-0 max-w-none size-full" src={imgPencil2} width={14} height={14} />
                      </div>
                      <span className="[word-break:break-word] font-['Inter'] font-bold leading-[18px] not-italic relative shrink-0 text-[13px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap">
                        Update
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewingDoc(doc)}
                      className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] border-solid content-stretch flex items-center px-[16px] py-[9px] relative rounded-[8px] shrink-0 hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
                      data-name="Action"
                    >
                      <span className="[word-break:break-word] font-['Inter'] font-bold leading-[18px] not-italic relative shrink-0 text-[13px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap">
                        View
                      </span>
                    </button>
                    <div
                      className={
                        doc.pillTone === "sky"
                          ? "bg-[rgba(142,191,222,0.2)] dark:bg-[#078bde]/15 border border-[rgba(142,191,222,0.2)] border-solid content-stretch flex items-start px-[12px] py-[6px] relative rounded-[9999px] shrink-0"
                          : "bg-[rgba(68,239,99,0.1)] border border-[rgba(68,239,99,0.1)] border-solid content-stretch flex items-start px-[12px] py-[6px] relative rounded-[9999px] shrink-0"
                      }
                      data-name="Verification status"
                    >
                      <span
                        className={
                          doc.pillTone === "sky"
                            ? "[word-break:break-word] font-['Inter'] font-bold leading-[normal] not-italic relative shrink-0 text-[#078bde] dark:text-[#34d8e1] text-[12px] whitespace-nowrap"
                            : "[word-break:break-word] font-['Inter'] font-bold leading-[normal] not-italic relative shrink-0 text-[#074e94] dark:text-[#7cc1f3] text-[12px] whitespace-nowrap"
                        }
                      >
                        {doc.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Card 5: Account Settings matching Figma Node 353:11200 */}
          <div
            className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] border-solid content-stretch flex flex-col gap-[24px] items-start p-[24px] relative rounded-[8px] shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] shrink-0 w-full"
            data-node-id="353:11200"
            data-name="Account Settings"
          >
            <div
              className="border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] border-b border-solid content-stretch flex items-center justify-between pb-[16px] relative shrink-0 w-full"
              data-node-id="353:11201"
              data-name="Card heading"
            >
              <div
                className="content-stretch flex gap-[12px] items-center relative shrink-0"
                data-node-id="353:11202"
                data-name="Section identity"
              >
                <div
                  className="bg-[#f1f3ff] dark:bg-[#2b2b2b] content-stretch flex items-center justify-center relative rounded-[8px] shrink-0 size-[36px]"
                  data-node-id="353:11203"
                  data-name="Section symbol"
                >
                  <div className="relative shrink-0 size-[19px]" data-node-id="353:11204" data-name="settings">
                    <Image alt="" className="absolute block inset-0 max-w-none size-full" src={imgSettings} width={19} height={19} />
                  </div>
                </div>
                <h2
                  className="[word-break:break-word] font-['Inter'] font-bold leading-[26px] not-italic relative shrink-0 text-[20px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap"
                  data-node-id="353:11206"
                >
                  Account Settings
                </h2>
              </div>
            </div>

            {/* Danger zone matching Figma Node 353:11207 */}
            <div
              className="bg-[#fef2f2] dark:bg-rose-950/60 border border-[#fecaca] dark:border-rose-800/60 border-solid content-stretch flex flex-col gap-[16px] items-start p-[20px] relative rounded-[12px] shrink-0 w-full"
              data-node-id="353:11207"
              data-name="Danger zone"
            >
              <div
                className="content-stretch flex gap-[12px] items-center relative shrink-0 w-full"
                data-node-id="353:11208"
                data-name="Danger header"
              >
                <div
                  className="bg-[#fee2e2] dark:bg-rose-950/60 content-stretch flex items-center justify-center relative rounded-[12px] shrink-0 size-[40px]"
                  data-node-id="353:11209"
                  data-name="Alert icon"
                >
                  <div className="relative shrink-0 size-[20px]" data-node-id="353:11210" data-name="alert-triangle">
                    <Image alt="" className="absolute block inset-0 max-w-none size-full" src={imgAlertTriangle} width={20} height={20} />
                  </div>
                </div>
                <div
                  className="[word-break:break-word] content-stretch flex flex-1 flex-col gap-[4px] items-start min-w-px not-italic relative"
                  data-node-id="353:11212"
                  data-name="Danger copy"
                >
                  <p
                    className="font-['Inter'] font-bold leading-[22px] relative shrink-0 text-[#991b1b] dark:text-rose-300 text-[16px] w-full"
                    data-node-id="353:11213"
                  >
                    Delete Account
                  </p>
                  <p
                    className="font-['Inter'] font-normal leading-[20px] relative shrink-0 text-[#b91c1c] dark:text-rose-300 text-[14px] w-full"
                    data-node-id="353:11214"
                  >
                    Deleting your account is permanent and will remove your profile, verification history, and access to Pulse ID.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(true)}
                className="bg-[#dc2626] hover:bg-[#b91c1c] content-stretch flex items-center justify-center px-[20px] py-[10px] relative rounded-[8px] shrink-0 cursor-pointer transition-colors shadow-xs active:scale-[0.99]"
                data-node-id="353:11215"
                data-name="Delete button"
              >
                <span
                  className="[word-break:break-word] font-['Inter'] font-bold leading-[20px] not-italic relative shrink-0 text-[14px] text-white whitespace-nowrap"
                  data-node-id="353:11216"
                >
                  Delete Account
                </span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Edit Section Modal (Personal / Contact / Professional) */}
      {editSection && (
        <div className="fixed inset-0 z-50 bg-[#8d99ad]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#3f4042] border border-[#e2e7ef] dark:border-[#292b2f] rounded-[12px] shadow-2xl w-full max-w-[540px] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#e9effd] dark:border-[#292b2f] bg-[#F8FAFD] dark:bg-[#2b2b2b]">
              <div className="flex items-center gap-2.5">
                <span className="size-8 rounded-lg bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#078BDE] dark:text-[#34d8e1] flex items-center justify-center">
                  <Pencil className="size-4" />
                </span>
                <div>
                  <h3 className="text-[16px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                    {editSection === "personal"
                      ? "Edit Personal Information"
                      : editSection === "contact"
                      ? "Edit Contact Information"
                      : "Edit Professional Information"}
                  </h3>
                  <p className="text-xs text-[#41474F] dark:text-[#bacfd7]">Changes update your verified practitioner profile immediately.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditSection(null)}
                className="p-1.5 rounded-lg text-slate-400 dark:text-[#8b8b8b] hover:text-slate-700 dark:hover:text-[#fbfeff] hover:bg-slate-100 dark:hover:bg-[#2b2b2b] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="size-4" />
              </button>
            </div>

            {editSection === "personal" && (
              <form onSubmit={handleSavePersonal} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">{t("Full Name")}</label>
                  <input
                    type="text"
                    required
                    value={draftPersonal.fullName}
                    onChange={(e) => setDraftPersonal({ ...draftPersonal, fullName: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">Date of Birth</label>
                    <input
                      type="text"
                      value={draftPersonal.dateOfBirth}
                      onChange={(e) => setDraftPersonal({ ...draftPersonal, dateOfBirth: e.target.value })}
                      className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">Gender</label>
                    <select
                      value={draftPersonal.gender}
                      onChange={(e) => setDraftPersonal({ ...draftPersonal, gender: e.target.value })}
                      className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE] bg-white dark:bg-[#2b2b2b]"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">National ID</label>
                  <input
                    type="text"
                    value={draftPersonal.nationalId}
                    onChange={(e) => setDraftPersonal({ ...draftPersonal, nationalId: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">Clinic Address</label>
                  <input
                    type="text"
                    value={draftPersonal.clinicAddress}
                    onChange={(e) => setDraftPersonal({ ...draftPersonal, clinicAddress: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2 border-t border-[#e9effd] dark:border-[#292b2f]">
                  <button
                    type="button"
                    onClick={() => setEditSection(null)}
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
              <form onSubmit={handleSaveContact} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={draftContact.phone}
                    onChange={(e) => setDraftContact({ ...draftContact, phone: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">Professional Email Address</label>
                  <input
                    type="email"
                    required
                    value={draftContact.email}
                    onChange={(e) => setDraftContact({ ...draftContact, email: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2 border-t border-[#e9effd] dark:border-[#292b2f]">
                  <button
                    type="button"
                    onClick={() => setEditSection(null)}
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
              <form onSubmit={handleSaveProfessional} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">Medical Specialty</label>
                    <input
                      type="text"
                      required
                      value={draftProfessional.specialty}
                      onChange={(e) => setDraftProfessional({ ...draftProfessional, specialty: e.target.value })}
                      className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">Professional Title</label>
                    <input
                      type="text"
                      value={draftProfessional.professionalTitle}
                      onChange={(e) => setDraftProfessional({ ...draftProfessional, professionalTitle: e.target.value })}
                      className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">Medical License Number</label>
                    <input
                      type="text"
                      value={draftProfessional.licenseNumber}
                      onChange={(e) => setDraftProfessional({ ...draftProfessional, licenseNumber: e.target.value })}
                      placeholder="e.g. EMS-884201"
                      className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">Professional ID</label>
                    <input
                      type="text"
                      value={draftProfessional.professionalIdNumber}
                      onChange={(e) => setDraftProfessional({ ...draftProfessional, professionalIdNumber: e.target.value })}
                      placeholder="e.g. PID-DOC-8842"
                      className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">Hospital or Clinic Affiliation</label>
                  <input
                    type="text"
                    value={draftProfessional.hospitalAffiliation}
                    onChange={(e) => setDraftProfessional({ ...draftProfessional, hospitalAffiliation: e.target.value })}
                    placeholder="e.g. Cairo Heart & Vascular Institute"
                    className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2 border-t border-[#e9effd] dark:border-[#292b2f]">
                  <button
                    type="button"
                    onClick={() => setEditSection(null)}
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

      {/* Upload / Update Verification Document Modal */}
      {docUploadModal && (
        <div className="fixed inset-0 z-50 bg-[#8d99ad]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#3f4042] border border-[#e2e7ef] dark:border-[#292b2f] rounded-[12px] shadow-2xl w-full max-w-[540px] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#e9effd] dark:border-[#292b2f] bg-[#F8FAFD] dark:bg-[#2b2b2b]">
              <div className="flex items-center gap-2.5">
                <span className="size-8 rounded-lg bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#078BDE] dark:text-[#34d8e1] flex items-center justify-center">
                  {docUploadModal.mode === "new" ? <Plus className="size-4" /> : <Upload className="size-4" />}
                </span>
                <div>
                  <h3 className="text-[16px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                    {docUploadModal.mode === "new" ? "Upload Verification Document" : `Update ${docForm.title}`}
                  </h3>
                  <p className="text-xs text-[#41474F] dark:text-[#bacfd7]">Supported formats: PDF, PNG, JPG up to 10 MB.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDocUploadModal(null)}
                className="p-1.5 rounded-lg text-slate-400 dark:text-[#8b8b8b] hover:text-slate-700 dark:hover:text-[#fbfeff] hover:bg-slate-100 dark:hover:bg-[#2b2b2b] cursor-pointer"
                aria-label="Close document upload modal"
              >
                <X className="size-4" />
              </button>
            </div>
            <form onSubmit={handleSaveDocument} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">Document Category / Title</label>
                <input
                  type="text"
                  required
                  value={docForm.title}
                  onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">Reference / License Code</label>
                  <input
                    type="text"
                    value={docForm.referenceCode}
                    onChange={(e) => setDocForm({ ...docForm, referenceCode: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">Select File</label>
                  <label className="flex items-center justify-between h-10 px-3 rounded-lg border border-dashed border-[#078BDE] bg-[#EFF8FE]/60 text-xs font-semibold text-[#02307D] dark:text-[#7cc1f3] cursor-pointer hover:bg-[#EFF8FE] dark:hover:bg-[#078bde]/20">
                    <span className="truncate">{docForm.fileName || "Choose PDF or Image..."}</span>
                    <Upload className="size-3.5 shrink-0 ms-2 text-[#078BDE] dark:text-[#34d8e1]" />
                    <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={handleFilePick} className="hidden" />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1.5">Verification Notes</label>
                <textarea
                  rows={2}
                  value={docForm.notes}
                  onChange={(e) => setDocForm({ ...docForm, notes: e.target.value })}
                  placeholder="Optional details for the PulseID clinical credentialing team..."
                  className="w-full p-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE] resize-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2 border-t border-[#e9effd] dark:border-[#292b2f]">
                <button
                  type="button"
                  onClick={() => setDocUploadModal(null)}
                  className="px-4 h-10 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] text-sm font-semibold text-[#02307D] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 h-10 rounded-lg bg-[#078BDE] hover:bg-[#0079C3] text-sm font-bold text-white cursor-pointer flex items-center gap-2"
                >
                  <CheckCircle2 className="size-4" />
                  {docUploadModal.mode === "new" ? "Submit Document" : "Save Updated File"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Verification Document Modal */}
      {viewingDoc && (
        <div className="fixed inset-0 z-50 bg-[#8d99ad]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#3f4042] border border-[#e2e7ef] dark:border-[#292b2f] rounded-[12px] shadow-2xl w-full max-w-[600px] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#e9effd] dark:border-[#292b2f] bg-[#02307D] text-white">
              <div className="flex items-center gap-3">
                <span className="size-9 rounded-lg bg-white/15 flex items-center justify-center">
                  <Eye className="size-4" />
                </span>
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-bold text-sky-200">Practitioner Credential Record</p>
                  <h3 className="text-[17px] font-bold">{viewingDoc.title}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingDoc(null)}
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Close document preview"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F8FAFD] dark:bg-[#2b2b2b] border border-[#E2E7EF] dark:border-[#292b2f] rounded-xl p-4">
                <div>
                  <p className="text-[11px] uppercase font-semibold text-slate-400 dark:text-[#8b8b8b]">Status</p>
                  <p className="text-xs font-bold text-[#074E94] dark:text-[#7cc1f3] mt-0.5">{viewingDoc.status}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase font-semibold text-slate-400 dark:text-[#8b8b8b]">Reference</p>
                  <p className="text-xs font-semibold text-[#01091E] dark:text-[#fbfeff] mt-0.5">{viewingDoc.referenceCode}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase font-semibold text-slate-400 dark:text-[#8b8b8b]">Uploaded</p>
                  <p className="text-xs font-semibold text-[#01091E] dark:text-[#fbfeff] mt-0.5">{viewingDoc.uploadedAt}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase font-semibold text-slate-400 dark:text-[#8b8b8b]">File Size</p>
                  <p className="text-xs font-semibold text-[#01091E] dark:text-[#fbfeff] mt-0.5">{viewingDoc.fileSize || "1.2 MB"}</p>
                </div>
              </div>

              <div className="rounded-xl border border-[#D0DEFF] dark:border-[#292b2f] bg-[#EFF8FE]/50 p-5 flex flex-col items-center justify-center text-center min-h-[190px]">
                {viewingDoc.fileUrl && /\.(png|jpe?g|webp)$/i.test(viewingDoc.fileName) ? (
                  <img
                    src={viewingDoc.fileUrl}
                    alt={viewingDoc.title}
                    className="max-h-56 rounded-lg border border-slate-200 dark:border-[#292b2f] object-contain"
                  />
                ) : (
                  <>
                    <div className="size-12 rounded-xl bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] text-[#078BDE] dark:text-[#34d8e1] flex items-center justify-center mb-3 shadow-xs">
                      <FileText className="size-6" />
                    </div>
                    <p className="text-sm font-bold text-[#01091E] dark:text-[#fbfeff]">{viewingDoc.fileName}</p>
                    <p className="text-xs text-[#41474F] dark:text-[#bacfd7] max-w-md mt-1.5 leading-relaxed">
                      {viewingDoc.notes || "Verified PulseID credential container submitted for regulatory inspection."}
                    </p>
                    <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#02307D] dark:text-[#7cc1f3] bg-white dark:bg-[#3f4042] px-3 py-1 rounded-full border border-[#D0DEFF] dark:border-[#292b2f]">
                      <ShieldCheck className="size-3.5 text-[#078BDE] dark:text-[#34d8e1]" />
                      SHA-256 Encrypted Archive
                    </div>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#e9effd] dark:border-[#292b2f]">
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingDoc;
                    setViewingDoc(null);
                    openUploadModal("update", target);
                  }}
                  className="px-4 h-10 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] text-sm font-semibold text-[#02307D] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] cursor-pointer flex items-center gap-2"
                >
                  <Pencil className="size-3.5" />
                  Replace Document
                </button>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const summaryText = `PulseID Credential Record\nDoctor: ${doctorFullName}\nDocument: ${viewingDoc.title}\nReference: ${viewingDoc.referenceCode}\nFile: ${viewingDoc.fileName}\nStatus: ${viewingDoc.status}\nUploaded: ${viewingDoc.uploadedAt}`;
                      const blob = new Blob([summaryText], { type: "text/plain;charset=utf-8" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = viewingDoc.fileUrl || url;
                      a.download = viewingDoc.fileName || "credential-record.txt";
                      a.click();
                      showToast(`Downloaded "${viewingDoc.fileName}".`);
                    }}
                    className="px-4 h-10 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] text-sm font-semibold text-[#02307D] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] cursor-pointer flex items-center gap-2"
                  >
                    <Download className="size-3.5" />
                    Download Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewingDoc(null)}
                    className="px-5 h-10 rounded-lg bg-[#078BDE] hover:bg-[#0079C3] text-sm font-bold text-white cursor-pointer"
                  >
                    Close Preview
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Delete Account Confirmation Modal matching Figma Node 353:11290 */}
      {deleteModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#8d99ad]/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          data-node-id="423:5484"
          data-name="Delete account confirmation"
        >
          <div
            className="bg-white dark:bg-[#3f4042] border border-[#e2e7ef] dark:border-[#292b2f] border-solid content-stretch flex flex-col items-start overflow-clip relative rounded-[8px] shadow-[0px_20px_56px_-12px_rgba(1,9,30,0.2)] shrink-0 w-full max-w-[536px] animate-in zoom-in-95 duration-200"
            data-node-id="423:5485"
            data-name="Confirmation dialog"
          >
            <div
              className="content-stretch flex flex-col gap-[24px] items-start p-[32px] relative shrink-0 w-full"
              data-node-id="423:5486"
              data-name="Confirmation content"
            >
              <div
                className="bg-[#fee2e2] dark:bg-rose-950/60 content-stretch flex items-center justify-center relative rounded-[12px] shrink-0 size-[48px]"
                data-node-id="423:5487"
                data-name="Danger symbol"
              >
                <div className="relative shrink-0 size-[24px]" data-node-id="423:5488" data-name="trash-2">
                  <Image alt="" className="absolute block inset-0 max-w-none size-full" src={imgTrash2} width={24} height={24} />
                </div>
              </div>
              <div
                className="[word-break:break-word] content-stretch flex flex-col gap-[16px] items-start not-italic relative shrink-0 w-full"
                data-node-id="423:5490"
                data-name="Deletion warning"
              >
                <h3
                  className="font-['Inter'] font-bold leading-[32px] relative shrink-0 text-[24px] text-[#01091e] dark:text-[#fbfeff] tracking-[-0.4px] w-full"
                  data-node-id="423:5491"
                >
                  Permanently delete your doctor account?
                </h3>
                <p
                  className="font-['Inter'] font-normal leading-[24px] relative shrink-0 text-[15px] text-[#41474f] dark:text-[#bacfd7] w-full"
                  data-node-id="423:5492"
                >
                  Deleting your account will remove your profile, verification history, and access to Pulse ID.
                </p>
                <p
                  className="font-['Inter'] font-semibold leading-[20px] relative shrink-0 text-[#b91c1c] dark:text-rose-300 text-[14px] w-full"
                  data-node-id="423:5493"
                >
                  This action is permanent and cannot be undone.
                </p>
              </div>
            </div>
            <div
              className="border-[#e9effd] dark:border-[#292b2f] border-solid border-t content-stretch flex gap-[12px] items-center justify-end px-[32px] py-[24px] relative shrink-0 w-full bg-slate-50/50 dark:bg-[#2b2b2b]/80"
              data-node-id="423:5494"
              data-name="Confirmation actions"
            >
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] border-solid content-stretch flex h-[44px] items-center justify-center px-[24px] relative rounded-[8px] shrink-0 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors"
                data-node-id="423:5495"
                data-name="Cancel button"
              >
                <span
                  className="[word-break:break-word] font-['Inter'] font-semibold leading-[20px] not-italic relative shrink-0 text-[#02307d] dark:text-[#7cc1f3] text-[14px] whitespace-nowrap"
                  data-node-id="423:5496"
                >
                  Cancel
                </span>
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="bg-[#dc2626] hover:bg-[#b91c1c] content-stretch flex h-[44px] items-center justify-center px-[24px] relative rounded-[8px] shrink-0 cursor-pointer transition-colors shadow-xs active:scale-[0.99]"
                data-node-id="423:5497"
                data-name="Confirm delete button"
              >
                <span
                  className="[word-break:break-word] font-['Inter'] font-bold leading-[20px] not-italic relative shrink-0 text-white text-[14px] whitespace-nowrap"
                  data-node-id="423:5498"
                >
                  Confirm Delete
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Unified Website Footer matching Figma Node 353:11217 / 353:10951 */}
      <DoctorFooter />
    </div>
  );
}
