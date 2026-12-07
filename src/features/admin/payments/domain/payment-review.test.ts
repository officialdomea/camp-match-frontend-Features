import { describe, expect, it } from "vitest";
import type { PaymentReviewFilters, PaymentReviewRecord } from "../types/payment-review";
import {
  filterAndSortPaymentRecords,
  isPendingPaymentStatus,
  paginatePaymentRecords,
  validatePaymentEscalation,
  validatePaymentReviewNote,
} from "./payment-review";

const records: PaymentReviewRecord[] = [
  {
    transaction: {
      id: "unit-transaction-a",
      bookingId: "unit-booking-a",
      amount: 1,
      currency: "NGN",
      status: "processing",
      createdAt: "2025-03-03T10:00:00.000Z",
      updatedAt: "2025-03-03T10:00:00.000Z",
      providerReference: "unit-provider-ref",
    },
  },
  {
    transaction: {
      id: "unit-transaction-b",
      bookingId: "unit-booking-b",
      amount: 2,
      currency: "NGN",
      status: "refunded",
      createdAt: "2025-03-02T10:00:00.000Z",
      updatedAt: "2025-03-04T10:00:00.000Z",
    },
  },
];

const filters: PaymentReviewFilters = {
  search: "",
  status: "all",
  createdFrom: "",
  createdTo: "",
  sortBy: "createdAt",
  sortDirection: "desc",
};

describe("payment review domain", () => {
  it("keeps unavailable collections empty and paginates without synthetic application data", () => {
    expect(filterAndSortPaymentRecords([], filters)).toEqual([]);
    expect(paginatePaymentRecords([], 1, 10)).toMatchObject({
      items: [],
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
    });
  });

  it("filters by reference, distinct payment status, and created date", () => {
    expect(
      filterAndSortPaymentRecords(records, {
        ...filters,
        search: "unit-provider-ref",
        status: "processing",
        createdFrom: "2025-03-03",
        createdTo: "2025-03-03",
      }).map(({ transaction }) => transaction.id),
    ).toEqual(["unit-transaction-a"]);

    expect(
      filterAndSortPaymentRecords(records, { ...filters, status: "refunded" }).map(
        ({ transaction }) => transaction.status,
      ),
    ).toEqual(["refunded"]);
  });

  it("sorts and paginates actual input records without changing their payment states", () => {
    const sorted = filterAndSortPaymentRecords(records, filters);
    expect(sorted.map(({ transaction }) => transaction.id)).toEqual([
      "unit-transaction-a",
      "unit-transaction-b",
    ]);
    expect(paginatePaymentRecords(sorted, 2, 1)).toMatchObject({
      items: [records[1]],
      currentPage: 2,
      totalPages: 2,
    });
    expect(isPendingPaymentStatus("processing")).toBe(true);
    expect(isPendingPaymentStatus("succeeded")).toBe(false);
    expect(sorted.map(({ transaction }) => transaction.status)).toEqual(["processing", "refunded"]);
  });

  it("validates note and escalation drafts without performing any financial operation", () => {
    expect(validatePaymentReviewNote(" ")).toContain("at least 3");
    expect(validatePaymentReviewNote("Reviewed reference")).toBeNull();
    expect(validatePaymentEscalation("why")).toContain("at least 5");
    expect(validatePaymentEscalation("Provider status needs review")).toBeNull();
  });
});
