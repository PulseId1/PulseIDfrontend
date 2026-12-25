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
  genderTypeId?: number;
  bloodTypeId?: number;
  countryId?: number;
  email: string;
  phone: string;
  nationalId: string;
  address?: string;
  userName?: string;
  password?: string;
  stateId?: number;
  cityId?: number;
  license?: string;
  specialization?: string;
  clinicHospital?: string;
  profileImageFile?: File | Blob;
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
      if (payload.birthDate && payload.birthDate.trim()) {
        const dob = payload.birthDate.includes("T")
          ? payload.birthDate
          : `${payload.birthDate.trim()}T00:00:00.000Z`;
        formData.append("BirthDate", dob);
      }
      if (typeof payload.genderTypeId === "number" && payload.genderTypeId > 0) {
        formData.append("GenderTypeId", String(payload.genderTypeId));
      }
      if (typeof payload.bloodTypeId === "number" && payload.bloodTypeId > 0) {
        formData.append("BloodTypeId", String(payload.bloodTypeId));
      }
      if (typeof payload.countryId === "number" && payload.countryId > 0) {
        formData.append("CountryId", String(payload.countryId));
      }
      formData.append("TypeId", "3"); // Pharmacist
      formData.append("Email", payload.email);
      formData.append("Phone", payload.phone);
      formData.append("NationalId", payload.nationalId);
      formData.append("Address", payload.address || "");
      // Backend requires UserName matching ^[a-zA-Z0-9._-]{3,50}$ (email with @/+ is rejected)
      const sanitizedUserName =
        payload.userName?.trim() ||
        payload.phone?.trim() ||
        payload.email.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 50);
      formData.append("UserName", sanitizedUserName);
      formData.append("Password", payload.password || "");
      if (payload.license && payload.license.trim()) {
        formData.append("License", payload.license.trim());
      }

      if (payload.stateId !== undefined && payload.stateId !== null) {
        formData.append("StateId", String(payload.stateId));
      }
      if (payload.cityId !== undefined && payload.cityId !== null) {
        formData.append("CityId", String(payload.cityId));
      }
      if (payload.specialization) {
        formData.append("Specialization", payload.specialization);
      }
      if (payload.clinicHospital) {
        formData.append("Clinic_Hospital", payload.clinicHospital);
        formData.append("PharmacyName", payload.clinicHospital);
      }
      if (payload.profileImageFile) {
        formData.append("ProfileImage", payload.profileImageFile);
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
   * Fetches all registered pharmacists using server-side Filter.TypeId=3.
   * Endpoint: GET /api/v1/Doctor/GetAll?Filter.TypeId=3
   */
  static async getAll(pageNumber = 1, pageSize = 50, searchWord?: string): Promise<UserAddUpdateDoctorDTO[]> {
    try {
      const qs = new URLSearchParams({
        PageNumber: String(pageNumber),
        PageSize: String(pageSize),
        "Filter.TypeId": "3",
      });
      if (searchWord?.trim()) {
        qs.set("Filter.SearchWord", searchWord.trim());
      }
      const response = await apiClient.get<PaginatedResult<UserAddUpdateDoctorDTO>>(
        `/api/v1/Doctor/GetAll?${qs.toString()}`
      );
      return (response.data?.result || []).filter((d) => !d.typeId || d.typeId === 3);
    } catch {
      return [];
    }
  }

  /**
   * Updates a pharmacist profile via multipart/form-data (matching updated OpenAPI contract).
   * Endpoint: POST /api/v1/Doctor/Update
   */
  static async updatePharmacist(
    dto: (Partial<UserAddUpdateDoctorDTO> & {
      id: string;
      profileImageFile?: File | Blob;
      medicalLicenseFile?: File | Blob;
      professionalIdFile?: File | Blob;
    }) | FormData
  ): Promise<{ success: boolean; data?: UserAddUpdateDoctorDTO; error?: string }> {
    try {
      let body: FormData;
      if (dto instanceof FormData) {
        body = dto;
        if (!body.has("TypeId")) body.append("TypeId", "3");
      } else {
        body = new FormData();
        const appendIfSet = (key: string, val: unknown) => {
          if (val !== undefined && val !== null && String(val).trim() !== "") {
            body.append(key, String(val));
          }
        };
        appendIfSet("Id", dto.id);
        appendIfSet("TypeId", dto.typeId ?? 3);
        appendIfSet("NameAr", dto.nameAr);
        appendIfSet("NameEn", dto.nameEn);
        appendIfSet("BirthDate", dto.birthDate);
        appendIfSet("GenderTypeId", dto.genderTypeId);
        appendIfSet("Email", dto.email);
        appendIfSet("Phone", dto.phone);
        appendIfSet("NationalId", dto.nationalId);
        appendIfSet("Address", dto.address);
        appendIfSet("BloodTypeId", dto.bloodTypeId);
        appendIfSet("UserName", dto.userName);
        appendIfSet("Password", dto.password);
        appendIfSet("CountryId", dto.countryId);
        appendIfSet("StateId", dto.stateId);
        appendIfSet("CityId", dto.cityId);
        appendIfSet("License", dto.license);
        appendIfSet("Specialization", dto.specialization);
        appendIfSet("Clinic_Hospital", dto.clinic_Hospital);
        appendIfSet("PharmacyName", dto.pharmacyName);
        appendIfSet("ProfileImageName", dto.profileImageName);
        appendIfSet("MedicalLicenseName", dto.medicalLicenseName);
        appendIfSet("ProfessionalIDName", dto.professionalIDName);
        if (dto.profileImageFile) body.append("ProfileImage", dto.profileImageFile);
        if (dto.medicalLicenseFile) body.append("MedicalLicense", dto.medicalLicenseFile);
        if (dto.professionalIdFile) body.append("ProfessionalID", dto.professionalIdFile);
      }

      const response = await apiClient.post<UserAddUpdateDoctorDTO>(
        "/api/v1/Doctor/Update",
        body,
        { timeoutMs: 25000 }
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
