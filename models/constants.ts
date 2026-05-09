export const ROLES = ["user", "worker", "admin"] as const;
export const ACCOUNT_STATUSES = ["active", "suspended", "deleted"] as const;

export const VERIFICATION_STATUSES = [
  "unverified",
  "pending",
  "verified",
  "premium",
  "rejected",
] as const;

export const REQUEST_STATUSES = [
  "requested",
  "accepted",
  "declined",
  "in_progress",
  "completed",
  "cancelled",
  "disputed",
] as const;

export const PAYMENT_MODES = ["cash", "online", "both"] as const;
export const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"] as const;

export const DOCUMENT_TYPES = ["government_id", "certification", "license", "other"] as const;
export const DOCUMENT_REVIEW_STATUSES = ["pending", "approved", "rejected"] as const;

export const REVIEW_TARGET_TYPES = ["worker", "customer"] as const;
export const REVIEW_MODERATION_STATUSES = ["visible", "hidden", "pending"] as const;

export const REPORT_REASON_TYPES = [
  "rude_behavior",
  "unwanted_contact",
  "fraud",
  "abuse",
  "spam",
  "other",
] as const;
export const REPORT_STATUSES = ["open", "investigating", "resolved", "dismissed"] as const;

export const SUPPORT_PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export const SUPPORT_STATUSES = ["open", "in_review", "resolved", "closed"] as const;

export const NOTIFICATION_TYPES = [
  "booking",
  "request",
  "request_update",
  "payment",
  "review",
  "report",
  "verification",
  "admin",
  "admin_message",
  "system",
] as const;

export const ALLOWED_RADIUS_KM = [5, 10, 15] as const;

export type Role = (typeof ROLES)[number];
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];
export type RequestStatus = (typeof REQUEST_STATUSES)[number];
export type PaymentMode = (typeof PAYMENT_MODES)[number];
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export type DocumentType = (typeof DOCUMENT_TYPES)[number];
export type DocumentReviewStatus = (typeof DOCUMENT_REVIEW_STATUSES)[number];
export type ReviewTargetType = (typeof REVIEW_TARGET_TYPES)[number];
export type ReviewModerationStatus = (typeof REVIEW_MODERATION_STATUSES)[number];
export type ReportReasonType = (typeof REPORT_REASON_TYPES)[number];
export type ReportStatus = (typeof REPORT_STATUSES)[number];
export type SupportPriority = (typeof SUPPORT_PRIORITIES)[number];
export type SupportStatus = (typeof SUPPORT_STATUSES)[number];
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];
export type AllowedRadiusKm = (typeof ALLOWED_RADIUS_KM)[number];
