import { AlertCircle, CheckCircle2, Clock3, ShieldAlert } from "lucide-react";
import type { ReportReason } from "@/types/reporting";
import {
  SAFETY_PRIORITY_LABELS,
  SAFETY_STATUS_LABELS,
  safetyCategoryLabel,
} from "../domain/safety-review";
import type { SafetyPriority, SafetyReviewStatus } from "../types/safety-review";

export function SafetyStatusBadge({ status }: { status: SafetyReviewStatus }) {
  const styles: Record<SafetyReviewStatus, string> = {
    submitted: "border-primary/20 bg-primary-soft text-primary",
    under_review:
      "border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200",
    reviewed: "border-border bg-muted text-muted-foreground",
    escalated: "border-destructive/25 bg-destructive/10 text-destructive",
    resolved: "border-success/30 bg-success/10 text-success",
    dismissed: "border-border bg-muted text-muted-foreground",
  };
  const Icon =
    status === "resolved"
      ? CheckCircle2
      : status === "under_review"
        ? Clock3
        : status === "escalated"
          ? ShieldAlert
          : AlertCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[status]}`}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {SAFETY_STATUS_LABELS[status]}
    </span>
  );
}

export function SafetyPriorityBadge({ priority }: { priority?: SafetyPriority }) {
  return (
    <span className="inline-flex rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
      {priority ? SAFETY_PRIORITY_LABELS[priority] : "Not assigned"}
    </span>
  );
}

export function SafetyCategoryLabel({ category }: { category: ReportReason }) {
  return (
    <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
      {safetyCategoryLabel(category)}
    </span>
  );
}
