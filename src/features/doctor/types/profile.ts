export type DoctorDocumentType =
  | "Medical License"
  | "Professional ID"
  | "Verification Documents";

export interface DoctorAttachmentItem {
  id: string;
  name: string;
  kind: "image" | "pdf" | "file";
  size?: string;
  url?: string;
  uploadedAt?: string;
}

export interface DoctorDocumentItem {
  id: string;
  documentType: DoctorDocumentType;
  title: string;
  subtitle: string;
  uploadedAt: string;
  fileName: string;
  fileSize?: string;
  fileUrl?: string;
  status: "Unverified" | "Pending Review" | "Verified";
  pillTone: "mint" | "sky";
  referenceCode: string;
  issuingAuthority?: string;
  issueDate?: string;
  expiryDate?: string;
  fullName?: string;
  notes?: string;
  attachments: DoctorAttachmentItem[];
}

export type DoctorEditSection = "personal" | "contact" | "professional" | null;

export interface DoctorDraftPersonal {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  nationalId: string;
  clinicAddress: string;
}

export interface DoctorDraftContact {
  phone: string;
  email: string;
}

export interface DoctorDraftProfessional {
  specialty: string;
  professionalTitle: string;
  licenseNumber: string;
  professionalIdNumber: string;
  hospitalAffiliation: string;
}

export interface DoctorDocFormState {
  documentType: DoctorDocumentType;
  title: string;
  referenceCode: string;
  issuingAuthority: string;
  issueDate: string;
  expiryDate: string;
  notes: string;
  attachments: DoctorAttachmentItem[];
  validationError: string | null;
}

export interface DoctorAvatarFeedback {
  tone: "success" | "info" | "error";
  text: string;
}
