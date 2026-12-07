import { GoogleAuthButton } from "./google-auth-button";

export function GoogleSignInButton({
  onAuthenticate,
  label = "Continue with Google",
  loading = false,
}: {
  onAuthenticate: (accessToken: string) => Promise<void>;
  label?: string;
  loading?: boolean;
}) {
  return <GoogleAuthButton onAuthenticate={onAuthenticate} label={label} loading={loading} />;
}
