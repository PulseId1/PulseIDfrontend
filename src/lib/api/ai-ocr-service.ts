/**
 * PulseID AI Assistant & OCR API Service
 *
 * Endpoints:
 * - POST /api/v1/AIAssistant/Chat
 * - POST /api/v1/AIAssistant/ScanAndChat (multipart/form-data)
 * - POST /api/v1/OCR/ScanPrescription (multipart/form-data)
 */

import { apiClient } from "./client";
import { AIChatRequest, AIChatResponse, AIScanChatResponse } from "./types";

export class AiOcrService {
  static async chat(
    payload: AIChatRequest
  ): Promise<{ success: boolean; data?: AIChatResponse; error?: string }> {
    try {
      const response = await apiClient.post<AIChatResponse>(
        "/api/v1/AIAssistant/Chat",
        payload,
        { timeoutMs: 45000 }
      );
      return { success: true, data: response.data };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to reach AI Assistant.",
      };
    }
  }

  static async scanAndChat(
    image: File | Blob,
    message?: string,
    patientId?: string
  ): Promise<{ success: boolean; data?: AIScanChatResponse; error?: string }> {
    try {
      const fd = new FormData();
      fd.append("image", image);
      if (message?.trim()) fd.append("Message", message.trim());
      if (patientId?.trim()) fd.append("PatientId", patientId.trim());
      const response = await apiClient.post<AIScanChatResponse>(
        "/api/v1/AIAssistant/ScanAndChat",
        fd,
        { timeoutMs: 45000 }
      );
      return { success: true, data: response.data };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to analyze document with AI.",
      };
    }
  }

  static async scanPrescription(
    image: File | Blob
  ): Promise<{ success: boolean; data?: Record<string, unknown>; error?: string }> {
    try {
      const fd = new FormData();
      fd.append("image", image);
      const response = await apiClient.post<Record<string, unknown>>(
        "/api/v1/OCR/ScanPrescription",
        fd,
        { timeoutMs: 45000 }
      );
      return {
        success: true,
        data:
          response.data && typeof response.data === "object"
            ? response.data
            : undefined,
      };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to scan prescription.",
      };
    }
  }
}
