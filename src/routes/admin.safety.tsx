import { createFileRoute } from "@tanstack/react-router";
import { SafetyReviewWorkspace } from "@/features/admin/safety/components/safety-review-workspace";

export const Route = createFileRoute("/admin/safety")({
  head: () => ({
    meta: [
      { title: "Safety review & enforcement — Camp Match Operations" },
      {
        name: "description",
        content:
          "Camp Match safety-review workspace awaiting authorized report and enforcement integration.",
      },
    ],
  }),
  component: SafetyReviewWorkspace,
});
