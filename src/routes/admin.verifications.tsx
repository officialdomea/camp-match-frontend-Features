import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { VerificationReviewWorkspace } from "@/features/admin/verification/components/verification-review-workspace";

export const Route = createFileRoute("/admin/verifications")({
  head: () => ({
    meta: [
      { title: "Verification review — Camp Match Operations" },
      {
        name: "description",
        content:
          "Frontend-only verification review and inspection workspace for Camp Match Operations.",
      },
    ],
  }),
  component: AdminVerificationsPage,
});

function AdminVerificationsPage() {
  return (
    <AdminShell activeSection="verification">
      <VerificationReviewWorkspace />
    </AdminShell>
  );
}
