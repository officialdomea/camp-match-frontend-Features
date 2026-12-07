import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { VerificationReviewCase } from "../types/verification-review";
import { VerificationReviewWorkspace } from "./verification-review-workspace";

const protectedCase: VerificationReviewCase = {
  record: {
    id: "private-case-fixture",
    subjectId: "private-subject-fixture",
    subjectType: "owner_identity",
    status: "submitted",
    submittedAt: "2025-01-01T10:00:00.000Z",
    updatedAt: "2025-01-01T10:00:00.000Z",
  },
};

describe("VerificationReviewWorkspace", () => {
  it("renders honest unavailable metrics and no sample records by default", () => {
    const markup = renderToStaticMarkup(React.createElement(VerificationReviewWorkspace));

    expect(markup).toContain("No verification review data source is connected");
    expect(markup).toContain("Review metrics unavailable");
    expect(markup).toContain("—");
    expect(markup).not.toContain("private-case-fixture");
  });

  it("hides supplied records unless reviewer presentation access is authorized", () => {
    const markup = renderToStaticMarkup(
      React.createElement(VerificationReviewWorkspace, {
        cases: [protectedCase],
        reviewerAccess: "denied",
        loadState: "ready",
      }),
    );

    expect(markup).toContain("Reviewer access is unavailable");
    expect(markup).not.toContain("private-case-fixture");
  });

  it("shows a real empty collection as zero without creating sample submissions", () => {
    const markup = renderToStaticMarkup(
      React.createElement(VerificationReviewWorkspace, {
        cases: [],
        reviewerAccess: "authorized",
        loadState: "ready",
      }),
    );

    expect(markup).toContain("No verification submissions");
    expect(markup).toContain("Total submissions");
    expect(markup).not.toContain("private-case-fixture");
  });

  it("uses the shared loading and error presentations when a source is connected", () => {
    const loadingMarkup = renderToStaticMarkup(
      React.createElement(VerificationReviewWorkspace, {
        reviewerAccess: "authorized",
        loadState: "loading",
      }),
    );
    const errorMarkup = renderToStaticMarkup(
      React.createElement(VerificationReviewWorkspace, {
        reviewerAccess: "authorized",
        loadState: "error",
        errorMessage: "Source unavailable",
      }),
    );

    expect(loadingMarkup).toContain("Loading verification review data");
    expect(errorMarkup).toContain("Source unavailable");
  });
});
