import { describe, expect, it } from "vitest";
import { validatePasswordChange } from "./account-security";

describe("validatePasswordChange", () => {
  it("requires all three password fields", () => {
    expect(
      validatePasswordChange({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      }),
    ).toEqual({
      currentPassword: "Enter your current password.",
      newPassword: "Enter a new password.",
      confirmNewPassword: "Confirm your new password.",
    });
  });

  it("reuses the existing eight-character password minimum", () => {
    expect(
      validatePasswordChange({
        currentPassword: "current",
        newPassword: "short",
        confirmNewPassword: "short",
      }),
    ).toEqual({ newPassword: "Use at least 8 characters." });
  });

  it("requires the new password and confirmation to match", () => {
    expect(
      validatePasswordChange({
        currentPassword: "current",
        newPassword: "new-password",
        confirmNewPassword: "different-password",
      }),
    ).toEqual({ confirmNewPassword: "The passwords do not match." });
  });

  it("accepts a complete valid draft without applying it", () => {
    expect(
      validatePasswordChange({
        currentPassword: "current",
        newPassword: "new-password",
        confirmNewPassword: "new-password",
      }),
    ).toEqual({});
  });
});
