/**
 * PulseID Medication Reminders API Service
 *
 * Canonical v1 Endpoints (MedicationRemindersController):
 * - GET  /api/v1/MedicationReminders/GetAll?PatientId=&EnabledOnly=
 * - POST /api/v1/MedicationReminders/Create
 * - POST /api/v1/MedicationReminders/Update
 * - POST /api/v1/MedicationReminders/Toggle?id=&enabled=
 * - POST /api/v1/MedicationReminders/MarkTaken?id=
 * - POST /api/v1/MedicationReminders/Snooze?id=&minutes=
 * - POST /api/v1/MedicationReminders/Delete?id=
 */

import { apiClient, ApiError } from "./client";
import type {
  CreateMedicationReminderRequest,
  MedicationReminderResponse,
  UpdateMedicationReminderRequest,
} from "./types";

export interface ReminderServiceResult<T> {
  success: boolean;
  statusCode?: number;
  data?: T;
  error?: string;
}

function toReminderError<T>(err: unknown, fallback: string): ReminderServiceResult<T> {
  if (err instanceof ApiError) {
    return {
      success: false,
      statusCode: err.statusCode,
      error: err.message || fallback,
    };
  }
  return {
    success: false,
    error: err instanceof Error ? err.message : fallback,
  };
}

export class MedicationRemindersService {
  static async getAll(
    patientId?: string,
    enabledOnly: boolean = false
  ): Promise<ReminderServiceResult<MedicationReminderResponse[]>> {
    try {
      const qs = new URLSearchParams();
      if (patientId?.trim()) qs.set("PatientId", patientId.trim());
      if (enabledOnly) qs.set("EnabledOnly", "true");
      const suffix = qs.toString() ? `?${qs.toString()}` : "";
      const response = await apiClient.get<MedicationReminderResponse[]>(
        `/api/v1/MedicationReminders/GetAll${suffix}`
      );
      return {
        success: true,
        statusCode: 200,
        data: Array.isArray(response.data) ? response.data : [],
      };
    } catch (err) {
      return toReminderError(err, "Failed to load medication reminders.");
    }
  }

  static async create(
    payload: CreateMedicationReminderRequest
  ): Promise<ReminderServiceResult<MedicationReminderResponse>> {
    try {
      const response = await apiClient.post<MedicationReminderResponse>(
        "/api/v1/MedicationReminders/Create",
        payload
      );
      return { success: true, statusCode: 200, data: response.data };
    } catch (err) {
      return toReminderError(err, "Failed to create medication reminder.");
    }
  }

  static async update(
    payload: UpdateMedicationReminderRequest
  ): Promise<ReminderServiceResult<MedicationReminderResponse>> {
    try {
      const response = await apiClient.post<MedicationReminderResponse>(
        "/api/v1/MedicationReminders/Update",
        payload
      );
      return { success: true, statusCode: 200, data: response.data };
    } catch (err) {
      return toReminderError(err, "Failed to update medication reminder.");
    }
  }

  static async toggle(
    id: number,
    enabled: boolean
  ): Promise<ReminderServiceResult<MedicationReminderResponse>> {
    try {
      const response = await apiClient.post<MedicationReminderResponse>(
        `/api/v1/MedicationReminders/Toggle?id=${encodeURIComponent(id)}&enabled=${enabled ? "true" : "false"}`,
        {}
      );
      return { success: true, statusCode: 200, data: response.data };
    } catch (err) {
      return toReminderError(err, "Failed to toggle medication reminder.");
    }
  }

  static async markTaken(
    id: number
  ): Promise<ReminderServiceResult<MedicationReminderResponse>> {
    try {
      const response = await apiClient.post<MedicationReminderResponse>(
        `/api/v1/MedicationReminders/MarkTaken?id=${encodeURIComponent(id)}`,
        {}
      );
      return { success: true, statusCode: 200, data: response.data };
    } catch (err) {
      return toReminderError(err, "Failed to mark dose as taken.");
    }
  }

  static async snooze(
    id: number,
    minutes: number = 15
  ): Promise<ReminderServiceResult<MedicationReminderResponse>> {
    try {
      const response = await apiClient.post<MedicationReminderResponse>(
        `/api/v1/MedicationReminders/Snooze?id=${encodeURIComponent(id)}&minutes=${encodeURIComponent(minutes)}`,
        {}
      );
      return { success: true, statusCode: 200, data: response.data };
    } catch (err) {
      return toReminderError(err, "Failed to snooze medication reminder.");
    }
  }

  static async remove(id: number): Promise<ReminderServiceResult<void>> {
    try {
      await apiClient.post<unknown>(
        `/api/v1/MedicationReminders/Delete?id=${encodeURIComponent(id)}`,
        {}
      );
      return { success: true, statusCode: 200 };
    } catch (err) {
      return toReminderError(err, "Failed to delete medication reminder.");
    }
  }
}
