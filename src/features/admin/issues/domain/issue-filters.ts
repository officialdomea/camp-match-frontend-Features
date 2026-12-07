import type { Issue, IssueFilters, IssuePage } from "../types/issue";

const priorityWeight: Record<Issue["priority"], number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export function filterAndSortIssues(issues: readonly Issue[], filters: IssueFilters): Issue[] {
  const search = filters.search.trim().toLocaleLowerCase();
  const from = filters.dateFrom ? new Date(`${filters.dateFrom}T00:00:00`).getTime() : null;
  const to = filters.dateTo ? new Date(`${filters.dateTo}T23:59:59.999`).getTime() : null;

  return issues
    .filter((issue) => {
      if (filters.status !== "all" && issue.status !== filters.status) return false;
      if (filters.category !== "all" && issue.category !== filters.category) return false;
      if (filters.priority !== "all" && issue.priority !== filters.priority) return false;
      if (search) {
        const searchable = [
          issue.id,
          issue.title,
          issue.description,
          issue.reporter.name,
          issue.reporter.email,
          issue.relatedProperty?.name,
          issue.relatedProperty?.address,
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase();
        if (!searchable.includes(search)) return false;
      }

      const createdTime = new Date(issue.createdAt).getTime();
      if (from !== null && createdTime < from) return false;
      if (to !== null && createdTime > to) return false;
      return true;
    })
    .sort((left, right) => {
      let comparison = 0;
      if (filters.sortBy === "priority") {
        comparison = priorityWeight[left.priority] - priorityWeight[right.priority];
      } else if (filters.sortBy === "title") {
        comparison = left.title.localeCompare(right.title);
      } else {
        comparison =
          new Date(left[filters.sortBy]).getTime() - new Date(right[filters.sortBy]).getTime();
      }
      return filters.sortDirection === "asc" ? comparison : -comparison;
    });
}

export function paginateIssues(
  issues: readonly Issue[],
  requestedPage: number,
  pageSize: number,
): IssuePage {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const pageCount = Math.ceil(issues.length / safePageSize);
  const page = Math.min(Math.max(1, Math.floor(requestedPage)), Math.max(pageCount, 1));
  const start = (page - 1) * safePageSize;
  return {
    items: issues.slice(start, start + safePageSize),
    total: issues.length,
    page,
    pageSize: safePageSize,
    pageCount,
  };
}
