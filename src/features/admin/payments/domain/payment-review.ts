import type { PaymentReviewFilters, PaymentReviewRecord } from "../types/payment-review";

export const PAYMENT_STATUSES = [
  "not_started",
  "initializing",
  "processing",
  "awaiting_verification",
  "succeeded",
  "failed",
  "cancelled",
  "refunded",
] as const;

export const PAYMENT_STATUS_LABELS = {
  not_started: "Not started",
  initializing: "Initializing",
  processing: "Processing",
  awaiting_verification: "Awaiting verification",
  succeeded: "Successful",
  failed: "Failed",
  cancelled: "Cancelled",
  refunded: "Refunded",
} as const;

export const PENDING_PAYMENT_STATUSES = [
  "initializing",
  "processing",
  "awaiting_verification",
] as const;

export const REVIEWABLE_PAYMENT_STATUSES = [
  ...PENDING_PAYMENT_STATUSES,
  "failed",
  "cancelled",
] as const;

export const INITIAL_PAYMENT_FILTERS: PaymentReviewFilters = {
  search: "",
  status: "all",
  createdFrom: "",
  createdTo: "",
  sortBy: "createdAt",
  sortDirection: "desc",
};

function timestamp(value: string | undefined): number | null {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : parsed;
}

export function isPendingPaymentStatus(
  status: PaymentReviewRecord["transaction"]["status"],
): boolean {
  return (PENDING_PAYMENT_STATUSES as readonly string[]).includes(status);
}

export function filterAndSortPaymentRecords(
  records: readonly PaymentReviewRecord[],
  filters: PaymentReviewFilters,
): PaymentReviewRecord[] {
  const query = filters.search.trim().toLocaleLowerCase();
  const from = filters.createdFrom ? Date.parse(`${filters.createdFrom}T00:00:00.000Z`) : null;
  const to = filters.createdTo ? Date.parse(`${filters.createdTo}T23:59:59.999Z`) : null;

  return records
    .filter(({ transaction, booking }) => {
      if (filters.status !== "all" && transaction.status !== filters.status) return false;
      if (
        query &&
        ![
          transaction.id,
          transaction.bookingId,
          transaction.providerReference ?? "",
          booking?.id ?? "",
        ]
          .join(" ")
          .toLocaleLowerCase()
          .includes(query)
      ) {
        return false;
      }

      const createdAt = timestamp(transaction.createdAt);
      if (from !== null && (createdAt === null || createdAt < from)) return false;
      if (to !== null && (createdAt === null || createdAt > to)) return false;
      return true;
    })
    .sort((left, right) => {
      const direction = filters.sortDirection === "asc" ? 1 : -1;
      if (filters.sortBy === "status") {
        return left.transaction.status.localeCompare(right.transaction.status) * direction;
      }
      const leftTime = timestamp(left.transaction[filters.sortBy]);
      const rightTime = timestamp(right.transaction[filters.sortBy]);
      if (leftTime === null && rightTime === null) {
        return left.transaction.id.localeCompare(right.transaction.id);
      }
      if (leftTime === null) return 1;
      if (rightTime === null) return -1;
      return (leftTime - rightTime) * direction;
    });
}

export function paginatePaymentRecords(
  records: readonly PaymentReviewRecord[],
  page: number,
  pageSize: number,
) {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const totalPages = Math.max(1, Math.ceil(records.length / safePageSize));
  const currentPage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const start = (currentPage - 1) * safePageSize;
  return {
    items: records.slice(start, start + safePageSize),
    currentPage,
    totalPages,
    totalItems: records.length,
  };
}

export function validatePaymentReviewNote(note: string): string | null {
  const normalized = note.trim();
  if (normalized.length < 3) return "Add at least 3 characters to the note.";
  if (normalized.length > 1000) return "Keep the note to 1,000 characters or fewer.";
  return null;
}

export function validatePaymentEscalation(reason: string): string | null {
  const normalized = reason.trim();
  if (normalized.length < 5) return "Add an escalation reason of at least 5 characters.";
  if (normalized.length > 1000) return "Keep the reason to 1,000 characters or fewer.";
  return null;
}
