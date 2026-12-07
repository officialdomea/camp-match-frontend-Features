import {
  CalendarDays,
  CheckCircle2,
  FileImage,
  FileText,
  History,
  MapPin,
  MessageSquareText,
  Paperclip,
  UserRound,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { ISSUE_CATEGORY_LABELS, ISSUE_STATUS_LABELS } from "../types/issue";
import type { Issue } from "../types/issue";
import { IssuePriorityBadge, IssueStatusBadge } from "./issue-badges";

const fieldClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-60";

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

type IssueDetailsSheetProps = {
  issue: Issue | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function IssueDetailsSheet({ issue, open, onOpenChange }: IssueDetailsSheetProps) {
  const [resolutionDraft, setResolutionDraft] = useState("");
  const [resolutionError, setResolutionError] = useState<string | null>(null);
  const [resolutionDialogOpen, setResolutionDialogOpen] = useState(false);
  const [confirmResolution, setConfirmResolution] = useState(false);

  useEffect(() => {
    setResolutionDraft("");
    setResolutionError(null);
    setResolutionDialogOpen(false);
    setConfirmResolution(false);
  }, [issue?.id]);

  const sortedActivity = useMemo(
    () =>
      issue
        ? [...issue.activity].sort(
            (left, right) =>
              new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
          )
        : [],
    [issue],
  );

  const prepareResolution = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (resolutionDraft.trim().length < 8) {
      setResolutionError("Provide a resolution summary of at least 8 characters.");
      return;
    }
    setResolutionDialogOpen(false);
    setConfirmResolution(true);
  };

  if (!issue) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent aria-label="Issue details" />
      </Sheet>
    );
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          aria-label={`Issue details for ${issue.id}`}
          className="w-full overflow-y-auto p-0 sm:max-w-2xl"
        >
          <div className="space-y-6 p-5 pt-12 sm:p-7 sm:pt-12">
            <SheetHeader className="space-y-3 pr-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-muted-foreground">
                  {issue.id}
                </span>
                <IssueStatusBadge status={issue.status} />
                <IssuePriorityBadge priority={issue.priority} />
              </div>
              <SheetTitle className="text-xl leading-snug sm:text-2xl">{issue.title}</SheetTitle>
              <SheetDescription className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>{ISSUE_CATEGORY_LABELS[issue.category]}</span>
                <span aria-hidden="true">·</span>
                <span>Reported {formatDateTime(issue.createdAt)}</span>
              </SheetDescription>
            </SheetHeader>

            <p className="rounded-xl border border-amber-300/60 bg-amber-50/80 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
              Issue-management actions are unavailable until a backend data source and permissions
              are integrated. Nothing on this page is saved or applied.
            </p>

            <section aria-labelledby="issue-description-title" className="space-y-2">
              <h3 id="issue-description-title" className="text-sm font-semibold">
                Description
              </h3>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {issue.description}
              </p>
            </section>

            <section aria-labelledby="issue-reporter-title">
              <h3 id="issue-reporter-title" className="mb-3 text-sm font-semibold">
                Reporter
              </h3>
              <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
                  {issue.reporter.name
                    .split(" ")
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{issue.reporter.name}</p>
                  <p className="break-all text-xs text-muted-foreground">{issue.reporter.email}</p>
                  <span className="mt-1 inline-flex rounded-full bg-background px-2 py-0.5 text-[11px] capitalize text-muted-foreground">
                    {issue.reporter.role}
                  </span>
                </div>
              </div>
            </section>

            <section aria-labelledby="issue-property-title">
              <h3 id="issue-property-title" className="mb-3 text-sm font-semibold">
                Related property
              </h3>
              {issue.relatedProperty ? (
                <div className="rounded-xl border border-border p-3">
                  <div className="flex items-start gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                      <MapPin className="size-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{issue.relatedProperty.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {issue.relatedProperty.address}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                        {issue.relatedProperty.id}
                        {issue.relatedProperty.listingId
                          ? ` · ${issue.relatedProperty.listingId}`
                          : ""}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                  No related property information is available.
                </p>
              )}
            </section>

            <section aria-labelledby="issue-attachments-title">
              <div className="mb-3 flex items-center gap-2">
                <Paperclip className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id="issue-attachments-title" className="text-sm font-semibold">
                  Attachments{" "}
                  <span className="font-normal text-muted-foreground">
                    ({issue.attachments.length})
                  </span>
                </h3>
              </div>
              {issue.attachments.length ? (
                <>
                  <ul className="space-y-2">
                    {issue.attachments.map((attachment) => (
                      <li
                        key={attachment.id}
                        className="flex min-w-0 items-center gap-3 rounded-lg border border-border px-3 py-2.5"
                      >
                        {attachment.mediaType === "image" ? (
                          <FileImage className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        ) : (
                          <FileText className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        )}
                        <span className="min-w-0 flex-1 truncate text-sm">{attachment.name}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {attachment.sizeLabel}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Attachment access will be available after secure file integration.
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No attachment information provided.</p>
              )}
            </section>

            <section
              aria-labelledby="issue-assignment-title"
              className="rounded-xl border border-border p-4"
            >
              <h3 id="issue-assignment-title" className="text-sm font-semibold">
                Assignment
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Assignee choices and assignment updates are awaiting backend integration.
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <label className="sr-only" htmlFor={`assignee-${issue.id}`}>
                  Assign issue
                </label>
                <select
                  id={`assignee-${issue.id}`}
                  className={fieldClass}
                  value=""
                  disabled
                  aria-describedby={`assignment-status-${issue.id}`}
                >
                  <option value="">Assignee options unavailable</option>
                </select>
                <Button type="button" variant="outline" className="shrink-0" disabled>
                  Apply assignment
                </Button>
              </div>
              <p
                id={`assignment-status-${issue.id}`}
                className="mt-2 text-[11px] text-muted-foreground"
              >
                {issue.assignedTo
                  ? `Current assignee: ${issue.assignedTo}`
                  : "Assignment information unavailable."}
              </p>
            </section>

            <section
              aria-labelledby="issue-status-title"
              className="rounded-xl border border-border p-4"
            >
              <h3 id="issue-status-title" className="text-sm font-semibold">
                Status management
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Status changes and their confirmation workflow are awaiting backend integration.
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <label className="sr-only" htmlFor={`status-${issue.id}`}>
                  Issue status
                </label>
                <select
                  id={`status-${issue.id}`}
                  className={fieldClass}
                  value={issue.status}
                  disabled
                >
                  {Object.entries(ISSUE_STATUS_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <Button type="button" className="shrink-0" disabled>
                  Update status
                </Button>
              </div>
              {issue.resolution ? (
                <div className="mt-3 rounded-lg bg-success/10 p-3">
                  <p className="text-xs font-semibold text-success">Resolution</p>
                  <p className="mt-1 text-sm text-foreground">{issue.resolution}</p>
                </div>
              ) : null}
            </section>

            <section aria-labelledby="issue-notes-title">
              <div className="mb-3 flex items-center gap-2">
                <MessageSquareText className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id="issue-notes-title" className="text-sm font-semibold">
                  Administrative notes
                </h3>
              </div>
              <p className="mb-3 text-xs text-muted-foreground">
                Notes are read-only until backend integration is available.
              </p>
              <label className="sr-only" htmlFor={`note-${issue.id}`}>
                Add an administrative note
              </label>
              <Textarea
                id={`note-${issue.id}`}
                disabled
                placeholder="Notes will be available after integration."
                className="min-h-24 rounded-xl bg-background"
              />
              <div className="mt-2 flex justify-end">
                <Button type="button" size="sm" disabled>
                  Add note
                </Button>
              </div>

              {issue.notes.length ? (
                <ul className="mt-4 space-y-3">
                  {[...issue.notes].reverse().map((note) => (
                    <li key={note.id} className="rounded-xl bg-muted/60 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{note.author}</span>
                        <time
                          className="text-[11px] text-muted-foreground"
                          dateTime={note.createdAt}
                        >
                          {formatDateTime(note.createdAt)}
                        </time>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
                        {note.message}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs text-muted-foreground">
                  No administrative notes are available.
                </p>
              )}
            </section>

            <section aria-labelledby="issue-history-title" className="pb-3">
              <div className="mb-4 flex items-center gap-2">
                <History className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id="issue-history-title" className="text-sm font-semibold">
                  Issue history
                </h3>
              </div>
              {sortedActivity.length ? (
                <ol className="space-y-4">
                  {sortedActivity.map((event, index) => (
                    <li key={event.id} className="relative flex gap-3">
                      {index < sortedActivity.length - 1 ? (
                        <span
                          className="absolute bottom-[-1rem] left-[9px] top-5 w-px bg-border"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span className="relative z-10 mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-background">
                        {event.kind === "resolved" ? (
                          <CheckCircle2 className="size-3 text-success" aria-hidden="true" />
                        ) : event.kind === "created" ? (
                          <UserRound className="size-3 text-primary" aria-hidden="true" />
                        ) : (
                          <CalendarDays
                            className="size-3 text-muted-foreground"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm">{event.description}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {event.actor} · {formatDateTime(event.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Activity history will be available when provided by the issue service.
                </p>
              )}
            </section>

            {!issue.resolution ? (
              <section
                aria-labelledby="issue-resolution-title"
                className="border-t border-border pt-5"
              >
                <h3 id="issue-resolution-title" className="text-sm font-semibold">
                  Resolution
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Review a resolution draft, but it cannot be applied until backend integration.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-3"
                  onClick={() => {
                    setResolutionDraft("");
                    setResolutionError(null);
                    setResolutionDialogOpen(true);
                  }}
                >
                  Prepare resolution
                </Button>
              </section>
            ) : null}
          </div>
        </SheetContent>
      </Sheet>

      <Dialog
        open={resolutionDialogOpen}
        onOpenChange={(nextOpen) => setResolutionDialogOpen(nextOpen)}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Prepare resolution for {issue.id}</DialogTitle>
            <DialogDescription>
              This draft is not saved. Applying a resolution is unavailable until backend
              integration.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-3" onSubmit={prepareResolution}>
            <label className="text-sm font-medium" htmlFor={`resolution-${issue.id}`}>
              Resolution summary
            </label>
            <Textarea
              id={`resolution-${issue.id}`}
              value={resolutionDraft}
              onChange={(event) => {
                setResolutionDraft(event.target.value);
                setResolutionError(null);
              }}
              maxLength={600}
              placeholder="Draft the proposed resolution."
              aria-invalid={Boolean(resolutionError)}
              className="min-h-28 rounded-xl"
            />
            {resolutionError ? (
              <p className="text-xs text-destructive" role="alert">
                {resolutionError}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                {resolutionDraft.length}/600 characters
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setResolutionDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={resolutionDraft.trim().length < 8}>
                Review confirmation
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmResolution} onOpenChange={setConfirmResolution}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Resolution awaiting integration</AlertDialogTitle>
            <AlertDialogDescription>
              This resolution cannot be applied or saved until backend integration is available.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="rounded-lg bg-muted p-3 text-sm">{resolutionDraft}</div>
          <AlertDialogFooter>
            <AlertDialogCancel>Close</AlertDialogCancel>
            <AlertDialogAction disabled>Awaiting integration</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
