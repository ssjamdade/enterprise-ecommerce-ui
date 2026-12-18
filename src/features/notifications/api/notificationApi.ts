import { api } from "../../../api/axios";
import type { ApiResponse } from "../../../types/api";
import type { NotificationSummary } from "../types/notification";

export const getAdminNotifications = async (): Promise<NotificationSummary> => {
  const response = await api.get<ApiResponse<NotificationSummary>>("/admin/notifications");
  return response.data.data;
};

export const sendTestNotificationEmail = async (
  recipientEmail?: string
): Promise<{ message: string; logId: number; recipient: string }> => {
  const response = await api.post<
    ApiResponse<{ message: string; logId: number; recipient: string }>
  >("/admin/notifications/test", recipientEmail ? { recipientEmail } : {});
  return response.data.data;
};
