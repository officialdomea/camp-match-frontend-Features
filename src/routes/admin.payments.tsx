import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { PaymentReviewWorkspace } from "@/features/admin/payments/components/payment-review-workspace";

export const Route = createFileRoute("/admin/payments")({
  head: () => ({
    meta: [
      { title: "Payment transaction review — Camp Match Operations" },
      {
        name: "description",
        content:
          "Frontend-only Camp Match payment transaction review workspace awaiting authorized data integration.",
      },
    ],
  }),
  component: AdminPaymentsPage,
});

function AdminPaymentsPage() {
  return (
    <AdminShell activeSection="payments">
      <PaymentReviewWorkspace />
    </AdminShell>
  );
}
