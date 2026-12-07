# Camp Match Payment Transaction Review

## Scope and implementation status

The `/admin/payments` route adds a frontend-only administrative transaction review workspace. It
does not call the FastAPI backend, payment providers, booking providers, or mock providers. It does
not initiate payments, process refunds, change statuses, or create disputes.

The existing frontend has payment-related booking DTOs, but no administrative transaction source or
payment review page. The workspace defaults to unavailable states and only renders supplied records
when a caller explicitly provides reviewer presentation access and marks the collection ready.

## Existing frontend evidence

- [booking.ts](./src/types/booking.ts) defines `PaymentTransaction` with transaction ID, booking
  ID, numeric amount, `NGN` currency, status, optional provider reference, and created/updated
  timestamps. It has no payment-method, payer/payee profile, refund-event, dispute, or transaction
  history fields.
- The same file's `PaymentStatus` distinguishes `not_started`, `initializing`, `processing`,
  `awaiting_verification`, `succeeded`, `failed`, `cancelled`, and `refunded`. These are presented
  separately; pending review metrics include only initializing, processing, and awaiting
  verification.
- [booking.provider.ts](./src/features/bookings/services/booking.provider.ts) exposes
  payment initialization/status methods, but the API provider
  [booking.api-provider.ts](./src/features/bookings/services/booking.api-provider.ts) marks
  initialization as backend-required and does not provide status records.
- [booking.mock-provider.ts](./src/features/bookings/services/booking.mock-provider.ts) creates
  booking-request state, returns no payment transaction from status lookup, and does not initialize
  payments. Its associated sample property data is not used by this administrative page.
- [CAMP_MATCH_FRONTEND_BACKEND_GAP_ANALYSIS.md](./CAMP_MATCH_FRONTEND_BACKEND_GAP_ANALYSIS.md)
  records that payment review is missing, backend transaction review is staff-only, release/refund
  requires permission-contract follow-up, and public payout/dispute workflows are not established.
  It also records the backend-kobo/frontend-naira amount-unit mismatch.
- The existing booking pages display payment eligibility/status labels only; they do not supply an
  administrative transaction list, confirmed payment-method details, or a transaction event log.

## Pages and components created

- **Page:** [admin.payments.tsx](./src/routes/admin.payments.tsx) adds `/admin/payments`.
- **Navigation:** [admin-shell.tsx](./src/features/admin/components/admin-shell.tsx) adds the
  responsive Payment Review entry alongside Issues, Safety, and Verification.
- **Workspace:** [payment-review-workspace.tsx](./src/features/admin/payments/components/payment-review-workspace.tsx)
  provides Overview, Transactions, Review queue, and Refunds & disputes sections.
- **Details drawer:** [payment-transaction-details-sheet.tsx](./src/features/admin/payments/components/payment-transaction-details-sheet.tsx)
  presents the supplied transaction state, supported references/timestamps, draft notes, and
  escalation preview.
- **Status badges:** [payment-status-badge.tsx](./src/features/admin/payments/components/payment-status-badge.tsx)
  keeps the existing payment states visually distinct.
- **Types and helpers:** [payment-review.ts](./src/features/admin/payments/types/payment-review.ts)
  and [payment-review.ts](./src/features/admin/payments/domain/payment-review.ts) define a view
  boundary using existing transaction/booking types, status filters, search/sort/pagination, and
  draft validation.

## Existing components reused

- Shared `AdminShell`, `Tabs`, `Table`, `Sheet`, `AlertDialog`, `Input`, `Textarea`, `Button`,
  `Card`, and common loading/empty/error states.
- Existing `PaymentTransaction`, `PaymentStatus`, and limited `PropertyBooking` reference fields.
- No payment/booking service, mock provider, mock property list, or payment initialization hook is
  used by the administrative route.

## Frontend functionality

- Overview status counts and distribution are derived only from supplied, authorized transactions.
  A connected, authorized empty collection displays zero counts and empty states; the disconnected
  route displays unavailable values.
- Transaction search covers transaction, booking, and provider references. Filters cover the
  existing payment statuses and created-date range. Sorting uses created/updated timestamps or
  status; pagination is available.
- The payment-method filter is visibly disabled because no payment-method field exists in the
  current transaction type.
- A review-candidate view groups only the existing pending, failed, and cancelled statuses from
  supplied records. It is not presented as a server-managed investigation queue.
- The responsive detail drawer displays the existing provider reference and timestamps, plus
  optional property/student/owner/scout references if an authorized caller supplies linked booking
  context. It displays no account names or payment credentials.
- Administrative notes and escalation reasons have validation and confirmation previews. They are
  local drafts only; no note is persisted and no escalation is created.
- Loading, error, unavailable-access, unavailable-source, and empty states are present.
- Records remain hidden unless `reviewerAccess: "authorized"` is supplied. The route supplies no
  such authorization. This is presentation behavior, not a security boundary; backend authorization
  is required.

## Financial accuracy and unsupported workflows

- No application transaction records, users, providers, payment methods, totals, revenue, or
  activity history were added.
- Amount values and transaction-volume totals are withheld. The frontend type labels the amount
  `NGN`, while the gap analysis documents a kobo/naira mismatch; gross-versus-settled volume
  semantics are also undefined. The UI does not format or aggregate these values until the source
  units and semantics are confirmed.
- A source `succeeded`, `failed`, `cancelled`, or `refunded` status is not converted into another
  state. `refunded` is shown only as the supplied transaction status; the current model does not
  establish a refund amount, event, settlement time, or provider confirmation.
- Escrow statuses are not treated as payment transactions or dispute records.
- Refund processing, fund release, payouts, dispute management, provider operations, and payment
  status changes remain unsupported. No fake success message or operation is presented.
- The type contains created/updated timestamps only. The details view does not fabricate a
  transaction timeline or provider response history.
- Tests use small synthetic DTO fixtures only within test files; the application contains no
  demonstration transactions.

## Awaiting backend integration and product clarification

1. Define staff/payment-reviewer roles, authorization scopes, and which related account references
   are visible to each role.
2. Confirm transaction-list/detail and booking-reference API contracts, pagination/filter semantics,
   server-side audit history, and retry/error behavior.
3. Resolve whether backend amounts are minor units (kobo) or major units (naira), and define how
   transaction volume treats pending, failed, cancelled, and refunded records before displaying or
   aggregating any amount.
4. Confirm payment method/provider fields and whether transaction/provider event history is
   available.
5. Define whether a `refunded` payment status alone is authoritative for display and what refund
   event/settlement evidence is required.
6. Confirm refund, release, escalation, and dispute permissions and operations before adding
   controls that could imply money movement or case creation.
7. Payout setup and functional dispute management remain known backend gaps and are not implemented.

## Tests and verification

- Focused/regression tests:
  `npm exec vitest -- run src/features/admin/issues src/features/admin/safety src/features/admin/verification src/features/admin/payments src/features/verification/domain/verification-trust.test.ts src/features/bookings/services/booking.test.ts`
  — **8 test files, 35 tests passed**.
- Targeted ESLint:
  `npm exec eslint -- src/features/admin/payments src/routes/admin.payments.tsx src/features/admin/components/admin-shell.tsx`
  — **passed**.
- Production build: `npm run build` — **passed**; the generated route tree includes
  `/admin/payments`.
- Browser checks: transaction tabs, search empty state, disabled payment-method filter, refund and
  dispute notices, and responsive navigation worked; no horizontal overflow at 390, 768, or
  1280px; no browser console errors or `/api/v1` requests were observed. A temporary, browser-only
  transaction fixture verified the details drawer, withholding of the raw amount, note/escalation
  validation, and disabled integration actions. The fixture was not saved to the application or
  repository.

## Remaining frontend work

Do not connect the review view to booking/mock data. Once amount units, staff authorization, and
transaction API/history contracts are approved, provide an authorized source to
`PaymentReviewWorkspace`. Implement refund, payout, fund-release, or dispute actions only after
their financial and permission contracts are confirmed.
