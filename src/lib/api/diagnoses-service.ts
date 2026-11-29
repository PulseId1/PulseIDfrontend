/**
 * PulseID Medical Diagnoses API Service
 *
 * Implements real backend CRUD operations for clinical diagnoses.
 * Source of Truth: OpenAPI Tag "MedicalDiagnoses", Base route: /api/v1/MedicalDiagnoses
 */

import { apiClient } from "./client";
import { MedicalDiagnosesDTO, PaginatedResult } from "./types";

export class DiagnosesService {
  /**
   * Fetches diagnoses for a patient (Swagger v2 requires top-level PatientId).
   * Endpoint: GET /api/v1/MedicalDiagnoses/GetAll
   */
  static async getAll(
    patientId?: string,
    doctorId?: string,
    pageNumber: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedResult<MedicalDiagnosesDTO>> {
    if (!patientId || !patientId.trim()) {
      return { pageNumber, pageSize, totalCount: 0, result: [] };
    }
    const params = new URLSearchParams({
      PageNumber: String(pageNumber),
      PageSize: String(pageSize),
      PatientId: patientId.trim(),
    });

    const response = await apiClient.get<PaginatedResult<MedicalDiagnosesDTO>>(
      `/api/v1/MedicalDiagnoses/GetAll?${params.toString()}`
    );
    const data = response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
    let filtered = (data.result || []).filter((r) => !r.patientId || r.patientId === patientId.trim());
    if (doctorId && doctorId.trim()) {
      filtered = filtered.filter((r) => r.doctorId === doctorId.trim());
    }
    return { ...data, result: filtered };
  }

  static async getById(id: number): Promise<MedicalDiagnosesDTO | null> {
    try {
      const response = await apiClient.get<MedicalDiagnosesDTO>(
        `/api/v1/MedicalDiagnoses/getById?id=${encodeURIComponent(id)}`
      );
      return response.data || null;
    } catch {
      return null;
    }
  }

  static async create(
    dto: Omit<MedicalDiagnosesDTO, "id">
  ): Promise<{ success: boolean; data?: MedicalDiagnosesDTO; error?: string }> {
    try {
      const response = await apiClient.post<MedicalDiagnosesDTO>(
        "/api/v1/MedicalDiagnoses/Create",
        dto
      );
      return { success: true, data: response.data || (dto as MedicalDiagnosesDTO) };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to record diagnosis.",
      };
    }
  }

  static async update(
    dto: MedicalDiagnosesDTO
  ): Promise<{ success: boolean; data?: MedicalDiagnosesDTO; error?: string }> {
    try {
      const response = await apiClient.post<MedicalDiagnosesDTO>(
        "/api/v1/MedicalDiagnoses/Update",
        dto
      );
      return { success: true, data: response.data || dto };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to update diagnosis.",
      };
    }
  }

  static async delete(id: number): Promise<boolean> {
    try {
      const response = await apiClient.post(
        `/api/v1/MedicalDiagnoses/delete?id=${encodeURIComponent(id)}`
      );
      return response.success;
    } catch {
      return false;
    }
  }
}
