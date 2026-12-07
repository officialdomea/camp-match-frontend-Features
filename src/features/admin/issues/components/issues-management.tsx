import {
  AlertTriangle,
  ArrowDown,
  ArrowDownUp,
  ArrowUp,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  Clock3,
  ListFilter,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IssueDetailsSheet } from "./issue-details-sheet";
import { IssuePriorityBadge, IssueStatusBadge } from "./issue-badges";
import { IssueCategoryLabel } from "./issue-category-label";
import { AdminShell } from "../../components/admin-shell";
import { filterAndSortIssues, paginateIssues } from "../domain/issue-filters";
import {
  ISSUE_CATEGORIES,
  ISSUE_CATEGORY_LABELS,
  ISSUE_PRIORITIES,
  ISSUE_PRIORITY_LABELS,
  ISSUE_STATUS_LABELS,
  type Issue,
  type IssueCategory,
  type IssueFilters,
  type IssuePriority,
  type IssueStatus,
} from "../types/issue";

const initialFilters: IssueFilters = {
  search: "",
  status: "all",
  category: "all",
  priority: "all",
  dateFrom: "",
  dateTo: "",
  sortBy: "updatedAt",
  sortDirection: "desc",
};

const EMPTY_ISSUES: readonly Issue[] = [];

const selectClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";
function formatShortDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", { dateStyle: "medium" }).format(new Date(value));
}

function formatDateRange(from: number, to: number, total: number) {
  if (from === 0) return `Showing ${to} issues`;
  return `Showing ${from}–${to} of ${total}`;
}

function StatCard({
  icon,
  label,
  value,
  helper,
  tone,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  helper: string;
  tone: "primary" | "warning" | "success" | "danger";
  onClick?: () => void;
}) {
  const toneClass = {
    primary: "bg-primary-soft text-primary",
    warning: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200",
    success: "bg-success/10 text-success",
    danger: "bg-destructive/10 text-destructive",
  }[tone];
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-foreground">{value}</p>
        </div>
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${toneClass}`}
        >
          {icon}
        </span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{helper}</p>
    </>
  );

  return onClick ? (
    <Card className="h-full p-0">
      <button
        type="button"
        onClick={onClick}
        className="h-full w-full rounded-2xl p-4 text-left transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:p-5"
        aria-label={`${label}: ${value}. ${helper}. Click to filter issues.`}
      >
        {content}
      </button>
    </Card>
  ) : (
    <Card className="h-full p-4 sm:p-5">{content}</Card>
  );
}

function IssueTable({
  issues,
  onOpen,
  emptyTitle,
  emptyDescription,
}: {
  issues: readonly Issue[];
  onOpen: (issueId: string) => void;
  emptyTitle: string;
  emptyDescription: string;
}) {
  if (!issues.length) {
    return (
      <EmptyState
        icon={<ListFilter className="size-5" aria-hidden="true" />}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface lg:block">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-5">Issue</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Assigned to</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="pr-5">
                <span className="sr-only">View details</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {issues.map((issue) => (
              <TableRow
                key={issue.id}
                className="cursor-pointer"
                onClick={() => onOpen(issue.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onOpen(issue.id);
                  }
                }}
                tabIndex={0}
                aria-label={`Open issue ${issue.id}: ${issue.title}`}
              >
                <TableCell className="max-w-[360px] py-4 pl-5">
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-1 size-2 shrink-0 rounded-full ${
                        issue.priority === "critical"
                          ? "bg-destructive"
                          : issue.priority === "high"
                            ? "bg-orange-500"
                            : "bg-transparent"
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">{issue.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {issue.id} <span aria-hidden="true">·</span> {issue.reporter.name}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <IssueCategoryLabel category={issue.category} />
                </TableCell>
                <TableCell>
                  <IssuePriorityBadge priority={issue.priority} />
                </TableCell>
                <TableCell>
                  <IssueStatusBadge status={issue.status} />
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {issue.assignedTo ?? "Unassigned"}
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                  {formatShortDate(issue.updatedAt)}
                </TableCell>
                <TableCell className="pr-5 text-right text-xs font-medium text-primary">
                  View
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="space-y-3 lg:hidden">
        {issues.map((issue) => (
          <li key={issue.id}>
            <button
              type="button"
              onClick={() => onOpen(issue.id)}
              className="w-full rounded-2xl border border-border bg-surface p-4 text-left shadow-card transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label={`Open issue ${issue.id}: ${issue.title}`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-muted-foreground">
                  {issue.id}
                </span>
                <IssueStatusBadge status={issue.status} />
                <IssuePriorityBadge priority={issue.priority} />
              </div>
              <p className="mt-3 font-semibold leading-snug">{issue.title}</p>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{issue.description}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>
                  {issue.reporter.name} · {ISSUE_CATEGORY_LABELS[issue.category]}
                </span>
                <span>{formatShortDate(issue.updatedAt)}</span>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

type IssuesManagementProps = {
  issues?: readonly Issue[] | null;
  isLoading?: boolean;
  loadError?: string | null;
  onRetry?: () => void;
};

export function IssuesManagement({
  issues: issueRecords = null,
  isLoading = false,
  loadError = null,
  onRetry,
}: IssuesManagementProps) {
  const issues = issueRecords ?? EMPTY_ISSUES;
  const hasIssueSource = issueRecords !== null;
  const [filters, setFilters] = useState<IssueFilters>(initialFilters);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const filteredIssues = useMemo(() => {
    if (filters.dateFrom && filters.dateTo && filters.dateFrom > filters.dateTo) return [];
    return filterAndSortIssues(issues, filters);
  }, [filters, issues]);
  const pageResult = useMemo(
    () => paginateIssues(filteredIssues, page, pageSize),
    [filteredIssues, page, pageSize],
  );
  const selectedIssue = issues.find((issue) => issue.id === selectedIssueId) ?? null;
  const dateRangeError = Boolean(
    filters.dateFrom && filters.dateTo && filters.dateFrom > filters.dateTo,
  );
  const counts = useMemo(
    () => ({
      total: issues.length,
      open: issues.filter((issue) => issue.status === "open").length,
      investigating: issues.filter((issue) => issue.status === "investigating").length,
      resolved: issues.filter((issue) => issue.status === "resolved").length,
      urgent: issues.filter((issue) => issue.priority === "critical" || issue.priority === "high")
        .length,
    }),
    [issues],
  );

  const updateFilter = <K extends keyof IssueFilters>(key: K, value: IssueFilters[K]) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const setStatusFilter = (status: IssueStatus | "all") => {
    updateFilter("status", status);
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setPage(1);
  };

  const resetIsActive =
    filters.search !== "" ||
    filters.status !== "all" ||
    filters.category !== "all" ||
    filters.priority !== "all" ||
    filters.dateFrom !== "" ||
    filters.dateTo !== "" ||
    filters.sortBy !== "updatedAt" ||
    filters.sortDirection !== "desc";

  return (
    <AdminShell activeSection="issues">
      <div className="mx-auto max-w-[1400px] space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span>Operations</span>
              <ChevronRight className="size-3.5" aria-hidden="true" />
              <span className="text-foreground">Issues</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Issues management
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Review and manage issue reports. Data and administrative actions are awaiting backend
              integration.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start rounded-xl border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100 sm:self-auto">
            <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
            <span>
              {hasIssueSource
                ? "Read-only · Actions awaiting integration"
                : "Issue data not connected"}
            </span>
          </div>
        </header>

        {isLoading ? (
          <Card className="rounded-2xl p-4 sm:p-8">
            <LoadingState label="Loading issues" />
          </Card>
        ) : loadError ? (
          <ErrorState
            title="Issues could not be loaded"
            description={loadError}
            onRetry={onRetry}
          />
        ) : (
          <>
            <section
              aria-label="Issue overview statistics"
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5"
            >
              <StatCard
                icon={<ClipboardList className="size-5" aria-hidden="true" />}
                label="Total issues"
                value={hasIssueSource ? String(counts.total) : "—"}
                helper={
                  hasIssueSource ? "All available issue records" : "Awaiting data integration"
                }
                tone="primary"
                onClick={hasIssueSource ? () => setStatusFilter("all") : undefined}
              />
              <StatCard
                icon={<CircleAlert className="size-5" aria-hidden="true" />}
                label="Open"
                value={hasIssueSource ? String(counts.open) : "—"}
                helper={hasIssueSource ? "Awaiting review" : "Awaiting data integration"}
                tone="warning"
                onClick={hasIssueSource ? () => setStatusFilter("open") : undefined}
              />
              <StatCard
                icon={<Clock3 className="size-5" aria-hidden="true" />}
                label="Investigating"
                value={hasIssueSource ? String(counts.investigating) : "—"}
                helper={hasIssueSource ? "Being reviewed" : "Awaiting data integration"}
                tone="warning"
                onClick={hasIssueSource ? () => setStatusFilter("investigating") : undefined}
              />
              <StatCard
                icon={<ShieldCheck className="size-5" aria-hidden="true" />}
                label="Resolved"
                value={hasIssueSource ? String(counts.resolved) : "—"}
                helper={hasIssueSource ? "Resolved issues" : "Awaiting data integration"}
                tone="success"
                onClick={hasIssueSource ? () => setStatusFilter("resolved") : undefined}
              />
              <StatCard
                icon={<AlertTriangle className="size-5" aria-hidden="true" />}
                label="Critical & high"
                value={hasIssueSource ? String(counts.urgent) : "—"}
                helper={hasIssueSource ? "Priority follow-up" : "Awaiting data integration"}
                tone="danger"
              />
            </section>

            <section aria-labelledby="issues-list-heading" className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 id="issues-list-heading" className="text-lg font-semibold">
                    Reported issues
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {hasIssueSource
                      ? "Issue records are read-only until backend integration."
                      : "Issue records will appear here after a data source is connected."}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit"
                  aria-expanded={showFilters}
                  onClick={() => setShowFilters((current) => !current)}
                >
                  {showFilters ? (
                    <X aria-hidden="true" />
                  ) : (
                    <SlidersHorizontal aria-hidden="true" />
                  )}
                  {showFilters ? "Hide filters" : "Filters"}
                  {resetIsActive ? (
                    <span className="ml-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                      !
                    </span>
                  ) : null}
                </Button>
              </div>

              <Tabs
                value={filters.status}
                onValueChange={(value) => setStatusFilter(value as IssueStatus | "all")}
                className="w-full"
              >
                <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-xl bg-muted/70 p-1 sm:w-auto">
                  <TabsTrigger value="all" className="gap-2">
                    All
                    {hasIssueSource ? (
                      <span className="text-xs text-muted-foreground">{counts.total}</span>
                    ) : null}
                  </TabsTrigger>
                  <TabsTrigger value="open" className="gap-2">
                    Open
                    {hasIssueSource ? (
                      <span className="text-xs text-muted-foreground">{counts.open}</span>
                    ) : null}
                  </TabsTrigger>
                  <TabsTrigger value="investigating" className="gap-2">
                    Investigating
                    {hasIssueSource ? (
                      <span className="text-xs text-muted-foreground">{counts.investigating}</span>
                    ) : null}
                  </TabsTrigger>
                  <TabsTrigger value="resolved" className="gap-2">
                    Resolved
                    {hasIssueSource ? (
                      <span className="text-xs text-muted-foreground">{counts.resolved}</span>
                    ) : null}
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="rounded-2xl border border-border bg-surface p-3 shadow-card sm:p-4">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    value={filters.search}
                    onChange={(event) => updateFilter("search", event.target.value)}
                    placeholder="Search issue, reporter, property or ID"
                    aria-label="Search issues"
                    className="h-11 rounded-xl bg-background pl-9 pr-10"
                  />
                  {filters.search ? (
                    <button
                      type="button"
                      onClick={() => updateFilter("search", "")}
                      className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                      aria-label="Clear issue search"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>

                {showFilters ? (
                  <div className="mt-4 grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-2 xl:grid-cols-5">
                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-medium text-muted-foreground"
                        htmlFor="filter-status"
                      >
                        Status
                      </label>
                      <select
                        id="filter-status"
                        className={selectClass}
                        value={filters.status}
                        onChange={(event) =>
                          updateFilter("status", event.target.value as IssueStatus | "all")
                        }
                      >
                        <option value="all">All statuses</option>
                        {Object.entries(ISSUE_STATUS_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-medium text-muted-foreground"
                        htmlFor="filter-category"
                      >
                        Category
                      </label>
                      <select
                        id="filter-category"
                        className={selectClass}
                        value={filters.category}
                        onChange={(event) =>
                          updateFilter("category", event.target.value as IssueCategory | "all")
                        }
                      >
                        <option value="all">All categories</option>
                        {ISSUE_CATEGORIES.map((category) => (
                          <option key={category} value={category}>
                            {ISSUE_CATEGORY_LABELS[category]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-medium text-muted-foreground"
                        htmlFor="filter-priority"
                      >
                        Priority
                      </label>
                      <select
                        id="filter-priority"
                        className={selectClass}
                        value={filters.priority}
                        onChange={(event) =>
                          updateFilter("priority", event.target.value as IssuePriority | "all")
                        }
                      >
                        <option value="all">All priorities</option>
                        {ISSUE_PRIORITIES.map((priority) => (
                          <option key={priority} value={priority}>
                            {ISSUE_PRIORITY_LABELS[priority]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-medium text-muted-foreground"
                        htmlFor="filter-from"
                      >
                        Reported from
                      </label>
                      <div className="relative">
                        <CalendarDays
                          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <Input
                          id="filter-from"
                          type="date"
                          value={filters.dateFrom}
                          max={filters.dateTo || undefined}
                          onChange={(event) => updateFilter("dateFrom", event.target.value)}
                          className="h-10 rounded-lg bg-background pl-9"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-medium text-muted-foreground"
                        htmlFor="filter-to"
                      >
                        Reported to
                      </label>
                      <div className="relative">
                        <CalendarDays
                          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <Input
                          id="filter-to"
                          type="date"
                          value={filters.dateTo}
                          min={filters.dateFrom || undefined}
                          onChange={(event) => updateFilter("dateTo", event.target.value)}
                          className="h-10 rounded-lg bg-background pl-9"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5 sm:col-span-2 xl:col-span-2">
                      <label
                        className="text-xs font-medium text-muted-foreground"
                        htmlFor="sort-by"
                      >
                        Sort by
                      </label>
                      <div className="flex gap-2">
                        <select
                          id="sort-by"
                          className={selectClass}
                          value={filters.sortBy}
                          onChange={(event) =>
                            updateFilter("sortBy", event.target.value as IssueFilters["sortBy"])
                          }
                        >
                          <option value="updatedAt">Last updated</option>
                          <option value="createdAt">Date reported</option>
                          <option value="priority">Priority</option>
                          <option value="title">Issue title</option>
                        </select>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="h-10 w-12 shrink-0"
                          onClick={() =>
                            updateFilter(
                              "sortDirection",
                              filters.sortDirection === "asc" ? "desc" : "asc",
                            )
                          }
                          aria-label={`Sort ${filters.sortDirection === "asc" ? "descending" : "ascending"}`}
                        >
                          {filters.sortDirection === "asc" ? (
                            <ArrowUp aria-hidden="true" />
                          ) : (
                            <ArrowDown aria-hidden="true" />
                          )}
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-end sm:col-span-2 xl:col-span-3">
                      {dateRangeError ? (
                        <p className="text-sm text-destructive" role="alert">
                          The start date must be on or before the end date.
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          Dates filter by when the issue was reported.
                        </p>
                      )}
                      {resetIsActive ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="ml-auto"
                          onClick={clearFilters}
                        >
                          Clear all
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>

              {isLoading ? (
                <Card className="rounded-2xl p-6">
                  <LoadingState label="Updating issue list" />
                </Card>
              ) : loadError ? (
                <ErrorState
                  title="Issue list unavailable"
                  description={loadError}
                  onRetry={onRetry}
                />
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground" aria-live="polite">
                      {filteredIssues.length
                        ? formatDateRange(
                            (pageResult.page - 1) * pageResult.pageSize + 1,
                            Math.min(pageResult.page * pageResult.pageSize, pageResult.total),
                            pageResult.total,
                          )
                        : !hasIssueSource
                          ? "Awaiting issue data"
                          : issues.length
                            ? "No results"
                            : "No issues"}
                    </p>
                    <label className="flex items-center gap-2 text-xs text-muted-foreground">
                      Sort
                      <select
                        className="h-9 rounded-lg border border-input bg-background px-2 text-xs text-foreground"
                        value={filters.sortBy}
                        onChange={(event) =>
                          updateFilter("sortBy", event.target.value as IssueFilters["sortBy"])
                        }
                        aria-label="Sort issues by"
                      >
                        <option value="updatedAt">Last updated</option>
                        <option value="createdAt">Date reported</option>
                        <option value="priority">Priority</option>
                        <option value="title">Title</option>
                      </select>
                      <button
                        type="button"
                        className="flex size-9 items-center justify-center rounded-lg border border-input bg-background text-foreground hover:bg-muted"
                        onClick={() =>
                          updateFilter(
                            "sortDirection",
                            filters.sortDirection === "asc" ? "desc" : "asc",
                          )
                        }
                        aria-label={`Sort ${filters.sortDirection === "asc" ? "descending" : "ascending"}`}
                        title={
                          filters.sortDirection === "asc" ? "Sort descending" : "Sort ascending"
                        }
                      >
                        <ArrowDownUp className="size-4" aria-hidden="true" />
                      </button>
                    </label>
                  </div>

                  <IssueTable
                    issues={pageResult.items}
                    onOpen={setSelectedIssueId}
                    emptyTitle={
                      !hasIssueSource
                        ? "Issue data is not connected"
                        : issues.length
                          ? "No issues match these filters"
                          : "No issues reported"
                    }
                    emptyDescription={
                      !hasIssueSource
                        ? "Issue records, search results and dashboard metrics will appear after a data source is connected."
                        : issues.length
                          ? "Try changing your search or clearing one or more filters."
                          : "There are no issue records to display."
                    }
                  />

                  {filteredIssues.length ? (
                    <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span>
                          Page {pageResult.page} of {Math.max(pageResult.pageCount, 1)}
                        </span>
                        <label className="flex items-center gap-2">
                          Rows
                          <select
                            className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                            value={pageSize}
                            onChange={(event) => {
                              setPageSize(Number(event.target.value));
                              setPage(1);
                            }}
                            aria-label="Rows per page"
                          >
                            <option value={5}>5</option>
                            <option value={8}>8</option>
                            <option value={12}>12</option>
                          </select>
                        </label>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={pageResult.page <= 1}
                          onClick={() => setPage((current) => Math.max(1, current - 1))}
                        >
                          <ChevronLeft aria-hidden="true" />
                          Previous
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={pageResult.page >= pageResult.pageCount}
                          onClick={() =>
                            setPage((current) => Math.min(pageResult.pageCount, current + 1))
                          }
                        >
                          Next
                          <ChevronRight aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </>
              )}
            </section>
          </>
        )}

        <IssueDetailsSheet
          issue={selectedIssue}
          open={Boolean(selectedIssueId)}
          onOpenChange={(open) => {
            if (!open) setSelectedIssueId(null);
          }}
        />
      </div>
    </AdminShell>
  );
}
