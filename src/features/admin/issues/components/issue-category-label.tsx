import { ISSUE_CATEGORY_LABELS, type IssueCategory } from "../types/issue";

export function IssueCategoryLabel({ category }: { category: IssueCategory }) {
  return (
    <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
      {ISSUE_CATEGORY_LABELS[category]}
    </span>
  );
}
