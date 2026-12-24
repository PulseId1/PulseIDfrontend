/**
 * PulseID Account & Verification API Service
 *
 * Endpoints:
 * - POST /api/v1/Account/ProfileImage (multipart/form-data)
 * - POST /api/v1/Account/ProfileImage/delete
 * - GET  /api/v1/Account/Verification?userId=
 * - POST /api/v1/Account/VerificationDocuments?License= (multipart/form-data)
 * - GET  /api/v1/Account/VerificationDocument?userId=&kind=
 * - GET  /api/v1/Account/PendingVerifications?PageNumber=&PageSize=
 * - POST /api/v1/Account/Verify
 */

import { apiClient, ApiError } from "./client";
import { PaginatedResult, VerificationDTO, VerificationDecisionDTO } from "./types";

export class AccountService {
  static async uploadProfileImage(
    file: File | Blob,
    fileName?: string
  ): Promise<{ success: boolean; url?: string; error?: string }> {
    try {
      const fd = new FormData();
      if (file instanceof File) {
        fd.append("ProfileImage", file);
      } else {
        fd.append("ProfileImage", file, fileName || "profile-image.png");
      }
      const response = await apiClient.post<string>(
        "/api/v1/Account/ProfileImage",
        fd,
        { timeoutMs: 25000 }
      );
      return {
        success: true,
        url: typeof response.data === "string" ? response.data : undefined,
      };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof ApiError
            ? err.message
            : err instanceof Error
            ? err.message
            : "Failed to upload profile image.",
      };
    }
  }

  static async deleteProfileImage(): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await apiClient.post<unknown>("/api/v1/Account/ProfileImage/delete");
      return { success: response.success };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to delete profile image.",
      };
    }
  }

  static async getVerification(userId?: string): Promise<VerificationDTO | null> {
    const qs = userId?.trim() ? `?userId=${encodeURIComponent(userId.trim())}` : "";
    const response = await apiClient.get<VerificationDTO>(`/api/v1/Account/Verification${qs}`);
    return response.data || null;
  }

  static async uploadVerificationDocuments(params: {
    license?: string;
    medicalLicense?: File | Blob;
    professionalID?: File | Blob;
  }): Promise<{ success: boolean; data?: VerificationDTO; error?: string }> {
    try {
      const fd = new FormData();
      if (params.medicalLicense) {
        fd.append("MedicalLicense", params.medicalLicense);
      }
      if (params.professionalID) {
        fd.append("ProfessionalID", params.professionalID);
      }
      const qs = params.license?.trim()
        ? `?License=${encodeURIComponent(params.license.trim())}`
        : "";
      const response = await apiClient.post<VerificationDTO>(
        `/api/v1/Account/VerificationDocuments${qs}`,
        fd,
        { timeoutMs: 30000 }
      );
      return { success: true, data: response.data };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to upload verification documents.",
      };
    }
  }

  static async downloadVerificationDocument(
    userId: string,
    kind: string
  ): Promise<{ blob: Blob; contentType: string; fileName?: string }> {
    const qs = `?userId=${encodeURIComponent(userId)}&kind=${encodeURIComponent(kind)}`;
    return apiClient.getBlob(`/api/v1/Account/VerificationDocument${qs}`, {
      timeoutMs: 30000,
    });
  }

  static async getPendingVerifications(
    pageNumber: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedResult<VerificationDTO>> {
    const qs = `?PageNumber=${pageNumber}&PageSize=${pageSize}`;
    const response = await apiClient.get<PaginatedResult<VerificationDTO>>(
      `/api/v1/Account/PendingVerifications${qs}`
    );
    return response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
  }

  static async verifyAccount(
    dto: VerificationDecisionDTO
  ): Promise<{ success: boolean; data?: VerificationDTO; error?: string }> {
    try {
      const response = await apiClient.post<VerificationDTO>("/api/v1/Account/Verify", dto);
      return { success: true, data: response.data };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to submit verification decision.",
      };
    }
  }
}
