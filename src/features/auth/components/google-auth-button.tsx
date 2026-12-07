import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { env } from "@/lib/env";
import {
  createGoogleAccountChooserClient,
  loadGoogleIdentityServices,
  type GoogleIdentityServices,
} from "../services/google-identity-services";

export function GoogleAuthButton({
  onAuthenticate,
  label,
  loading = false,
}: {
  onAuthenticate: (accessToken: string) => Promise<void>;
  label: string;
  loading?: boolean;
}) {
  const clientId = env.googleClientId.trim();
  const googleRef = useRef<GoogleIdentityServices | null>(null);
  const activeFlowRef = useRef(false);
  const onAuthenticateRef = useRef(onAuthenticate);
  const [initializing, setInitializing] = useState(Boolean(clientId));
  const [flowPending, setFlowPending] = useState(false);
  const [initializationError, setInitializationError] = useState<string | null>(null);
  const [flowError, setFlowError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  onAuthenticateRef.current = onAuthenticate;

  useEffect(() => {
    if (!clientId) return;

    let active = true;
    setInitializing(true);

    void loadGoogleIdentityServices()
      .then((google) => {
        if (!active) return;
        googleRef.current = google;
        setInitializationError(null);
        setInitializing(false);
      })
      .catch(() => {
        if (!active) return;
        googleRef.current = null;
        setInitializationError(
          "Google sign-in could not be loaded. Check your connection and try again.",
        );
        setInitializing(false);
      });

    return () => {
      active = false;
      activeFlowRef.current = false;
      googleRef.current = null;
    };
  }, [attempt, clientId]);

  const disabled = loading || initializing || flowPending || Boolean(initializationError);

  return (
    <div className="w-full space-y-2" aria-busy={loading || initializing || flowPending}>
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="h-12 w-full rounded-xl border-border bg-white text-foreground shadow-sm hover:bg-muted/50"
        disabled={disabled}
        onClick={() => {
          if (disabled || activeFlowRef.current) return;
          setFlowError(null);
          setNotice(null);

          if (!clientId) {
            setFlowError(
              "Google sign-in is not configured. Set VITE_GOOGLE_CLIENT_ID in the project-root .env.local file, then restart Vite.",
            );
            return;
          }

          const google = googleRef.current;
          if (!google) {
            setFlowError("Google Identity Services is not ready. Try loading it again.");
            return;
          }

          try {
            activeFlowRef.current = true;
            setFlowPending(true);
            const client = createGoogleAccountChooserClient(
              google,
              clientId,
              (response) => {
                if (!activeFlowRef.current) return;
                if (response.error) {
                  activeFlowRef.current = false;
                  setFlowPending(false);
                  if (response.error === "access_denied") {
                    setNotice("Google sign-in was cancelled.");
                  } else {
                    setFlowError("Google couldn't complete sign-in. Please try again.");
                  }
                  return;
                }
                if (!response.access_token) {
                  activeFlowRef.current = false;
                  setFlowPending(false);
                  setFlowError("Google did not return an access token. Please try again.");
                  return;
                }

                void onAuthenticateRef
                  .current(response.access_token)
                  .catch(() => {
                    setFlowError("Camp Match couldn't continue with this Google account.");
                  })
                  .finally(() => {
                    activeFlowRef.current = false;
                    setFlowPending(false);
                  });
              },
              (error) => {
                if (!activeFlowRef.current) return;
                activeFlowRef.current = false;
                setFlowPending(false);
                if (error.type === "popup_closed") {
                  setNotice("Google sign-in was cancelled.");
                } else if (error.type === "popup_failed_to_open") {
                  setFlowError(
                    "The Google sign-in window could not open. Allow pop-ups and try again.",
                  );
                } else {
                  setFlowError("Google sign-in could not be started. Please try again.");
                }
              },
            );
            client.requestAccessToken();
          } catch {
            activeFlowRef.current = false;
            setFlowPending(false);
            setFlowError("Google sign-in could not be started. Please try again.");
          }
        }}
      >
        {loading || initializing || flowPending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <span className="font-bold text-[#4285f4]" aria-hidden="true">
            G
          </span>
        )}
        {initializing
          ? "Loading Google…"
          : flowPending
            ? "Waiting for Google…"
            : loading
              ? "Continuing with Google…"
              : label}
      </Button>

      {initializationError ? (
        <div className="text-center">
          <p className="text-sm text-destructive" role="alert">
            {initializationError}
          </p>
          <button
            type="button"
            className="mt-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
            onClick={() => {
              setInitializationError(null);
              setInitializing(true);
              setAttempt((current) => current + 1);
            }}
          >
            Try loading Google sign-in again
          </button>
        </div>
      ) : null}
      {flowError ? (
        <p className="text-center text-sm text-destructive" role="alert">
          {flowError}
        </p>
      ) : null}
      {notice ? (
        <p className="text-center text-sm text-muted-foreground" role="status" aria-live="polite">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
