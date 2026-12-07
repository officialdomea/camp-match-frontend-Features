# Camp Match Safety Review & Enforcement — Frontend Implementation

**Route:** `/admin/safety`  
**Status:** Frontend-only presentation. No safety-review or enforcement data source is connected.

## Pages and Components

- `SafetyReviewWorkspace` — overview, reports, and enforcement tabs with empty, loading, and error states.
- `SafetyReportDetailsSheet` — responsive report detail sheet with supplied references, evidence metadata, review notes, history, and prior enforcement history.
- `SafetyEnforcementDraft` — action/reason/note draft and confirmation preview. The final action is disabled.
- `SafetyStatusBadge`, `SafetyPriorityBadge`, and `SafetyCategoryLabel` — report display labels.
- `AdminShell` — shared responsive operations navigation, now linking Issues and Safety review.
- `/admin/safety` — dedicated Safety Reviewer and Enforcement route.

## Features and Interactions

- Dashboard metrics for total reports, awaiting review, investigation, reviewed, escalated, resolved, and critical/high priority.
- Report categories derive from the existing user-report reason vocabulary.
- Search, status/category/priority filters, sorting, pagination, status tabs, and overview-to-report filters operate on a supplied report collection.
- Report rows open a responsive detail sheet; reporter contact details are not requested or shown.
- Evidence is presented as metadata only; no file is opened or downloaded.
- Review notes can be drafted, validated, and previewed; no note is saved.
- Enforcement actions can be selected and drafted with a required reason and optional note. A confirmation preview is available, but its final action is disabled and no success state is displayed.
- Reviewer-access input controls whether reports are presented and enforcement controls are enabled. The current route supplies no reviewer authorization; this is UI presentation only, not a security boundary.
- Shared operations navigation supports responsive mobile open/close and route navigation.

## Existing Frontend Functionality Reused

- `REPORT_REASONS` from `src/types/reporting.ts` supplies the existing report-reason labels.
- Shared UI primitives: `Tabs`, `Card`, `Table`, `Input`, `Textarea`, `Button`, `Sheet`, `AlertDialog`, and common loading/empty/error states.
- Existing Issues route and responsive operations shell were preserved; the shell was extracted for both admin sections.
- Existing user-facing reporting components/providers were inspected but not reused as an admin source: they only submit/list a user's own reports, have no reviewer queue, and the API provider is unavailable.
- Existing restriction providers were not used for enforcement: they have no admin enforcement contract, and the API implementation returns placeholder values.

## Data, Permissions, and Integration Boundary

- No mock records, fabricated statistics, demo actors, API calls, persistence, or fake services were added.
- `SafetyReviewReport` is a frontend view model, not an asserted FastAPI response schema. Reports are shown only when supplied with `reviewerAccess: "authorized"`; the route currently supplies neither reports nor an authorization result.
- An unavailable source displays em-dash metrics and an explicit empty/access state. Counts are derived only from supplied authorized records.
- `SafetyReviewStatus`, priority labels, and enforcement action names are UI presentation vocabulary and require backend/product mapping confirmation before integration.
- Current `AuthUser` supports `student`, `owner`, and `scout`; the existing role guard is UX-only and there is no staff/safety-review permission model. Do not treat this route or its presentation prop as access control.
- The gap analysis records that the backend has no corresponding reviewer queue/case UI in the frontend and that reviewer permissions and enforcement contracts require confirmation.

## Awaiting Backend Integration

- Confirm report subject/category/status/priority schemas and authorized queue/detail access.
- Confirm reviewer/admin roles and server-side authorization policy.
- Confirm evidence metadata and secure file access.
- Define note, timeline, escalation, review-decision, and audit-history contracts.
- Define warning, account restriction/suspension/restoration, content restriction/removal, and decision APIs, including reason requirements, permissions, confirmation, and errors.
- Connect loading, retry, and error states to the authorized data source.

## Verification

Verification performed:

- Focused safety and Issues regression tests cover empty report collections, derived empty summaries, pagination, note validation, and enforcement-reason validation.
- Targeted ESLint checks cover the admin feature and both admin routes.
- Production build includes the generated `/admin/safety` route.
- Browser checks cover access/data empty states, report filters, action validation and preview, disabled final enforcement, and navigation between Safety and Issues.
- Responsive viewport checks at 390px, 768px, and 1280px show no horizontal overflow.
- The safety workspace smoke test observed no browser console errors and no `/api/v1` requests.
