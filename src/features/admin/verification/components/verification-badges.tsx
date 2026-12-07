import { subjectLabel } from "@/features/verification/domain/verification-trust";
import { cn } from "@/lib/utils";
import type { VerificationCaseStatus, VerificationCaseSubject } from "../types/verification-review";

const STATUS_PRESENTATION: Record<VerificationCaseStatus, { label: string; className: string }> = {
  not_started: {
    label: "Not started",
    className: "border-border bg-muted text-muted-foreground",
  },
  pending: {
    label: "In review",
    className:
      "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
  },
  submitted: {
    label: "Submitted",
    className: "border-primary/25 bg-primary-soft text-primary",
  },
  changes_requested: {
    label: "Changes requested",
    className:
      "border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-200",
  },
  verified: {
    label: "Verified",
    className: "border-success/30 bg-success/10 text-success",
  },
  rejected: {
    label: "Rejected",
    className: "border-destructive/25 bg-destructive/10 text-destructive",
  },
};

export function VerificationStatusBadge({ status }: { status: VerificationCaseStatus }) {
  const presentation = STATUS_PRESENTATION[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
        presentation.className,
      )}
    >
      {presentation.label}
    </span>
  );
}

export function VerificationSubjectLabel({ subject }: { subject: VerificationCaseSubject }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-muted/50 px-2.5 py-1 text-xs font-medium text-muted-foreground">
      {subjectLabel(subject)}
    </span>
  );
}
