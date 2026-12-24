/**
 * PulseID Pharmacy API Service
 *
 * Dedicated endpoints for Pharmacist dashboard, incoming prescription queue,
 * dispensing, OTC history, and patient safety summary.
 *
 * Endpoints:
 * - GET  /api/v1/Pharmacy/Dashboard
 * - GET  /api/v1/Pharmacy/IncomingPrescriptions?StatusId=&PatientId=&PageNumber=&PageSize=
 * - POST /api/v1/Pharmacy/Dispense
 * - GET  /api/v1/Pharmacy/OtcHistory?PatientId=&PageNumber=&PageSize=
 * - GET  /api/v1/Pharmacy/PatientSummary?PatientId=
 */

import { apiClient } from "./client";
import {
  DispenseDTO,
  IncomingPrescriptionDTO,
  OTCDTO,
  PaginatedResult,
  PharmacyDashboardDTO,
  PharmacyPatientSummaryDTO,
} from "./types";

export class PharmacyService {
  static async getDashboard(): Promise<PharmacyDashboardDTO | null> {
    const response = await apiClient.get<PharmacyDashboardDTO>(
      "/api/v1/Pharmacy/Dashboard"
    );
    return response.data || null;
  }

  static async getIncomingPrescriptions(params: {
    statusId?: number;
    patientId?: string;
    pageNumber?: number;
    pageSize?: number;
  } = {}): Promise<PaginatedResult<IncomingPrescriptionDTO>> {
    const pageNumber = params.pageNumber ?? 1;
    const pageSize = params.pageSize ?? 50;
    const qs = new URLSearchParams({
      PageNumber: String(pageNumber),
      PageSize: String(pageSize),
    });
    if (typeof params.statusId === "number") {
      qs.set("StatusId", String(params.statusId));
    }
    if (params.patientId?.trim()) {
      qs.set("PatientId", params.patientId.trim());
    }
    const response = await apiClient.get<PaginatedResult<IncomingPrescriptionDTO>>(
      `/api/v1/Pharmacy/IncomingPrescriptions?${qs.toString()}`
    );
    return response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
  }

  static async dispense(
    dto: DispenseDTO
  ): Promise<{ success: boolean; data?: IncomingPrescriptionDTO; error?: string }> {
    try {
      const response = await apiClient.post<IncomingPrescriptionDTO>(
        "/api/v1/Pharmacy/Dispense",
        dto
      );
      return { success: true, data: response.data };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to dispense prescription.",
      };
    }
  }

  static async getOtcHistory(params: {
    patientId?: string;
    pageNumber?: number;
    pageSize?: number;
  } = {}): Promise<PaginatedResult<OTCDTO>> {
    const pageNumber = params.pageNumber ?? 1;
    const pageSize = params.pageSize ?? 50;
    const qs = new URLSearchParams({
      PageNumber: String(pageNumber),
      PageSize: String(pageSize),
    });
    if (params.patientId?.trim()) {
      qs.set("PatientId", params.patientId.trim());
    }
    const response = await apiClient.get<PaginatedResult<OTCDTO>>(
      `/api/v1/Pharmacy/OtcHistory?${qs.toString()}`
    );
    return response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
  }

  static async getPatientSummary(
    patientId: string
  ): Promise<PharmacyPatientSummaryDTO | null> {
    if (!patientId?.trim()) return null;
    const response = await apiClient.get<PharmacyPatientSummaryDTO>(
      `/api/v1/Pharmacy/PatientSummary?PatientId=${encodeURIComponent(patientId.trim())}`
    );
    return response.data || null;
  }
}
