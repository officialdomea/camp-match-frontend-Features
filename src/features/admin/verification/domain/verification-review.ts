import { subjectLabel } from "@/features/verification/domain/verification-trust";
import type {
  VerificationCaseSubject,
  VerificationReviewCase,
  VerificationReviewFilters,
} from "../types/verification-review";

export const VERIFICATION_SUBJECTS: readonly VerificationCaseSubject[] = [
  "student_identity",
  "owner_identity",
  "scout_identity",
  "property",
];

export const VERIFICATION_STATUSES = [
  "not_started",
  "pending",
  "submitted",
  "changes_requested",
  "verified",
  "rejected",
] as const;

export const VERIFICATION_DECISION_LABELS = {
  approve: "Approve verification",
  reject: "Reject verification",
  request_information: "Request additional information",
  return_for_correction: "Return for correction",
  requires_inspection: "Require further inspection",
} as const;

export const INITIAL_VERIFICATION_FILTERS: VerificationReviewFilters = {
  search: "",
  status: "all",
  subject: "all",
  submittedFrom: "",
  submittedTo: "",
  sortBy: "submittedAt",
  sortDirection: "desc",
};

function dateValue(value: string | undefined): number | null {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : parsed;
}

export function filterAndSortVerificationCases(
  cases: readonly VerificationReviewCase[],
  filters: VerificationReviewFilters,
): VerificationReviewCase[] {
  const query = filters.search.trim().toLocaleLowerCase();
  const from = filters.submittedFrom ? Date.parse(`${filters.submittedFrom}T00:00:00.000Z`) : null;
  const to = filters.submittedTo ? Date.parse(`${filters.submittedTo}T23:59:59.999Z`) : null;

  return cases
    .filter(({ record }) => {
      if (filters.status !== "all" && record.status !== filters.status) return false;
      if (filters.subject !== "all" && record.subjectType !== filters.subject) return false;
      if (
        query &&
        !`${record.id} ${subjectLabel(record.subjectType)} ${record.status}`
          .toLocaleLowerCase()
          .includes(query)
      ) {
        return false;
      }

      const submittedAt = dateValue(record.submittedAt);
      if (from !== null && (submittedAt === null || submittedAt < from)) return false;
      if (to !== null && (submittedAt === null || submittedAt > to)) return false;
      return true;
    })
    .sort((left, right) => {
      const { sortBy, sortDirection } = filters;
      const direction = sortDirection === "asc" ? 1 : -1;
      if (sortBy === "status") {
        return left.record.status.localeCompare(right.record.status) * direction;
      }

      const leftDate = dateValue(left.record[sortBy]);
      const rightDate = dateValue(right.record[sortBy]);
      if (leftDate === null && rightDate === null)
        return left.record.id.localeCompare(right.record.id);
      if (leftDate === null) return 1;
      if (rightDate === null) return -1;
      return (leftDate - rightDate) * direction;
    });
}

export function paginateVerificationCases(
  cases: readonly VerificationReviewCase[],
  page: number,
  pageSize: number,
) {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const totalPages = Math.max(1, Math.ceil(cases.length / safePageSize));
  const currentPage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const start = (currentPage - 1) * safePageSize;
  return {
    items: cases.slice(start, start + safePageSize),
    currentPage,
    totalPages,
    totalItems: cases.length,
  };
}

export function validateReviewerNote(note: string): string | null {
  const normalized = note.trim();
  if (normalized.length < 3) return "Add at least 3 characters to the note.";
  if (normalized.length > 1000) return "Keep the note to 1,000 characters or fewer.";
  return null;
}

export function validateDecisionReason(reason: string): string | null {
  const normalized = reason.trim();
  if (normalized.length < 5) return "Add a reason of at least 5 characters.";
  if (normalized.length > 1000) return "Keep the reason to 1,000 characters or fewer.";
  return null;
}
