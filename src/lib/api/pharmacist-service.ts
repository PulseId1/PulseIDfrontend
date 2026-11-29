/**
 * PulseID Pharmacist API Service
 *
 * Implements real backend communication for Pharmacist registration and profiles.
 * Source of Truth: OpenAPI Tag "DoctorAndPharmacy", Endpoint: /api/v1/Doctor/Create with TypeId: 3
 *
 * Operational rules:
 * - Content-Type for Doctor/Create is multipart/form-data.
 * - Role TypeId is strictly 3 for Pharmacists.
 * - Content-Type header is NEVER set manually on FormData (browser generates boundary).
 */

import { apiClient, ApiError } from "./client";
import { UserAddUpdateDoctorDTO, PaginatedResult } from "./types";

export interface PharmacistRegisterPayload {
  id?: string;
  nameEn: string;
  nameAr?: string;
  birthDate?: string;
  genderTypeId: number;
  email: string;
  phone: string;
  nationalId: string;
  address?: string;
  userName?: string;
  password?: string;
  stateId?: number;
  cityId?: number;
  license: string;
  pharmacyLicenseFile?: File | Blob;
  professionalIdFile?: File | Blob;
  pharmacyLicenseName?: string;
  professionalIdName?: string;
}

export class PharmacistService {
  /**
   * Registers a new pharmacist using multipart/form-data.
   * Endpoint: POST /api/v1/Doctor/Create (TypeId: 3 under DoctorAndPharmacy controller)
   */
  static async registerPharmacist(
    payload: PharmacistRegisterPayload | FormData
  ): Promise<{ success: boolean; data?: unknown; error?: string; validationErrors?: Record<string, string[]> }> {
    let formData: FormData;

    if (payload instanceof FormData) {
      formData = payload;
      // Ensure TypeId 3 is set for Pharmacist
      if (!formData.has("TypeId")) {
        formData.append("TypeId", "3");
      }
    } else {
      formData = new FormData();
      formData.append("NameEn", payload.nameEn);
      formData.append("NameAr", payload.nameAr || payload.nameEn);
      formData.append("BirthDate", payload.birthDate || "1988-01-01T00:00:00.000Z");
      formData.append("GenderTypeId", String(payload.genderTypeId || 1));
      formData.append("TypeId", "3"); // Pharmacist
      formData.append("Email", payload.email);
      formData.append("Phone", payload.phone);
      formData.append("NationalId", payload.nationalId);
      formData.append("Address", payload.address || "");
      // Pharmacist login (loginType=3) matches Email
      formData.append("UserName", payload.userName || payload.email);
      formData.append("Password", payload.password || "");
      if (payload.license) {
        formData.append("License", payload.license);
      }

      if (payload.stateId !== undefined && payload.stateId !== null) {
        formData.append("StateId", String(payload.stateId));
      }
      if (payload.cityId !== undefined && payload.cityId !== null) {
        formData.append("CityId", String(payload.cityId));
      }

      if (payload.pharmacyLicenseFile) {
        formData.append("MedicalLicense", payload.pharmacyLicenseFile);
        formData.append("MedicalLicenseName", payload.pharmacyLicenseName || "pharmacy_license.pdf");
      }
      if (payload.professionalIdFile) {
        formData.append("ProfessionalID", payload.professionalIdFile);
        formData.append("ProfessionalIDName", payload.professionalIdName || "syndicate_id.pdf");
      }
    }

    try {
      const response = await apiClient.post<Record<string, unknown>>(
        "/api/v1/Registration/Registration",
        formData,
        { skipAuth: true, timeoutMs: 25000 }
      );
      return { success: true, data: response.data };
    } catch (err) {
      if (err instanceof ApiError) {
        return {
          success: false,
          error: err.message,
          validationErrors: err.validationErrors,
        };
      }
      return {
        success: false,
        error: err instanceof Error ? err.message : "An unexpected error occurred during pharmacist registration.",
      };
    }
  }

  /**
   * Retrieves a pharmacist profile by ID.
   * Endpoint: GET /api/v1/Doctor/getById?id={id}
   */
  static async getPharmacistById(id: string): Promise<UserAddUpdateDoctorDTO | null> {
    const response = await apiClient.get<UserAddUpdateDoctorDTO>(
      `/api/v1/Doctor/getById?id=${encodeURIComponent(id)}`
    );
    return response.data || null;
  }

  /**
   * Fetches all registered pharmacists/doctors.
   * Endpoint: GET /api/v1/Doctor/GetAll
   */
  static async getAll(pageNumber = 1, pageSize = 50): Promise<UserAddUpdateDoctorDTO[]> {
    try {
      const response = await apiClient.get<PaginatedResult<UserAddUpdateDoctorDTO>>(
        `/api/v1/Doctor/GetAll?PageNumber=${pageNumber}&PageSize=${pageSize}`
      );
      return (response.data?.result || []).filter((d) => d.typeId === 3);
    } catch {
      return [];
    }
  }

  static async updatePharmacist(
    dto: Partial<UserAddUpdateDoctorDTO> & { id: string }
  ): Promise<{ success: boolean; data?: UserAddUpdateDoctorDTO; error?: string }> {
    try {
      const response = await apiClient.post<UserAddUpdateDoctorDTO>(
        "/api/v1/Doctor/Update",
        { ...dto, typeId: dto.typeId ?? 3 }
      );
      return { success: true, data: response.data };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to update pharmacist profile.",
      };
    }
  }

  static async deletePharmacist(id: string): Promise<boolean> {
    const response = await apiClient.post(
      `/api/v1/Doctor/delete?id=${encodeURIComponent(id)}`
    );
    return response.success;
  }
}
