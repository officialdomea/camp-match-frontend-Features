import { cn } from "@/lib/utils";
import { PAYMENT_STATUS_LABELS } from "../domain/payment-review";
import type { PaymentReviewStatus } from "../types/payment-review";

const STATUS_TONE = {
  not_started: "border-border bg-muted text-muted-foreground",
  initializing:
    "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
  processing:
    "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
  awaiting_verification:
    "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
  succeeded: "border-success/30 bg-success/10 text-success",
  failed: "border-destructive/25 bg-destructive/10 text-destructive",
  cancelled: "border-border bg-muted text-muted-foreground",
  refunded: "border-primary/25 bg-primary-soft text-primary",
} satisfies Record<PaymentReviewStatus, string>;

export function PaymentStatusBadge({ status }: { status: PaymentReviewStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
        STATUS_TONE[status],
      )}
    >
      {PAYMENT_STATUS_LABELS[status]}
    </span>
  );
}
