import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authConfig } from "../services/auth.config";
import type { GoogleAuthRequest } from "../types/google-auth";
import { GoogleAccountSelector } from "./google-account-selector";
import { GoogleAuthButton } from "./google-auth-button";

export function GoogleSignInButton({
  onAuthenticate,
  loading = false,
}: {
  onAuthenticate: (request: GoogleAuthRequest) => Promise<void>;
  loading?: boolean;
}) {
  const [selectorOpen, setSelectorOpen] = useState(false);

  if (authConfig.googleAuthMode === "google") {
    return (
      <GoogleAuthButton
        onCredential={(credential) => void onAuthenticate({ kind: "credential", credential })}
        loading={loading}
      />
    );
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="h-12 w-full rounded-xl border-border bg-white text-foreground shadow-sm hover:bg-muted/50"
        disabled={loading}
        onClick={() => setSelectorOpen(true)}
      >
        <span className="font-bold text-[#4285f4]" aria-hidden="true">
          G
        </span>
        Continue with Google
      </Button>
      <GoogleAccountSelector
        open={selectorOpen}
        onOpenChange={setSelectorOpen}
        onAuthenticate={onAuthenticate}
      />
    </>
  );
}
