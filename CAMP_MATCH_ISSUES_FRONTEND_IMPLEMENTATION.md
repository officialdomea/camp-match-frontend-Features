# Camp Match Issues Management — Frontend Implementation

**Route:** `/admin/issues`  
**Status:** Frontend-only workspace; issue data and administrative workflows are not connected.

## UI Preserved

- Overview dashboard with total, open, investigating, resolved, and critical/high issue cards.
- Status tabs, search, category/priority/date filters, sorting, and pagination.
- Responsive desktop table and mobile issue cards.
- Responsive issue-details sheet with reporter, related-property, attachment, notes, history, assignment, status, and resolution sections.
- Loading, error, empty, and no-results states.
- Responsive operations navigation and return link to Camp Match.

## Fabricated Data and Simulated Operations Removed

- Deleted the fabricated issue records, reporter/property examples, attachment metadata, sample notes, and synthetic activity histories.
- Removed the in-memory service that simulated assignment, status, notes, and resolution updates.
- Removed invented assignee names and demo actor identity.
- The route does not provide issue records. Dashboard metrics show an unavailable marker until records are supplied; they are not displayed as zero.
- No API requests, generated records, or browser-storage persistence are used.

## Current Interaction and Data Behavior

- Search, filtering, sorting, and pagination are retained and operate on the issue collection provided to `IssuesManagement`.
- With no connected issue source, the page displays an explicit data-not-connected empty state.
- If an issue collection is provided, dashboard counts are derived from those records. Empty collections are distinguished from an unavailable source.
- The detail sheet renders supplied issue data only.
- Assignment, status updates, and administrative notes are read-only/disabled pending backend integration.
- Resolution text may be drafted and reviewed in the confirmation UI, but cannot be applied or saved. No success message or state mutation is presented.
- Loading, error, and retry UI can be driven by the `IssuesManagement` props when a future data source is added.

## Components and Types

- `IssuesManagement` owns presentation state for filters, sorting, pagination, and selected issue; its typed props are the future data/loading/error boundary.
- `IssueDetailsSheet` presents issue details and explicitly unavailable administrative actions.
- `IssuesAdminShell` provides the scoped operations navigation and responsive layout.
- `IssueStatusBadge`, `IssuePriorityBadge`, and `IssueCategoryLabel` preserve shared display treatment.
- `Issue` and filter types are frontend view-model types. They do not assert a backend response schema.

## Awaiting Backend Integration

Confirm the API contract, authorization rules, and UI vocabulary before enabling:

- Issue list/detail loading, search, filters, sorting, and pagination.
- Reporter/property data and secure attachment access.
- Assignee lookup and assignment policy.
- Status transitions, confirmation requirements, and resolution workflows.
- Administrative note creation and auditable history.
- Loading, retry, error, and concurrency behavior.

No endpoint or permission behavior is assumed by this frontend.

## Verification

Verification performed:

- `npm exec vitest -- run src/features/admin/issues/domain/issue-filters.test.ts` — passed (2 tests covering empty filtering and pagination).
- `npm exec eslint -- src/features/admin/issues src/routes/admin.issues.tsx` — passed.
- `npm run build` — passed.
- Browser check at 390px width — no horizontal overflow; issue list and IDs are empty; statistics display unavailable markers; mobile operations navigation and return-to-home link work; no `/api/v1` requests were observed.

The production build reports the existing Vite notice that `vite-tsconfig-paths` is detected despite native tsconfig path support; it does not prevent the build.
