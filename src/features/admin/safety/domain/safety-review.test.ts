import { describe, expect, it } from "vitest";
import {
  filterAndSortSafetyReports,
  paginateSafetyReports,
  summarizeSafetyReports,
  validateEnforcementReason,
  validateReviewNote,
} from "./safety-review";
import type { SafetyReportFilters } from "../types/safety-review";

const emptyFilters: SafetyReportFilters = {
  search: "",
  status: "all",
  category: "all",
  priority: "all",
  sortBy: "createdAt",
  sortDirection: "desc",
};

describe("safety review data handling", () => {
  it("keeps unavailable report collections empty through filters, pagination, and summaries", () => {
    const reports: [] = [];
    expect(
      filterAndSortSafetyReports(reports, {
        ...emptyFilters,
        search: "report",
        status: "escalated",
        category: "fraud",
        priority: "critical",
      }),
    ).toEqual([]);
    expect(paginateSafetyReports(reports, 3, 10)).toMatchObject({
      items: [],
      total: 0,
      page: 1,
      pageCount: 0,
    });
    expect(summarizeSafetyReports(reports)).toEqual({
      total: 0,
      awaitingReview: 0,
      investigating: 0,
      reviewed: 0,
      escalated: 0,
      resolved: 0,
      critical: 0,
      high: 0,
    });
  });

  it("validates notes and enforcement reasons without performing actions", () => {
    expect(validateReviewNote("  ")).toContain("at least 3");
    expect(validateReviewNote("Valid note")).toBeNull();
    expect(validateEnforcementReason("short")).toContain("at least 8");
    expect(validateEnforcementReason("Verified policy concern")).toBeNull();
  });
});
