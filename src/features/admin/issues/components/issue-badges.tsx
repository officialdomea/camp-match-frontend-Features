import { AlertCircle, CheckCircle2, Clock3 } from "lucide-react";
import {
  ISSUE_PRIORITY_LABELS,
  ISSUE_STATUS_LABELS,
  type IssuePriority,
  type IssueStatus,
} from "../types/issue";

export function IssueStatusBadge({ status }: { status: IssueStatus }) {
  const style =
    status === "resolved"
      ? "border-success/30 bg-success/10 text-success"
      : status === "investigating"
        ? "border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
        : "border-primary/20 bg-primary-soft text-primary";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${style}`}
    >
      {status === "resolved" ? (
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
      ) : status === "investigating" ? (
        <Clock3 className="size-3.5" aria-hidden="true" />
      ) : (
        <AlertCircle className="size-3.5" aria-hidden="true" />
      )}
      {ISSUE_STATUS_LABELS[status]}
    </span>
  );
}

export function IssuePriorityBadge({ priority }: { priority: IssuePriority }) {
  const style =
    priority === "critical"
      ? "border-destructive/25 bg-destructive/10 text-destructive"
      : priority === "high"
        ? "border-orange-300/70 bg-orange-50 text-orange-800 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-200"
        : priority === "medium"
          ? "border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
          : "border-border bg-muted text-muted-foreground";

  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${style}`}>
      {ISSUE_PRIORITY_LABELS[priority]}
    </span>
  );
}
