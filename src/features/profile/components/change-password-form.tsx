import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { PasswordField } from "@/components/forms/password-field";
import { Button } from "@/components/ui/button";
import { ProfileSection } from "./profile-section";
import {
  validatePasswordChange,
  type PasswordChangeErrors,
  type PasswordChangeValues,
} from "../domain/account-security";

const emptyValues: PasswordChangeValues = {
  currentPassword: "",
  newPassword: "",
  confirmNewPassword: "",
};

export function ChangePasswordForm({
  isSubmitting = false,
  operationError,
}: {
  isSubmitting?: boolean;
  operationError?: string | null;
}) {
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState<PasswordChangeErrors>({});
  const [notice, setNotice] = useState<string | null>(null);

  const update = (field: keyof PasswordChangeValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setNotice(null);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);
    const nextErrors = validatePasswordChange(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setValues(emptyValues);
    setNotice(
      "Password changes require backend support. No password change was attempted or saved.",
    );
  };

  return (
    <ProfileSection title="Change password">
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Enter your current password and choose a new one. Password updates are not connected;
          submitting this form will not change your password.
        </p>

        <form className="space-y-4" onSubmit={submit} noValidate>
          <PasswordField
            label="Current password"
            name="currentPassword"
            autoComplete="current-password"
            required
            value={values.currentPassword}
            onChange={(event) => update("currentPassword", event.target.value)}
            error={errors.currentPassword}
            disabled={isSubmitting}
          />
          <PasswordField
            label="New password"
            name="newPassword"
            autoComplete="new-password"
            helperText="At least 8 characters, matching the existing sign-up rule."
            required
            value={values.newPassword}
            onChange={(event) => update("newPassword", event.target.value)}
            error={errors.newPassword}
            disabled={isSubmitting}
          />
          <PasswordField
            label="Confirm new password"
            name="confirmNewPassword"
            autoComplete="new-password"
            required
            value={values.confirmNewPassword}
            onChange={(event) => update("confirmNewPassword", event.target.value)}
            error={errors.confirmNewPassword}
            disabled={isSubmitting}
          />

          {operationError ? (
            <p className="text-sm text-destructive" role="alert">
              {operationError}
            </p>
          ) : null}
          {notice ? (
            <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
              {notice}
            </p>
          ) : null}

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Updating password…
              </>
            ) : (
              "Change password"
            )}
          </Button>
        </form>
      </div>
    </ProfileSection>
  );
}
