import { createFileRoute } from "@tanstack/react-router";
import { IssuesManagement } from "@/features/admin/issues/components/issues-management";

export const Route = createFileRoute("/admin/issues")({
  head: () => ({
    meta: [
      { title: "Issues management — Camp Match Operations" },
      {
        name: "description",
        content: "Camp Match issue management workspace awaiting data integration.",
      },
    ],
  }),
  component: IssuesManagement,
});
