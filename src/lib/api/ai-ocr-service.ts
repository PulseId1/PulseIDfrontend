/**
 * PulseID AI Assistant & OCR API Service
 *
 * Canonical v1 Endpoints:
 * - POST /api/v1/AIAssistant/Chat
 * - POST /api/v1/AIAssistant/ScanAndChat (multipart/form-data)
 * - GET  /api/v1/AIAssistant/Sessions
 * - GET  /api/v1/AIAssistant/Sessions/All
 * - GET  /api/v1/AIAssistant/Sessions/{sessionId}/Messages
 * - POST /api/v1/AIAssistant/Sessions/{sessionId}/Rename
 * - POST /api/v1/AIAssistant/Sessions/{sessionId}/Delete
 * - POST /api/v1/OCR/ScanPrescription (multipart/form-data)
 * - POST /api/v1/OCR/ConfirmAndSave
 */

import { apiClient, ApiError } from "./client";
import {
  AIChatRequest,
  AIChatResponse,
  AIScanChatResponse,
  ChatSessionDetailDto,
  ChatSessionListResponse,
  OcrConfirmAndSaveRequest,
  OcrConfirmAndSaveResponse,
  PaginatedResult,
  ChatSessionSummaryDto,
} from "./types";

export interface AiServiceResult<T> {
  success: boolean;
  statusCode?: number;
  data?: T;
  error?: string;
}

function toAiError<T>(err: unknown, fallback: string): AiServiceResult<T> {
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

export class AiOcrService {
  static async chat(
    payload: AIChatRequest
  ): Promise<AiServiceResult<AIChatResponse>> {
    try {
      const cleanPayload: AIChatRequest = {
        message: payload.message,
        ...(payload.patientId?.trim() ? { patientId: payload.patientId.trim() } : {}),
        ...(typeof payload.sessionId === "number" ? { sessionId: payload.sessionId } : {}),
      };
      const response = await apiClient.post<AIChatResponse>(
        "/api/v1/AIAssistant/Chat",
        cleanPayload,
        { timeoutMs: 180000 }
      );
      return { success: true, statusCode: 200, data: response.data };
    } catch (err) {
      return toAiError(err, "Failed to reach AI Assistant.");
    }
  }

  static async scanAndChat(
    image: File | Blob,
    message?: string,
    patientId?: string,
    sessionId?: number
  ): Promise<AiServiceResult<AIScanChatResponse>> {
    try {
      const fd = new FormData();
      fd.append("image", image);
      if (message?.trim()) fd.append("Message", message.trim());
      if (patientId?.trim()) fd.append("PatientId", patientId.trim());
      if (typeof sessionId === "number") fd.append("SessionId", String(sessionId));
      const response = await apiClient.post<AIScanChatResponse>(
        "/api/v1/AIAssistant/ScanAndChat",
        fd,
        { timeoutMs: 180000 }
      );
      return { success: true, statusCode: 200, data: response.data };
    } catch (err) {
      return toAiError(err, "Failed to analyze document with AI.");
    }
  }

  static async scanPrescription(
    image: File | Blob,
    patientId?: string
  ): Promise<AiServiceResult<Record<string, unknown>>> {
    try {
      const fd = new FormData();
      fd.append("image", image);
      if (patientId?.trim()) fd.append("PatientId", patientId.trim());
      const response = await apiClient.post<Record<string, unknown>>(
        "/api/v1/OCR/ScanPrescription",
        fd,
        { timeoutMs: 180000 }
      );
      return {
        success: true,
        statusCode: 200,
        data:
          response.data && typeof response.data === "object"
            ? response.data
            : undefined,
      };
    } catch (err) {
      return toAiError(err, "Failed to scan prescription.");
    }
  }

  static async confirmAndSave(
    payload: OcrConfirmAndSaveRequest
  ): Promise<AiServiceResult<OcrConfirmAndSaveResponse>> {
    try {
      const response = await apiClient.post<OcrConfirmAndSaveResponse>(
        "/api/v1/OCR/ConfirmAndSave",
        payload,
        { timeoutMs: 180000 }
      );
      return { success: true, statusCode: 200, data: response.data };
    } catch (err) {
      return toAiError(err, "Failed to confirm and save OCR prescription.");
    }
  }

  static async getSessions(
    take: number = 5,
    patientId?: string
  ): Promise<AiServiceResult<ChatSessionListResponse>> {
    try {
      const qs = new URLSearchParams({ Take: String(take) });
      if (patientId?.trim()) qs.set("PatientId", patientId.trim());
      const response = await apiClient.get<ChatSessionListResponse>(
        `/api/v1/AIAssistant/Sessions?${qs.toString()}`
      );
      return { success: true, statusCode: 200, data: response.data };
    } catch (err) {
      return toAiError(err, "Failed to load chat sessions.");
    }
  }

  static async getAllSessions(
    pageNumber: number = 1,
    pageSize: number = 20,
    patientId?: string
  ): Promise<AiServiceResult<PaginatedResult<ChatSessionSummaryDto>>> {
    try {
      const qs = new URLSearchParams({
        PageNumber: String(pageNumber),
        PageSize: String(pageSize),
      });
      if (patientId?.trim()) qs.set("PatientId", patientId.trim());
      const response = await apiClient.get<PaginatedResult<ChatSessionSummaryDto>>(
        `/api/v1/AIAssistant/Sessions/All?${qs.toString()}`
      );
      return { success: true, statusCode: 200, data: response.data };
    } catch (err) {
      return toAiError(err, "Failed to load full chat history.");
    }
  }

  static async getSessionMessages(
    sessionId: number
  ): Promise<AiServiceResult<ChatSessionDetailDto>> {
    try {
      const response = await apiClient.get<ChatSessionDetailDto>(
        `/api/v1/AIAssistant/Sessions/${sessionId}/Messages`
      );
      return { success: true, statusCode: 200, data: response.data };
    } catch (err) {
      return toAiError(err, "Failed to load session messages.");
    }
  }

  static async renameSession(
    sessionId: number,
    title: string
  ): Promise<AiServiceResult<void>> {
    try {
      await apiClient.post<unknown>(
        `/api/v1/AIAssistant/Sessions/${sessionId}/Rename`,
        { title }
      );
      return { success: true, statusCode: 200 };
    } catch (err) {
      return toAiError(err, "Failed to rename session.");
    }
  }

  static async deleteSession(
    sessionId: number
  ): Promise<AiServiceResult<void>> {
    try {
      await apiClient.post<unknown>(
        `/api/v1/AIAssistant/Sessions/${sessionId}/Delete`,
        {}
      );
      return { success: true, statusCode: 200 };
    } catch (err) {
      return toAiError(err, "Failed to delete session.");
    }
  }
}
