import { useState } from "react";
import { Link2, Unlink } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { GoogleConnectionState } from "../domain/account-security";
import { ProfileSection } from "./profile-section";

export function GoogleAccountLinking({ connection }: { connection: GoogleConnectionState }) {
  const [notice, setNotice] = useState<string | null>(null);
  const isLinked = connection.status === "linked";

  return (
    <ProfileSection title="Google account">
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-medium">
              {connection.status === "linked"
                ? "Google account linked"
                : connection.status === "not-linked"
                  ? "No Google account linked"
                  : "Connection status unavailable"}
            </p>
            {connection.status === "linked" && connection.email ? (
              <p className="text-sm text-muted-foreground">{connection.email}</p>
            ) : null}
            <p className="text-sm text-muted-foreground">
              {connection.status === "unavailable"
                ? "Your account connection is not included in the available account data."
                : "Google account linking and unlinking require backend account-management support."}
            </p>
          </div>

          {isLinked ? (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="shrink-0">
                  <Unlink className="size-4" aria-hidden="true" />
                  Unlink Google Account
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Unlink Google account?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Unlinking is not connected yet. Continuing will not change your account or send
                    a request.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() =>
                      setNotice("Unlinking requires backend support. No account changes were made.")
                    }
                  >
                    I understand
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : connection.status === "not-linked" ? (
            <Button
              variant="outline"
              className="shrink-0"
              onClick={() =>
                setNotice("Linking requires backend support. No OAuth flow was started.")
              }
            >
              <Link2 className="size-4" aria-hidden="true" />
              Link Google Account
            </Button>
          ) : (
            <Button variant="outline" className="shrink-0" disabled>
              <Link2 className="size-4" aria-hidden="true" />
              Link Google Account
            </Button>
          )}
        </div>

        {connection.status === "unavailable" ? (
          <p className="text-sm text-muted-foreground" role="status">
            Linking controls are unavailable until the connection status and account operations are
            provided by the backend.
          </p>
        ) : null}
        {notice ? (
          <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
            {notice}
          </p>
        ) : null}
      </div>
    </ProfileSection>
  );
}
