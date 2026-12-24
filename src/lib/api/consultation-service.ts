/**
 * PulseID Consultation / Visits API Service
 *
 * Endpoints:
 * - GET  /api/v1/Consultation/GetAll?PageNumber=&PageSize=&PatientId=&DoctorId=
 * - GET  /api/v1/Consultation/getById?id=
 * - POST /api/v1/Consultation/Create
 * - POST /api/v1/Consultation/Update
 * - POST /api/v1/Consultation/delete?id=
 */

import { apiClient } from "./client";
import { ConsultationDTO, PaginatedResult } from "./types";

export class ConsultationService {
  static async getAll(
    patientId: string,
    doctorId?: string,
    pageNumber: number = 1,
    pageSize: number = 50
  ): Promise<PaginatedResult<ConsultationDTO>> {
    if (!patientId?.trim()) {
      return { pageNumber, pageSize, totalCount: 0, result: [] };
    }
    const params = new URLSearchParams({
      PageNumber: String(pageNumber),
      PageSize: String(pageSize),
      PatientId: patientId.trim(),
    });
    if (doctorId?.trim()) {
      params.set("DoctorId", doctorId.trim());
    }
    const response = await apiClient.get<PaginatedResult<ConsultationDTO>>(
      `/api/v1/Consultation/GetAll?${params.toString()}`
    );
    return response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
  }

  static async getById(id: number): Promise<ConsultationDTO | null> {
    try {
      const response = await apiClient.get<ConsultationDTO>(
        `/api/v1/Consultation/getById?id=${encodeURIComponent(id)}`
      );
      return response.data || null;
    } catch {
      return null;
    }
  }

  static async create(
    dto: Omit<ConsultationDTO, "id">
  ): Promise<{ success: boolean; data?: ConsultationDTO; error?: string }> {
    try {
      const response = await apiClient.post<ConsultationDTO>(
        "/api/v1/Consultation/Create",
        dto
      );
      return { success: true, data: response.data };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to create consultation.",
      };
    }
  }

  static async update(
    dto: ConsultationDTO
  ): Promise<{ success: boolean; data?: ConsultationDTO; error?: string }> {
    try {
      const response = await apiClient.post<ConsultationDTO>(
        "/api/v1/Consultation/Update",
        dto
      );
      return { success: true, data: response.data };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to update consultation.",
      };
    }
  }

  static async delete(id: number): Promise<boolean> {
    try {
      const response = await apiClient.post(
        `/api/v1/Consultation/delete?id=${encodeURIComponent(id)}`
      );
      return response.success;
    } catch {
      return false;
    }
  }
}
