/**
 * PulseID Provider Dashboard API Service
 *
 * Implements real backend communication for Doctor dashboard views and patient search.
 * Source of Truth: OpenAPI Tag "DashBoard", Base route: /api/v1/DashBoard
 */

import { apiClient } from "./client";
import { DashboardDoctorPatientItem, DashboardDoctorRequestItem } from "./types";

export class DashboardService {
  /**
   * Fetches doctor dashboard aggregate data.
   * Endpoint: GET /api/v1/DashBoard/GetDoctorsDashBoard?id={doctorId}
   */
  static async getDoctorsDashboard(doctorId: string): Promise<Record<string, unknown> | null> {
    const response = await apiClient.get<Record<string, unknown>>(
      `/api/v1/DashBoard/GetDoctorsDashBoard?id=${encodeURIComponent(doctorId)}`
    );
    return response.data || null;
  }

  /**
   * Fetches the list of patients associated with a doctor.
   * Endpoint: GET /api/v1/DashBoard/GetDoctorsPatients?Id={doctorId}
   */
  static async getDoctorsPatients(doctorId: string): Promise<DashboardDoctorPatientItem[]> {
    const response = await apiClient.get<DashboardDoctorPatientItem[]>(
      `/api/v1/DashBoard/GetDoctorsPatients?Id=${encodeURIComponent(doctorId)}`
    );
    return Array.isArray(response.data) ? response.data : [];
  }

  /**
   * Fetches patient access requests directed to or from a doctor.
   * Endpoint: GET /api/v1/DashBoard/GetDoctorsPatientsRequets?Id={doctorId}&StatusId={statusId}
   */
  static async getDoctorsPatientsRequests(
    doctorId: string,
    statusId?: number
  ): Promise<DashboardDoctorRequestItem[]> {
    const qs = statusId !== undefined
      ? `?Id=${encodeURIComponent(doctorId)}&StatusId=${encodeURIComponent(statusId)}`
      : `?Id=${encodeURIComponent(doctorId)}`;

    const response = await apiClient.get<DashboardDoctorRequestItem[]>(
      `/api/v1/DashBoard/GetDoctorsPatientsRequets${qs}`
    );
    return Array.isArray(response.data) ? response.data : [];
  }

  /**
   * Counts requests by status type for a doctor.
   * Endpoint: GET /api/v1/DashBoard/DoctorsRequestsStatusTypeCount?Id={doctorId}
   */
  static async getRequestsStatusTypeCount(doctorId: string): Promise<Record<string, unknown> | null> {
    try {
      const response = await apiClient.get<Record<string, unknown>>(
        `/api/v1/DashBoard/DoctorsRequestsStatusTypeCount?Id=${encodeURIComponent(doctorId)}`
      );
      return response.data || null;
    } catch {
      return null;
    }
  }

  /**
   * Searches patients across the database by nationalId, name, or phone.
   * Swagger v2 removed /api/v1/DashBoard/GetPatients (404) and moved search to:
   * GET /api/v1/Patient/GetAll?SearchWord={searchWord}
   */
  static async searchPatients(searchWord: string): Promise<DashboardDoctorPatientItem[]> {
    if (!searchWord || !searchWord.trim()) return [];
    const response = await apiClient.get<
      DashboardDoctorPatientItem[] | { result?: DashboardDoctorPatientItem[] }
    >(`/api/v1/Patient/GetAll?SearchWord=${encodeURIComponent(searchWord.trim())}`);
    const d = response.data;
    if (Array.isArray(d)) return d;
    if (d && typeof d === "object" && Array.isArray(d.result)) return d.result;
    return [];
  }

  /**
   * Retrieves full patient details by ID for provider view.
   * Swagger v2 removed /api/v1/DashBoard/GetPatientDetailsById (404); routes to:
   * GET /api/v1/Patient/getById?Id={patientId}
   */
  static async getPatientDetailsById(patientId: string): Promise<Record<string, unknown> | null> {
    const response = await apiClient.get<Record<string, unknown>>(
      `/api/v1/Patient/getById?Id=${encodeURIComponent(patientId)}`
    );
    return response.data || null;
  }
}
