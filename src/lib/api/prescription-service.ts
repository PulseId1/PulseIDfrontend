/**
 * PulseID Prescription API Service
 *
 * Implements real backend communication for Prescriptions.
 * Source of Truth: OpenAPI Tag "Prescription", Base route: /api/v1/Prescription
 */

import { apiClient } from "./client";
import { PrescriptionDTO, PaginatedResult } from "./types";

export class PrescriptionService {
  /**
   * Fetches prescriptions for a patient (Swagger v2 requires top-level PatientId).
   * Endpoint: GET /api/v1/Prescription/GetAll
   */
  static async getAllPrescriptions(
    patientId?: string,
    doctorId?: string,
    pageNumber: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedResult<PrescriptionDTO>> {
    if (!patientId || !patientId.trim()) {
      return { pageNumber, pageSize, totalCount: 0, result: [] };
    }
    const params = new URLSearchParams({
      PageNumber: String(pageNumber),
      PageSize: String(pageSize),
      PatientId: patientId.trim(),
    });

    const response = await apiClient.get<PaginatedResult<PrescriptionDTO>>(
      `/api/v1/Prescription/GetAll?${params.toString()}`
    );
    const data = response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
    let filtered = (data.result || []).filter((r) => !r.patientId || r.patientId === patientId.trim());
    if (doctorId && doctorId.trim()) {
      filtered = filtered.filter((r) => r.doctorId === doctorId.trim());
    }
    return { ...data, result: filtered };
  }

  /**
   * Retrieves a prescription by its primary ID.
   * Endpoint: GET /api/v1/Prescription/getById?id={id}
   */
  static async getById(id: number): Promise<PrescriptionDTO | null> {
    try {
      const response = await apiClient.get<PrescriptionDTO>(
        `/api/v1/Prescription/getById?id=${encodeURIComponent(id)}`
      );
      return response.data || null;
    } catch {
      return null;
    }
  }

  /**
   * Creates a new prescription on the live backend.
   * Endpoint: POST /api/v1/Prescription/Create
   */
  static async createPrescription(
    dto: Omit<PrescriptionDTO, "id">
  ): Promise<{ success: boolean; data?: PrescriptionDTO; error?: string }> {
    try {
      const payload: PrescriptionDTO = {
        patientId: dto.patientId,
        doctorId: dto.doctorId,
        name: dto.name,
        description: dto.description || "",
        note: dto.note || "",
        results: dto.results || "",
        date: dto.date || new Date().toISOString(),
        ...(typeof dto.statusId === "number" ? { statusId: dto.statusId } : {}),
        ...(dto.pharmacyName ? { pharmacyName: dto.pharmacyName } : {}),
        ...(dto.pharmacyDescription ? { pharmacyDescription: dto.pharmacyDescription } : {}),
        ...(dto.pharmacyDoctorName ? { pharmacyDoctorName: dto.pharmacyDoctorName } : {}),
        ...(dto.pharmacistId ? { pharmacistId: dto.pharmacistId } : {}),
        ...(dto.dispensedDate ? { dispensedDate: dto.dispensedDate } : {}),
        ...(dto.receiptNumber ? { receiptNumber: dto.receiptNumber } : {}),
        ...(dto.dispensingNotes ? { dispensingNotes: dto.dispensingNotes } : {}),
      };

      const response = await apiClient.post<PrescriptionDTO>(
        "/api/v1/Prescription/Create",
        payload
      );
      return { success: true, data: response.data || payload };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to create prescription.",
      };
    }
  }

  /**
   * Updates an existing prescription.
   * Endpoint: POST /api/v1/Prescription/Update
   */
  static async updatePrescription(
    dto: PrescriptionDTO
  ): Promise<{ success: boolean; data?: PrescriptionDTO; error?: string }> {
    try {
      const response = await apiClient.post<PrescriptionDTO>(
        "/api/v1/Prescription/Update",
        dto
      );
      return { success: true, data: response.data || dto };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to update prescription.",
      };
    }
  }

  /**
   * Deletes a prescription by ID.
   * Endpoint: POST /api/v1/Prescription/delete?id={id}
   */
  static async deletePrescription(id: number): Promise<boolean> {
    try {
      const response = await apiClient.post(
        `/api/v1/Prescription/delete?id=${encodeURIComponent(id)}`
      );
      return response.success;
    } catch {
      return false;
    }
  }
}
