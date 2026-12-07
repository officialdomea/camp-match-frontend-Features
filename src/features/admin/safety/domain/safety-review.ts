import { REPORT_REASONS, type ReportReason } from "@/types/reporting";
import type {
  SafetyEnforcementAction,
  SafetyPriority,
  SafetyReportFilters,
  SafetyReportPage,
  SafetyReviewReport,
  SafetyReviewStatus,
} from "../types/safety-review";

const categoryLabels = new Map(REPORT_REASONS.map(({ value, label }) => [value, label]));

export function safetyCategoryLabel(category: ReportReason) {
  return categoryLabels.get(category) ?? category;
}

export const SAFETY_STATUSES: SafetyReviewStatus[] = [
  "submitted",
  "under_review",
  "reviewed",
  "escalated",
  "resolved",
  "dismissed",
];

export const SAFETY_STATUS_LABELS: Record<SafetyReviewStatus, string> = {
  submitted: "Awaiting review",
  under_review: "Under investigation",
  reviewed: "Reviewed",
  escalated: "Escalated",
  resolved: "Resolved",
  dismissed: "Dismissed",
};

export const SAFETY_PRIORITIES: SafetyPriority[] = ["critical", "high", "medium", "low"];

export const SAFETY_PRIORITY_LABELS: Record<SafetyPriority, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export const SAFETY_ENFORCEMENT_ACTIONS: Record<SafetyEnforcementAction, string> = {
  warn_account: "Issue account warning",
  restrict_account: "Restrict account",
  suspend_account: "Suspend account",
  restore_account: "Restore account access",
  restrict_content: "Restrict reported content",
  remove_content: "Remove reported content",
  escalate_case: "Escalate case",
  record_decision: "Record review decision",
};

const priorityWeight: Record<SafetyPriority, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export function filterAndSortSafetyReports(
  reports: readonly SafetyReviewReport[],
  filters: SafetyReportFilters,
): SafetyReviewReport[] {
  const search = filters.search.trim().toLocaleLowerCase();

  return reports
    .filter((report) => {
      if (filters.status !== "all" && report.status !== filters.status) return false;
      if (filters.category !== "all" && report.category !== filters.category) return false;
      if (filters.priority !== "all" && report.priority !== filters.priority) return false;
      if (search) {
        const searchable = [
          report.id,
          report.title,
          report.description,
          report.reporterLabel,
          report.reference?.id,
          report.reference?.label,
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase();
        if (!searchable.includes(search)) return false;
      }
      return true;
    })
    .sort((left, right) => {
      let comparison = 0;
      if (filters.sortBy === "priority") {
        comparison =
          priorityWeight[left.priority ?? "low"] - priorityWeight[right.priority ?? "low"];
      } else {
        const leftTime = new Date(
          filters.sortBy === "updatedAt" ? (left.updatedAt ?? left.createdAt) : left.createdAt,
        ).getTime();
        const rightTime = new Date(
          filters.sortBy === "updatedAt" ? (right.updatedAt ?? right.createdAt) : right.createdAt,
        ).getTime();
        comparison = leftTime - rightTime;
      }
      return filters.sortDirection === "asc" ? comparison : -comparison;
    });
}

export function paginateSafetyReports(
  reports: readonly SafetyReviewReport[],
  requestedPage: number,
  pageSize: number,
): SafetyReportPage {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const pageCount = Math.ceil(reports.length / safePageSize);
  const page = Math.min(Math.max(1, Math.floor(requestedPage)), Math.max(pageCount, 1));
  const start = (page - 1) * safePageSize;
  return {
    items: reports.slice(start, start + safePageSize),
    total: reports.length,
    page,
    pageSize: safePageSize,
    pageCount,
  };
}

export function summarizeSafetyReports(reports: readonly SafetyReviewReport[]) {
  return {
    total: reports.length,
    awaitingReview: reports.filter((report) => report.status === "submitted").length,
    investigating: reports.filter((report) => report.status === "under_review").length,
    reviewed: reports.filter((report) => report.status === "reviewed").length,
    escalated: reports.filter((report) => report.status === "escalated").length,
    resolved: reports.filter((report) => report.status === "resolved").length,
    critical: reports.filter((report) => report.priority === "critical").length,
    high: reports.filter((report) => report.priority === "high").length,
  };
}

export function validateReviewNote(value: string): string | null {
  const length = value.trim().length;
  if (length < 3) return "Enter a review note with at least 3 characters.";
  if (length > 600) return "Review notes must be 600 characters or fewer.";
  return null;
}

export function validateEnforcementReason(value: string): string | null {
  const length = value.trim().length;
  if (length < 8) return "Provide a reason with at least 8 characters.";
  if (length > 600) return "Reasons must be 600 characters or fewer.";
  return null;
}
