/**
 * PulseID Access Requests API Service
 *
 * Implements real backend communication for Doctor-Patient record access requests.
 * Source of Truth: OpenAPI Tags "Requests", "RequestsStatusType", and "DashBoard"
 */

import { apiClient } from "./client";
import { RequestsDTO, RequestsStatusTypeDTO, PaginatedResult } from "./types";

const ALLOWED_REQUEST_CATEGORIES = new Set([
  "AllergyMenu",
  "ChronicDiseases",
  "CurrentMedications",
  "PastMedicalHistory",
  "PreviousSurgicalProcedures",
  "EmergencyContact",
  "MedicalDiagnoses",
  "MedicalHistory",
  "Prescription",
  "LabTests",
  "RadiologyTests",
  "OTC",
  "Consultation",
]);

const REQUEST_CATEGORY_ALIASES: Record<string, string> = {
  allergies: "AllergyMenu",
  allergymenu: "AllergyMenu",
  "chronic conditions": "ChronicDiseases",
  chronicdiseases: "ChronicDiseases",
  chronic: "ChronicDiseases",
  medications: "CurrentMedications",
  "current medications": "CurrentMedications",
  currentmedications: "CurrentMedications",
  "past medical history": "PastMedicalHistory",
  pastmedicalhistory: "PastMedicalHistory",
  surgeries: "PreviousSurgicalProcedures",
  "previous surgeries": "PreviousSurgicalProcedures",
  previoussurgicalprocedures: "PreviousSurgicalProcedures",
  "emergency contact": "EmergencyContact",
  emergencycontact: "EmergencyContact",
  diagnoses: "MedicalDiagnoses",
  "medical diagnoses": "MedicalDiagnoses",
  medicaldiagnoses: "MedicalDiagnoses",
  "medical history": "MedicalHistory",
  medicalhistory: "MedicalHistory",
  prescriptions: "Prescription",
  prescription: "Prescription",
  labs: "LabTests",
  "lab tests": "LabTests",
  labtests: "LabTests",
  radiology: "RadiologyTests",
  "radiology & x-rays": "RadiologyTests",
  radiologytests: "RadiologyTests",
  otc: "OTC",
  "otc dispensing": "OTC",
  consultations: "Consultation",
  consultation: "Consultation",
};

function normalizeRequestCategories(raw?: string | null): string | undefined {
  if (!raw || !raw.trim()) return undefined;
  const normalized = Array.from(
    new Set(
      raw
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) =>
          ALLOWED_REQUEST_CATEGORIES.has(part)
            ? part
            : REQUEST_CATEGORY_ALIASES[part.toLowerCase()] || ""
        )
        .filter((token) => ALLOWED_REQUEST_CATEGORIES.has(token))
    )
  );
  return normalized.length > 0 ? normalized.join(",") : undefined;
}

export class RequestsService {
  /**
   * Fetches access requests for a patient (Swagger v2 requires PatientId on Requests/GetAll).
   * Endpoint: GET /api/v1/Requests/GetAll
   */
  static async getAll(
    pageNumber: number = 1,
    pageSize: number = 20,
    patientId?: string,
    doctorId?: string,
    statusId?: number
  ): Promise<PaginatedResult<RequestsDTO>> {
    if ((!patientId || !patientId.trim()) && (!doctorId || !doctorId.trim())) {
      return { pageNumber, pageSize, totalCount: 0, result: [] };
    }
    const params = new URLSearchParams({
      PageNumber: String(pageNumber),
      PageSize: String(pageSize),
    });
    if (patientId?.trim()) params.set("PatientId", patientId.trim());
    if (doctorId?.trim()) params.set("DoctorId", doctorId.trim());
    if (typeof statusId === "number") params.set("StatusId", String(statusId));
    const response = await apiClient.get<PaginatedResult<RequestsDTO>>(
      `/api/v1/Requests/GetAll?${params.toString()}`
    );
    const data = response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
    return {
      ...data,
      result: (data.result || []).filter((r) => {
        if (patientId?.trim() && r.patientId && r.patientId !== patientId.trim()) return false;
        return true;
      }),
    };
  }

  static async getById(id: number): Promise<RequestsDTO | null> {
    try {
      const response = await apiClient.get<RequestsDTO>(
        `/api/v1/Requests/getById?id=${encodeURIComponent(id)}`
      );
      return response.data || null;
    } catch {
      return null;
    }
  }

  /**
   * Creates an access request (Doctor requesting access to a Patient's records).
   * Endpoint: POST /api/v1/Requests/Create
   */
  static async create(
    dto: Omit<RequestsDTO, "id">
  ): Promise<{ success: boolean; data?: RequestsDTO; error?: string }> {
    try {
      const normalizedCategories = normalizeRequestCategories(dto.categories);
      const payload: RequestsDTO = {
        patientId: dto.patientId,
        doctorId: dto.doctorId,
        statusId: dto.statusId ?? 1, // 1 = Pending
        note: dto.note || "",
        date: dto.date || new Date().toISOString(),
        ...(dto.permissionLevel ? { permissionLevel: dto.permissionLevel } : {}),
        ...(normalizedCategories ? { categories: normalizedCategories } : {}),
        ...(dto.expiresAt ? { expiresAt: dto.expiresAt } : {}),
        ...(dto.reason ? { reason: dto.reason } : {}),
      };

      const response = await apiClient.post<RequestsDTO>(
        "/api/v1/Requests/Create",
        payload
      );
      return { success: true, data: response.data || payload };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to create access request.",
      };
    }
  }

  /**
   * Updates an access request note only (per Swagger v1:
   * "Changes the note only. The status changes through DashBoard/PatientsRequetsApprove.").
   * Endpoint: POST /api/v1/Requests/Update
   */
  static async update(
    dto: Pick<RequestsDTO, "id" | "note"> & Partial<RequestsDTO>
  ): Promise<{ success: boolean; data?: RequestsDTO; error?: string }> {
    try {
      const payload: RequestsDTO = {
        id: dto.id,
        note: dto.note ?? "",
      };
      const response = await apiClient.post<RequestsDTO>(
        "/api/v1/Requests/Update",
        payload
      );
      return { success: true, data: response.data || payload };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to update access request.",
      };
    }
  }

  /**
   * Approves or rejects a request through the Patient/DashBoard endpoint.
   * Endpoint: POST /api/v1/DashBoard/PatientsRequetsApprove?RequestId={requestId}&RequestStatusId={statusId}
   * RequestStatusId: 2 = Approved, 3 = Rejected
   */
  static async setRequestStatus(
    requestId: number,
    statusId: number
  ): Promise<boolean> {
    const response = await apiClient.post<unknown>(
      `/api/v1/DashBoard/PatientsRequetsApprove?RequestId=${encodeURIComponent(requestId)}&RequestStatusId=${encodeURIComponent(statusId)}`
    );
    return response.success;
  }

  /**
   * Fetches patient access requests filtered by status.
   * Endpoint: GET /api/v1/DashBoard/GetPatientsRequets?PatientId={patientId}&RequestStatusId={requestStatusId}
   */
  static async getPatientRequestsByStatus(
    patientId: string,
    requestStatusId: number
  ): Promise<Record<string, unknown>[]> {
    if (!patientId || !patientId.trim()) return [];
    const response = await apiClient.get<
      Record<string, unknown>[] | { result?: Record<string, unknown>[] }
    >(
      `/api/v1/DashBoard/GetPatientsRequets?PatientId=${encodeURIComponent(patientId.trim())}&RequestStatusId=${encodeURIComponent(requestStatusId)}`
    );
    const d = response.data;
    if (Array.isArray(d)) return d;
    if (d && typeof d === "object" && Array.isArray(d.result)) return d.result;
    return [];
  }

  /**
   * Fetches patient request status counts.
   * Endpoint: GET /api/v1/DashBoard/PatientRequestsStatusTypeCount?PatientId={patientId}
   */
  static async getPatientRequestsStatusCounts(
    patientId: string
  ): Promise<Record<string, unknown> | null> {
    if (!patientId || !patientId.trim()) return null;
    try {
      const response = await apiClient.get<Record<string, unknown>>(
        `/api/v1/DashBoard/PatientRequestsStatusTypeCount?PatientId=${encodeURIComponent(patientId.trim())}`
      );
      return response.data || null;
    } catch {
      return null;
    }
  }

  /**
   * Fetches reference request status types (Pending, Approved, Rejected, etc.).
   * Endpoint: GET /api/v1/RequestsStatusType/GetAll
   */
  static async getStatusTypes(): Promise<RequestsStatusTypeDTO[]> {
    try {
      const response = await apiClient.get<PaginatedResult<RequestsStatusTypeDTO>>(
        "/api/v1/RequestsStatusType/GetAll?PageNumber=1&PageSize=50"
      );
      return response.data?.result || [];
    } catch {
      return [];
    }
  }

  /**
   * Deletes an access request by ID.
   * Endpoint: POST /api/v1/Requests/delete?id={id}
   */
  static async delete(id: number): Promise<boolean> {
    try {
      const response = await apiClient.post(
        `/api/v1/Requests/delete?id=${encodeURIComponent(id)}`
      );
      return response.success;
    } catch {
      return false;
    }
  }
}
