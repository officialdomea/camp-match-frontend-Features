import {
  AlertTriangle,
  ArrowDown,
  ArrowDownUp,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  Clock3,
  History,
  ListFilter,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { REPORT_REASONS, type ReportReason } from "@/types/reporting";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminShell } from "../../components/admin-shell";
import {
  filterAndSortSafetyReports,
  paginateSafetyReports,
  SAFETY_PRIORITIES,
  SAFETY_PRIORITY_LABELS,
  SAFETY_STATUSES,
  SAFETY_STATUS_LABELS,
  safetyCategoryLabel,
  summarizeSafetyReports,
} from "../domain/safety-review";
import type {
  SafetyPriority,
  SafetyReportFilters,
  SafetyReviewReport,
  SafetyReviewStatus,
  SafetyReviewerAccess,
} from "../types/safety-review";
import { SafetyCategoryLabel, SafetyPriorityBadge, SafetyStatusBadge } from "./safety-badges";
import { SafetyEnforcementDraft } from "./safety-enforcement-draft";
import { SafetyReportDetailsSheet } from "./safety-report-details-sheet";

const EMPTY_REPORTS: readonly SafetyReviewReport[] = [];

const initialFilters: SafetyReportFilters = {
  search: "",
  status: "all",
  category: "all",
  priority: "all",
  sortBy: "createdAt",
  sortDirection: "desc",
};

const selectClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-60";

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
      >
        {content}
      </button>
    </Card>
  ) : (
    <Card className="h-full p-4 sm:p-5">{content}</Card>
  );
}

function SafetyReportList({
  reports,
  emptyTitle,
  emptyDescription,
  onOpen,
}: {
  reports: readonly SafetyReviewReport[];
  emptyTitle: string;
  emptyDescription: string;
  onOpen: (reportId: string) => void;
}) {
  if (!reports.length) {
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
              <TableHead className="pl-5">Report</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Reference</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="pr-5">
                <span className="sr-only">View report</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reports.map((report) => {
              const label = safetyCategoryLabel(report.category);
              return (
                <TableRow
                  key={report.id}
                  className="cursor-pointer"
                  onClick={() => onOpen(report.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onOpen(report.id);
                    }
                  }}
                  tabIndex={0}
                  aria-label={`Open safety report ${report.id}`}
                >
                  <TableCell className="max-w-[360px] py-4 pl-5">
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-1 size-2 shrink-0 rounded-full ${
                          report.priority === "critical"
                            ? "bg-destructive"
                            : report.priority === "high"
                              ? "bg-orange-500"
                              : "bg-transparent"
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                          {report.title || label}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">{report.id}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <SafetyCategoryLabel category={report.category} />
                  </TableCell>
                  <TableCell>
                    <SafetyPriorityBadge priority={report.priority} />
                  </TableCell>
                  <TableCell>
                    <SafetyStatusBadge status={report.status} />
                  </TableCell>
                  <TableCell className="max-w-40 truncate text-sm text-muted-foreground">
                    {report.reference ? `${report.reference.kind} reference` : "Not provided"}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {new Intl.DateTimeFormat("en-NG", { dateStyle: "medium" }).format(
                      new Date(report.updatedAt ?? report.createdAt),
                    )}
                  </TableCell>
                  <TableCell className="pr-5 text-right text-xs font-medium text-primary">
                    Review
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <ul className="space-y-3 lg:hidden">
        {reports.map((report) => {
          const label = safetyCategoryLabel(report.category);
          return (
            <li key={report.id}>
              <button
                type="button"
                onClick={() => onOpen(report.id)}
                className="w-full rounded-2xl border border-border bg-surface p-4 text-left shadow-card transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={`Open safety report ${report.id}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-muted-foreground">
                    {report.id}
                  </span>
                  <SafetyStatusBadge status={report.status} />
                  <SafetyPriorityBadge priority={report.priority} />
                </div>
                <p className="mt-3 font-semibold leading-snug">{report.title || label}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {report.description || label}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>
                    {report.reference
                      ? `${report.reference.kind} reference`
                      : "No related reference"}
                  </span>
                  <SafetyCategoryLabel category={report.category} />
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function PermissionNotice({ access }: { access: SafetyReviewerAccess }) {
  const message =
    access === "denied"
      ? "Safety reviewer access was not provided. No report data is displayed."
      : access === "authorized"
        ? "Reviewer access is supplied to this presentation only. The backend must authorize every case read and administrative action."
        : "The current frontend role model does not include safety reviewer permissions. Reviewer access and all case data must be authorized by the backend.";

  return (
    <div
      className="flex items-start gap-3 rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"
      role="note"
    >
      <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p>{message} This frontend is not a security boundary.</p>
    </div>
  );
}

export type SafetyReviewWorkspaceProps = {
  reports?: readonly SafetyReviewReport[] | null;
  reviewerAccess?: SafetyReviewerAccess;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
};

export function SafetyReviewWorkspace({
  reports: reportSource = null,
  reviewerAccess = null,
  isLoading = false,
  error = null,
  onRetry,
}: SafetyReviewWorkspaceProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [filters, setFilters] = useState<SafetyReportFilters>(initialFilters);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const canDisplayReports = reviewerAccess === "authorized";
  const hasReportSource = canDisplayReports && reportSource !== null;
  const reports = canDisplayReports ? (reportSource ?? EMPTY_REPORTS) : EMPTY_REPORTS;
  const filteredReports = useMemo(
    () => filterAndSortSafetyReports(reports, filters),
    [reports, filters],
  );
  const pageResult = useMemo(
    () => paginateSafetyReports(filteredReports, page, pageSize),
    [filteredReports, page, pageSize],
  );
  const counts = useMemo(() => summarizeSafetyReports(reports), [reports]);
  const selectedReport = reports.find((report) => report.id === selectedReportId) ?? null;
  const metricsAvailable = hasReportSource && !isLoading && !error;

  const updateFilter = <K extends keyof SafetyReportFilters>(
    key: K,
    value: SafetyReportFilters[K],
  ) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
    setSelectedReportId(null);
  };

  const selectStatus = (status: SafetyReviewStatus | "all") => {
    updateFilter("status", status);
    setActiveTab("reports");
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setPage(1);
    setSelectedReportId(null);
  };

  const filtersActive =
    filters.search !== "" ||
    filters.status !== "all" ||
    filters.category !== "all" ||
    filters.priority !== "all" ||
    filters.sortBy !== "createdAt" ||
    filters.sortDirection !== "desc";

  const issueDataError = Boolean(error);
  const unavailableTitle =
    reviewerAccess !== "authorized"
      ? "Reviewer access is unavailable"
      : !hasReportSource
        ? "Safety review data is not connected"
        : reports.length
          ? "No reports match these filters"
          : "No safety reports";
  const unavailableDescription =
    reviewerAccess !== "authorized"
      ? "Report details and enforcement history are hidden until reviewer access is provided."
      : !hasReportSource
        ? "Safety reports, search results and review metrics will appear after an authorized data source is connected."
        : reports.length
          ? "Try changing the search or clearing one or more filters."
          : "There are no safety reports to review.";

  const reportFailure = issueDataError ? (
    <ErrorState
      title="Safety reports could not be loaded"
      description={error ?? ""}
      onRetry={onRetry}
    />
  ) : null;

  return (
    <AdminShell activeSection="safety">
      <div className="mx-auto max-w-[1400px] space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span>Operations</span>
              <ChevronRight className="size-3.5" aria-hidden="true" />
              <span className="text-foreground">Safety review</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Safety review &amp; enforcement
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Review safety reports, examine supplied evidence and prepare enforcement decisions.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start rounded-xl border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100 sm:self-auto">
            <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
            <span>Read-only · Backend authorization required</span>
          </div>
        </header>

        <PermissionNotice access={reviewerAccess} />

        {isLoading ? (
          <Card className="rounded-2xl p-6">
            <LoadingState label="Loading safety review data" />
          </Card>
        ) : reportFailure ? (
          reportFailure
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-5">
            <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-xl bg-muted/70 p-1 sm:w-auto">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
              <TabsTrigger value="enforcement">Enforcement</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-0 space-y-6">
              <section
                aria-label="Safety overview statistics"
                className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4"
              >
                <StatCard
                  icon={<ClipboardList className="size-5" aria-hidden="true" />}
                  label="Total reports"
                  value={metricsAvailable ? String(counts.total) : "—"}
                  helper={
                    metricsAvailable ? "All available report records" : "Awaiting authorized data"
                  }
                  tone="primary"
                  onClick={metricsAvailable ? () => selectStatus("all") : undefined}
                />
                <StatCard
                  icon={<ClipboardList className="size-5" aria-hidden="true" />}
                  label="Awaiting review"
                  value={metricsAvailable ? String(counts.awaitingReview) : "—"}
                  helper={metricsAvailable ? "Submitted reports" : "Awaiting authorized data"}
                  tone="primary"
                  onClick={metricsAvailable ? () => selectStatus("submitted") : undefined}
                />
                <StatCard
                  icon={<Clock3 className="size-5" aria-hidden="true" />}
                  label="Under investigation"
                  value={metricsAvailable ? String(counts.investigating) : "—"}
                  helper={metricsAvailable ? "In progress" : "Awaiting authorized data"}
                  tone="warning"
                  onClick={metricsAvailable ? () => selectStatus("under_review") : undefined}
                />
                <StatCard
                  icon={<ShieldCheck className="size-5" aria-hidden="true" />}
                  label="Reviewed"
                  value={metricsAvailable ? String(counts.reviewed) : "—"}
                  helper={metricsAvailable ? "Review completed" : "Awaiting authorized data"}
                  tone="primary"
                  onClick={metricsAvailable ? () => selectStatus("reviewed") : undefined}
                />
                <StatCard
                  icon={<ShieldAlert className="size-5" aria-hidden="true" />}
                  label="Escalated"
                  value={metricsAvailable ? String(counts.escalated) : "—"}
                  helper={
                    metricsAvailable ? "Requires escalation follow-up" : "Awaiting authorized data"
                  }
                  tone="danger"
                  onClick={metricsAvailable ? () => selectStatus("escalated") : undefined}
                />
                <StatCard
                  icon={<CircleAlert className="size-5" aria-hidden="true" />}
                  label="Resolved"
                  value={metricsAvailable ? String(counts.resolved) : "—"}
                  helper={metricsAvailable ? "Resolved reports" : "Awaiting authorized data"}
                  tone="success"
                  onClick={metricsAvailable ? () => selectStatus("resolved") : undefined}
                />
                <StatCard
                  icon={<AlertTriangle className="size-5" aria-hidden="true" />}
                  label="Critical / high priority"
                  value={metricsAvailable ? String(counts.critical + counts.high) : "—"}
                  helper={
                    metricsAvailable
                      ? "Priority indicators from reports"
                      : "Awaiting authorized data"
                  }
                  tone="danger"
                  onClick={
                    metricsAvailable
                      ? () => {
                          updateFilter("priority", "critical");
                          setActiveTab("reports");
                        }
                      : undefined
                  }
                />
              </section>

              <Card className="rounded-2xl p-4 sm:p-5">
                <div className="mb-4">
                  <h2 className="text-base font-semibold">Report categories</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Category summaries are derived only from authorized report records.
                  </p>
                </div>
                {metricsAvailable ? (
                  <div className="flex flex-wrap gap-2">
                    {REPORT_REASONS.map(({ value, label }) => {
                      const count = reports.filter((report) => report.category === value).length;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => {
                            updateFilter("category", value);
                            setActiveTab("reports");
                          }}
                          className="rounded-xl border border-border bg-background px-3 py-2 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <span className="block text-xs text-muted-foreground">{label}</span>
                          <span className="mt-1 block text-lg font-semibold">{count}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState
                    icon={<ListFilter className="size-5" aria-hidden="true" />}
                    title="Category counts unavailable"
                    description="Connect an authorized report source to see category totals."
                  />
                )}
              </Card>
            </TabsContent>

            <TabsContent value="reports" className="mt-0 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Safety reports</h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Report data and reviewer permissions are supplied by an authorized source.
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
                  {filtersActive ? (
                    <span className="ml-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                      !
                    </span>
                  ) : null}
                </Button>
              </div>

              <div className="rounded-2xl border border-border bg-surface p-3 shadow-card sm:p-4">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    value={filters.search}
                    onChange={(event) => updateFilter("search", event.target.value)}
                    placeholder="Search reports, references or IDs"
                    aria-label="Search safety reports"
                    className="h-11 rounded-xl bg-background pl-9 pr-10"
                  />
                  {filters.search ? (
                    <button
                      type="button"
                      onClick={() => updateFilter("search", "")}
                      className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                      aria-label="Clear safety report search"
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
                        htmlFor="safety-status-filter"
                      >
                        Status
                      </label>
                      <select
                        id="safety-status-filter"
                        className={selectClass}
                        value={filters.status}
                        onChange={(event) =>
                          updateFilter("status", event.target.value as SafetyReviewStatus | "all")
                        }
                      >
                        <option value="all">All statuses</option>
                        {SAFETY_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {SAFETY_STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-medium text-muted-foreground"
                        htmlFor="safety-category-filter"
                      >
                        Category
                      </label>
                      <select
                        id="safety-category-filter"
                        className={selectClass}
                        value={filters.category}
                        onChange={(event) =>
                          updateFilter("category", event.target.value as ReportReason | "all")
                        }
                      >
                        <option value="all">All categories</option>
                        {REPORT_REASONS.map(({ value, label }) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-medium text-muted-foreground"
                        htmlFor="safety-priority-filter"
                      >
                        Priority
                      </label>
                      <select
                        id="safety-priority-filter"
                        className={selectClass}
                        value={filters.priority}
                        onChange={(event) =>
                          updateFilter("priority", event.target.value as SafetyPriority | "all")
                        }
                      >
                        <option value="all">All priorities</option>
                        {SAFETY_PRIORITIES.map((priority) => (
                          <option key={priority} value={priority}>
                            {SAFETY_PRIORITY_LABELS[priority]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <label
                        className="text-xs font-medium text-muted-foreground"
                        htmlFor="safety-sort"
                      >
                        Sort by
                      </label>
                      <div className="flex gap-2">
                        <select
                          id="safety-sort"
                          className={selectClass}
                          value={filters.sortBy}
                          onChange={(event) =>
                            updateFilter(
                              "sortBy",
                              event.target.value as SafetyReportFilters["sortBy"],
                            )
                          }
                        >
                          <option value="createdAt">Date reported</option>
                          <option value="updatedAt">Last updated</option>
                          <option value="priority">Priority</option>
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
                    <div className="flex items-end sm:col-span-2 xl:col-span-5">
                      {filtersActive ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="ml-auto"
                          onClick={clearFilters}
                        >
                          Clear all
                        </Button>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          Filter options use the current frontend reporting vocabulary; confirm API
                          mappings before integration.
                        </p>
                      )}
                    </div>
                  </div>
                ) : null}
              </div>

              {isLoading ? (
                <Card className="rounded-2xl p-6">
                  <LoadingState label="Loading safety reports" />
                </Card>
              ) : reportFailure ? (
                reportFailure
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground" aria-live="polite">
                      {pageResult.total
                        ? `Showing ${(pageResult.page - 1) * pageResult.pageSize + 1}–${Math.min(
                            pageResult.page * pageResult.pageSize,
                            pageResult.total,
                          )} of ${pageResult.total}`
                        : hasReportSource
                          ? "No reports"
                          : "Awaiting authorized report data"}
                    </p>
                    <label className="flex items-center gap-2 text-xs text-muted-foreground">
                      Sort
                      <select
                        className="h-9 rounded-lg border border-input bg-background px-2 text-xs text-foreground"
                        value={filters.sortBy}
                        onChange={(event) =>
                          updateFilter(
                            "sortBy",
                            event.target.value as SafetyReportFilters["sortBy"],
                          )
                        }
                        aria-label="Sort safety reports by"
                      >
                        <option value="createdAt">Date reported</option>
                        <option value="updatedAt">Last updated</option>
                        <option value="priority">Priority</option>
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

                  <SafetyReportList
                    reports={pageResult.items}
                    onOpen={setSelectedReportId}
                    emptyTitle={unavailableTitle}
                    emptyDescription={unavailableDescription}
                  />

                  {pageResult.total ? (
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
                            aria-label="Safety reports per page"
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
            </TabsContent>

            <TabsContent value="enforcement" className="mt-0 space-y-5">
              <div>
                <h2 className="text-lg font-semibold">Enforcement workspace</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Review an action draft and its reason before backend authorization is implemented.
                </p>
              </div>
              <SafetyEnforcementDraft disabled={reviewerAccess !== "authorized"} />
              <Card className="rounded-2xl p-4 sm:p-5">
                <h3 className="text-base font-semibold">Previous enforcement actions</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Action history is available only through authorized report details. No case data
                  is connected here.
                </p>
                <EmptyState
                  icon={<History className="size-5" aria-hidden="true" />}
                  title="No enforcement history available"
                  description="Select a report with authorized history after the review data source is integrated."
                />
              </Card>
            </TabsContent>
          </Tabs>
        )}

        <SafetyReportDetailsSheet
          report={selectedReport}
          open={Boolean(selectedReport)}
          onOpenChange={(open) => {
            if (!open) setSelectedReportId(null);
          }}
        />
      </div>
    </AdminShell>
  );
}
