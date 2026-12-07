import { useEffect, useId, useState, type FormEvent } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { SAFETY_ENFORCEMENT_ACTIONS, validateEnforcementReason } from "../domain/safety-review";
import type { SafetyEnforcementAction, SafetyReviewReport } from "../types/safety-review";

const fieldClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

export function SafetyEnforcementDraft({
  report,
  disabled = false,
}: {
  report?: SafetyReviewReport | null;
  disabled?: boolean;
}) {
  const controlPrefix = `safety-enforcement-${useId()}`;
  const [action, setAction] = useState<SafetyEnforcementAction | "">("");
  const [reason, setReason] = useState("");
  const [administrativeNote, setAdministrativeNote] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [confirmationOpen, setConfirmationOpen] = useState(false);

  useEffect(() => {
    setAction("");
    setReason("");
    setAdministrativeNote("");
    setValidationError(null);
    setConfirmationOpen(false);
  }, [report?.id, disabled]);

  const reviewDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;
    if (!action) {
      setValidationError("Select an enforcement action.");
      return;
    }
    const error = validateEnforcementReason(reason);
    if (error) {
      setValidationError(error);
      return;
    }
    setValidationError(null);
    setConfirmationOpen(true);
  };

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <div>
        <h3 className="text-base font-semibold">Enforcement action</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Draft and review an action. No change will be applied until backend integration and
          authorization are available.
        </p>
        {disabled ? (
          <p className="rounded-lg border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
            Enforcement controls are disabled until safety reviewer access is provided.
          </p>
        ) : null}
      </div>

      <form className="space-y-4" onSubmit={(event) => void reviewDraft(event)}>
        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor={`${controlPrefix}-action`}>
            Action
          </label>
          <select
            id={`${controlPrefix}-action`}
            className={fieldClass}
            value={action}
            disabled={disabled}
            onChange={(event) => {
              setAction(event.target.value as SafetyEnforcementAction | "");
              setValidationError(null);
            }}
          >
            <option value="">Select an action</option>
            {Object.entries(SAFETY_ENFORCEMENT_ACTIONS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor={`${controlPrefix}-reason`}>
            Reason
          </label>
          <Textarea
            id={`${controlPrefix}-reason`}
            value={reason}
            disabled={disabled}
            onChange={(event) => {
              setReason(event.target.value);
              setValidationError(null);
            }}
            maxLength={600}
            placeholder="Describe the policy basis for this proposed action."
            aria-invalid={Boolean(validationError)}
            aria-describedby={validationError ? `${controlPrefix}-error` : undefined}
            className="min-h-24 rounded-xl"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor={`${controlPrefix}-note`}>
            Administrative note{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <Textarea
            id={`${controlPrefix}-note`}
            value={administrativeNote}
            disabled={disabled}
            onChange={(event) => setAdministrativeNote(event.target.value)}
            maxLength={600}
            placeholder="Add internal context for the review."
            className="min-h-20 rounded-xl"
          />
        </div>

        {validationError ? (
          <p id={`${controlPrefix}-error`} className="text-sm text-destructive" role="alert">
            {validationError}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {report
              ? `Draft for report ${report.id}; not saved.`
              : "Draft only · No report selected"}
          </p>
          <Button type="submit" disabled={disabled || !action || !reason.trim()}>
            Review proposed action
          </Button>
        </div>
      </form>

      <AlertDialog open={confirmationOpen} onOpenChange={setConfirmationOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Review proposed enforcement action</AlertDialogTitle>
            <AlertDialogDescription>
              This is a draft preview only. Nothing will be issued, restricted, suspended, restored,
              removed, escalated, or recorded from this frontend.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <dl className="space-y-3 rounded-xl bg-muted p-4 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Report</dt>
              <dd className="font-medium">{report?.id ?? "No report selected"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Action</dt>
              <dd className="font-medium">
                {action ? SAFETY_ENFORCEMENT_ACTIONS[action] : "No action selected"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Reason</dt>
              <dd className="whitespace-pre-wrap">{reason}</dd>
            </div>
            {administrativeNote.trim() ? (
              <div>
                <dt className="text-xs text-muted-foreground">Administrative note</dt>
                <dd className="whitespace-pre-wrap">{administrativeNote.trim()}</dd>
              </div>
            ) : null}
          </dl>
          <AlertDialogFooter>
            <AlertDialogCancel>Close preview</AlertDialogCancel>
            <AlertDialogAction disabled>Awaiting backend integration</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
