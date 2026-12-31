/**
 * PulseID Backend DTOs & Domain Types
 * Source of Truth: Clincs Plus API V1 OpenAPI Specification
 * Base URL: https://pulseid-api-566271518532.europe-west1.run.app/swagger/v1/swagger.json
 */

// ============================================================================
// 1. BACKEND DTOs (Strictly aligned with OpenAPI schemas)
// ============================================================================

/**
 * LoginParamterDTO (Note: backend schema has typo 'LoginParamterDTO')
 */
export interface LoginParameterDTO {
  loginType?: number;
  typeId?: number | null;
  userName: string;
  password: string;
}

/**
 * SignInParamterDTO (OTP Verification payload for POST /api/v1/Users/SignIn)
 */
export interface SignInParameterDTO {
  userId: string;
  otp: string;
}

export interface LoginStartResponse {
  success: boolean;
  message?: string | null;
  userId?: string | null;
  typeId?: number | null;
}

export interface TokenPair {
  accessToken?: string | null;
  accessTokenExpiresAt?: string | null;
  refreshToken?: string | null;
  refreshTokenExpiresAt?: string | null;
}

export interface RefreshTokenDTO {
  refreshToken: string;
}

export interface LogoutDTO {
  allDevices?: boolean;
}

export interface ForgotPasswordDTO {
  loginType: number;
  userName: string;
  typeId?: number | null;
}

export interface ResetPasswordDTO {
  loginType: number;
  userName: string;
  typeId?: number | null;
  code: string;
  newPassword: string;
}

export interface ChangePasswordDTO {
  currentPassword: string;
  newPassword: string;
}

export interface GenderTypeDTO {
  id: number;
  nameAr?: string | null;
  nameEn?: string | null;
}

export interface UserTypeDTO {
  id: number;
  name?: string | null;
}

export interface LookupItemDTO {
  id: number;
  nameAr?: string | null;
  nameEn?: string | null;
}

export interface LookupValuesDTO {
  requestCategories?: string[];
  permissionLevels?: string[];
  severity?: string[];
  conditionClinicalStatus?: string[];
  medicationClinicalStatus?: string[];
  prescriptionStatus?: string[];
  verificationStatus?: string[];
  [key: string]: string[] | undefined;
}

/**
 * PatientDoctorVisitDTO - Normalized contract for GET /api/v1/Patient/PatientsDoctorVisits
 */
export interface PatientDoctorVisitMedicationDTO {
  name: string;
  dosage?: string;
  frequency?: string;
  duration?: string;
  status?: string;
}

export interface PatientDoctorVisitDTO {
  id?: string | number;
  visitCode?: string | null;
  patientId?: string | null;
  doctorId?: string | null;
  doctorName?: string | null;
  doctorTitle?: string | null;
  specialty?: string | null;
  hospital?: string | null;
  visitDate?: string | null;
  date?: string | null;
  time?: string | null;
  visitType?: string | null;
  recordedSymptoms?: string | null;
  symptoms?: string | null;
  diagnosis?: string | null;
  clinicalNotes?: string | null;
  notes?: string | null;
  treatmentPlan?: string | null;
  followUpRecommendations?: string | null;
  recommendations?: string | null;
  nextAppointment?: string | null;
  requestedActions?: string | null;
  medications?: PatientDoctorVisitMedicationDTO[] | null;
}

/**
 * CountriesDTO - Country reference item
 */
export interface CountriesDTO {
  id: number;
  nameAr?: string | null;
  nameEn?: string | null;
}

/**
 * PlacesTypeDTO - Place category reference item
 */
export interface PlacesTypeDTO {
  id: number;
  nameAr?: string | null;
  nameEn?: string | null;
}

/**
 * PlacesDTO - Pharmacy / Clinic facility item
 */
export interface PlacesDTO {
  id?: number;
  nameAr?: string | null;
  nameEn?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  countryId?: number | null;
  stateId?: number | null;
  cityId?: number | null;
  typeId?: number | null;
  userAdminId?: string | null;
}

/**
 * SendEmailRequest - /api/Login/send payload
 */
export interface SendEmailRequest {
  to?: string | null;
  subject?: string | null;
  body?: string | null;
  isHtml?: boolean;
}

/**
 * BloodTypeDTO - Blood type reference item
 */
export interface BloodTypeDTO {
  id: number;
  nameAr?: string | null;
  nameEn?: string | null;
}

/**
 * StatesDTO - State/Governorate reference item
 */
export interface StatesDTO {
  id: number;
  nameAr?: string | null;
  nameEn?: string | null;
}

/**
 * CitysDTO - City reference item
 */
export interface CitysDTO {
  id: number;
  nameAr?: string | null;
  nameEn?: string | null;
  stateId?: number;
}

/**
 * AllergyMenuDTO - Expanded backend schema (2026-12-24)
 */
export interface AllergyMenuDTO {
  id?: number;
  name?: string | null;
  patientId?: string | null;
  date?: string | null;
  reaction?: string | null;
  severity?: string | null;
  notes?: string | null;
}

/**
 * ChronicDiseasesDTO - Expanded backend schema (2026-12-24)
 */
export interface ChronicDiseasesDTO {
  id?: number;
  name?: string | null;
  patientId?: string | null;
  date?: string | null;
  clinicalStatus?: string | null;
  severity?: string | null;
  notes?: string | null;
}

/**
 * CurrentMedicationsDTO - Expanded backend schema (2026-12-24)
 */
export interface CurrentMedicationsDTO {
  id?: number;
  patientId?: string | null;
  name?: string | null;
  date?: string | null;
  clinicalStatus?: string | null;
  dosage?: string | null;
  frequency?: string | null;
  notes?: string | null;
}

/**
 * PastMedicalHistoryDTO - Fixed backend schema uses patientId (userId kept as optional legacy alias)
 */
export interface PastMedicalHistoryDTO {
  id?: number;
  name?: string | null;
  patientId?: string | null;
  userId?: string | null;
  date?: string | null;
  clinicalStatus?: string | null;
  notes?: string | null;
}

/**
 * PreviousSurgicalProceduresDTO - Expanded backend schema (2026-12-24)
 */
export interface PreviousSurgicalProceduresDTO {
  id?: number;
  name?: string | null;
  patientId?: string | null;
  date?: string | null;
  facilityName?: string | null;
  surgeon?: string | null;
  notes?: string | null;
}

/**
 * UserAddUpdateDTO - Main user / patient entity schema
 * Role typeId: 1 = Patient, 2 = Doctor, 3 = Pharmacist
 */
export interface UserAddUpdateDTO {
  id?: string | null;
  userId?: string | null;
  nameAr?: string | null;
  nameEn?: string | null;
  birthDate?: string | null;
  genderTypeId?: number | null;
  typeId?: number;
  email?: string | null;
  nationalId?: string | null;
  address?: string | null;
  phone?: string | null;
  bloodTypeId?: number | null;
  bloodTypeNameEn?: string | null;
  bloodTypeNameAr?: string | null;
  genderTypeNameEn?: string | null;
  genderTypeNameAr?: string | null;
  userName?: string | null;
  password?: string | null;
  medicalLicenseName?: string | null;
  professionalIDName?: string | null;
  profileImageName?: string | null;
  profileImageUrl?: string | null;
  profileCompletedAt?: string | null;
  isProfileCompleted?: boolean;
  verificationStatusId?: number;
  license?: string | null;
  specialization?: string | null;
  clinic_Hospital?: string | null;
  pharmacyName?: string | null;
  medicalLicenseNamePath?: string | null;
  professionalIDNamePath?: string | null;
  countryId?: number | null;
  countryNameEn?: string | null;
  countryNameAr?: string | null;
  cityId?: number | null;
  cityNameEn?: string | null;
  cityNameAr?: string | null;
  stateId?: number | null;
  statesNameEn?: string | null;
  statesNameAr?: string | null;
  allergyMenu?: AllergyMenuDTO[] | null;
  chronicDiseases?: ChronicDiseasesDTO[] | null;
  currentMedications?: CurrentMedicationsDTO[] | null;
  medicalHistory?: MedicalHistoryDTO[] | null;
  pastMedicalHistory?: PastMedicalHistoryDTO[] | null;
  previousSurgicalProcedures?: PreviousSurgicalProceduresDTO[] | null;
}

/**
 * UserAddUpdateDoctorDTO - Doctor / Pharmacist specific entity schema (multipart/form-data on Update)
 */
export interface UserAddUpdateDoctorDTO {
  id: string;
  userId?: string | null;
  nameAr: string;
  nameEn: string;
  birthDate?: string | null;
  genderTypeId?: number | null;
  typeId: number;
  email?: string | null;
  phone?: string | null;
  nationalId?: string | null;
  address?: string | null;
  bloodTypeId?: number | null;
  userName?: string | null;
  password?: string | null;
  countryId?: number | null;
  stateId?: number | null;
  cityId?: number | null;
  license?: string | null;
  specialization?: string | null;
  clinic_Hospital?: string | null;
  pharmacyName?: string | null;
  profileImageName?: string | null;
  profileImageUrl?: string | null;
  verificationStatusId?: number;
  verifiedAt?: string | null;
  medicalLicense?: string | null;
  professionalID?: string | null;
  medicalLicenseName?: string | null;
  professionalIDName?: string | null;
  medicalLicenseNamePath?: string | null;
  professionalIDNamePath?: string | null;
}

export interface ClinicianDirectoryDTO {
  id?: string | null;
  userId?: string | null;
  nameAr?: string | null;
  nameEn?: string | null;
  typeId: number;
  genderTypeId?: number | null;
  specialization?: string | null;
  verificationStatusId?: number;
  clinic_Hospital?: string | null;
  pharmacyName?: string | null;
  profileImageName?: string | null;
  profileImageUrl?: string | null;
  countryId?: number | null;
  stateId?: number | null;
  cityId?: number | null;
}

/**
 * EmergencyContactDTO - Aligned with OpenAPI schema
 */
export interface EmergencyContactDTO {
  id?: number | string;
  patientId?: string | null;
  name?: string | null;
  phoneNumber?: string | null;
  relationShip?: string | null;
  date?: string | null;
  // UI compatibility aliases
  fullName?: string;
  phone?: string;
  relationship?: string;
}

/**
 * PrescriptionDTO - Aligned with OpenAPI schema (2026-12-24)
 */
export interface PrescriptionDTO {
  id?: number;
  patientId?: string | null;
  doctorId?: string | null;
  name?: string | null;
  description?: string | null;
  note?: string | null;
  results?: string | null;
  statusId?: number | null;
  pharmacyName?: string | null;
  pharmacyDescription?: string | null;
  pharmacyDoctorName?: string | null;
  pharmacistId?: string | null;
  dispensedDate?: string | null;
  receiptNumber?: string | null;
  dispensingNotes?: string | null;
  date?: string | null;
}

/**
 * LabTestsDTO - Aligned with OpenAPI schema
 */
export interface LabTestsDTO {
  id?: number;
  patientId?: string | null;
  doctorId?: string | null;
  name?: string | null;
  description?: string | null;
  note?: string | null;
  results?: string | null;
  statusId?: number | null;
  labName?: string | null;
  labDescription?: string | null;
  labDoctorName?: string | null;
  date?: string | null;
}

/**
 * RadiologyTestsDTO - Aligned with OpenAPI schema
 */
export interface RadiologyTestsDTO {
  id?: number;
  patientId?: string | null;
  doctorId?: string | null;
  name?: string | null;
  description?: string | null;
  note?: string | null;
  results?: string | null;
  statusId?: number | null;
  radiologyCenterName?: string | null;
  radiologyDescription?: string | null;
  radiologyDoctorName?: string | null;
  date?: string | null;
}

/**
 * MedicalDiagnosesDTO - Aligned with OpenAPI schema (2026-12-24)
 */
export interface MedicalDiagnosesDTO {
  id?: number;
  patientId?: string | null;
  doctorId?: string | null;
  name?: string | null;
  description?: string | null;
  note?: string | null;
  results?: string | null;
  statusId?: number | null;
  severity?: string | null;
  clinicName?: string | null;
  followUpDate?: string | null;
  date?: string | null;
}

/**
 * MedicalHistoryDTO - Aligned with OpenAPI schema (2026-12-24)
 */
export interface MedicalHistoryDTO {
  id?: number;
  patientId?: string | null;
  doctorId?: string | null;
  name?: string | null;
  description?: string | null;
  note?: string | null;
  results?: string | null;
  statusId?: number | null;
  date?: string | null;
}

/**
 * OTCDTO - Aligned with OpenAPI schema
 */
export interface OTCDTO {
  id?: number;
  patientId?: string | null;
  doctorId?: string | null;
  name?: string | null;
  description?: string | null;
  note?: string | null;
  results?: string | null;
  statusId?: number | null;
  pharmacyName?: string | null;
  pharmacyDescription?: string | null;
  pharmacyDoctorName?: string | null;
  date?: string | null;
}

/**
 * RequestsDTO - Aligned with OpenAPI schema (2026-12-24)
 */
export interface RequestsDTO {
  id?: number;
  patientId?: string | null;
  doctorId?: string | null;
  statusId?: number | null;
  note?: string | null;
  date?: string | null;
  permissionLevel?: string | null;
  categories?: string | null;
  expiresAt?: string | null;
  reason?: string | null;
}

/**
 * RequestsCountDTO - Aligned with OpenAPI schema
 */
export interface RequestsCountDTO {
  id?: number;
  pendingRequests?: number;
  approved?: number;
  reject?: number;
  revoked?: number;
  allRequests?: number;
}

/**
 * New Domain DTOs (2026-12-24 OpenAPI v1)
 */
export interface DoctorDashBoardDTO {
  totalPatient?: number | null;
  pendingRequests?: number | null;
  recentlyAccessed?: number | null;
  approvedRequests?: number;
  rejectedRequests?: number;
  revokedRequests?: number;
  consultationsThisMonth?: number;
  prescriptionsThisMonth?: number;
  diagnosesThisMonth?: number;
}

export interface ConsultationDTO {
  id?: number;
  patientId?: string | null;
  doctorId?: string | null;
  requestId?: number | null;
  visitDate?: string | null;
  symptoms?: string | null;
  assessment?: string | null;
  plan?: string | null;
  notes?: string | null;
  followUpDate?: string | null;
  doctorNameAr?: string | null;
  doctorNameEn?: string | null;
}

export interface IncomingPrescriptionDTO {
  id?: number;
  patientId?: string | null;
  patientNameAr?: string | null;
  patientNameEn?: string | null;
  doctorId?: string | null;
  doctorNameAr?: string | null;
  doctorNameEn?: string | null;
  name?: string | null;
  description?: string | null;
  note?: string | null;
  date?: string | null;
  statusId?: number | null;
  pharmacyName?: string | null;
  pharmacistId?: string | null;
  dispensedDate?: string | null;
  receiptNumber?: string | null;
  dispensingNotes?: string | null;
}

export interface DispenseDTO {
  prescriptionId: number;
  statusId: number;
  pharmacyName?: string | null;
  pharmacyDescription?: string | null;
  pharmacyDoctorName?: string | null;
  receiptNumber?: string | null;
  dispensingNotes?: string | null;
}

export interface PharmacyDashboardDTO {
  totalPatients?: number;
  pendingRequests?: number;
  incomingPrescriptions?: number;
  partiallyDispensed?: number;
  dispensedToday?: number;
  dispensedThisMonth?: number;
  otcThisMonth?: number;
}

export interface PharmacyPatientSummaryDTO {
  patientId?: string | null;
  nameAr?: string | null;
  nameEn?: string | null;
  birthDate?: string | null;
  genderTypeId?: number | null;
  bloodTypeId?: number | null;
  allergies?: AllergyMenuDTO[] | null;
  chronicDiseases?: ChronicDiseasesDTO[] | null;
  currentMedications?: CurrentMedicationsDTO[] | null;
  openPrescriptions?: IncomingPrescriptionDTO[] | null;
}

export interface RecordAttachmentDTO {
  id: number;
  patientId?: string | null;
  recordType?: string | null;
  recordId: number;
  originalName?: string | null;
  contentType?: string | null;
  sizeBytes?: number;
  uploadedBy?: string | null;
  createDate?: string | null;
  downloadUrl?: string | null;
}

export interface NotificationDTO {
  id: number;
  type?: string | null;
  titleEn?: string | null;
  titleAr?: string | null;
  bodyEn?: string | null;
  bodyAr?: string | null;
  relatedType?: string | null;
  relatedId?: number | null;
  isRead: boolean;
  readAt?: string | null;
  createDate?: string | null;
}

export interface VerificationDocumentDTO {
  kind?: string | null;
  fileName?: string | null;
  sizeBytes?: number;
  uploadedAt?: string | null;
  downloadUrl?: string | null;
}

export interface VerificationDTO {
  userId?: string | null;
  license?: string | null;
  verificationStatusId?: number;
  verificationStatus?: string | null;
  verificationNote?: string | null;
  verifiedAt?: string | null;
  documents?: VerificationDocumentDTO[] | null;
}

export interface VerificationDecisionDTO {
  userId: string;
  verificationStatusId: number;
  note?: string | null;
}

export interface RagSourceDto {
  source_id?: string | null;
  title?: string | null;
  publisher?: string | null;
  url?: string | null;
  section?: string | null;
  version?: string | null;
}

export interface RagWarningDto {
  type?: string | null;
  rule_id?: string | null;
  severity?: string | null;
  message_ar?: string | null;
  message_en?: string | null;
  message?: string | null;
}

export interface AIChatRequest {
  message: string;
  patientId?: string | null;
  sessionId?: number | null;
}

export interface AIChatResponse {
  sessionId?: number | null;
  sessionTitle?: string | null;
  reply?: string | null;
  userType?: number;
  patientId?: string | null;
  consentVerified?: boolean;
  status?: string | null;
  sources?: RagSourceDto[] | null;
  warnings?: RagWarningDto[] | null;
  needsClarification?: boolean;
  clarificationQuestions?: string[] | null;
}

export interface AIScanChatResponse extends AIChatResponse {
  ocrResult?: unknown;
}

export interface OcrReviewedMedicationItem {
  drugName: string;
  dosageForm?: string | null;
  instructions?: string | null;
  notes?: string | null;
  category?: string | null;
}

export interface OcrConfirmAndSaveRequest {
  patientId?: string | null;
  items: OcrReviewedMedicationItem[];
  diagnosisOrNotes?: string | null;
  date?: string | null;
}

export interface ClinicalSafetyWarning {
  type?: string | null;
  rule_id?: string | null;
  severity?: string | null;
  message_ar?: string | null;
  message_en?: string | null;
  message?: string | null;
}

export interface ClinicalSafetyCheckResult {
  status?: string | null;
  emergencyAlert?: ClinicalSafetyWarning | null;
  warnings?: ClinicalSafetyWarning[] | null;
  hasAlerts?: boolean;
}

export interface OcrConfirmAndSaveResponse {
  recordType?: string | null;
  savedIds?: number[] | null;
  savedCount?: number;
  addedByName?: string | null;
  addedByRole?: string | null;
  safetyCheck?: ClinicalSafetyCheckResult | null;
}

export interface ChatSessionSummaryDto {
  id: number;
  title?: string | null;
  patientId?: string | null;
  messageCount?: number;
  lastMessageAtUtc?: string | null;
  createDate?: string | null;
}

export interface ChatSessionListResponse {
  sessions?: ChatSessionSummaryDto[] | null;
  totalCount?: number;
  hasMore?: boolean;
  maxRetentionLimit?: number;
}

export interface ChatMessageDto {
  id: number;
  role?: string | null;
  content?: string | null;
  hasImage?: boolean;
  status?: string | null;
  createDate?: string | null;
}

export interface ChatSessionDetailDto {
  id: number;
  title?: string | null;
  patientId?: string | null;
  lastMessageAtUtc?: string | null;
  messages?: ChatMessageDto[] | null;
}

export interface MedicationReminderResponse {
  id: number;
  patientId: string;
  currentMedicationId?: number | null;
  medicationName: string;
  dosage?: string | null;
  reminderTime?: string | null;
  daysOfWeek?: string | null;
  timezoneOffsetMinutes: number;
  isEnabled: boolean;
  notes?: string | null;
  lastTriggeredAtUtc?: string | null;
  lastTakenAtUtc?: string | null;
  snoozedUntilUtc?: string | null;
}

export interface CreateMedicationReminderRequest {
  patientId?: string | null;
  currentMedicationId?: number | null;
  medicationName?: string | null;
  dosage?: string | null;
  reminderTime: string;
  daysOfWeek?: string | null;
  timezoneOffsetMinutes?: number | null;
  isEnabled?: boolean | null;
  notes?: string | null;
}

export interface UpdateMedicationReminderRequest {
  id: number;
  medicationName?: string | null;
  dosage?: string | null;
  reminderTime?: string | null;
  daysOfWeek?: string | null;
  timezoneOffsetMinutes?: number | null;
  isEnabled?: boolean | null;
  notes?: string | null;
}

export interface PatientClinicalRecordDTO {
  recordType?: string | null;
  id?: number;
  patientId?: string | null;
  doctorId?: string | null;
  doctorNameAr?: string | null;
  doctorNameEn?: string | null;
  name?: string | null;
  description?: string | null;
  note?: string | null;
  results?: string | null;
  statusId?: number | null;
  severity?: string | null;
  dosage?: string | null;
  frequency?: string | null;
  surgeon?: string | null;
  notes?: string | null;
  providerName?: string | null;
  clinicalStatus?: string | null;
  reaction?: string | null;
  followUpDate?: string | null;
  date?: string | null;
}

export interface PatientMedicalActivityDTO {
  patientId?: string | null;
  recentActivity?: PatientClinicalRecordDTO[] | null;
  allergyMenu?: PatientClinicalRecordDTO[] | null;
  chronicDiseases?: PatientClinicalRecordDTO[] | null;
  currentMedications?: PatientClinicalRecordDTO[] | null;
  pastMedicalHistory?: PatientClinicalRecordDTO[] | null;
  previousSurgicalProcedures?: PatientClinicalRecordDTO[] | null;
  medicalDiagnoses?: PatientClinicalRecordDTO[] | null;
  medicalHistory?: PatientClinicalRecordDTO[] | null;
  prescription?: PatientClinicalRecordDTO[] | null;
  otc?: PatientClinicalRecordDTO[] | null;
  labTests?: PatientClinicalRecordDTO[] | null;
  radiologyTests?: PatientClinicalRecordDTO[] | null;
  consultations?: PatientClinicalRecordDTO[] | null;
}

export interface PatientVisitDTO {
  requestId?: number;
  patientId?: string | null;
  doctorId?: string | null;
  doctorNameAr?: string | null;
  doctorNameEn?: string | null;
  specialization?: string | null;
  clinic_Hospital?: string | null;
  pharmacyName?: string | null;
  statusId?: number;
  statusNameEn?: string | null;
  statusNameAr?: string | null;
  visitDate?: string | null;
  visitEndDate?: string | null;
  note?: string | null;
  diagnoses?: PatientClinicalRecordDTO[] | null;
  prescriptions?: PatientClinicalRecordDTO[] | null;
  medicalHistory?: PatientClinicalRecordDTO[] | null;
  labTests?: PatientClinicalRecordDTO[] | null;
  radiologyTests?: PatientClinicalRecordDTO[] | null;
  otc?: PatientClinicalRecordDTO[] | null;
  consultations?: PatientClinicalRecordDTO[] | null;
  otherRecords?: PatientClinicalRecordDTO[] | null;
}

export interface RequestsCountVisitsDTO {
  id?: number;
  visitCount?: number;
  firstVisitDate?: string | null;
  lastVisitDate?: string | null;
  totalPrescription?: number;
  totalMedicalDiagnoses?: number;
  totalConsultations?: number;
  totalVisits?: number;
  firistVisits?: string | null;
  lastVisits?: string | null;
}

/**
 * RequestsStatusTypeDTO - Aligned with OpenAPI schema
 */
export interface RequestsStatusTypeDTO {
  id: number;
  nameAr?: string | null;
  nameEn?: string | null;
}

/**
 * Dashboard & Patient Search DTOs
 */
export interface DashboardDoctorPatientItem {
  id?: string;
  nameAr?: string | null;
  nameEn?: string | null;
  nationalId?: string | null;
  phone?: string | null;
  genderTypeId?: number | null;
  birthDate?: string | null;
  bloodTypeId?: number | null;
}

export interface DashboardDoctorRequestItem {
  id?: number;
  patientId?: string | null;
  patientName?: string | null;
  patientNameEn?: string | null;
  patientNameAr?: string | null;
  doctorId?: string | null;
  doctorName?: string | null;
  doctorNameEn?: string | null;
  doctorNameAr?: string | null;
  specialization?: string | null;
  clinic_Hospital?: string | null;
  pharmacyName?: string | null;
  permissionLevel?: string | null;
  categories?: string | null;
  expiresAt?: string | null;
  reason?: string | null;
  statusId?: number | null;
  statusName?: string | null;
  statusNameEn?: string | null;
  statusNameAr?: string | null;
  note?: string | null;
  date?: string | null;
}

// ============================================================================
// 2. PAGINATION & FILTER SCHEMAS
// ============================================================================

export interface SortModel {
  colId?: string;
  sort?: "asc" | "desc" | string;
}

export interface BaseFilterParam<TFilter = Record<string, unknown>> {
  pageNumber?: number;
  pageSize?: number;
  filter?: TFilter;
  orderByValue?: SortModel[];
}

export interface PatientIdFilter {
  patientId?: string;
}

export type AllergyMenuFilterBaseParam = BaseFilterParam<PatientIdFilter>;
export type ChronicDiseasesFilterBaseParam = BaseFilterParam<PatientIdFilter>;
export type CurrentMedicationsFilterBaseParam = BaseFilterParam<PatientIdFilter>;
export type PastMedicalHistoryDTOFilterBaseParam = BaseFilterParam<PatientIdFilter>;
export type PreviousSurgicalProceduresFilterBaseParam = BaseFilterParam<PatientIdFilter>;
export type UsersFilterBaseParam = BaseFilterParam<Record<string, unknown>>;

export interface PaginatedResult<T> {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalCountNew?: number;
  result: T[];
}

export interface BackendEnvelope<T> {
  code?: number;
  data?: T;
  error?: string | null;
  errors?: Record<string, string[]> | null;
  message?: string | null;
}

// ============================================================================
// 3. FRONTEND PRESENTATION MODELS (UI-ONLY — NOT SUPPORTED BY BACKEND API V1)
// These models represent Figma visual requirements that are not persisted
// by the current backend schema. They are maintained separately to avoid
// polluting backend requests with unsupported fields.
// ============================================================================

export interface AccessRequestPermission {
  category: string;
  details: string;
  recordsCount: number;
  items?: string[];
}

export interface AccessRequestItem {
  id: string;
  requestId: string;
  doctorId?: string;
  doctorName: string;
  doctorSpecialty: string;
  hospitalClinic: string;
  avatarUrl: string;
  status: "pending" | "approved" | "rejected" | "revoked";
  requestedDate: string;
  accessExpires?: string;
  approvedDate?: string;
  decidedAt?: string;
  revokedAt?: string;
  permissionLevel?: string;
  decisionNote?: string;
  statusFooter?: string;
  reasonForAccess: string;
  permissions: AccessRequestPermission[];
  viewOnly: boolean;
  expiresText: string;
  isBackendSupported?: false;
}

export interface MedicalRecordMetric {
  label: string;
  value: string;
  note?: string;
  isAbnormal?: boolean;
}

export interface MedicalRecordBiomarker {
  minLabel: string;
  valueLabel: string;
  maxLabel: string;
  percent: number;
  rangeNote: string;
  statusNote: string;
}

export interface PrescriptionMedicationItem {
  name: string;
  quantity: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export interface PrescriptionMeta {
  rxCode: string;
  addedDate: string;
  dispensedDate?: string;
  origin: "doctor" | "patient";
  status: "dispensed" | "patient_added" | "pending";
  doctorId?: string;
  doctorName?: string;
  doctorSpecialty?: string;
  pharmacistId?: string;
  pharmacistName?: string;
  pharmacyName?: string;
  pharmacyLocation?: string;
  instructions?: string;
  medications: PrescriptionMedicationItem[];
}

export interface MedicalRecordItem {
  id: string;
  recordId?: number;
  recordType?: string;
  category: "history" | "labs" | "radiology" | "diagnoses" | "prescriptions" | "reports" | "otc";
  title: string;
  subtitle?: string;
  date: string;
  rawDate?: string;
  facility: string;
  doctor?: string;
  doctorId?: string;
  requestedBy?: string;
  performedBy?: string;
  laboratory?: string;
  bodyPart?: string;
  severity?: string;
  treatment?: string;
  followUp?: string;
  instructions?: string;
  studyCode?: string;
  studySizeLabel?: string;
  fileUrl?: string;
  fileName?: string;
  statusId?: number | null;
  pharmacyName?: string;
  pharmacistName?: string;
  pharmacistId?: string;
  dispensedDate?: string;
  receiptNumber?: string;
  dispensingNotes?: string;
  biomarker?: MedicalRecordBiomarker;
  prescriptionMeta?: PrescriptionMeta;
  statusBadge: {
    label: string;
    variant: "normal" | "active" | "resolved" | "monitored" | "final" | "discharged";
  };
  metrics?: MedicalRecordMetric[];
  findings?: string;
  description?: string;
  downloadUrl?: string;
  dicomViewerUrl?: string;
  pdfAvailable?: boolean;
  isBackendSupported?: false;
}

/**
 * Rich Presentation Models extending minimal backend DTOs for Figma UI cards
 */
export interface UIAllergyItem extends Omit<AllergyMenuDTO, "severity"> {
  severity?: "Mild" | "Moderate" | "Severe" | "Life-threatening" | string | null;
  category?: string;
  reactionType?: string;
  firstOccurrenceDate?: string;
  lastOccurrenceDate?: string;
  precautions?: string;
  emergencyWarning?: string;
}

export interface UIChronicDiseaseItem extends Omit<ChronicDiseasesDTO, "severity" | "notes"> {
  status?: string;
  severity?: string | null;
  latestReading?: string;
  connectedDevice?: string;
  assignedTherapy?: string;
  triggers?: string[];
  emergencyProtocol?: string;
  notes?: string | null;
  physician?: string;
}

export interface UICurrentMedicationItem extends Omit<CurrentMedicationsDTO, "dosage" | "frequency"> {
  subtitle?: string;
  dosage?: string | null;
  dosageDetail?: string;
  frequency?: string | null;
  frequencyDetail?: string;
  instructions?: string;
  assignedBy?: string;
  pharmacy?: string;
  prescriptionStatus?: string;
  status?: string;
}

export interface UIPastMedicalHistoryItem extends PastMedicalHistoryDTO {
  conditionDescription?: string;
  treatment?: string;
  recoveryStatus?: string;
}

export interface UIPreviousSurgicalProcedureItem extends Omit<PreviousSurgicalProceduresDTO, "surgeon"> {
  subtitle?: string;
  hospital?: string;
  surgeon?: string | null;
  reason?: string;
  complications?: string;
  recoveryStatus?: string;
  followUpNotes?: string;
}

/**
 * UIPatientProfile includes presentation-only fields like emergencyContacts
 * and rich clinical items. It extends UserAddUpdateDTO.
 */
export interface UIPatientProfile
  extends Omit<
    UserAddUpdateDTO,
    | "allergyMenu"
    | "chronicDiseases"
    | "currentMedications"
    | "pastMedicalHistory"
    | "previousSurgicalProcedures"
  > {
  allergyMenu?: UIAllergyItem[] | null;
  chronicDiseases?: UIChronicDiseaseItem[] | null;
  currentMedications?: UICurrentMedicationItem[] | null;
  pastMedicalHistory?: UIPastMedicalHistoryItem[] | null;
  previousSurgicalProcedures?: UIPreviousSurgicalProcedureItem[] | null;
  emergencyContacts?: EmergencyContactDTO[] | null;
}
