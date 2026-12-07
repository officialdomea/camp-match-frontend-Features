import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowDownUp,
  ArrowUp,
  Building2,
  CheckCircle2,
  Clock3,
  FileCheck2,
  FileText,
  ListFilter,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserRoundCheck,
} from "lucide-react";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  filterAndSortVerificationCases,
  INITIAL_VERIFICATION_FILTERS,
  paginateVerificationCases,
  VERIFICATION_STATUSES,
  VERIFICATION_SUBJECTS,
} from "../domain/verification-review";
import type {
  VerificationReviewCase,
  VerificationReviewFilters,
  VerificationReviewLoadState,
  VerificationReviewSection,
  VerificationReviewerAccess,
} from "../types/verification-review";
import { VerificationCaseDetailsSheet } from "./verification-case-details-sheet";
import { VerificationStatusBadge, VerificationSubjectLabel } from "./verification-badges";

const EMPTY_CASES: readonly VerificationReviewCase[] = [];
const PAGE_SIZE = 10;

const SELECT_CLASS =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

function formatDate(value: string | undefined) {
  if (!value) return "Not provided";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Not provided";
  return new Intl.DateTimeFormat("en-NG", { dateStyle: "medium" }).format(parsed);
}

function StatCard({
  icon,
  label,
  value,
  helper,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  helper: string;
  tone: "primary" | "warning" | "success" | "danger" | "neutral";
}) {
  const toneClass = {
    primary: "bg-primary-soft text-primary",
    warning: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200",
    success: "bg-success/10 text-success",
    danger: "bg-destructive/10 text-destructive",
    neutral: "bg-muted text-muted-foreground",
  }[tone];

  return (
    <Card className="h-full p-4 sm:p-5">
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
    </Card>
  );
}

function AccessNotice({ access }: { access: VerificationReviewerAccess }) {
  if (access === "authorized") return null;
  const denied = access === "denied";
  return (
    <div
      role="status"
      className="rounded-xl border border-amber-300/60 bg-amber-50/80 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"
    >
      <p className="font-semibold">
        {denied ? "Reviewer access is unavailable" : "Reviewer access has not been established"}
      </p>
      <p className="mt-1 text-xs leading-relaxed">
        {denied
          ? "Verification records are hidden because this presentation has not received reviewer authorization."
          : "The current frontend role model has no verification reviewer or inspector permission. Records remain hidden until an authorized source is connected."}{" "}
        Frontend role checks are not a security boundary; backend authorization is required.
      </p>
    </div>
  );
}

function SourceNotice({ state }: { state: VerificationReviewLoadState }) {
  if (state === "ready" || state === "loading" || state === "error") return null;
  return (
    <div
      role="status"
      className="rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground"
    >
      No verification review data source is connected. The existing applicant verification service
      is role-scoped and is not used by this administrative workspace.
    </div>
  );
}

function SubmissionRows({
  cases,
  onOpen,
  emptyTitle,
  emptyDescription,
}: {
  cases: readonly VerificationReviewCase[];
  onOpen: (reviewCase: VerificationReviewCase) => void;
  emptyTitle: string;
  emptyDescription: string;
}) {
  if (!cases.length) {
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
      <div className="hidden overflow-x-auto rounded-2xl border border-border bg-surface md:block">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-5">Submission</TableHead>
              <TableHead>Verification type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead className="pr-5 text-right">Review</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cases.map((reviewCase) => (
              <TableRow key={reviewCase.record.id}>
                <TableCell className="py-4 pl-5">
                  <span className="font-mono text-xs font-medium">{reviewCase.record.id}</span>
                </TableCell>
                <TableCell>
                  <VerificationSubjectLabel subject={reviewCase.record.subjectType} />
                </TableCell>
                <TableCell>
                  <VerificationStatusBadge status={reviewCase.record.status} />
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                  {formatDate(reviewCase.record.submittedAt)}
                </TableCell>
                <TableCell className="pr-5 text-right">
                  <Button variant="outline" size="sm" onClick={() => onOpen(reviewCase)}>
                    Open review
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="space-y-3 md:hidden">
        {cases.map((reviewCase) => (
          <li
            key={reviewCase.record.id}
            className="rounded-2xl border border-border bg-surface p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-medium text-muted-foreground">
                {reviewCase.record.id}
              </span>
              <VerificationStatusBadge status={reviewCase.record.status} />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-2">
                <VerificationSubjectLabel subject={reviewCase.record.subjectType} />
                <p className="text-xs text-muted-foreground">
                  Submitted {formatDate(reviewCase.record.submittedAt)}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => onOpen(reviewCase)}>
                Open review
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export function VerificationReviewWorkspace({
  cases = EMPTY_CASES,
  reviewerAccess = null,
  loadState = "unavailable",
  errorMessage,
  onRetry,
}: {
  cases?: readonly VerificationReviewCase[] | undefined;
  reviewerAccess?: VerificationReviewerAccess | undefined;
  loadState?: VerificationReviewLoadState | undefined;
  errorMessage?: string | undefined;
  onRetry?: (() => void) | undefined;
}) {
  const [section, setSection] = useState<VerificationReviewSection>("overview");
  const [filters, setFilters] = useState<VerificationReviewFilters>(() => ({
    ...INITIAL_VERIFICATION_FILTERS,
  }));
  const [page, setPage] = useState(1);
  const [selectedCase, setSelectedCase] = useState<VerificationReviewCase | null>(null);
  const access = reviewerAccess ?? null;
  const hasData = access === "authorized" && loadState === "ready";
  const visibleCases = hasData ? cases : EMPTY_CASES;
  const filteredCases = useMemo(
    () => filterAndSortVerificationCases(visibleCases, filters),
    [visibleCases, filters],
  );
  const pageResult = useMemo(
    () => paginateVerificationCases(filteredCases, page, PAGE_SIZE),
    [filteredCases, page],
  );
  const documentRows = useMemo(
    () =>
      visibleCases.flatMap((reviewCase) =>
        (reviewCase.evidence ?? []).map((evidence) => ({ reviewCase, evidence })),
      ),
    [visibleCases],
  );
  const propertyCases = visibleCases.filter(
    (reviewCase) => reviewCase.record.subjectType === "property",
  );
  const dateRangeError =
    filters.submittedFrom && filters.submittedTo && filters.submittedFrom > filters.submittedTo
      ? "The start date must be on or before the end date."
      : null;

  useEffect(() => {
    if (!hasData) setSelectedCase(null);
  }, [hasData]);

  const updateFilters = (update: Partial<VerificationReviewFilters>) => {
    setFilters((current) => ({ ...current, ...update }));
    setPage(1);
  };

  const openCase = (reviewCase: VerificationReviewCase) => setSelectedCase(reviewCase);
  const submittedCount = visibleCases.filter(
    (reviewCase) => reviewCase.record.status === "submitted",
  ).length;
  const inReviewCount = visibleCases.filter(
    (reviewCase) => reviewCase.record.status === "pending",
  ).length;
  const changesRequestedCount = visibleCases.filter(
    (reviewCase) => reviewCase.record.status === "changes_requested",
  ).length;
  const verifiedCount = visibleCases.filter(
    (reviewCase) => reviewCase.record.status === "verified",
  ).length;
  const rejectedCount = visibleCases.filter(
    (reviewCase) => reviewCase.record.status === "rejected",
  ).length;
  const value = (count: number) => (hasData ? String(count) : "—");

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Operations · Verification
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Verification Review &amp; Inspections
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Review identity and property verification records when an authorized source is
            connected. This frontend does not load or change review data.
          </p>
        </div>
        <span className="w-fit rounded-full border border-amber-300/70 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          Draft UI · Not connected
        </span>
      </div>

      <AccessNotice access={access} />
      <SourceNotice state={loadState} />

      {loadState === "loading" ? (
        <LoadingState label="Loading verification review data" />
      ) : loadState === "error" ? (
        <ErrorState
          title="Verification data is unavailable"
          description={
            errorMessage ?? "A connected data source did not provide verification records."
          }
          onRetry={onRetry}
        />
      ) : null}

      <Tabs
        value={section}
        onValueChange={(value) => setSection(value as VerificationReviewSection)}
      >
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="submissions">Submissions</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="inspections">Inspections</TabsTrigger>
          <TabsTrigger value="decisions">Decision preparation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 pt-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
            <StatCard
              icon={<FileCheck2 className="size-5" aria-hidden="true" />}
              label="Total submissions"
              value={value(visibleCases.length)}
              helper="Available review records"
              tone="primary"
            />
            <StatCard
              icon={<Clock3 className="size-5" aria-hidden="true" />}
              label="Submitted"
              value={value(submittedCount)}
              helper="Awaiting review in the supplied status model"
              tone="warning"
            />
            <StatCard
              icon={<ShieldAlert className="size-5" aria-hidden="true" />}
              label="In review"
              value={value(inReviewCount)}
              helper="Status provided as pending"
              tone="warning"
            />
            <StatCard
              icon={<UserRoundCheck className="size-5" aria-hidden="true" />}
              label="Changes requested"
              value={value(changesRequestedCount)}
              helper="Status provided by source"
              tone="neutral"
            />
            <StatCard
              icon={<CheckCircle2 className="size-5" aria-hidden="true" />}
              label="Verified"
              value={value(verifiedCount)}
              helper="Status provided by source"
              tone="success"
            />
            <StatCard
              icon={<ShieldAlert className="size-5" aria-hidden="true" />}
              label="Rejected"
              value={value(rejectedCount)}
              helper="Status provided by source"
              tone="danger"
            />
          </div>

          <Card className="p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-semibold">Inspection queue</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Physical inspection records and queue state are not represented in the current
                  frontend data model.
                </p>
              </div>
              <span className="rounded-lg bg-muted px-3 py-2 text-sm font-semibold text-muted-foreground">
                —
              </span>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Property verification submissions are not treated as completed or scheduled
              inspections.
            </p>
          </Card>

          <section aria-labelledby="verification-categories-title" className="space-y-3">
            <div>
              <h2 id="verification-categories-title" className="text-lg font-semibold">
                Verification categories
              </h2>
              <p className="text-sm text-muted-foreground">
                Counts are derived only from authorized records supplied to this view.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {VERIFICATION_SUBJECTS.map((subject) => (
                <Card key={subject} className="flex items-center justify-between gap-3 p-4">
                  <VerificationSubjectLabel subject={subject} />
                  <span className="text-lg font-semibold">
                    {hasData
                      ? visibleCases.filter((item) => item.record.subjectType === subject).length
                      : "—"}
                  </span>
                </Card>
              ))}
            </div>
          </section>

          {hasData && !visibleCases.length ? (
            <EmptyState
              icon={<FileCheck2 className="size-5" aria-hidden="true" />}
              title="No verification submissions"
              description="There are no verification records in the authorized source."
            />
          ) : null}
          {!hasData ? (
            <EmptyState
              icon={<FileCheck2 className="size-5" aria-hidden="true" />}
              title="Review metrics unavailable"
              description="Statistics stay unavailable until reviewer authorization and actual records are supplied."
            />
          ) : null}
        </TabsContent>

        <TabsContent value="submissions" className="space-y-4 pt-4">
          <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-2 xl:grid-cols-6">
            <label className="relative sm:col-span-2 xl:col-span-2">
              <span className="sr-only">Search verification submissions</span>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={filters.search}
                onChange={(event) => updateFilters({ search: event.target.value })}
                placeholder="Search reference, type or status"
                className="pl-9"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Status</span>
              <select
                className={SELECT_CLASS}
                value={filters.status}
                onChange={(event) =>
                  updateFilters({
                    status: event.target.value as VerificationReviewFilters["status"],
                  })
                }
                aria-label="Filter by verification status"
              >
                <option value="all">All statuses</option>
                {VERIFICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Type</span>
              <select
                className={SELECT_CLASS}
                value={filters.subject}
                onChange={(event) =>
                  updateFilters({
                    subject: event.target.value as VerificationReviewFilters["subject"],
                  })
                }
                aria-label="Filter by verification type"
              >
                <option value="all">All types</option>
                {VERIFICATION_SUBJECTS.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Submitted from</span>
              <Input
                type="date"
                value={filters.submittedFrom}
                onChange={(event) => updateFilters({ submittedFrom: event.target.value })}
                aria-label="Submitted from date"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Submitted to</span>
              <Input
                type="date"
                value={filters.submittedTo}
                onChange={(event) => updateFilters({ submittedTo: event.target.value })}
                aria-label="Submitted to date"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Sort by</span>
              <select
                className={SELECT_CLASS}
                value={filters.sortBy}
                onChange={(event) =>
                  updateFilters({
                    sortBy: event.target.value as VerificationReviewFilters["sortBy"],
                  })
                }
                aria-label="Sort verification submissions"
              >
                <option value="submittedAt">Submission date</option>
                <option value="updatedAt">Last updated</option>
                <option value="status">Status</option>
              </select>
            </label>
            <div className="flex items-end gap-2">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() =>
                  updateFilters({
                    sortDirection: filters.sortDirection === "asc" ? "desc" : "asc",
                  })
                }
                aria-label={`Sort ${filters.sortDirection === "asc" ? "descending" : "ascending"}`}
              >
                {filters.sortDirection === "asc" ? (
                  <ArrowUp className="mr-2 size-4" aria-hidden="true" />
                ) : (
                  <ArrowDown className="mr-2 size-4" aria-hidden="true" />
                )}
                {filters.sortDirection === "asc" ? "Ascending" : "Descending"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setFilters({ ...INITIAL_VERIFICATION_FILTERS });
                  setPage(1);
                }}
              >
                Clear
              </Button>
            </div>
            {dateRangeError ? (
              <p className="text-sm text-destructive sm:col-span-2 xl:col-span-6" role="alert">
                {dateRangeError}
              </p>
            ) : null}
          </div>
          <SubmissionRows
            cases={hasData && !dateRangeError ? pageResult.items : EMPTY_CASES}
            onOpen={openCase}
            emptyTitle={
              !hasData
                ? "No review records available"
                : filteredCases.length
                  ? "No submissions on this page"
                  : filters.search ||
                      filters.status !== "all" ||
                      filters.subject !== "all" ||
                      filters.submittedFrom ||
                      filters.submittedTo
                    ? "No matching submissions"
                    : "No verification submissions"
            }
            emptyDescription={
              !hasData
                ? "Connect an authorized source to display records. No sample submissions are used."
                : filteredCases.length
                  ? "Adjust pagination to view the remaining submissions."
                  : "There are no actual records matching this view."
            }
          />
          {hasData && filteredCases.length ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {pageResult.items.length} of {pageResult.totalItems} matching submissions
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pageResult.currentPage <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  Previous
                </Button>
                <span className="min-w-20 text-center text-sm text-muted-foreground">
                  Page {pageResult.currentPage} of {pageResult.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pageResult.currentPage >= pageResult.totalPages}
                  onClick={() => setPage((current) => Math.min(pageResult.totalPages, current + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </TabsContent>

        <TabsContent value="documents" className="space-y-4 pt-4">
          {documentRows.length ? (
            <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5">Document</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submission</TableHead>
                    <TableHead className="pr-5 text-right">Review</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documentRows.map(({ reviewCase, evidence }) => (
                    <TableRow key={`${reviewCase.record.id}-${evidence.id}`}>
                      <TableCell className="max-w-64 truncate py-4 pl-5 text-sm font-medium">
                        {evidence.fileName}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {evidence.documentType}
                      </TableCell>
                      <TableCell className="text-sm capitalize text-muted-foreground">
                        {evidence.status}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {reviewCase.record.id}
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <Button variant="outline" size="sm" onClick={() => openCase(reviewCase)}>
                          Open review
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <EmptyState
              icon={<FileText className="size-5" aria-hidden="true" />}
              title={hasData ? "No submitted document metadata" : "Document review unavailable"}
              description={
                hasData
                  ? "No actual document metadata is attached to the supplied verification records."
                  : "No document records are displayed until authorized verification data is supplied."
              }
            />
          )}
          <p className="rounded-xl border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
            Private media references are never rendered as URLs. Document previews require an
            authorized file source; no files are fabricated or fetched here.
          </p>
        </TabsContent>

        <TabsContent value="inspections" className="space-y-4 pt-4">
          <Card className="p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <Building2
                className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-semibold">Inspection queue not connected</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Current property verification data contains review steps, but no inspection
                  schedule, physical-inspection record, or inspection history.
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Inspection criteria, pass/fail rules, and inspection outcomes require product
              confirmation. Property verification steps shown below are not represented as a
              completed inspection.
            </p>
          </Card>
          <SubmissionRows
            cases={propertyCases}
            onOpen={openCase}
            emptyTitle={
              hasData ? "No property verification submissions" : "Property reviews unavailable"
            }
            emptyDescription={
              hasData
                ? "No actual property verification records are present in the supplied data."
                : "Property records remain hidden until an authorized source is supplied."
            }
          />
        </TabsContent>

        <TabsContent value="decisions" className="space-y-4 pt-4">
          <Card className="p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-semibold">Decision preparation only</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  The current model has no reviewer decision or enforcement operation. Opening a
                  record allows a non-persistent decision preview only.
                </p>
              </div>
            </div>
          </Card>
          <SubmissionRows
            cases={visibleCases}
            onOpen={openCase}
            emptyTitle={hasData ? "No cases to review" : "Decision preparation unavailable"}
            emptyDescription={
              hasData
                ? "No actual verification records are available for decision preparation."
                : "Connect an authorized source before displaying or preparing review records."
            }
          />
        </TabsContent>
      </Tabs>

      <VerificationCaseDetailsSheet
        reviewCase={selectedCase}
        open={Boolean(selectedCase)}
        onOpenChange={(open) => {
          if (!open) setSelectedCase(null);
        }}
        reviewerAccess={access}
      />
    </div>
  );
}
