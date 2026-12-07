import { describe, expect, it } from "vitest";
import {
  filterAndSortVerificationCases,
  paginateVerificationCases,
  validateDecisionReason,
  validateReviewerNote,
} from "./verification-review";
import type {
  VerificationReviewCase,
  VerificationReviewFilters,
} from "../types/verification-review";

const testCases: VerificationReviewCase[] = [
  {
    record: {
      id: "unit-case-a",
      subjectId: "unit-subject-a",
      subjectType: "student_identity",
      status: "submitted",
      submittedAt: "2025-01-03T10:00:00.000Z",
      updatedAt: "2025-01-03T10:00:00.000Z",
    },
  },
  {
    record: {
      id: "unit-case-b",
      subjectId: "unit-subject-b",
      subjectType: "property",
      status: "changes_requested",
      submittedAt: "2025-01-02T10:00:00.000Z",
      updatedAt: "2025-01-04T10:00:00.000Z",
    },
  },
];

const defaultFilters: VerificationReviewFilters = {
  search: "",
  status: "all",
  subject: "all",
  submittedFrom: "",
  submittedTo: "",
  sortBy: "submittedAt",
  sortDirection: "desc",
};

describe("verification review domain", () => {
  it("keeps unavailable collections empty and paginates without fabricating records", () => {
    expect(filterAndSortVerificationCases([], defaultFilters)).toEqual([]);
    expect(paginateVerificationCases([], 1, 10)).toMatchObject({
      items: [],
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
    });
  });

  it("filters by reference, status, subject, and submitted date", () => {
    expect(
      filterAndSortVerificationCases(testCases, {
        ...defaultFilters,
        search: "unit-case-b",
        status: "changes_requested",
        subject: "property",
        submittedFrom: "2025-01-02",
        submittedTo: "2025-01-02",
      }).map(({ record }) => record.id),
    ).toEqual(["unit-case-b"]);
  });

  it("sorts dates and clamps pagination to the available range", () => {
    const sorted = filterAndSortVerificationCases(testCases, defaultFilters);
    expect(sorted.map(({ record }) => record.id)).toEqual(["unit-case-a", "unit-case-b"]);
    expect(paginateVerificationCases(sorted, 2, 1)).toMatchObject({
      items: [testCases[1]],
      currentPage: 2,
      totalPages: 2,
      totalItems: 2,
    });
    expect(paginateVerificationCases(sorted, 8, 1).currentPage).toBe(2);
  });

  it("validates note and decision drafts without accepting empty input", () => {
    expect(validateReviewerNote("  ")).toContain("at least 3");
    expect(validateReviewerNote("reviewed")).toBeNull();
    expect(validateDecisionReason("no")).toContain("at least 5");
    expect(validateDecisionReason("Reason supplied")).toBeNull();
  });
});
