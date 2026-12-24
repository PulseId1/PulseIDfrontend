/**
 * PulseID Notifications API Service
 *
 * Endpoints:
 * - GET  /api/v1/Notifications/GetAll?UnreadOnly=&PageNumber=&PageSize=
 * - GET  /api/v1/Notifications/UnreadCount
 * - POST /api/v1/Notifications/MarkRead?id=
 * - POST /api/v1/Notifications/MarkAllRead
 */

import { apiClient } from "./client";
import { NotificationDTO, PaginatedResult } from "./types";

export class NotificationsService {
  static async getAll(
    unreadOnly: boolean = false,
    pageNumber: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedResult<NotificationDTO>> {
    const qs = new URLSearchParams({
      UnreadOnly: String(unreadOnly),
      PageNumber: String(pageNumber),
      PageSize: String(pageSize),
    });
    const response = await apiClient.get<PaginatedResult<NotificationDTO>>(
      `/api/v1/Notifications/GetAll?${qs.toString()}`
    );
    return response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
  }

  static async getUnreadCount(): Promise<number> {
    const response = await apiClient.get<number>("/api/v1/Notifications/UnreadCount");
    return typeof response.data === "number" ? response.data : 0;
  }

  static async markRead(id: number): Promise<boolean> {
    try {
      const response = await apiClient.post(
        `/api/v1/Notifications/MarkRead?id=${encodeURIComponent(id)}`
      );
      return response.success;
    } catch {
      return false;
    }
  }

  static async markAllRead(): Promise<boolean> {
    try {
      const response = await apiClient.post("/api/v1/Notifications/MarkAllRead");
      return response.success;
    } catch {
      return false;
    }
  }
}
