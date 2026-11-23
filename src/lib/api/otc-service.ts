/**
 * PulseID OTC (Over-The-Counter) Medications API Service
 *
 * Implements real backend communication for Pharmacist OTC entries.
 * Source of Truth: OpenAPI Tag "OTC", Base route: /api/v1/OTC
 */

import { apiClient } from "./client";
import { OTCDTO, PaginatedResult } from "./types";

export class OTCService {
  /**
   * Fetches OTC medication logs with optional patientId or doctorId filter.
   * Endpoint: GET /api/v1/OTC/GetAll
   */
  static async getAll(
    patientId?: string,
    doctorId?: string,
    pageNumber: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedResult<OTCDTO>> {
    const params = new URLSearchParams({
      PageNumber: String(pageNumber),
      PageSize: String(pageSize),
    });

    if (patientId && patientId.trim()) {
      params.append("Filter.PatientId", patientId.trim());
    }
    if (doctorId && doctorId.trim()) {
      params.append("Filter.DoctorId", doctorId.trim());
    }

    try {
      const response = await apiClient.get<PaginatedResult<OTCDTO>>(
        `/api/v1/OTC/GetAll?${params.toString()}`
      );
      return response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
    } catch {
      return { pageNumber, pageSize, totalCount: 0, result: [] };
    }
  }

  static async getById(id: number): Promise<OTCDTO | null> {
    try {
      const response = await apiClient.get<OTCDTO>(
        `/api/v1/OTC/getById?id=${encodeURIComponent(id)}`
      );
      return response.data || null;
    } catch {
      return null;
    }
  }

  static async create(
    dto: Omit<OTCDTO, "id">
  ): Promise<{ success: boolean; data?: OTCDTO; error?: string }> {
    try {
      const response = await apiClient.post<OTCDTO>(
        "/api/v1/OTC/Create",
        dto
      );
      return { success: true, data: response.data || (dto as OTCDTO) };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to record OTC medication.",
      };
    }
  }

  static async update(
    dto: OTCDTO
  ): Promise<{ success: boolean; data?: OTCDTO; error?: string }> {
    try {
      const response = await apiClient.post<OTCDTO>(
        "/api/v1/OTC/Update",
        dto
      );
      return { success: true, data: response.data || dto };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to update OTC record.",
      };
    }
  }

  static async delete(id: number): Promise<boolean> {
    try {
      const response = await apiClient.post(
        `/api/v1/OTC/delete?id=${encodeURIComponent(id)}`
      );
      return response.success;
    } catch {
      return false;
    }
  }
}
