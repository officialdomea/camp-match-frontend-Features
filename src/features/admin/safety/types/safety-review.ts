import type { ReportReason } from "@/types/reporting";

export type SafetyReviewStatus =
  "submitted" | "under_review" | "reviewed" | "escalated" | "resolved" | "dismissed";

export type SafetyPriority = "critical" | "high" | "medium" | "low";

export type SafetyReference = {
  kind: "account" | "property" | "content" | "conversation";
  id: string;
  label?: string;
};

export type SafetyEvidence = {
  id: string;
  fileName: string;
  mediaType?: string;
  sizeBytes?: number;
};

export type SafetyReviewNote = {
  id: string;
  message: string;
  createdAt: string;
  authorLabel?: string;
};

export type SafetyHistoryEntry = {
  id: string;
  description: string;
  occurredAt: string;
  actorLabel?: string;
};

export type SafetyEnforcementAction =
  | "warn_account"
  | "restrict_account"
  | "suspend_account"
  | "restore_account"
  | "restrict_content"
  | "remove_content"
  | "escalate_case"
  | "record_decision";

export type SafetyEnforcementRecord = {
  id: string;
  action: SafetyEnforcementAction;
  reason: string;
  occurredAt: string;
  actorLabel?: string;
};

export type SafetyReviewReport = {
  id: string;
  category: ReportReason;
  status: SafetyReviewStatus;
  createdAt: string;
  updatedAt?: string;
  title?: string;
  description?: string;
  priority?: SafetyPriority;
  reporterLabel?: string;
  reference?: SafetyReference;
  evidence?: readonly SafetyEvidence[];
  reviewNotes?: readonly SafetyReviewNote[];
  history?: readonly SafetyHistoryEntry[];
  enforcementHistory?: readonly SafetyEnforcementRecord[];
};

export type SafetyReportFilters = {
  search: string;
  status: SafetyReviewStatus | "all";
  category: ReportReason | "all";
  priority: SafetyPriority | "all";
  sortBy: "createdAt" | "updatedAt" | "priority";
  sortDirection: "asc" | "desc";
};

export type SafetyReportPage = {
  items: readonly SafetyReviewReport[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

export type SafetyReviewerAccess = "authorized" | "denied" | null;
