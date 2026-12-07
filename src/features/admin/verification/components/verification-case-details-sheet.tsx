import { useEffect, useId, useState, type FormEvent } from "react";
import {
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileText,
  MapPin,
  MessageSquareText,
  ShieldCheck,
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
import { SafeImage } from "@/components/common/safe-image";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { TrustIndicator } from "@/features/verification/components/trust-indicator";
import {
  validateDecisionReason,
  validateReviewerNote,
  VERIFICATION_DECISION_LABELS,
} from "../domain/verification-review";
import type { VerificationDecision, VerificationReviewCase } from "../types/verification-review";
import { VerificationStatusBadge, VerificationSubjectLabel } from "./verification-badges";

const PREVIEWABLE_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function formatDate(value: string | undefined) {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

function EvidencePreview({
  item,
}: {
  item: NonNullable<VerificationReviewCase["evidence"]>[number];
}) {
  if (!item.previewUrl) {
    return (
      <p className="rounded-lg border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
        Preview unavailable. An authorized file source has not supplied a preview.
      </p>
    );
  }
  if (PREVIEWABLE_IMAGE_TYPES.has(item.mimeType)) {
    return (
      <SafeImage
        src={item.previewUrl}
        alt={`Preview of ${item.fileName}`}
        fallbackLabel="Document preview unavailable"
        className="max-h-64 w-full rounded-lg border border-border object-contain"
      />
    );
  }
  if (item.mimeType === "application/pdf") {
    return (
      <iframe
        src={item.previewUrl}
        title={`Preview of ${item.fileName}`}
        sandbox=""
        className="h-72 w-full rounded-lg border border-border bg-muted"
      />
    );
  }
  return (
    <p className="rounded-lg border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
      Preview is unavailable for this document type.
    </p>
  );
}

export function VerificationCaseDetailsSheet({
  reviewCase,
  open,
  onOpenChange,
  reviewerAccess,
}: {
  reviewCase: VerificationReviewCase | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reviewerAccess: "authorized" | "denied" | null;
}) {
  const controlPrefix = `verification-review-${useId()}`;
  const [noteDraft, setNoteDraft] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [notePreviewOpen, setNotePreviewOpen] = useState(false);
  const [decision, setDecision] = useState<VerificationDecision | "">("");
  const [decisionReason, setDecisionReason] = useState("");
  const [decisionError, setDecisionError] = useState<string | null>(null);
  const [decisionPreviewOpen, setDecisionPreviewOpen] = useState(false);
  const [inspectionNote, setInspectionNote] = useState("");
  const [reviewedStepIds, setReviewedStepIds] = useState<ReadonlySet<string>>(new Set());
  const disabled = reviewerAccess !== "authorized";

  useEffect(() => {
    setNoteDraft("");
    setNoteError(null);
    setNotePreviewOpen(false);
    setDecision("");
    setDecisionReason("");
    setDecisionError(null);
    setDecisionPreviewOpen(false);
    setInspectionNote("");
    setReviewedStepIds(new Set());
  }, [reviewCase?.record.id, disabled]);

  const previewNote = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;
    const error = validateReviewerNote(noteDraft);
    if (error) {
      setNoteError(error);
      return;
    }
    setNoteError(null);
    setNotePreviewOpen(true);
  };

  const previewDecision = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;
    if (!decision) {
      setDecisionError("Choose a proposed review decision.");
      return;
    }
    const error = validateDecisionReason(decisionReason);
    if (error) {
      setDecisionError(error);
      return;
    }
    setDecisionError(null);
    setDecisionPreviewOpen(true);
  };

  if (!reviewCase) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent aria-label="Verification submission details" />
      </Sheet>
    );
  }

  const { record, evidence, property } = reviewCase;
  const submittedDate = formatDate(record.submittedAt);
  const reviewedDate = formatDate(record.reviewedAt);
  const propertySteps =
    record.subjectType === "property" ? (property?.verification.steps ?? []) : [];

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          aria-label={`Verification submission details ${record.id}`}
          className="w-full overflow-y-auto p-0 sm:max-w-2xl"
        >
          <div className="space-y-6 p-5 pt-12 sm:p-7 sm:pt-12">
            <SheetHeader className="space-y-3 pr-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-muted-foreground">
                  {record.id}
                </span>
                <VerificationStatusBadge status={record.status} />
              </div>
              <SheetTitle className="text-xl leading-snug sm:text-2xl">
                Verification submission
              </SheetTitle>
              <SheetDescription className="flex flex-wrap items-center gap-2">
                <VerificationSubjectLabel subject={record.subjectType} />
                {submittedDate ? <span>Submitted {submittedDate}</span> : null}
              </SheetDescription>
            </SheetHeader>

            <p className="rounded-xl border border-amber-300/60 bg-amber-50/80 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
              This workspace is a frontend-only review draft. Notes, checklist selections, and
              proposed decisions are not saved or applied. Backend authorization is required to
              access real review data.
            </p>

            <section aria-labelledby={`${controlPrefix}-applicant`} className="space-y-2">
              <h3 id={`${controlPrefix}-applicant`} className="text-sm font-semibold">
                Applicant information
              </h3>
              <p className="rounded-xl border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                Applicant profile details are not included in the current verification record model.
              </p>
            </section>

            <section aria-labelledby={`${controlPrefix}-timeline`} className="space-y-3">
              <div className="flex items-center gap-2">
                <Clock3 className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id={`${controlPrefix}-timeline`} className="text-sm font-semibold">
                  Available review timeline
                </h3>
              </div>
              {submittedDate || reviewedDate ? (
                <ol className="space-y-3 border-l border-border pl-4">
                  {submittedDate ? (
                    <li className="relative text-sm">
                      <span className="absolute -left-[1.32rem] top-1 size-2 rounded-full bg-primary" />
                      <p className="font-medium">Submission recorded</p>
                      <p className="text-xs text-muted-foreground">{submittedDate}</p>
                    </li>
                  ) : null}
                  {reviewedDate ? (
                    <li className="relative text-sm">
                      <span className="absolute -left-[1.32rem] top-1 size-2 rounded-full bg-success" />
                      <p className="font-medium">Review timestamp recorded</p>
                      <p className="text-xs text-muted-foreground">{reviewedDate}</p>
                    </li>
                  ) : null}
                </ol>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No submission or review timestamps are available.
                </p>
              )}
              {record.rejectionReason ? (
                <p className="rounded-xl border border-border bg-muted/40 p-3 text-sm">
                  <span className="font-medium">Recorded reviewer reason: </span>
                  <span className="text-muted-foreground">{record.rejectionReason}</span>
                </p>
              ) : null}
              <p className="text-xs text-muted-foreground">
                Reviewer identities and prior note history are not present in the current model.
              </p>
            </section>

            <section aria-labelledby={`${controlPrefix}-evidence`} className="space-y-3">
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id={`${controlPrefix}-evidence`} className="text-sm font-semibold">
                  Submitted documents
                </h3>
              </div>
              {evidence === undefined ? (
                <p className="rounded-xl border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                  Document metadata is not available from the current review source.
                </p>
              ) : evidence.length ? (
                <ul className="space-y-3">
                  {evidence.map((item) => (
                    <li key={item.id} className="space-y-3 rounded-xl border border-border p-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <FileText
                          className="mt-0.5 size-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{item.fileName}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {item.documentType} · {item.mimeType} ·{" "}
                            {Math.ceil(item.sizeBytes / 1024)} KB
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Evidence status: {item.status}
                          </p>
                        </div>
                      </div>
                      <EvidencePreview item={item} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-xl border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                  No document metadata is attached to this submission.
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Private media references are not displayed or opened. Previews appear only when an
                authorized file source supplies an ephemeral preview.
              </p>
              <p className="rounded-lg border border-dashed border-border px-3 py-3 text-xs text-muted-foreground">
                Required document types and missing-document rules are not defined by the current
                review model. Product confirmation is needed before a checklist can be marked
                complete or missing.
              </p>
            </section>

            {record.subjectType === "property" ? (
              <section aria-labelledby={`${controlPrefix}-property`} className="space-y-3">
                <div className="flex items-center gap-2">
                  <Building2 className="size-4 text-muted-foreground" aria-hidden="true" />
                  <h3 id={`${controlPrefix}-property`} className="text-sm font-semibold">
                    Related property
                  </h3>
                </div>
                {property ? (
                  <div className="space-y-4 rounded-xl border border-border p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{property.title}</p>
                        {property.id ? (
                          <p className="mt-1 font-mono text-xs text-muted-foreground">
                            Reference {property.id}
                          </p>
                        ) : null}
                      </div>
                      <TrustIndicator status={property.verification.overall} subject="property" />
                    </div>
                    <p className="text-sm text-muted-foreground">{property.description}</p>
                    <p className="flex items-start gap-2 text-sm text-muted-foreground">
                      <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      <span>
                        {[
                          property.location.address,
                          property.location.area,
                          property.location.city,
                          property.location.state,
                        ]
                          .filter(Boolean)
                          .join(", ") || "Location not provided"}
                      </span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {property.features.bedrooms} bedrooms · {property.features.bathrooms}{" "}
                      bathrooms · {property.features.amenities.length} listed amenities
                    </p>
                    {property.photos.length ? (
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {property.photos.map((photo) => (
                          <SafeImage
                            key={photo.id}
                            src={photo.url}
                            alt={photo.alt}
                            fallbackLabel="Property photo unavailable"
                            className="aspect-[4/3] w-full rounded-lg border border-border object-cover"
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        No property photos are available from this record.
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                    Related property details are not available.
                  </p>
                )}
              </section>
            ) : null}

            <section aria-labelledby={`${controlPrefix}-inspection`} className="space-y-3">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id={`${controlPrefix}-inspection`} className="text-sm font-semibold">
                  Inspection workspace
                </h3>
              </div>
              {record.subjectType !== "property" ? (
                <p className="text-sm text-muted-foreground">
                  The current frontend model does not associate an inspection with this submission.
                </p>
              ) : (
                <>
                  <p className="text-xs text-muted-foreground">
                    Existing property verification steps are shown as supplied. Selecting an item
                    below only marks it in this local draft; it does not record an inspection or
                    change its status.
                  </p>
                  {propertySteps.length ? (
                    <ul className="space-y-2">
                      {propertySteps.map((step) => (
                        <li
                          key={step.id}
                          className="flex items-start gap-3 rounded-lg border border-border p-3"
                        >
                          <input
                            id={`${controlPrefix}-step-${step.id}`}
                            type="checkbox"
                            checked={reviewedStepIds.has(step.id)}
                            disabled={disabled}
                            onChange={(event) => {
                              setReviewedStepIds((current) => {
                                const next = new Set(current);
                                if (event.target.checked) next.add(step.id);
                                else next.delete(step.id);
                                return next;
                              });
                            }}
                            className="mt-1 size-4 accent-primary"
                          />
                          <label
                            htmlFor={`${controlPrefix}-step-${step.id}`}
                            className="min-w-0 flex-1 text-sm"
                          >
                            <span className="font-medium">{step.label}</span>
                            {step.note ? (
                              <span className="mt-1 block text-xs text-muted-foreground">
                                {step.note}
                              </span>
                            ) : null}
                          </label>
                          <span className="shrink-0 text-xs capitalize text-muted-foreground">
                            {step.status.replaceAll("_", " ")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="rounded-xl border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                      No property verification steps are available. Inspection criteria require
                      product confirmation.
                    </p>
                  )}
                  <label
                    htmlFor={`${controlPrefix}-inspection-note`}
                    className="block text-sm font-medium"
                  >
                    Inspection observations draft
                  </label>
                  <Textarea
                    id={`${controlPrefix}-inspection-note`}
                    value={inspectionNote}
                    disabled={disabled}
                    onChange={(event) => setInspectionNote(event.target.value)}
                    maxLength={1000}
                    placeholder="Draft observations for a future authorized inspection workflow."
                    className="min-h-24 rounded-xl"
                  />
                  <p className="text-xs text-muted-foreground">
                    No physical inspection history or outcome is provided by the current frontend
                    model.
                  </p>
                </>
              )}
            </section>

            <section aria-labelledby={`${controlPrefix}-notes`} className="space-y-3">
              <div className="flex items-center gap-2">
                <MessageSquareText className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id={`${controlPrefix}-notes`} className="text-sm font-semibold">
                  Reviewer notes
                </h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Draft a note for review. It is not saved in this frontend.
              </p>
              <form className="space-y-2" onSubmit={(event) => void previewNote(event)}>
                <label className="sr-only" htmlFor={`${controlPrefix}-note`}>
                  Draft a reviewer note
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
                  placeholder="Add review context for the authorized verification team."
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
                  Preview note draft
                </Button>
              </form>
            </section>

            <section aria-labelledby={`${controlPrefix}-decision`} className="space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 id={`${controlPrefix}-decision`} className="text-sm font-semibold">
                  Prepare review decision
                </h3>
              </div>
              <p className="text-xs text-muted-foreground">
                This creates only a local confirmation preview. It does not update a verification
                record.
              </p>
              <form className="space-y-3" onSubmit={(event) => void previewDecision(event)}>
                <label className="block space-y-1.5 text-sm font-medium">
                  <span>Proposed decision</span>
                  <select
                    value={decision}
                    disabled={disabled}
                    onChange={(event) => {
                      setDecision(event.target.value as VerificationDecision | "");
                      setDecisionError(null);
                    }}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal"
                  >
                    <option value="">Select a decision</option>
                    {Object.entries(VERIFICATION_DECISION_LABELS)
                      .filter(
                        ([value]) =>
                          value !== "requires_inspection" || record.subjectType === "property",
                      )
                      .map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                  </select>
                </label>
                <label className="block space-y-1.5 text-sm font-medium">
                  <span>Reason</span>
                  <Textarea
                    value={decisionReason}
                    disabled={disabled}
                    onChange={(event) => {
                      setDecisionReason(event.target.value);
                      setDecisionError(null);
                    }}
                    maxLength={1000}
                    placeholder="Explain the proposed review decision."
                    className="min-h-20 rounded-xl font-normal"
                    aria-invalid={Boolean(decisionError)}
                    aria-describedby={decisionError ? `${controlPrefix}-decision-error` : undefined}
                  />
                </label>
                {decisionError ? (
                  <p
                    id={`${controlPrefix}-decision-error`}
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {decisionError}
                  </p>
                ) : null}
                <Button type="submit" disabled={disabled || !decision || !decisionReason.trim()}>
                  Preview decision
                </Button>
              </form>
            </section>
          </div>
        </SheetContent>
      </Sheet>

      <AlertDialog open={notePreviewOpen} onOpenChange={setNotePreviewOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reviewer note draft</AlertDialogTitle>
            <AlertDialogDescription>
              This is a local preview only. The note has not been saved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <p className="whitespace-pre-wrap rounded-xl bg-muted p-4 text-sm">{noteDraft.trim()}</p>
          <AlertDialogFooter>
            <AlertDialogCancel>Close preview</AlertDialogCancel>
            <AlertDialogAction disabled>Awaiting backend integration</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={decisionPreviewOpen} onOpenChange={setDecisionPreviewOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Review proposed decision</AlertDialogTitle>
            <AlertDialogDescription>
              Nothing will be approved, rejected, returned, or recorded from this frontend.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <dl className="space-y-3 rounded-xl bg-muted p-4 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Submission</dt>
              <dd className="font-medium">{record.id}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Proposed decision</dt>
              <dd className="font-medium">
                {decision ? VERIFICATION_DECISION_LABELS[decision] : "No decision selected"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Reason</dt>
              <dd className="whitespace-pre-wrap">{decisionReason.trim()}</dd>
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
