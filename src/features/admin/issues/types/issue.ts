export type IssueStatus = "open" | "investigating" | "resolved";
export type IssuePriority = "critical" | "high" | "medium" | "low";
export type IssueCategory =
  "safety" | "listing" | "booking" | "payment" | "account" | "verification";
export type ReporterRole = "student" | "scout";
export type IssueActivityKind = "created" | "status" | "assignment" | "note" | "resolved";

export type IssueAttachment = {
  id: string;
  name: string;
  sizeLabel: string;
  mediaType: "image" | "document";
};

export type IssueNote = {
  id: string;
  author: string;
  message: string;
  createdAt: string;
};

export type IssueActivity = {
  id: string;
  kind: IssueActivityKind;
  actor: string;
  description: string;
  createdAt: string;
};

export type RelatedProperty = {
  id: string;
  name: string;
  address: string;
  listingId?: string;
};

export type Issue = {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  priority: IssuePriority;
  status: IssueStatus;
  reporter: {
    name: string;
    email: string;
    role: ReporterRole;
  };
  relatedProperty?: RelatedProperty;
  assignedTo: string | null;
  createdAt: string;
  updatedAt: string;
  attachments: IssueAttachment[];
  notes: IssueNote[];
  activity: IssueActivity[];
  resolution?: string;
};

export const ISSUE_STATUSES: IssueStatus[] = ["open", "investigating", "resolved"];
export const ISSUE_PRIORITIES: IssuePriority[] = ["critical", "high", "medium", "low"];
export const ISSUE_CATEGORIES: IssueCategory[] = [
  "safety",
  "listing",
  "booking",
  "payment",
  "account",
  "verification",
];

export const ISSUE_CATEGORY_LABELS: Record<IssueCategory, string> = {
  safety: "Safety",
  listing: "Listing",
  booking: "Booking",
  payment: "Payment",
  account: "Account",
  verification: "Verification",
};

export const ISSUE_STATUS_LABELS: Record<IssueStatus, string> = {
  open: "Open",
  investigating: "Investigating",
  resolved: "Resolved",
};

export const ISSUE_PRIORITY_LABELS: Record<IssuePriority, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export type IssueFilters = {
  search: string;
  status: IssueStatus | "all";
  category: IssueCategory | "all";
  priority: IssuePriority | "all";
  dateFrom: string;
  dateTo: string;
  sortBy: "updatedAt" | "createdAt" | "priority" | "title";
  sortDirection: "asc" | "desc";
};

export type IssuePage = {
  items: Issue[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};
