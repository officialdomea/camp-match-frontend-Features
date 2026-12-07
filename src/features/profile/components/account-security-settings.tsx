import { ChangePasswordForm } from "./change-password-form";
import { GoogleAccountLinking } from "./google-account-linking";

export function AccountSecuritySettings() {
  return (
    <section aria-labelledby="account-security-heading" className="space-y-4">
      <div>
        <h2 id="account-security-heading" className="text-xl font-semibold tracking-tight">
          Account security
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your password and connected sign-in methods.
        </p>
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <ChangePasswordForm />
        <GoogleAccountLinking connection={{ status: "unavailable" }} />
      </div>
    </section>
  );
}
