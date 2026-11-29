/**
 * PulseID Emergency Contacts API Service
 *
 * Implements real backend CRUD operations for patient emergency contacts.
 * Source of Truth: OpenAPI Tag "EmergencyContact", Base route: /api/v1/EmergencyContact
 */

import { apiClient } from "./client";
import { EmergencyContactDTO, PaginatedResult } from "./types";

export class EmergencyContactService {
  /**
   * Fetches emergency contacts for a patient.
   * Endpoint: GET /api/v1/EmergencyContact/GetAll
   */
  static async getAll(
    patientId: string,
    pageNumber: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedResult<EmergencyContactDTO>> {
    if (!patientId?.trim()) {
      return { pageNumber, pageSize, totalCount: 0, result: [] };
    }
    const params = new URLSearchParams({
      PageNumber: String(pageNumber),
      PageSize: String(pageSize),
      PatientId: patientId.trim(),
    });

    const response = await apiClient.get<PaginatedResult<EmergencyContactDTO>>(
      `/api/v1/EmergencyContact/GetAll?${params.toString()}`
    );
    const data = response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
    return {
      ...data,
      result: (data.result || []).filter((c) => !c.patientId || c.patientId === patientId.trim()),
    };
  }

  static async getById(id: number): Promise<EmergencyContactDTO | null> {
    try {
      const response = await apiClient.get<EmergencyContactDTO>(
        `/api/v1/EmergencyContact/getById?id=${encodeURIComponent(id)}`
      );
      return response.data || null;
    } catch {
      return null;
    }
  }

  static async create(
    dto: Omit<EmergencyContactDTO, "id">
  ): Promise<{ success: boolean; data?: EmergencyContactDTO; error?: string }> {
    try {
      const payload: EmergencyContactDTO = {
        patientId: dto.patientId,
        name: dto.name || dto.fullName || "",
        phoneNumber: dto.phoneNumber || dto.phone || "",
        relationShip: dto.relationShip || dto.relationship || "",
        date: dto.date || new Date().toISOString(),
      };

      const response = await apiClient.post<EmergencyContactDTO>(
        "/api/v1/EmergencyContact/Create",
        payload
      );
      return { success: true, data: response.data || payload };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to create emergency contact.",
      };
    }
  }

  static async update(
    dto: EmergencyContactDTO
  ): Promise<{ success: boolean; data?: EmergencyContactDTO; error?: string }> {
    try {
      const payload: EmergencyContactDTO = {
        id: typeof dto.id === "number" ? dto.id : Number(dto.id),
        patientId: dto.patientId,
        name: dto.name || dto.fullName || "",
        phoneNumber: dto.phoneNumber || dto.phone || "",
        relationShip: dto.relationShip || dto.relationship || "",
        date: dto.date || new Date().toISOString(),
      };

      const response = await apiClient.post<EmergencyContactDTO>(
        "/api/v1/EmergencyContact/Update",
        payload
      );
      return { success: true, data: response.data || payload };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to update emergency contact.",
      };
    }
  }

  static async delete(id: number): Promise<boolean> {
    try {
      const response = await apiClient.post(
        `/api/v1/EmergencyContact/delete?id=${encodeURIComponent(id)}`
      );
      return response.success;
    } catch {
      return false;
    }
  }
}
