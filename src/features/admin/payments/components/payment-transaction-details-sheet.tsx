import { useEffect, useId, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  Banknote,
  CalendarClock,
  CreditCard,
  FileText,
  History,
  MessageSquareText,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { validatePaymentEscalation, validatePaymentReviewNote } from "../domain/payment-review";
import type { PaymentReviewAccess, PaymentReviewRecord } from "../types/payment-review";
import { PaymentStatusBadge } from "./payment-status-badge";

function formatDate(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Not provided";
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

function DataValue({ label, value }: { label: string; value: string | undefined }) {
  return (
    <div className="min-w-0 rounded-lg border border-border p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-all text-sm font-medium">{value || "Not provided"}</dd>
    </div>
  );
}

export function PaymentTransactionDetailsSheet({
  reviewRecord,
  open,
  onOpenChange,
  reviewerAccess,
}: {
  reviewRecord: PaymentReviewRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reviewerAccess: PaymentReviewAccess;
}) {
  const controlPrefix = `payment-review-${useId()}`;
  const [noteDraft, setNoteDraft] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [notePreviewOpen, setNotePreviewOpen] = useState(false);
  const [escalationDraft, setEscalationDraft] = useState("");
  const [escalationError, setEscalationError] = useState<string | null>(null);
  const [escalationPreviewOpen, setEscalationPreviewOpen] = useState(false);
  const disabled = reviewerAccess !== "authorized";

  useEffect(() => {
    setNoteDraft("");
    setNoteError(null);
    setNotePreviewOpen(false);
    setEscalationDraft("");
    setEscalationError(null);
    setEscalationPreviewOpen(false);
  }, [reviewRecord?.transaction.id, disabled]);

  const previewNote = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;
    const error = validatePaymentReviewNote(noteDraft);
    if (error) {
      setNoteError(error);
      return;
    }
    setNoteError(null);
    setNotePreviewOpen(true);
  };

  const previewEscalation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;
    const error = validatePaymentEscalation(escalationDraft);
    if (error) {
      setEscalationError(error);
      return;
    }
    setEscalationError(null);
    setEscalationPreviewOpen(true);
  };

  if (!reviewRecord) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent aria-label="Payment transaction details" />
      </Sheet>
    );
  }

  const { transaction, booking } = reviewRecord;
  const createdDate = formatDate(transaction.createdAt);
  const updatedDate = formatDate(transaction.updatedAt);

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          aria-label={`Payment transaction details ${transaction.id}`}
          className="w-full overflow-y-auto p-0 sm:max-w-2xl"
        >
          <div className="space-y-6 p-5 pt-12 sm:p-7 sm:pt-12">
            <SheetHeader className="space-y-3 pr-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-muted-foreground">
                  {transaction.id}
                </span>
                <PaymentStatusBadge status={transaction.status} />
              </div>
              <SheetTitle className="text-xl leading-snug sm:text-2xl">
                Payment transaction review
              </SheetTitle>
              <SheetDescription>
                Related booking reference: {transaction.bookingId}
              </SheetDescription>
            </SheetHeader>

            <p className="rounded-xl border border-amber-300/60 bg-amber-50/80 p-3 text-xs leading-relaxed text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
              Review-only frontend. Notes and escalation preparation are drafts and will not be
              saved. No payment, refund, transfer, or status change can be performed here.
            </p>

            <section aria-labelledby={`${controlPrefix}-summary`} className="space-y-3">
              <div className="flex items-center gap-2">
                <Banknote className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id={`${controlPrefix}-summary`} className="text-sm font-semibold">
                  Transaction summary
                </h3>
              </div>
              <dl className="grid gap-3 sm:grid-cols-2">
                <DataValue label="Transaction reference" value={transaction.id} />
                <DataValue label="Payment status" value={transaction.status.replaceAll("_", " ")} />
                <DataValue label="Currency in frontend type" value={transaction.currency} />
                <DataValue label="Amount" value="Unavailable pending amount-unit confirmation" />
              </dl>
              <p className="rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
                The frontend transaction type labels the amount as NGN, while the gap analysis
                records an unresolved backend kobo/frontend naira mismatch. The numeric value is
                withheld rather than risk a misleading financial figure.
              </p>
            </section>

            <section aria-labelledby={`${controlPrefix}-references`} className="space-y-3">
              <div className="flex items-center gap-2">
                <CreditCard className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id={`${controlPrefix}-references`} className="text-sm font-semibold">
                  Related references
                </h3>
              </div>
              <dl className="grid gap-3 sm:grid-cols-2">
                <DataValue label="Booking reference" value={transaction.bookingId} />
                {booking ? (
                  <>
                    <DataValue label="Property reference" value={booking.propertyId} />
                    <DataValue label="Property title" value={booking.propertyTitle} />
                    <DataValue label="Student reference" value={booking.studentId} />
                    <DataValue label="Owner reference" value={booking.ownerId} />
                    <DataValue label="Scout reference" value={booking.scoutId} />
                  </>
                ) : null}
                <DataValue label="Payment method" value={undefined} />
                <DataValue label="Provider reference" value={transaction.providerReference} />
              </dl>
              {!booking ? (
                <p className="text-xs text-muted-foreground">
                  Only the booking ID is present in the transaction type. No related property or
                  account details were supplied.
                </p>
              ) : null}
              <p className="text-xs text-muted-foreground">
                Account identifiers are shown only as supplied references; names and payment
                credentials are not included in the current frontend model.
              </p>
            </section>

            <section aria-labelledby={`${controlPrefix}-timestamps`} className="space-y-3">
              <div className="flex items-center gap-2">
                <CalendarClock className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id={`${controlPrefix}-timestamps`} className="text-sm font-semibold">
                  Available timestamps
                </h3>
              </div>
              <dl className="grid gap-3 sm:grid-cols-2">
                <DataValue label="Transaction created" value={createdDate} />
                <DataValue label="Last updated" value={updatedDate} />
              </dl>
              <div className="rounded-lg border border-dashed border-border p-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <History className="size-4 text-muted-foreground" aria-hidden="true" />
                  Transaction history
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  The current transaction type provides created and updated timestamps only. No
                  payment event history or provider response timeline is available.
                </p>
              </div>
            </section>

            {transaction.status === "refunded" ? (
              <p className="rounded-xl border border-primary/25 bg-primary-soft p-3 text-xs leading-relaxed text-primary">
                The supplied transaction status is “refunded”. This frontend type does not provide a
                refund event, amount, settlement timestamp, or provider confirmation, so no separate
                refund completion is asserted.
              </p>
            ) : null}

            <section aria-labelledby={`${controlPrefix}-notes`} className="space-y-3">
              <div className="flex items-center gap-2">
                <MessageSquareText className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id={`${controlPrefix}-notes`} className="text-sm font-semibold">
                  Administrative review note
                </h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Prepare a note for later review. It is not persisted by this interface.
              </p>
              <form className="space-y-2" onSubmit={(event) => void previewNote(event)}>
                <label className="sr-only" htmlFor={`${controlPrefix}-note`}>
                  Draft an administrative review note
                </label>
                <Textarea
                  id={`${controlPrefix}-note`}
                  value={noteDraft}
                  disabled={disabled}
                  onChange={(event) => {
                    setNoteDraft(event.target.value);
                    setNoteError(null);
                  }}
                  maxLength={1000}
                  placeholder="Record context for an authorized transaction review."
                  aria-invalid={Boolean(noteError)}
                  aria-describedby={noteError ? `${controlPrefix}-note-error` : undefined}
                  className="min-h-24 rounded-xl"
                />
                {noteError ? (
                  <p
                    id={`${controlPrefix}-note-error`}
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {noteError}
                  </p>
                ) : null}
                <Button type="submit" variant="outline" disabled={disabled || !noteDraft.trim()}>
                  Preview note
                </Button>
              </form>
            </section>

            <section aria-labelledby={`${controlPrefix}-escalation`} className="space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id={`${controlPrefix}-escalation`} className="text-sm font-semibold">
                  Prepare an escalation
                </h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Draft an investigation summary only. No escalation or dispute is created.
              </p>
              <form className="space-y-2" onSubmit={(event) => void previewEscalation(event)}>
                <label className="sr-only" htmlFor={`${controlPrefix}-escalation-reason`}>
                  Draft an escalation reason
                </label>
                <Textarea
                  id={`${controlPrefix}-escalation-reason`}
                  value={escalationDraft}
                  disabled={disabled}
                  onChange={(event) => {
                    setEscalationDraft(event.target.value);
                    setEscalationError(null);
                  }}
                  maxLength={1000}
                  placeholder="Describe the discrepancy for a future authorized escalation workflow."
                  aria-invalid={Boolean(escalationError)}
                  aria-describedby={
                    escalationError ? `${controlPrefix}-escalation-error` : undefined
                  }
                  className="min-h-24 rounded-xl"
                />
                {escalationError ? (
                  <p
                    id={`${controlPrefix}-escalation-error`}
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {escalationError}
                  </p>
                ) : null}
                <Button
                  type="submit"
                  variant="outline"
                  disabled={disabled || !escalationDraft.trim()}
                >
                  Preview escalation
                </Button>
              </form>
            </section>

            <section aria-label="Unsupported financial actions" className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
                Financial actions unavailable
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Refund processing, payout, fund release, dispute resolution, and payment-provider
                actions are not available in this frontend. No related operation is simulated.
              </p>
            </section>
          </div>
        </SheetContent>
      </Sheet>

      <AlertDialog open={notePreviewOpen} onOpenChange={setNotePreviewOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Administrative note preview</AlertDialogTitle>
            <AlertDialogDescription>
              This is a local draft preview only. The note has not been saved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <p className="whitespace-pre-wrap rounded-xl bg-muted p-4 text-sm">{noteDraft.trim()}</p>
          <AlertDialogFooter>
            <AlertDialogCancel>Close preview</AlertDialogCancel>
            <AlertDialogAction disabled>Awaiting backend integration</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={escalationPreviewOpen} onOpenChange={setEscalationPreviewOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Escalation draft preview</AlertDialogTitle>
            <AlertDialogDescription>
              No investigation case, dispute, refund, or payment operation has been created.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <dl className="space-y-3 rounded-xl bg-muted p-4 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Transaction</dt>
              <dd className="font-mono">{transaction.id}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Draft reason</dt>
              <dd className="whitespace-pre-wrap">{escalationDraft.trim()}</dd>
            </div>
          </dl>
          <AlertDialogFooter>
            <AlertDialogCancel>Close preview</AlertDialogCancel>
            <AlertDialogAction disabled>Awaiting backend integration</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
