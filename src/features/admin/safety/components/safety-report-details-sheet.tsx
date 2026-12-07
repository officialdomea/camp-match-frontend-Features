import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, FileText, History, MessageSquareText, ShieldAlert } from "lucide-react";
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { REPORT_REASONS } from "@/types/reporting";
import { validateReviewNote } from "../domain/safety-review";
import type { SafetyReviewReport } from "../types/safety-review";
import { SafetyEnforcementDraft } from "./safety-enforcement-draft";
import { SafetyCategoryLabel, SafetyPriorityBadge, SafetyStatusBadge } from "./safety-badges";

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function referenceKindLabel(kind: NonNullable<SafetyReviewReport["reference"]>["kind"]) {
  if (kind === "account") return "Related account";
  if (kind === "property") return "Related property";
  if (kind === "conversation") return "Related conversation";
  return "Related content";
}

export function SafetyReportDetailsSheet({
  report,
  open,
  onOpenChange,
}: {
  report: SafetyReviewReport | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [noteDraft, setNoteDraft] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [notePreviewOpen, setNotePreviewOpen] = useState(false);

  useEffect(() => {
    setNoteDraft("");
    setNoteError(null);
    setNotePreviewOpen(false);
  }, [report?.id]);

  const previewNote = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = validateReviewNote(noteDraft);
    if (error) {
      setNoteError(error);
      return;
    }
    setNoteError(null);
    setNotePreviewOpen(true);
  };

  if (!report) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent aria-label="Safety report details" />
      </Sheet>
    );
  }

  const categoryLabel =
    REPORT_REASONS.find((reason) => reason.value === report.category)?.label ?? report.category;

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          aria-label={`Safety report details for ${report.id}`}
          className="w-full overflow-y-auto p-0 sm:max-w-2xl"
        >
          <div className="space-y-6 p-5 pt-12 sm:p-7 sm:pt-12">
            <SheetHeader className="space-y-3 pr-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-muted-foreground">
                  {report.id}
                </span>
                <SafetyStatusBadge status={report.status} />
                <SafetyPriorityBadge priority={report.priority} />
              </div>
              <SheetTitle className="text-xl leading-snug sm:text-2xl">
                {report.title || categoryLabel}
              </SheetTitle>
              <SheetDescription className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <SafetyCategoryLabel category={report.category} />
                <span>Reported {formatDateTime(report.createdAt)}</span>
              </SheetDescription>
            </SheetHeader>

            <p className="rounded-xl border border-amber-300/60 bg-amber-50/80 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
              This review is read-only. Note drafts and enforcement previews are not saved or
              applied. Server-side authorization is required before displaying or changing case
              data.
            </p>

            <section aria-labelledby="safety-description-title" className="space-y-2">
              <h3 id="safety-description-title" className="text-sm font-semibold">
                Report description
              </h3>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {report.description || "No report description was provided."}
              </p>
            </section>

            <section aria-labelledby="safety-reporter-title" className="space-y-2">
              <h3 id="safety-reporter-title" className="text-sm font-semibold">
                Reporter
              </h3>
              <p className="rounded-xl border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
                {report.reporterLabel || "Reporter details are unavailable."}
              </p>
              <p className="text-xs text-muted-foreground">
                Direct contact information is not displayed in this review summary.
              </p>
            </section>

            <section aria-labelledby="safety-reference-title" className="space-y-2">
              <h3 id="safety-reference-title" className="text-sm font-semibold">
                Related account or content
              </h3>
              {report.reference ? (
                <div className="flex items-start gap-3 rounded-xl border border-border p-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <ShieldAlert className="size-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      {referenceKindLabel(report.reference.kind)}
                    </p>
                    <p className="mt-1 break-all text-xs text-muted-foreground">
                      {report.reference.label || report.reference.id}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                  No related account or content reference is available.
                </p>
              )}
            </section>

            <section aria-labelledby="safety-evidence-title" className="space-y-3">
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id="safety-evidence-title" className="text-sm font-semibold">
                  Supporting evidence
                </h3>
              </div>
              {report.evidence?.length ? (
                <>
                  <ul className="space-y-2">
                    {report.evidence.map((evidence) => (
                      <li
                        key={evidence.id}
                        className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5"
                      >
                        <FileText className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate text-sm">{evidence.fileName}</span>
                        {evidence.mediaType ? (
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {evidence.mediaType}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-muted-foreground">
                    Evidence files are not opened or downloaded until secure access is integrated.
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No evidence metadata is available for this report.
                </p>
              )}
            </section>

            <section aria-labelledby="safety-notes-title" className="space-y-3">
              <div className="flex items-center gap-2">
                <MessageSquareText className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id="safety-notes-title" className="text-sm font-semibold">
                  Reviewer notes
                </h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Draft a note for review. It will not be saved in this frontend.
              </p>
              <form className="space-y-2" onSubmit={(event) => void previewNote(event)}>
                <label className="sr-only" htmlFor={`safety-note-${report.id}`}>
                  Draft a reviewer note
                </label>
                <Textarea
                  id={`safety-note-${report.id}`}
                  value={noteDraft}
                  onChange={(event) => {
                    setNoteDraft(event.target.value);
                    setNoteError(null);
                  }}
                  maxLength={600}
                  placeholder="Add review context for the authorized safety team."
                  aria-invalid={Boolean(noteError)}
                  aria-describedby={noteError ? `safety-note-error-${report.id}` : undefined}
                  className="min-h-24 rounded-xl"
                />
                {noteError ? (
                  <p
                    id={`safety-note-error-${report.id}`}
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {noteError}
                  </p>
                ) : null}
                <div className="flex justify-end">
                  <Button type="submit" size="sm" disabled={!noteDraft.trim()}>
                    Review note draft
                  </Button>
                </div>
              </form>

              {report.reviewNotes?.length ? (
                <ul className="space-y-2">
                  {report.reviewNotes.map((note) => (
                    <li key={note.id} className="rounded-xl bg-muted/60 p-3">
                      <div className="flex flex-wrap justify-between gap-2">
                        <span className="text-xs font-semibold">
                          {note.authorLabel || "Reviewer"}
                        </span>
                        <time
                          className="text-[11px] text-muted-foreground"
                          dateTime={note.createdAt}
                        >
                          {formatDateTime(note.createdAt)}
                        </time>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-sm">{note.message}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">No review notes are available.</p>
              )}
            </section>

            <section aria-labelledby="safety-history-title" className="space-y-3">
              <div className="flex items-center gap-2">
                <History className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id="safety-history-title" className="text-sm font-semibold">
                  Review history
                </h3>
              </div>
              {report.history?.length ? (
                <ol className="space-y-4">
                  {report.history.map((entry) => (
                    <li key={entry.id} className="flex gap-3">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-background">
                        <AlertCircle className="size-3 text-muted-foreground" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm">{entry.description}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {entry.actorLabel || "Reviewer"} · {formatDateTime(entry.occurredAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Review history will appear when supplied by the authorized case data source.
                </p>
              )}
            </section>

            <section aria-labelledby="safety-enforcement-history-title" className="space-y-3">
              <h3 id="safety-enforcement-history-title" className="text-sm font-semibold">
                Previous enforcement actions
              </h3>
              {report.enforcementHistory?.length ? (
                <ul className="space-y-2">
                  {report.enforcementHistory.map((entry) => (
                    <li key={entry.id} className="rounded-xl border border-border p-3">
                      <p className="text-sm font-medium">{entry.action.replace(/_/g, " ")}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{entry.reason}</p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {entry.actorLabel || "Reviewer"} · {formatDateTime(entry.occurredAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No enforcement history is available for this report.
                </p>
              )}
            </section>

            <SafetyEnforcementDraft report={report} />
          </div>
        </SheetContent>
      </Sheet>

      <AlertDialog open={notePreviewOpen} onOpenChange={setNotePreviewOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Review note draft</AlertDialogTitle>
            <AlertDialogDescription>
              This note is not saved. Saving reviewer notes requires backend integration and
              reviewer authorization.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <p className="whitespace-pre-wrap rounded-xl bg-muted p-4 text-sm">{noteDraft}</p>
          <AlertDialogFooter>
            <AlertDialogCancel>Close preview</AlertDialogCancel>
            <AlertDialogAction disabled>Awaiting backend integration</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
