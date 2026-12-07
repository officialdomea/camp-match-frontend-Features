import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ChangePasswordForm } from "./change-password-form";
import { GoogleAccountLinking } from "./google-account-linking";

describe("account security components", () => {
  it("shows a disabled loading state and operation errors without implying success", () => {
    const loadingMarkup = renderToStaticMarkup(<ChangePasswordForm isSubmitting />);
    const errorMarkup = renderToStaticMarkup(
      <ChangePasswordForm operationError="Password update is unavailable." />,
    );

    expect(loadingMarkup).toContain("Updating password");
    expect(loadingMarkup).toContain("disabled");
    expect(errorMarkup).toContain('role="alert"');
    expect(errorMarkup).toContain("Password update is unavailable.");
  });

  it("keeps unavailable Google status free of fabricated account details", () => {
    const markup = renderToStaticMarkup(
      <GoogleAccountLinking connection={{ status: "unavailable" }} />,
    );

    expect(markup).toContain("Connection status unavailable");
    expect(markup).toContain("Link Google Account");
    expect(markup).toContain("disabled");
    expect(markup).not.toContain("@");
  });

  it("renders linked identity details only when supplied", () => {
    const markup = renderToStaticMarkup(
      <GoogleAccountLinking
        connection={{ status: "linked", email: "provided-account@example.test" }}
      />,
    );

    expect(markup).toContain("provided-account@example.test");
    expect(markup).toContain("Unlink Google Account");
  });
});
