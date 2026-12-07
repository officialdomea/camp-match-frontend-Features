# Camp Match Frontend–Backend Integration Roadmap

**Status:** Proposed dependency-aware plan from the read-only integration audit dated 2026-12-07.
**Constraint:** This roadmap documents work only; it does not authorize or perform source changes.

## Guiding decisions

1. Backend source and approved product contracts are authoritative for persisted state, identity, permissions, money movement, and verification.
2. Frontend pages and types are not evidence that backend functionality exists.
3. Preserve existing frontend UX while replacing mock/local state incrementally; never silently treat mock data as server data.
4. Keep a typed adapter between backend DTOs and UI domain models where shapes differ. Avoid direct casting of server JSON to frontend types.
5. No financial, staff, safety, verification, or account action may be shown as completed until a real authorized response confirms it.
6. Do not remove Owner/roommate/product features merely because the current backend lacks them; resolve the product/backend decision explicitly.

## Dependency overview

```text
P0 Security and role decisions
             |
P1 API contract and state mapping
             |
P2 Auth/session foundation
             |
P3 Core read + write adapters
        /         |         \
   discovery    bookings   verification
        \         |         /
P4 Staff/admin and payment review
             |
P5 End-to-end, security, and release validation

Parallel product/backend decisions: Owner role, roommate matching, payout/disputes,
inspection criteria, notification delivery, and admin-note persistence.
```

## Phase 0 — Blockers and product decisions

### P0.1 Correct payment authorization before integrating actions

**Owner:** Backend/security; **Dependencies:** None
**Scope:**

- Replace the `_ = require_permission(...)` defaults on pending disputes, payment release, and refund with effective FastAPI dependencies.
- Review use-case authorization and role separation for reviewer, release authorizer, and refund authorizer.
- Make pending disputes query persisted disputes or return a clearly documented unsupported response; do not return a success-shaped empty list for an unimplemented capability.
- Add tests for unauthorized, authorized, not-found, conflict, and idempotency behavior.
- Confirm provider/payout constraints and ensure an HTTP success cannot be returned before the money operation is actually confirmed.

**Acceptance:** Tests prove that ordinary users and unauthorized staff cannot read/release/refund; only intended roles can act; retries cannot duplicate a financial operation. Until then, payment mutation controls remain disabled/not integrated.

### P0.2 Decide identity and staff role model

**Owner:** Product + backend + frontend; **Dependencies:** None
**Decisions required:**

- Is a frontend `owner` a Scout, a distinct role, or a new backend profile type?
- How do Operations/Admin staff receive, refresh, and lose roles?
- Does a profile creation operation establish the user’s role? Which profile types are allowed?
- Which admin routes and operations map to each permission?

**Acceptance:** One approved role/permission matrix and matching backend and frontend enum/mapping tests. Admin route entry is protected for UX, while backend remains the enforcement boundary.

### P0.3 Confirm privacy and private-media policy

**Owner:** Product + security/backend; **Dependencies:** None
**Scope:** Review public profile fields, verification document visibility, media metadata, authorized streaming, and data-minimization needs for admin/payment applicant details.

**Acceptance:** Approved public/admin field allowlists and authorization behavior are documented and tested before connecting sensitive responses.

## Phase 1 — Contract baseline

### P1.1 Publish endpoint contracts

**Owner:** Backend; **Dependencies:** P0.1 to P0.3 decisions as applicable
**Deliverables:**

- OpenAPI/schema snapshot or equivalent contract tests for the registered API.
- Request/response examples for auth, profile, search/listing, property/media, booking/payment, verification/inspection, messages, notifications, safety, and admin.
- Consistent error response conventions, pagination semantics, idempotency expectations, and status enums.
- Separate documentation for local/test-only endpoints and external provider configuration.

**Acceptance:** Every planned frontend request has an identified method/path, request schema, response schema, auth requirement, permission, error behavior, and owner.

### P1.2 Define frontend normalization maps

**Owner:** Frontend + backend; **Dependencies:** P1.1
**Required mappings include:**

- `MeResponse` plus profile response into frontend identity/profile state.
- Student/Scout/staff role representation and owner decision.
- Search’s `campus_id`, `amount_kobo`, `sort_by`, scored result envelope into listing UI.
- Booking and payment states into explicit frontend lifecycle states.
- Kobo-to-NGN presentation and NGN-to-kobo request conversion.
- Verification target/status/evidence/inspection state transitions.
- Safety subject/category and notification/message DTOs.

**Acceptance:** Pure mapping tests cover normal values, nulls, unknown enum values, malformed responses, and money boundaries.

## Phase 2 — Authentication and account foundation

### P2.1 Repair auth API provider and session lifecycle

**Owner:** Frontend; **Dependencies:** P0.2, P1.1 to P1.2
**Scope:**

- Map login to `{email,password}`; registration to `{email,password}` and its actual response.
- Implement verify/resend paths and request bodies exactly.
- Map Google config/sign-in to `{id_token,nonce?}` and token response.
- Provide refresh/logout bodies containing the correct refresh token.
- Load `/auth/me` as identity data, then load profile separately.
- Store tokens using an approved secure strategy; define refresh behavior and avoid treating an absent session as an authenticated profile.
- Derive Google-link state from backend `sign_in_methods`; implement link/unlink using real OAuth credentials only when product/provider configuration is available.
- Keep password setup distinct from password change. Add or approve backend support before connecting the current-password form.

**Acceptance:** Auth contract tests and controlled-backend browser flows cover register, login, verify, refresh, logout, Google sign-in/link state, and errors without mock fallback.

### P2.2 Gate protected routes

**Owner:** Frontend; **Dependencies:** P0.2, P2.1
**Scope:** Centralize route authorization for all protected routes, including every `/admin/*` route. Admin UI checks are UX only; every data/action request must still be authorized server-side.

**Acceptance:** Anonymous and ordinary-user browser tests cannot render staff-only data/actions; direct URL entry is handled; backend 401/403 responses are surfaced without success-shaped fallback.

## Phase 3 — Core user-facing data

Implement one domain at a time; each provider requires a focused contract test and UI empty/loading/error handling.

### P3.1 Universities, search, listing detail, and saved listings

**Dependencies:** P1.1 to P1.2, P2.1
**Scope:** Use `/universities`, `/search/listings`, `/search/discovery/{strategy_type}`, listing detail, and `/saved-listings`; replace local saved IDs with server state while preserving responsive UI.

**Acceptance:** Filters/sorting/pagination match backend parameters; supported discovery strategies are explicit; saved state persists across sessions/devices; amounts and campus IDs map correctly.

### P3.2 Profile, property, unit, listing, and media

**Dependencies:** P0.2, P0.3, P1.1 to P1.2, P2.1
**Scope:** Implement supported `/profiles/*` and `/properties/*`, unit/listing create/update/publish, listing media upload, and authorized media stream. Remove/flag provider calls for routes absent in backend until separately approved.

**Acceptance:** Ownership authorization, multipart names, property/listing relationships, update methods, media privacy, and error states are tested. Do not display unsupported analytics/availability/scout-authorizations as persisted server data.

### P3.3 Booking and customer payment initiation

**Dependencies:** P0.1, P1.1 to P1.2, P3.2
**Scope:** Map booking creation to listing ID/idempotency key and backend lifecycle. Implement payment initiation and provider redirect/session handling separately from admin release/refund.

**Acceptance:** Hold expiry, cancellation, confirmation, handover, duplicate requests, and provider-pending states cannot be confused with payment success. Amounts are unit-tested in kobo/NGN.

## Phase 4 — Verification, safety, and administration

### P4.1 Applicant verification and inspection

**Dependencies:** P0.3, P1.1 to P1.2, P2.2, P3.2
**Scope:** Integrate case create/submit, case-scoped evidence, authorized preview, status, inspection assignment/start/observation/complete, evidence review, and decisions. Confirm request-information/correction support and checklist policy before enabling those UI options.

**Acceptance:** Reviewer/inspector permissions, private document access, lifecycle transitions, checklist version, evidence requirements, and duplicate/retry behavior are validated. No fabricated submissions or criteria are used.

### P4.2 Safety reporting and review

**Dependencies:** P0.3, P1.1 to P1.2, P2.2
**Scope:** Integrate report submit/history and staff queue/cases/evidence/notes/decision/enforcement. Keep separation-of-duties and reversal behavior from backend policy.

**Acceptance:** Reporter ownership, staff authorization, note/decision audit history, and enforcement confirmation are tested; a prepared draft remains clearly distinct from a persisted action.

### P4.3 Admin operations

**Dependencies:** P0.2, P1.1 to P1.2, P2.2
**Scope:** Connect issues and add deliberate UI coverage for overview, audit events, account status, staff/role requests, tasks/jobs, and recovery. Confirm which operational controls are in the initial product release.

**Acceptance:** Each action has a staff permission, reason/audit requirements, conflict behavior, and confirmation/error handling; admin routes do not rely on hidden navigation as protection.

### P4.4 Payment review read-only, then permitted actions

**Dependencies:** P0.1, P0.3, P1.1 to P1.2, P2.2
**Scope:** First integrate `/payments/review/summary`, transaction list, and detail. Map statuses/actions and expose only privacy-approved party/reference fields. Add payment notes/escalations or dispute controls only after backend contracts exist.

**Acceptance:** Summary totals are server-derived; pending/failed/cancelled/refunded states remain distinct; no UI creates a refund/release success state; authorization and audit tests pass.

## Parallel product/backend gap decisions

These are not frontend implementation assumptions. Each needs a product decision and a backend owner before it can be treated as compatible:

| Gap | Current evidence | Decision/output needed |
|---|---|---|
| Dedicated Owner role | Frontend has Owner; backend provider role is Scout | Role mapping or backend role/profile/schema and permission migration |
| Roommate matching | Frontend compatibility UI; backend matching absent | Matching inputs, consent/privacy, ranking, discovery API, and safety policy |
| Payout accounts | Backend domain/persistence only; no public setup routes | Provider/account verification flow and secure request/response contract |
| Disputes | Pending endpoint stub; no complete public workflow | Case lifecycle, access, evidence, decisions, refund linkage, and audit behavior |
| Payment notes/escalations | Frontend local draft only | Persisted notes/action API and audit/visibility policy |
| Verification correction/request-info | No explicit route identified | State transition, reason/required fields, notifications, and resubmission rules |
| Inspection criteria | Generic backend typed observation; frontend interaction | Approved checklist contents, versioning, required evidence, and outcome rules |
| Push/email delivery | Push absent; direct notification email not established | Channel requirements, consent/preferences, delivery status, retry and provider contracts |
| Message attachments | Text-oriented backend and no frontend upload flow | File policy, malware/privacy controls, authorization, storage, and message DTO |
| Property analytics/availability/scout delegation | Frontend provider assumes routes not found | Product scope and backend endpoints or removal/label as non-persisted concepts |

## Phase 5 — Verification and release gates

Run these checks only against controlled environments and test identities/data:

1. **Backend contract/security tests:** auth/role permissions, ownership, payment release/refund, verification evidence/media, safety separation-of-duties, idempotency, and status transitions.
2. **Frontend unit/component tests:** DTO adapters, money conversion, unknown status behavior, accessible validation, empty/loading/error states, and draft-versus-completed dialogs.
3. **Integration tests:** every provider request against the published API contract; assert method, path, headers, body, response mapping, and error propagation.
4. **Browser tests:** login/refresh/logout; user role routes; each admin route as unauthorized and authorized actors; search/saved; property media; booking/payment pending/success/failure; verification/inspection; safety review; payment review read-only/actions.
5. **Regression and non-functional checks:** lint, type-check/build, mobile breakpoints, keyboard/screen-reader labels, no leaked sensitive fields, no accidental mock fallback, no unexpected requests, and no console errors.
6. **Operational checks:** CORS/API base, secrets/configuration, OAuth IDs, media storage, Paystack, WebSocket backend, and production-only route registration. Do not copy secret values into reports.

## Completion criteria

The integration is complete only when:

- Every in-scope frontend workflow maps to a documented backend contract, or is explicitly labeled unsupported/product-pending.
- Every implemented provider uses typed request/response adapters and has tests that fail on path/body/shape drift.
- Real authorization is enforced by backend use cases/dependencies and verified with negative as well as positive tests.
- Financial and verification states reflect server records; no local fixture, empty fallback, or draft is reported as a completed operation.
- Frontend and backend builds/tests pass in the approved environment, and browser workflows validate the production route behavior.
