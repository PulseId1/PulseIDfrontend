export type AccessPermissionMode = "View" | "Edit";

export type AccessRequestStatus = "pending" | "approved" | "rejected";

export interface DoctorPatientResult {
  id: string;
  name: string;
  pulseId: string;
  nationalId: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  statusText: string;
  statusBg: string;
  statusTextColor: string;
  age: string;
  sex: string;
  location: string;
  hasAccess: boolean;
  isPending?: boolean;
  bloodType: string;
  conditions: string[];
  allergies: string[];
  medications: string[];
  vitals: { bp: string; hr: string; glucose: string };
  emergencyContact: { name: string; relation: string; phone: string };
}

export interface DoctorAccessRequestItem {
  id: string;
  patientName: string;
  patientPulseId: string;
  patientAge: string;
  patientSex: string;
  avatarType: "image" | "initials";
  avatarImage?: string;
  initials?: string;
  avatarBg?: string;
  avatarTextColor?: string;
  status: AccessRequestStatus;
  statusText: string;
  permission: AccessPermissionMode;
  categories: string;
  requestedDate: string;
  decisionNote: string;
  reason: string;
}

export interface DoctorRecentPatientItem {
  id: string;
  name: string;
  nationalId: string;
  status: string;
  badgeBg: string;
  badgeText: string;
  time: string;
  description: string;
  phone?: string;
  iconUrl: string;
}
