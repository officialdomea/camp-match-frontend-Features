export type PasswordChangeValues = {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
};

export type PasswordChangeField = keyof PasswordChangeValues;

export type PasswordChangeErrors = Partial<Record<PasswordChangeField, string>>;

export type GoogleConnectionState =
  { status: "linked"; email?: string } | { status: "not-linked" } | { status: "unavailable" };

export function validatePasswordChange(values: PasswordChangeValues): PasswordChangeErrors {
  const errors: PasswordChangeErrors = {};

  if (!values.currentPassword) {
    errors.currentPassword = "Enter your current password.";
  }

  if (!values.newPassword) {
    errors.newPassword = "Enter a new password.";
  } else if (values.newPassword.length < 8) {
    errors.newPassword = "Use at least 8 characters.";
  }

  if (!values.confirmNewPassword) {
    errors.confirmNewPassword = "Confirm your new password.";
  } else if (values.newPassword !== values.confirmNewPassword) {
    errors.confirmNewPassword = "The passwords do not match.";
  }

  return errors;
}
