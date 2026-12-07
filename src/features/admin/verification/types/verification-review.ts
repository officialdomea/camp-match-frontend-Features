import type { VerificationRecord } from "@/types/auth";
import type { VerificationEvidence } from "@/types/verification";
import type { ManagedProperty } from "@/types/property";

export type VerificationReviewerAccess = "authorized" | "denied" | null;
export type VerificationReviewLoadState = "unavailable" | "loading" | "error" | "ready";
export type VerificationCaseStatus = VerificationRecord["status"];
export type VerificationCaseSubject = VerificationRecord["subjectType"];
export type VerificationDecision =
  "approve" | "reject" | "request_information" | "return_for_correction" | "requires_inspection";

export type VerificationReviewEvidence = VerificationEvidence & {
  /** Ephemeral preview source supplied by an authorized file source, never mediaReference. */
  previewUrl?: string | undefined;
};

export type VerificationReviewCase = {
  record: VerificationRecord;
  evidence?: readonly VerificationReviewEvidence[] | undefined;
  property?:
    | (Pick<
        ManagedProperty,
        "title" | "description" | "location" | "features" | "photos" | "verification"
      > & { id?: string | undefined })
    | null
    | undefined;
};

export type VerificationReviewFilters = {
  search: string;
  status: VerificationCaseStatus | "all";
  subject: VerificationCaseSubject | "all";
  submittedFrom: string;
  submittedTo: string;
  sortBy: "submittedAt" | "updatedAt" | "status";
  sortDirection: "asc" | "desc";
};

export type VerificationReviewSection =
  "overview" | "submissions" | "documents" | "inspections" | "decisions";
