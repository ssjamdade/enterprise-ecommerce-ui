export interface NotificationLog {
  id: number;
  eventType: string;
  recipientEmail: string;
  subject: string;
  referenceType: string | null;
  referenceId: number | null;
  routingKey: string;
  status: string;
  errorMessage: string | null;
  attemptCount: number;
  createdAt: string;
  sentAt: string | null;
}

export interface NotificationSummary {
  queuedCount: number;
  sentCount: number;
  failedCount: number;
  deadLetteredCount: number;
  brokerUnavailableCount: number;
  recentLogs: NotificationLog[];
}
