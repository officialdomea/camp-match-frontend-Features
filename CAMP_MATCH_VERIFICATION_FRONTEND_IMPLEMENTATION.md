# Camp Match Verification Review & Inspections

## Scope and implementation status

The `/admin/verifications` route adds a frontend-only verification review workspace. It does not
connect to the FastAPI backend, issue API requests, modify verification records, or introduce
application demonstration data.

The current frontend has applicant-facing verification flows, but it does not provide an
administrative reviewer queue, reviewer permission, inspection record, review-note history, or
decision persistence. The workspace therefore defaults to unavailable metrics and empty states.
It only renders case details when an authorized caller supplies real records and explicitly marks
the presentation as authorized.

## Pages and components

- **Page:** [admin.verifications.tsx](./src/routes/admin.verifications.tsx) adds `/admin/verifications`.
- **Navigation:** [admin-shell.tsx](./src/features/admin/components/admin-shell.tsx) adds the
  Verification Review item to the existing responsive Operations navigation.
- **Workspace:** [verification-review-workspace.tsx](./src/features/admin/verification/components/verification-review-workspace.tsx)
  provides the overview, submissions, documents, inspections, and decision-preparation tabs.
- **Details drawer:** [verification-case-details-sheet.tsx](./src/features/admin/verification/components/verification-case-details-sheet.tsx)
  presents supplied record metadata, available timestamps, evidence metadata, related property
  information, local-only inspection notes/checklist selections, reviewer-note drafts, and
  decision previews.
- **Status labels:** [verification-badges.tsx](./src/features/admin/verification/components/verification-badges.tsx)
  displays the verification states and subject types already represented by frontend types.
- **Types and filtering:** [verification-review.ts](./src/features/admin/verification/types/verification-review.ts)
  and [verification-review.ts](./src/features/admin/verification/domain/verification-review.ts)
  define the view boundary, search/filter/sort/pagination helpers, and draft validation.

## Existing components and data reused

- Shared `AdminShell`, responsive navigation, UI `Tabs`, `Table`, `Sheet`, `AlertDialog`,
  `Input`, `Textarea`, `Button`, and shared loading/empty/error states.
- `VerificationRecord`, `VerificationEvidence`, `ManagedProperty`, and their existing status,
  evidence, property, and photo types.
- Existing `subjectLabel` and property `TrustIndicator` presentation.
- `SafeImage` for supplied property photo URLs and for explicitly supplied, authorized image
  preview sources.

The applicant-facing `EvidenceUploader` and `verificationService` are intentionally not used:
they perform service operations, are scoped to applicant roles, and the configured mock provider
contains fictional records. The workspace never reads `mediaReference`. A document preview is
rendered only when an authorized file source supplies an ephemeral `previewUrl`; no such source is
currently connected. PDF previews are sandboxed.

## Frontend functionality

- Overview metrics and category counts are derived from supplied, authorized records only. Values
  display as unavailable until both reviewer presentation access and a connected data source are
  provided; a connected, authorized empty collection displays zero/empty states.
- Submissions support search by record reference, status and verification type filters, submitted
  date range, sorting by submitted/updated date or status, and pagination.
- Documents list only actual evidence metadata supplied with a verification record. Missing
  document requirements are not inferred.
- Property reviews can present actual supplied property details, location, amenities, verification
  steps, and photos. Property verification steps are not described as physical inspections.
- The inspection workspace can select existing property verification steps and draft observations
  locally. These selections do not update a record or assert that an inspection occurred.
- Reviewer notes and proposed decisions have validation and confirmation previews. They are
  explicitly non-persistent; the final action is disabled pending backend integration.
- Shared loading, error, unavailable-access, unavailable-source, and empty states are present.
- Records are hidden unless the presentation receives `reviewerAccess: "authorized"`. The current
  route supplies no such authorization. This is presentation behavior only, not a security
  boundary; server-side authorization remains required.

## Data and demonstration content

- No application mock records, users, properties, documents, statistics, notes, or histories were
  added.
- No fake API service, random data, backend call, or simulated successful mutation was added.
- Unit/component tests use small synthetic verification records only inside test files; those
  fixtures are not imported by the application.
- Applicant identifiers and private evidence media references are not displayed. Applicant profile
  details and reviewer identities are not present in the current record model.
- The available timeline is limited to actual `submittedAt` and `reviewedAt` fields. No artificial
  activity events or prior reviewer notes are created.

## Awaiting backend integration

- An authorized review data source, server-side reviewer/inspector authentication and permission
  checks, and case-list/detail response contracts.
- Evidence-to-case relationships, secure document access/preview delivery, document requirements,
  missing-document rules, and reviewer-access audit requirements.
- Persisted reviewer notes, review history, assignments, decision submission, status transitions,
  and their request/response and error contracts.
- An inspection queue, inspection schedule/history, and server-side persistence for observations
  and outcomes.
- Loading/error/retry ownership and pagination/filter semantics for the future data provider.

## Product clarification required

1. Define reviewer and inspector roles, access boundaries, whether those roles are distinct, and
   which applicant/property fields each may see.
2. Confirm how existing `VerificationState` values map to review-queue states and whether review
   actions include approve, reject, request information, return for correction, or other outcomes.
3. Define required identity and property evidence, accepted document types, missing-document rules,
   retention/access policy, and the authorized preview mechanism.
4. Define whether property `property_review` is a remote/document review or a physical inspection.
   Specify inspection criteria, scheduling, pass/fail rules, outcome states, notes, and history
   before adding any business checklist.
5. Confirm whether decision reasons and reviewer notes are separate fields, required fields,
   visible to applicants, and retained in an audit history.
6. Confirm the backend API contracts for queues, detail, secure evidence retrieval, decisions,
   assignments, and inspection operations before implementing data handling.

## Verification and test results

- Focused/regression tests:
  `npm exec vitest -- run src/features/admin/issues src/features/admin/safety src/features/verification/domain/verification-trust.test.ts src/features/admin/verification`
  — **5 test files, 18 tests passed**.
- Targeted ESLint:
  `npm exec eslint -- src/features/admin/verification src/routes/admin.verifications.tsx src/features/admin/components/admin-shell.tsx`
  — **passed**.
- Production build: `npm run build` — **passed**; the generated route tree includes
  `/admin/verifications`.
- Browser checks: tabs and mobile Operations navigation work; navigation to Issues and back works;
  empty/search/inspection states render; no horizontal overflow at 390, 768, or 1280px; no browser
  console errors or `/api/v1` requests were observed.

## Remaining frontend work

No additional frontend work should assume reviewer permissions, required evidence, inspection
criteria, or decision semantics until product and backend contracts are confirmed. Once those
contracts exist, connect an authorized data source to `VerificationReviewWorkspace` and replace
the unavailable states with real records without changing the presentation layer.
