/**
 * PulseID Medical Record Attachments API Service
 *
 * Endpoints:
 * - GET  /api/v1/Attachments/GetAll?RecordType=&RecordId=
 * - POST /api/v1/Attachments/Upload (multipart/form-data: RecordType, RecordId, File)
 * - GET  /api/v1/Attachments/Download?id=
 * - POST /api/v1/Attachments/delete?id=
 */

import { apiClient } from "./client";
import { RecordAttachmentDTO } from "./types";

export class AttachmentsService {
  static async getAll(
    recordType: string,
    recordId: number
  ): Promise<RecordAttachmentDTO[]> {
    const qs = `?RecordType=${encodeURIComponent(recordType)}&RecordId=${encodeURIComponent(recordId)}`;
    const response = await apiClient.get<RecordAttachmentDTO[]>(
      `/api/v1/Attachments/GetAll${qs}`
    );
    return Array.isArray(response.data) ? response.data : [];
  }

  static async upload(
    recordType: string,
    recordId: number,
    file: File | Blob,
    fileName?: string
  ): Promise<{ success: boolean; data?: RecordAttachmentDTO; error?: string }> {
    try {
      const fd = new FormData();
      fd.append("RecordType", recordType);
      fd.append("RecordId", String(recordId));
      if (file instanceof File) {
        fd.append("File", file);
      } else {
        fd.append("File", file, fileName || "attachment");
      }
      const response = await apiClient.post<RecordAttachmentDTO>(
        "/api/v1/Attachments/Upload",
        fd,
        { timeoutMs: 30000 }
      );
      return { success: true, data: response.data };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to upload attachment.",
      };
    }
  }

  static async download(
    id: number
  ): Promise<{ blob: Blob; contentType: string; fileName?: string }> {
    return apiClient.getBlob(`/api/v1/Attachments/Download?id=${encodeURIComponent(id)}`, {
      timeoutMs: 30000,
    });
  }

  static async delete(id: number): Promise<boolean> {
    try {
      const response = await apiClient.post(
        `/api/v1/Attachments/delete?id=${encodeURIComponent(id)}`
      );
      return response.success;
    } catch {
      return false;
    }
  }
}
