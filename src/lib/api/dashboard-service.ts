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
    const response = await apiClient.get<
      DashboardDoctorPatientItem[] | { result?: DashboardDoctorPatientItem[] }
    >(`/api/v1/DashBoard/GetDoctorsPatients?Id=${encodeURIComponent(doctorId)}`);
    const d = response.data;
    if (Array.isArray(d)) return d;
    if (d && typeof d === "object" && Array.isArray(d.result)) return d.result;
    return [];
  }

  /**
   * Fetches patient access requests directed to or from a doctor.
   * Endpoint: GET /api/v1/DashBoard/GetDoctorsPatientsRequets?Id={doctorId}&StatusId={statusId}
   * Note: Swagger requires both Id and StatusId (1=Pending, 2=Approved, 3=Reject).
   * When statusId is omitted, queries all 3 status buckets in parallel and deduplicates.
   */
  static async getDoctorsPatientsRequests(
    doctorId: string,
    statusId?: number
  ): Promise<DashboardDoctorRequestItem[]> {
    const fetchForStatus = async (st: number): Promise<DashboardDoctorRequestItem[]> => {
      const response = await apiClient.get<
        DashboardDoctorRequestItem[] | { result?: DashboardDoctorRequestItem[] }
      >(
        `/api/v1/DashBoard/GetDoctorsPatientsRequets?Id=${encodeURIComponent(doctorId)}&StatusId=${encodeURIComponent(st)}`
      );
      const d = response.data;
      const list = Array.isArray(d)
        ? d
        : d && typeof d === "object" && Array.isArray(d.result)
          ? d.result
          : [];
      return list.map((item) => ({
        ...item,
        statusId: typeof item.statusId === "number" ? item.statusId : st,
      }));
    };

    if (statusId !== undefined) {
      return fetchForStatus(statusId);
    }

    const settled = await Promise.allSettled([
      fetchForStatus(1),
      fetchForStatus(2),
      fetchForStatus(3),
      fetchForStatus(4),
    ]);
    const merged: DashboardDoctorRequestItem[] = [];
    const seenIds = new Set<string>();
    let firstRejection: unknown = null;
    let fulfilledCount = 0;

    for (const res of settled) {
      if (res.status === "fulfilled") {
        fulfilledCount += 1;
        for (const row of res.value) {
          const key = row.id !== undefined ? String(row.id) : `${row.patientId ?? ""}-${row.date ?? ""}-${merged.length}`;
          if (!seenIds.has(key)) {
            seenIds.add(key);
            merged.push(row);
          }
        }
      } else if (!firstRejection) {
        firstRejection = res.reason;
      }
    }

    if (fulfilledCount === 0 && firstRejection) {
      throw firstRejection;
    }

    return merged;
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
