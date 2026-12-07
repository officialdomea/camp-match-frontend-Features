import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Banknote,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  Clock3,
  CreditCard,
  ListFilter,
  Search,
  ShieldAlert,
  XCircle,
} from "lucide-react";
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
import {
  filterAndSortPaymentRecords,
  INITIAL_PAYMENT_FILTERS,
  isPendingPaymentStatus,
  paginatePaymentRecords,
  PAYMENT_STATUSES,
  PAYMENT_STATUS_LABELS,
  REVIEWABLE_PAYMENT_STATUSES,
} from "../domain/payment-review";
import type {
  PaymentReviewAccess,
  PaymentReviewFilters,
  PaymentReviewLoadState,
  PaymentReviewRecord,
  PaymentReviewSection,
} from "../types/payment-review";
import { PaymentTransactionDetailsSheet } from "./payment-transaction-details-sheet";
import { PaymentStatusBadge } from "./payment-status-badge";

const EMPTY_RECORDS: readonly PaymentReviewRecord[] = [];
const PAGE_SIZE = 10;

const SELECT_CLASS =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-60";

function formatDate(value: string) {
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

function PaymentAccessNotice({ access }: { access: PaymentReviewAccess }) {
  if (access === "authorized") return null;
  return (
    <div
      role="status"
      className="rounded-xl border border-amber-300/60 bg-amber-50/80 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"
    >
      <p className="font-semibold">
        {access === "denied"
          ? "Payment reviewer access is unavailable"
          : "Payment reviewer access has not been established"}
      </p>
      <p className="mt-1 text-xs leading-relaxed">
        {access === "denied"
          ? "Transaction data is hidden because this presentation has not received reviewer authorization."
          : "The current frontend role model has no payment reviewer permission. Transaction data remains hidden until an authorized source is connected."}{" "}
        Frontend role checks are not a security boundary; backend authorization is required.
      </p>
    </div>
  );
}

function PaymentSourceNotice({ state }: { state: PaymentReviewLoadState }) {
  if (state !== "unavailable") return null;
  return (
    <div
      role="status"
      className="rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground"
    >
      No administrative transaction source is connected. Existing booking payment methods are
      role-scoped, and the mock provider is intentionally not used as review data.
    </div>
  );
}

function PaymentRows({
  records,
  onOpen,
  emptyTitle,
  emptyDescription,
}: {
  records: readonly PaymentReviewRecord[];
  onOpen: (record: PaymentReviewRecord) => void;
  emptyTitle: string;
  emptyDescription: string;
}) {
  if (!records.length) {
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
              <TableHead className="pl-5">Transaction reference</TableHead>
              <TableHead>Booking</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Last updated</TableHead>
              <TableHead className="pr-5 text-right">Review</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.map((record) => (
              <TableRow key={record.transaction.id}>
                <TableCell className="py-4 pl-5">
                  <span className="font-mono text-xs font-medium">{record.transaction.id}</span>
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {record.transaction.bookingId}
                </TableCell>
                <TableCell>
                  <span
                    className="text-sm text-muted-foreground"
                    title="Amount hidden pending currency-unit confirmation"
                  >
                    Unavailable
                  </span>
                </TableCell>
                <TableCell>
                  <PaymentStatusBadge status={record.transaction.status} />
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                  {formatDate(record.transaction.createdAt)}
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                  {formatDate(record.transaction.updatedAt)}
                </TableCell>
                <TableCell className="pr-5 text-right">
                  <Button variant="outline" size="sm" onClick={() => onOpen(record)}>
                    Open review
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="space-y-3 md:hidden">
        {records.map((record) => (
          <li
            key={record.transaction.id}
            className="rounded-2xl border border-border bg-surface p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-medium text-muted-foreground">
                {record.transaction.id}
              </span>
              <PaymentStatusBadge status={record.transaction.status} />
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Booking</dt>
                <dd className="mt-1 break-all font-mono text-xs">{record.transaction.bookingId}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Amount</dt>
                <dd className="mt-1 text-muted-foreground">Unavailable</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Created</dt>
                <dd className="mt-1 text-xs text-muted-foreground">
                  {formatDate(record.transaction.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Last updated</dt>
                <dd className="mt-1 text-xs text-muted-foreground">
                  {formatDate(record.transaction.updatedAt)}
                </dd>
              </div>
              <div className="flex items-end justify-end">
                <Button variant="outline" size="sm" onClick={() => onOpen(record)}>
                  Open review
                </Button>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}

export function PaymentReviewWorkspace({
  records = EMPTY_RECORDS,
  reviewerAccess = null,
  loadState = "unavailable",
  errorMessage,
  onRetry,
}: {
  records?: readonly PaymentReviewRecord[] | undefined;
  reviewerAccess?: PaymentReviewAccess | undefined;
  loadState?: PaymentReviewLoadState | undefined;
  errorMessage?: string | undefined;
  onRetry?: (() => void) | undefined;
}) {
  const [section, setSection] = useState<PaymentReviewSection>("overview");
  const [filters, setFilters] = useState<PaymentReviewFilters>(() => ({
    ...INITIAL_PAYMENT_FILTERS,
  }));
  const [page, setPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<PaymentReviewRecord | null>(null);
  const access = reviewerAccess ?? null;
  const hasData = access === "authorized" && loadState === "ready";
  const visibleRecords = hasData ? records : EMPTY_RECORDS;
  const filteredRecords = useMemo(
    () => filterAndSortPaymentRecords(visibleRecords, filters),
    [visibleRecords, filters],
  );
  const pagedRecords = useMemo(
    () => paginatePaymentRecords(filteredRecords, page, PAGE_SIZE),
    [filteredRecords, page],
  );
  const dateRangeError =
    filters.createdFrom && filters.createdTo && filters.createdFrom > filters.createdTo
      ? "The start date must be on or before the end date."
      : null;

  useEffect(() => {
    if (!hasData) setSelectedRecord(null);
  }, [hasData]);

  const updateFilters = (update: Partial<PaymentReviewFilters>) => {
    setFilters((current) => ({ ...current, ...update }));
    setPage(1);
  };
  const openRecord = (record: PaymentReviewRecord) => setSelectedRecord(record);

  const succeededCount = visibleRecords.filter(
    ({ transaction }) => transaction.status === "succeeded",
  ).length;
  const pendingCount = visibleRecords.filter(({ transaction }) =>
    isPendingPaymentStatus(transaction.status),
  ).length;
  const failedCount = visibleRecords.filter(
    ({ transaction }) => transaction.status === "failed",
  ).length;
  const cancelledCount = visibleRecords.filter(
    ({ transaction }) => transaction.status === "cancelled",
  ).length;
  const refundedCount = visibleRecords.filter(
    ({ transaction }) => transaction.status === "refunded",
  ).length;
  const getMetric = (count: number) => (hasData ? String(count) : "—");

  const reviewQueue = filteredRecords.filter(({ transaction }) =>
    (REVIEWABLE_PAYMENT_STATUSES as readonly string[]).includes(transaction.status),
  );
  const refundedRecords = filteredRecords.filter(
    ({ transaction }) => transaction.status === "refunded",
  );
  const recentRecords = useMemo(
    () =>
      filterAndSortPaymentRecords(visibleRecords, {
        ...INITIAL_PAYMENT_FILTERS,
        sortBy: "updatedAt",
      }).slice(0, 5),
    [visibleRecords],
  );

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Operations · Payments
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Payment Transaction Review
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Review transaction states and references when an authorized source is connected. No
            payment or refund operation is available in this frontend.
          </p>
        </div>
        <span className="w-fit rounded-full border border-amber-300/70 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          Review UI · Not connected
        </span>
      </div>

      <PaymentAccessNotice access={access} />
      <PaymentSourceNotice state={loadState} />

      {loadState === "loading" ? (
        <LoadingState label="Loading payment transactions" />
      ) : loadState === "error" ? (
        <ErrorState
          title="Payment transactions are unavailable"
          description={errorMessage ?? "A connected source did not provide transaction records."}
          onRetry={onRetry}
        />
      ) : null}

      <Tabs value={section} onValueChange={(value) => setSection(value as PaymentReviewSection)}>
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="review">Review queue</TabsTrigger>
          <TabsTrigger value="refunds">Refunds &amp; disputes</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 pt-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              icon={<CreditCard className="size-5" aria-hidden="true" />}
              label="Total transactions"
              value={getMetric(visibleRecords.length)}
              helper="Authorized transaction records"
              tone="primary"
            />
            <StatCard
              icon={<CheckCircle2 className="size-5" aria-hidden="true" />}
              label="Successful"
              value={getMetric(succeededCount)}
              helper="Only source status “succeeded”"
              tone="success"
            />
            <StatCard
              icon={<Clock3 className="size-5" aria-hidden="true" />}
              label="Pending"
              value={getMetric(pendingCount)}
              helper="Initializing, processing, or awaiting verification"
              tone="warning"
            />
            <StatCard
              icon={<CircleAlert className="size-5" aria-hidden="true" />}
              label="Failed"
              value={getMetric(failedCount)}
              helper="Source status “failed”"
              tone="danger"
            />
            <StatCard
              icon={<XCircle className="size-5" aria-hidden="true" />}
              label="Cancelled"
              value={getMetric(cancelledCount)}
              helper="Source status “cancelled”"
              tone="neutral"
            />
            <StatCard
              icon={<Banknote className="size-5" aria-hidden="true" />}
              label="Refunded"
              value={getMetric(refundedCount)}
              helper="Source status “refunded”; no refund settlement record"
              tone="primary"
            />
          </div>

          <Card className="p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-semibold">Transaction volume</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Unavailable until amount units and volume semantics are confirmed.
                </p>
              </div>
              <span className="rounded-lg bg-muted px-3 py-2 text-sm font-semibold text-muted-foreground">
                {hasData ? "Not calculated" : "—"}
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              The frontend `PaymentTransaction` uses NGN numeric amounts, while the gap analysis
              documents a backend kobo/frontend naira mismatch. Gross, settled, and refunded-volume
              definitions are also not established. No total is calculated or displayed.
            </p>
          </Card>

          <section aria-labelledby="payment-status-distribution" className="space-y-3">
            <div>
              <h2 id="payment-status-distribution" className="text-lg font-semibold">
                Payment status distribution
              </h2>
              <p className="text-sm text-muted-foreground">
                Counts use only source-provided transaction states.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {PAYMENT_STATUSES.map((status) => (
                <Card key={status} className="flex items-center justify-between gap-3 p-4">
                  <PaymentStatusBadge status={status} />
                  <span className="text-lg font-semibold">
                    {hasData
                      ? visibleRecords.filter((item) => item.transaction.status === status).length
                      : "—"}
                  </span>
                </Card>
              ))}
            </div>
          </section>

          <section aria-labelledby="recent-transactions" className="space-y-3">
            <div>
              <h2 id="recent-transactions" className="text-lg font-semibold">
                Recent transactions
              </h2>
              <p className="text-sm text-muted-foreground">
                Ordered by the supplied last-updated timestamp; this is not an event history.
              </p>
            </div>
            <PaymentRows
              records={hasData ? recentRecords : EMPTY_RECORDS}
              onOpen={openRecord}
              emptyTitle={hasData ? "No transaction records" : "Transaction activity unavailable"}
              emptyDescription={
                hasData
                  ? "There are no actual transaction records in the authorized source."
                  : "Recent transactions remain hidden until an authorized source provides real records."
              }
            />
          </section>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4 pt-4">
          <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-2 xl:grid-cols-6">
            <label className="relative sm:col-span-2 xl:col-span-2">
              <span className="sr-only">Search transactions</span>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={filters.search}
                onChange={(event) => updateFilters({ search: event.target.value })}
                placeholder="Transaction, booking, or provider reference"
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
                    status: event.target.value as PaymentReviewFilters["status"],
                  })
                }
                aria-label="Filter by payment status"
              >
                <option value="all">All statuses</option>
                {PAYMENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {PAYMENT_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Payment method</span>
              <select
                className={SELECT_CLASS}
                value=""
                disabled
                aria-label="Payment method unavailable"
              >
                <option value="">Not represented in current type</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Created from</span>
              <Input
                type="date"
                value={filters.createdFrom}
                onChange={(event) => updateFilters({ createdFrom: event.target.value })}
                aria-label="Transaction created from date"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Created to</span>
              <Input
                type="date"
                value={filters.createdTo}
                onChange={(event) => updateFilters({ createdTo: event.target.value })}
                aria-label="Transaction created to date"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Sort by</span>
              <select
                className={SELECT_CLASS}
                value={filters.sortBy}
                onChange={(event) =>
                  updateFilters({
                    sortBy: event.target.value as PaymentReviewFilters["sortBy"],
                  })
                }
                aria-label="Sort transactions"
              >
                <option value="createdAt">Created date</option>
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
                  setFilters({ ...INITIAL_PAYMENT_FILTERS });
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
          <p className="rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
            Amount values are withheld pending unit reconciliation. Payment method is not present in
            the existing transaction type.
          </p>
          <PaymentRows
            records={hasData && !dateRangeError ? pagedRecords.items : EMPTY_RECORDS}
            onOpen={openRecord}
            emptyTitle={
              !hasData
                ? "No transaction records available"
                : filteredRecords.length
                  ? "No transactions on this page"
                  : filters.search ||
                      filters.status !== "all" ||
                      filters.createdFrom ||
                      filters.createdTo
                    ? "No matching transactions"
                    : "No transactions"
            }
            emptyDescription={
              !hasData
                ? "Connect an authorized source to display records. No mock transactions are used."
                : filteredRecords.length
                  ? "Adjust pagination to view the remaining transactions."
                  : "No actual transaction records match the selected filters."
            }
          />
          {hasData && filteredRecords.length ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {pagedRecords.items.length} of {pagedRecords.totalItems} transactions
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagedRecords.currentPage <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  Previous
                </Button>
                <span className="min-w-20 text-center text-sm text-muted-foreground">
                  Page {pagedRecords.currentPage} of {pagedRecords.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagedRecords.currentPage >= pagedRecords.totalPages}
                  onClick={() =>
                    setPage((current) => Math.min(pagedRecords.totalPages, current + 1))
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </TabsContent>

        <TabsContent value="review" className="space-y-4 pt-4">
          <Card className="p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <ShieldAlert
                className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-semibold">Review candidates from available statuses</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  This view groups pending, failed, and cancelled transaction statuses from supplied
                  records. It is not a backend-managed investigation queue.
                </p>
              </div>
            </div>
          </Card>
          <PaymentRows
            records={hasData && !dateRangeError ? reviewQueue : EMPTY_RECORDS}
            onOpen={openRecord}
            emptyTitle={hasData ? "No review candidates" : "Transaction review unavailable"}
            emptyDescription={
              hasData
                ? "No actual pending, failed, or cancelled records match the selected filters."
                : "Records remain hidden until payment reviewer access and a real source are supplied."
            }
          />
        </TabsContent>

        <TabsContent value="refunds" className="space-y-4 pt-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-4 sm:p-5">
              <h2 className="font-semibold">Refund review</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                The current payment type supports a `refunded` transaction status, but does not
                define a refund event, amount, settlement timestamp, or provider confirmation.
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                No refund is initiated, confirmed, reversed, or otherwise simulated here.
              </p>
            </Card>
            <Card className="p-4 sm:p-5">
              <h2 className="font-semibold">Disputes</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                No payment dispute record or confirmed dispute workflow exists in the frontend
                contract. Dispute management remains unsupported.
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Escrow dispute fields are not treated as payment dispute records.
              </p>
            </Card>
          </div>
          <PaymentRows
            records={hasData ? refundedRecords : EMPTY_RECORDS}
            onOpen={openRecord}
            emptyTitle={hasData ? "No refunded transaction statuses" : "Refund review unavailable"}
            emptyDescription={
              hasData
                ? "No actual transactions with a source status of refunded are available."
                : "Refund-status records remain hidden until an authorized transaction source is supplied."
            }
          />
        </TabsContent>
      </Tabs>

      <PaymentTransactionDetailsSheet
        reviewRecord={selectedRecord}
        open={Boolean(selectedRecord)}
        onOpenChange={(open) => {
          if (!open) setSelectedRecord(null);
        }}
        reviewerAccess={access}
      />
    </div>
  );
}
