import { useState } from "react";
import { ArrowLeft, Loader2, UserRoundPlus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/forms/form-field";
import { mockGoogleAccounts } from "../services/google-auth.service";
import type { GoogleAuthRequest, MockGoogleAccount } from "../types/google-auth";
import { GoogleAccountCard } from "./google-account-card";

export function GoogleAccountSelector({
  open,
  onOpenChange,
  onAuthenticate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAuthenticate: (request: GoogleAuthRequest) => Promise<void>;
}) {
  const [view, setView] = useState<"accounts" | "another">("accounts");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  function reset() {
    setView("accounts");
    setPendingId(null);
    setError(null);
    setFullName("");
    setEmail("");
  }

  async function selectAccount(account: MockGoogleAccount) {
    setError(null);
    setPendingId(account.id);
    try {
      await onAuthenticate({ kind: "mock", account });
      onOpenChange(false);
      reset();
    } catch {
      setError("We couldn't sign you in. Please try again.");
    } finally {
      setPendingId(null);
    }
  }

  async function handleAnotherAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!fullName.trim() || !/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setError("Enter a name and a valid demo email address.");
      return;
    }

    await selectAccount({
      id: `google_demo_${encodeURIComponent(normalizedEmail)}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      picture: "",
    });
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && pendingId) return;
    if (!nextOpen) reset();
    onOpenChange(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[min(90dvh,42rem)] max-w-md overflow-y-auto rounded-xl border-border bg-background p-0 shadow-xl">
        <div className="px-6 pb-6 pt-7 sm:px-8">
          <button
            type="button"
            className="mb-4 inline-flex min-h-9 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            onClick={() => handleOpenChange(false)}
            disabled={Boolean(pendingId)}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Camp Match
          </button>
          <DialogHeader className="items-center space-y-3 text-center">
            <div
              className="flex size-11 items-center justify-center rounded-full border border-border bg-white text-xl font-bold text-[#4285f4] shadow-sm"
              aria-hidden="true"
            >
              G
            </div>
            <DialogTitle className="text-xl font-normal">Choose an account</DialogTitle>
            <DialogDescription className="max-w-xs text-center">
              Continue to Camp Match with a simulated Google profile.
            </DialogDescription>
          </DialogHeader>

          <div
            className="mt-5 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-center text-xs leading-5 text-emerald-900"
            role="note"
          >
            Demo mode: these sample profiles are not Google accounts. No Google credentials or
            browser accounts are accessed.
          </div>

          {view === "accounts" ? (
            <div className="mt-4">
              {mockGoogleAccounts.map((account) => (
                <GoogleAccountCard
                  key={account.id}
                  account={account}
                  onSelect={() => void selectAccount(account)}
                  disabled={Boolean(pendingId)}
                />
              ))}
              <button
                type="button"
                className="mt-1 flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left text-sm text-primary transition-colors hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60"
                onClick={() => {
                  setError(null);
                  setView("another");
                }}
                disabled={Boolean(pendingId)}
              >
                <span className="flex size-10 items-center justify-center rounded-full border border-border">
                  <UserRoundPlus className="size-4" aria-hidden="true" />
                </span>
                Use another account
              </button>
            </div>
          ) : (
            <div className="mt-5">
              <button
                type="button"
                className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                onClick={() => {
                  setError(null);
                  setView("accounts");
                }}
                disabled={Boolean(pendingId)}
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to sample accounts
              </button>
              <p className="mb-4 text-sm text-muted-foreground">
                Create a temporary demo profile. This does not sign in to Google.
              </p>
              <form className="space-y-4" onSubmit={(event) => void handleAnotherAccount(event)}>
                <FormField
                  label="Name"
                  name="demoName"
                  autoComplete="off"
                  required
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                />
                <FormField
                  label="Demo email address"
                  name="demoEmail"
                  type="email"
                  autoComplete="off"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
                <Button
                  type="submit"
                  className="h-11 w-full rounded-lg"
                  disabled={Boolean(pendingId)}
                >
                  {pendingId ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      Creating demo session…
                    </>
                  ) : (
                    "Continue with demo profile"
                  )}
                </Button>
              </form>
            </div>
          )}

          {pendingId && view === "accounts" ? (
            <p
              className="mt-3 flex items-center justify-center gap-2 text-sm text-muted-foreground"
              role="status"
              aria-live="polite"
            >
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Connecting to Camp Match…
            </p>
          ) : null}
          {error ? (
            <p className="mt-3 text-center text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
          <p className="mt-6 border-t border-border pt-4 text-center text-xs text-muted-foreground">
            Google sign-in simulation · No credentials requested
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
