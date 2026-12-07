import { describe, expect, it } from "vitest";
import { filterAndSortIssues, paginateIssues } from "./issue-filters";
import type { IssueFilters } from "../types/issue";

const defaults: IssueFilters = {
  search: "",
  status: "all",
  category: "all",
  priority: "all",
  dateFrom: "",
  dateTo: "",
  sortBy: "updatedAt",
  sortDirection: "desc",
};

describe("issue list filters and pagination", () => {
  it("keeps an unavailable or empty issue collection empty through filtering", () => {
    const filtered = filterAndSortIssues([], {
      ...defaults,
      search: "reporter",
      status: "open",
      category: "safety",
      priority: "critical",
      dateFrom: "2026-01-01",
      dateTo: "2026-12-31",
    });

    expect(filtered).toEqual([]);
  });

  it("returns an empty first page without inventing pagination totals", () => {
    expect(paginateIssues([], 1, 8)).toEqual({
      items: [],
      total: 0,
      page: 1,
      pageSize: 8,
      pageCount: 0,
    });
  });
});
