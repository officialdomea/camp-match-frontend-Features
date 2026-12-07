import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { PaymentReviewRecord } from "../types/payment-review";
import { PaymentReviewWorkspace } from "./payment-review-workspace";

const protectedRecord: PaymentReviewRecord = {
  transaction: {
    id: "private-payment-fixture",
    bookingId: "private-booking-fixture",
    amount: 100,
    currency: "NGN",
    status: "succeeded",
    createdAt: "2025-01-01T10:00:00.000Z",
    updatedAt: "2025-01-01T10:00:00.000Z",
  },
};

describe("PaymentReviewWorkspace", () => {
  it("shows unavailable metrics and no sample transactions by default", () => {
    const markup = renderToStaticMarkup(React.createElement(PaymentReviewWorkspace));

    expect(markup).toContain("No administrative transaction source is connected");
    expect(markup).toContain("Transaction volume");
    expect(markup).toContain("—");
    expect(markup).not.toContain("private-payment-fixture");
    expect(markup).not.toContain("NGN 100");
  });

  it("hides transaction records unless reviewer presentation access is authorized", () => {
    const markup = renderToStaticMarkup(
      React.createElement(PaymentReviewWorkspace, {
        records: [protectedRecord],
        reviewerAccess: "denied",
        loadState: "ready",
      }),
    );

    expect(markup).toContain("Payment reviewer access is unavailable");
    expect(markup).not.toContain("private-payment-fixture");
  });

  it("shows an authorized empty collection without inventing transactions", () => {
    const markup = renderToStaticMarkup(
      React.createElement(PaymentReviewWorkspace, {
        records: [],
        reviewerAccess: "authorized",
        loadState: "ready",
      }),
    );

    expect(markup).toContain("No transaction records");
    expect(markup).toContain("Total transactions");
    expect(markup).not.toContain("private-payment-fixture");
  });

  it("renders explicit loading and source error states", () => {
    const loadingMarkup = renderToStaticMarkup(
      React.createElement(PaymentReviewWorkspace, {
        reviewerAccess: "authorized",
        loadState: "loading",
      }),
    );
    const errorMarkup = renderToStaticMarkup(
      React.createElement(PaymentReviewWorkspace, {
        reviewerAccess: "authorized",
        loadState: "error",
        errorMessage: "Transaction source unavailable",
      }),
    );

    expect(loadingMarkup).toContain("Loading payment transactions");
    expect(errorMarkup).toContain("Transaction source unavailable");
    expect(errorMarkup).not.toContain("Refund processed");
  });
});
