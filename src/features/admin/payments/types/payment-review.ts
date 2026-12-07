import type { PaymentStatus, PaymentTransaction, PropertyBooking } from "@/types/booking";

export type PaymentReviewAccess = "authorized" | "denied" | null;
export type PaymentReviewLoadState = "unavailable" | "loading" | "error" | "ready";
export type PaymentReviewStatus = PaymentStatus;

export type PaymentBookingReference = Pick<
  PropertyBooking,
  "id" | "propertyId" | "propertyTitle" | "studentId" | "ownerId" | "scoutId"
>;

export type PaymentReviewRecord = {
  transaction: PaymentTransaction;
  booking?: PaymentBookingReference | null | undefined;
};

export type PaymentReviewFilters = {
  search: string;
  status: PaymentReviewStatus | "all";
  createdFrom: string;
  createdTo: string;
  sortBy: "createdAt" | "updatedAt" | "status";
  sortDirection: "asc" | "desc";
};

export type PaymentReviewSection = "overview" | "transactions" | "review" | "refunds";
