/**
 * PulseID Access Requests API Service
 *
 * Implements real backend communication for Doctor-Patient record access requests.
 * Source of Truth: OpenAPI Tags "Requests", "RequestsStatusType", and "DashBoard"
 */

import { apiClient } from "./client";
import { RequestsDTO, RequestsStatusTypeDTO, PaginatedResult } from "./types";

export class RequestsService {
  /**
   * Fetches access requests for a patient (Swagger v2 requires PatientId on Requests/GetAll).
   * Endpoint: GET /api/v1/Requests/GetAll
   */
  static async getAll(
    pageNumber: number = 1,
    pageSize: number = 20,
    patientId?: string
  ): Promise<PaginatedResult<RequestsDTO>> {
    if (!patientId || !patientId.trim()) {
      return { pageNumber, pageSize, totalCount: 0, result: [] };
    }
    const params = new URLSearchParams({
      PageNumber: String(pageNumber),
      PageSize: String(pageSize),
      PatientId: patientId.trim(),
    });
    const response = await apiClient.get<PaginatedResult<RequestsDTO>>(
      `/api/v1/Requests/GetAll?${params.toString()}`
    );
    const data = response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
    return {
      ...data,
      result: (data.result || []).filter((r) => !r.patientId || r.patientId === patientId.trim()),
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
      const payload: RequestsDTO = {
        patientId: dto.patientId,
        doctorId: dto.doctorId,
        statusId: dto.statusId ?? 1, // 1 = Pending
        note: dto.note || "",
        date: dto.date || new Date().toISOString(),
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
   * Updates an access request.
   * Endpoint: POST /api/v1/Requests/Update
   */
  static async update(
    dto: RequestsDTO
  ): Promise<{ success: boolean; data?: RequestsDTO; error?: string }> {
    try {
      const response = await apiClient.post<RequestsDTO>(
        "/api/v1/Requests/Update",
        dto
      );
      return { success: true, data: response.data || dto };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to update access request.",
      };
    }
  }

  /**
   * Approves or rejects a request through the Patient/DashBoard endpoint.
   * Endpoint: POST /api/v1/DashBoard/PatientsRequetsApprove?id={requestId}&StatusId={statusId}
   * Changed from HTTP GET -> POST in Swagger v2 (GET now returns 405).
   * StatusId: 2 = Approved, 3 = Rejected
   */
  static async setRequestStatus(
    requestId: number,
    statusId: number
  ): Promise<boolean> {
    const response = await apiClient.post<unknown>(
      `/api/v1/DashBoard/PatientsRequetsApprove?id=${encodeURIComponent(requestId)}&StatusId=${encodeURIComponent(statusId)}`
    );
    return response.success;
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
