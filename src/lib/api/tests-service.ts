/**
 * PulseID Diagnostic Tests API Service (Lab & Radiology)
 *
 * Implements real backend communication for Lab and Radiology tests.
 * Source of Truth: OpenAPI Tags "LabTests" and "RadiologyTests"
 */

import { apiClient } from "./client";
import { LabTestsDTO, RadiologyTestsDTO, PaginatedResult } from "./types";

export class LabTestsService {
  /**
   * Fetches laboratory tests for a patient (Swagger v2 requires top-level PatientId).
   * Endpoint: GET /api/v1/LabTests/GetAll
   */
  static async getAll(
    patientId?: string,
    doctorId?: string,
    pageNumber: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedResult<LabTestsDTO>> {
    if (!patientId || !patientId.trim()) {
      return { pageNumber, pageSize, totalCount: 0, result: [] };
    }
    const params = new URLSearchParams({
      PageNumber: String(pageNumber),
      PageSize: String(pageSize),
      PatientId: patientId.trim(),
    });

    const response = await apiClient.get<PaginatedResult<LabTestsDTO>>(
      `/api/v1/LabTests/GetAll?${params.toString()}`
    );
    const data = response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
    let filtered = (data.result || []).filter((r) => !r.patientId || r.patientId === patientId.trim());
    if (doctorId && doctorId.trim()) {
      filtered = filtered.filter((r) => r.doctorId === doctorId.trim());
    }
    return { ...data, result: filtered };
  }

  static async getById(id: number): Promise<LabTestsDTO | null> {
    try {
      const response = await apiClient.get<LabTestsDTO>(
        `/api/v1/LabTests/getById?id=${encodeURIComponent(id)}`
      );
      return response.data || null;
    } catch {
      return null;
    }
  }

  static async create(
    dto: Omit<LabTestsDTO, "id">
  ): Promise<{ success: boolean; data?: LabTestsDTO; error?: string }> {
    try {
      const response = await apiClient.post<LabTestsDTO>(
        "/api/v1/LabTests/Create",
        dto
      );
      return { success: true, data: response.data || (dto as LabTestsDTO) };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to create lab test.",
      };
    }
  }

  static async update(
    dto: LabTestsDTO
  ): Promise<{ success: boolean; data?: LabTestsDTO; error?: string }> {
    try {
      const response = await apiClient.post<LabTestsDTO>(
        "/api/v1/LabTests/Update",
        dto
      );
      return { success: true, data: response.data || dto };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to update lab test.",
      };
    }
  }

  static async delete(id: number): Promise<boolean> {
    try {
      const response = await apiClient.post(
        `/api/v1/LabTests/delete?id=${encodeURIComponent(id)}`
      );
      return response.success;
    } catch {
      return false;
    }
  }
}

export class RadiologyTestsService {
  /**
   * Fetches radiology tests for a patient (Swagger v2 requires top-level PatientId).
   * Endpoint: GET /api/v1/RadiologyTests/GetAll
   */
  static async getAll(
    patientId?: string,
    doctorId?: string,
    pageNumber: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedResult<RadiologyTestsDTO>> {
    if (!patientId || !patientId.trim()) {
      return { pageNumber, pageSize, totalCount: 0, result: [] };
    }
    const params = new URLSearchParams({
      PageNumber: String(pageNumber),
      PageSize: String(pageSize),
      PatientId: patientId.trim(),
    });

    const response = await apiClient.get<PaginatedResult<RadiologyTestsDTO>>(
      `/api/v1/RadiologyTests/GetAll?${params.toString()}`
    );
    const data = response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
    let filtered = (data.result || []).filter((r) => !r.patientId || r.patientId === patientId.trim());
    if (doctorId && doctorId.trim()) {
      filtered = filtered.filter((r) => r.doctorId === doctorId.trim());
    }
    return { ...data, result: filtered };
  }

  static async getById(id: number): Promise<RadiologyTestsDTO | null> {
    try {
      const response = await apiClient.get<RadiologyTestsDTO>(
        `/api/v1/RadiologyTests/getById?id=${encodeURIComponent(id)}`
      );
      return response.data || null;
    } catch {
      return null;
    }
  }

  static async create(
    dto: Omit<RadiologyTestsDTO, "id">
  ): Promise<{ success: boolean; data?: RadiologyTestsDTO; error?: string }> {
    try {
      const response = await apiClient.post<RadiologyTestsDTO>(
        "/api/v1/RadiologyTests/Create",
        dto
      );
      return { success: true, data: response.data || (dto as RadiologyTestsDTO) };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to create radiology test.",
      };
    }
  }

  static async update(
    dto: RadiologyTestsDTO
  ): Promise<{ success: boolean; data?: RadiologyTestsDTO; error?: string }> {
    try {
      const response = await apiClient.post<RadiologyTestsDTO>(
        "/api/v1/RadiologyTests/Update",
        dto
      );
      return { success: true, data: response.data || dto };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to update radiology test.",
      };
    }
  }

  static async delete(id: number): Promise<boolean> {
    try {
      const response = await apiClient.post(
        `/api/v1/RadiologyTests/delete?id=${encodeURIComponent(id)}`
      );
      return response.success;
    } catch {
      return false;
    }
  }
}
