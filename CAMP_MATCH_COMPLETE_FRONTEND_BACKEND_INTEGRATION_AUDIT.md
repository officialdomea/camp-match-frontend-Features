# Camp Match Frontend–Backend Integration Audit

**Audit date:** 2026-12-07
**Frontend repository:** `officialdomea/camp-match-frontend-Features`
**Backend repository:** `Nsisong5/camp_match`
**Backend specification reviewed:** `CAMP_MATCH_BACKEND_FEATURE_SPEC.md`, dated 2026-12-06
**Scope:** Read-only comparison of current frontend source with the backend specification and inspected FastAPI routers, schemas, and security dependencies. No application or backend source was changed.

## Executive summary

The repositories contain overlapping product surfaces, but the frontend is **not currently integrated end-to-end** with the backend. Most visible flows are backed by mock providers or browser-local state. The API providers that do make HTTP calls have material path, payload, response, role, or lifecycle mismatches.

| Measure | Audit result |
|---|---:|
| Frontend route files | 36, including the root route |
| Frontend provider/service selections | 11 |
| Provider modules containing `apiClient` calls | 4 |
| `apiClient` call sites in those providers | 39 |
| Default frontend data mode | Mock (`VITE_USE_MOCK_DATA` defaults to `"true"`) |
| Backend route operations found by static AST enumeration | 141: 140 HTTP and 1 WebSocket |
| Backend operations always registered by `app.py` | 135: 134 HTTP including `/health`, plus 1 WebSocket |
| Local/test-only operations | 6 |
| End-to-end compatible frontend/backend workflows verified in this audit | 0 |

“0 verified” means no live API exchange or backend test suite was run for this documentation-only audit. It does **not** mean the backend has no working features. The backend specification reports many implemented capabilities, but source inspection and matching route names alone cannot prove runtime interoperability.

The supplied backend feature matrix contains **33 named features**: 25 marked implemented, 4 partial, and 4 not implemented. These are specification classifications, not independently passing test counts. The password feature is described as “setting”; source confirms only first-password setup, so **changing an already-set password remains incomplete**. For endpoint counts, 0 were runtime-verified here; 3 have a known implementation/security defect, and the remaining 138 route declarations were not all independently exercised. An exact count of “unimplemented endpoints” is not meaningful where a feature has no defined endpoint contract; the missing capabilities are listed explicitly below.

### Highest-priority findings

1. **Authentication contracts do not match.** Frontend login/register/Google/refresh/logout/current-user calls expect shapes and payloads that differ from FastAPI. This also prevents reliable downstream authorization.
2. **The frontend role model diverges from backend authorization.** Frontend roles are `student | owner | scout`; backend profile roles are Student and Scout, with Operations and Admin staff roles. There is no backend Owner role.
3. **Administrative pages are not protected by a frontend route guard.** The four `/admin/*` pages render `AdminShell` directly; `AdminShell` does not enforce authentication or staff permissions. Current workspaces are disconnected and show unavailable/empty states, but this must be resolved before real records or actions are connected.
4. **Three payment routes do not execute their intended `require_permission` dependency.** In `payment/adapters/api/router.py`, the dependency object is assigned as a default (`_ = require_permission(...)`) rather than registered with FastAPI. `/payments/disputes/pending` also unconditionally returns `[]`. Do not expose release/refund/dispute actions until authorization and behavior are corrected and tested.
5. **Several admin interfaces are honest frontend previews, not operational systems.** Issues, safety, verification, and payment screens do not call the backend. Their drafts and filters are client-side only.
6. **Important feature mismatches remain:** roommate matching exists only in the frontend; payout-account setup and functional dispute management lack public backend endpoints; property/listing provider routes assume endpoints the backend does not expose.

## Method, evidence, and limits

- Inspected the frontend route tree, authentication/provider setup, representative types and services, saved-listing persistence, account security UI, and AdminShell/admin workspaces.
- Compared frontend API-provider calls with the registered backend routers, Pydantic schemas, authorization dependencies, the backend feature specification, and the previous [gap analysis](CAMP_MATCH_FRONTEND_BACKEND_GAP_ANALYSIS.md).
- The earlier gap analysis predates the newer admin workspaces and Account Security UI. This document supersedes its stale statements about those features; it remains useful historical context, not the current source of truth.
- The backend endpoint count is a static AST enumeration of route decorators under `src/camp_match`, checked against conditional router registration in `app.py`. It is not a runtime OpenAPI count.
- No `.env` values were read. The effective deployment values for `VITE_USE_MOCK_DATA`, API base URL, OAuth configuration, CORS, and payment credentials therefore remain unverified.
- No browser session, live API exchange, backend test suite, or frontend test/build was run for this audit. The backend specification records a previous suite result of 167 passed, 1 skipped, and 1 failed out of 169, with an Import Linter failure; that is historical evidence from the specification, not a result independently reproduced here.

Status labels used below:

- **Present:** A source implementation or UI surface exists.
- **Partial:** A portion exists, but an explicitly described capability is missing or incomplete.
- **Absent:** No corresponding implementation was found.
- **Disconnected/mismatched:** Both sides have related functionality, but the frontend is not proven to use the backend contract correctly.
- **Verify:** Source or product behavior does not establish a safe conclusion; confirm before integration.

## Backend features missing from, or not operationally connected to, the frontend

The table differentiates a matching page from a working integration. Backend modules and endpoint paths are relative to the backend repository.

| Backend capability | Backend evidence | Frontend evidence/status | Integration gap |
|---|---|---|---|
| Identity registration, login, refresh, logout, current identity | `modules/identity/adapters/api/router.py`: `/api/v1/auth/register`, `/login`, `/me`, `/refresh`, `/logout` | Login/register and auth service exist; `src/features/auth/services/auth.api-provider.ts` is one of four HTTP providers | The frontend contracts are incompatible; see [API integration mismatches](#api-integration-mismatches). Default service selection uses the mock provider. |
| Email verification and resend | `/api/v1/auth/verify-email`, `/api/v1/auth/resend-verification` | `src/routes/verify.tsx`, auth provider | Frontend calls `/auth/verify` and `/auth/verify/resend`, with a different payload and result shape. |
| Google sign-in and configuration | `/api/v1/auth/google`, `/api/v1/auth/google/config` | Google sign-in UI/service exists | The frontend sends `{credential}` instead of `{id_token, nonce?}` and does not fetch backend Google configuration. Mock Google mode is the frontend default. |
| Google account link/unlink | `/api/v1/auth/google/link`, `/api/v1/auth/google/unlink`; `/auth/me` returns `sign_in_methods` | `src/features/profile/components/google-account-linking.tsx` shows an unavailable state and explicitly does not launch OAuth or send requests | UI is honest but not connected. No provider methods, connection-state mapping, or token flow are implemented. |
| Password management | `/api/v1/auth/password` | `src/features/profile/components/change-password-form.tsx` has a draft form | Backend endpoint only sets a password when the account has none; `SetPasswordUseCase` rejects an account that already has one. It is not a change-password endpoint and accepts no current password. |
| Profile CRUD and avatar | `/api/v1/profiles/me`, `/profiles/me/student`, `/profiles/me/scout`, `/profiles/me/avatar`, and `/profiles/{profile_id}` | Profile UI exists; `profile.api-provider.ts` is not a working HTTP provider | The UI/provider does not connect to these endpoints. Backend profile fields and response DTOs do not equal `AuthUser`. |
| University/campus data and administration | `modules/university_location/adapters/api/router.py`: public list/detail reads and `UNIVERSITY_MANAGE` writes | University selection/filter UI; `/universities` call in listing provider | One path is plausible, but response and request shapes are not shown to be adapted. No university/campus admin workspace exists. |
| Listing search and discovery | `/api/v1/search/listings`, `/api/v1/search/discovery/{strategy_type}` | Discover/listing pages; `listing.api-provider.ts` | Calls use `/listings`, `/listings/recommended`, `/listings/nearby`, and `/listings/recent`, which do not match the backend routes. Request and response DTOs also diverge. |
| Server-side saved listings | `/api/v1/saved-listings` save, unsave, and paginated list | `src/features/saved/hooks/use-saved-listings.tsx` uses browser `localStorage` | A user’s saved state is browser-local, not shared with the backend or other devices. |
| Property, unit, listing, and media lifecycle | `modules/housing/adapters/api/router.py`; `modules/media/adapters/api/router.py` | Owner/scout dashboards and property forms; `property.api-provider.ts` | Some base paths overlap, but frontend also assumes missing dashboards, availability, image, scout-search/authorization, and property-verification routes. Frontend uses PATCH for property update while backend exposes PUT. Listing lifecycle is create/publish, not the frontend’s assumed update workflow. |
| Booking holds, cancellation, confirmation, and handover | `modules/booking/adapters/api/router.py`: `/api/v1/bookings/*` | Booking screens and domain types; `booking.service.ts` selects a mock provider by default | No working HTTP provider was found. The frontend create shape and statuses differ from `CreateBookingSchema` and `BookingResponseSchema`. |
| Payment initialization, webhook processing, and transaction review | `modules/payment/adapters/api/router.py`, `webhook_router.py`, `review_router.py` | Booking/payment UI plus `/admin/payments` preview | No admin workspace data integration exists. `PaymentReviewWorkspace` displays unavailable/empty states instead of records. Payment review endpoints provide server-side summary/list/detail, not the frontend’s local `PaymentReviewRecord` DTO. |
| Verification submissions, documents, reviews, and inspections | `modules/verification/adapters/api/router.py` | Applicant verification UI and `/admin/verifications` preview | Applicant upload provider posts to `/verification/evidence`, absent from backend. Backend adds evidence under a case (`/verification/cases/{case_id}/evidence`) and provides review, inspection, and decision routes not wired to the frontend. Admin workspace intentionally uses no applicant/mock records. |
| Messaging REST and WebSocket | `modules/messaging/adapters/api/router.py`, `ws_router.py` | Messages/conversations UI; messaging service selects mock provider by default | No active HTTP implementation was found; no live WebSocket protocol/client integration was found. |
| Persisted in-app notifications | `modules/notification/adapters/api/router.py` | Notification UI; notification service selects mock provider by default | No actual API calls in the provider and no integration with backend notification DTOs. Email and push delivery are separately incomplete/absent. |
| User safety reports | `modules/trust_safety/adapters/api/reporter_router.py` | Report dialog/history; reporting service selects mock provider | No active API calls; frontend target/category/body types do not match backend `SubjectType` and `ReportCreateRequest`. |
| Safety case review and enforcement | `modules/trust_safety/adapters/api/review_router.py` | `/admin/safety` is a frontend workspace with local-only presentation/drafts | No backend service integration, authorization bootstrap, evidence retrieval, or persistence of review notes/decisions. |
| Admin operations | `modules/admin_operations/adapters/api/router.py`: overview, issues, audit events, accounts, staff, jobs, tasks, recovery | `/admin/issues` exists; other reviewed admin sections are previews | No `apiClient` calls in the admin feature. The backend account, staff/role-request, audit, task, job, and recovery screens have no corresponding frontend administration pages. |
| Media access control | `modules/media/adapters/api/router.py`: metadata and stream | Image/document previews and upload surfaces | The frontend’s assumed property-image and verification-evidence paths do not match the backend’s listing media and case evidence contracts. Private media must use the backend’s authorized stream flow; do not treat media metadata URLs as public document URLs. |

## Frontend features or concepts missing from the backend

| Frontend feature/concept | Frontend evidence | Backend finding | Required disposition |
|---|---|---|---|
| Separate property-owner account role and onboarding | `src/types/auth.ts`, owner onboarding/routes and `src/features/auth/lib/routing.ts` | No Owner role; Scout is the implemented property-provider identity | Product must choose whether to map owner UX onto Scout or add a backend role/profile. Do not silently map identities. |
| Roommate discovery and pairwise compatibility | `/roommates`, `src/features/roommates/domain/compatibility.ts` | Backend specification says no roommate matching endpoint or compatibility algorithm; only profile preference fields exist | Keep any local matching clearly non-authoritative; backend design/product confirmation is required for shared discovery, consent, and matching. |
| Owner property analytics/dashboard and owner-specific actions | Property types/provider include dashboards, views/saves/enquiries, availability and scout delegation | No matching analytics/dashboard, availability, or scout-delegation routes identified | Confirm whether these are supported product requirements; add backend contracts before presenting them as persisted facts. |
| Frontend booking approval/rejection lifecycle | `src/types/booking.ts`, booking mock provider and owner/scout booking screens | Backend exposes booking hold, cancel, confirm, and handover; no general approve/reject operation was found | Map to the backend lifecycle or establish a distinct backend state machine. |
| Frontend transaction/escrow status vocabulary | `src/types/booking.ts` (`EscrowStatus`, `PaymentStatus`) | Backend uses payment, fund disposition, operation, ledger, warning, and dispute records; its review response is a distinct schema | Replace or adapt labels/states only after a domain mapping is agreed. “Escrow” and a frontend `refunded` label must not imply a completed backend operation. |
| Admin review notes and escalations for payments | Payment detail sheet drafts notes/escalation locally | Backend review detail is read-only; no payment-note or escalation endpoint was found | Decide whether these are local drafts only or require new backend audit/persistence operations. |
| Frontend request-more-information/correction verification outcome | Verification workspace decision preparation | Listed backend routes include approve, reject, revoke, request inspection, and ready-for-decision; no explicit request-information/correction route was found | Product/backend must define an endpoint/state transition; do not alias it to reject without approval. |
| Verification checklist content as a product standard | Frontend inspection UI has checklist interaction | Backend accepts a `ChecklistItem` observation, but the implementation/spec does not establish a shared authoritative checklist catalog | Confirm criteria, versioning, required items, and property-vs-identity applicability before persisting or describing them as policy. |
| Browser-local persistence presented as cross-device state | Saved listings and some mock providers use `localStorage` | Backend has persisted saved listings, bookings, messages, and notifications | Integrate the server state; distinguish offline/demo state from authoritative records. |

## Features implemented on both sides

“Both sides” here means related frontend and backend functionality exists. It does **not** mean that the integration is compatible or fully tested.

| Feature | Backend implementation | Frontend implementation | Current result |
|---|---|---|---|
| Registration, sign-in, email verification | Identity router/use cases and schemas | Auth pages, mock provider, partial API provider | Present on both; request/response and lifecycle mismatch. |
| Google sign-in | Google token sign-in/config | Google sign-in UI/service | Present on both; request field mismatch and mock mode default. Linking/unlinking UI remains unavailable and unconnected. |
| Student/scout profile | Profile use cases and profile endpoints | Student/scout profile pages and onboarding | Present on both; provider unavailable and DTO mismatch. |
| University selection | University/campus reads | University selectors/discovery filters | Present on both; only a plausible read path overlap; response mapping unverified. |
| Listing search/discovery/detail | Search, discovery, housing listing detail | Discover, cards, listing detail | Present on both; wrong paths, query names, units, and response envelopes prevent compatibility. |
| Property/listing management | Housing CRUD subset and listing media | Owner/scout property workflows | Present on both; some paths overlap, but most workflow routes/fields differ or are absent. |
| Saved listings | Persisted save/unsave/list API | Saved page and localStorage state | Present on both; no server integration. |
| Booking/payment | Booking and payment modules | Booking forms/history and payment status interfaces | Present on both; no confirmed compatible API provider. |
| Applicant verification and review | Cases, evidence, inspections, review and decisions | Applicant verification forms and admin review UI | Present on both; no working connection, with evidence path and state-model differences. |
| Messaging and notifications | REST/WebSocket and inbox endpoints | Messages and notifications pages | Present on both; frontend uses mocks and does not follow backend schemas/protocol. |
| Safety reporting and review | Reporter and reviewer routers | User reporting/history and admin safety workspace | Present on both; disconnected. |
| Administrative issues | Admin issue endpoints/use cases | Issues workspace | Present on both; no data/action provider; drafts are not persisted. |

**Fully implemented and end-to-end compatible features confirmed:** none in this audit. No successful frontend-to-backend request/response/permission exchange was run.

## Features implemented but incomplete

### Backend incomplete or conditional

- **Password changes:** `/api/v1/auth/password` is a first-password setup operation. It rejects accounts that already have a password and accepts only `password`; it does not implement a current-password change flow.
- **Disputes:** database/domain concepts exist, but `GET /api/v1/payments/disputes/pending` returns an empty list unconditionally; the public dispute workflow is not complete.
- **Payout accounts:** persistence/domain/provider concepts exist, but no user-facing payout-account setup router was identified.
- **Payment release/refund:** use cases/endpoints exist, but the intended permission dependency is not wired correctly and provider/payout constraints remain. Treat these actions as blocked pending backend security fixes and tests.
- **External payments:** real provider operations depend on correct Paystack configuration and deployment readiness.
- **Notifications:** persisted in-app notifications exist; push delivery is absent and direct notification email delivery is not established.
- **Property amenities:** the specification reports stored amenity data not represented in property create/update schemas.
- **Listing lifecycle:** no listing-update endpoint was identified; create/publish/media are present.
- **Roommate matching, owner role, message attachments:** no backend implementation was identified.

### Frontend incomplete or disconnected

- Mock provider selection is the default in `src/lib/env.ts`; local mock records and localStorage are not backend data.
- The auth API provider has path, request, and response mismatches; its `currentSession` is in-memory.
- Listing/property/verification API providers contain assumed routes/contracts.
- Booking, messaging, notifications, reporting, profile, roommate, and safety provider paths do not establish working HTTP integration; the reviewed API client search found calls only in auth, listings, properties, and verification.
- Applicant verification upload is not a working case/evidence workflow.
- Issues, safety, verification review, and payment review pages have useful responsive UI interactions, but no backend data source or persistence. Review-note/decision/escalation drafts are not completed backend actions.
- Account Security UI is present on the profile page, but password and Google operations are intentionally non-operative. The frontend current-password form is incompatible with the backend first-password-only endpoint.
- Admin routes render without an admin authentication/role guard. The frontend route helper only understands Student/Owner/Scout and returns allowed for unmatched routes; the admin pages bypass `AppShell`.

## Features missing on both sides

The following capability is not established as a complete feature in either repository. Some data models or adjacent UI/domain pieces exist; those do not count as a working feature.

| Capability | Evidence and qualification |
|---|---|
| Password recovery/reset for an existing password | No frontend recovery route was found. The backend password endpoint is first-time set only; no recovery-token/reset endpoint was identified. |
| Complete payment dispute lifecycle | The backend pending route is a stub and no public dispute-resolution endpoint set was identified; the frontend has no functional dispute management. |
| User-facing payout-account setup | Backend persistence/provider concepts exist but no public setup router; no frontend setup flow exists. |
| Push-notification delivery and device registration | Backend specification classifies push delivery as not implemented; no frontend device-registration flow exists. |
| Message attachments | Backend message content is text-only; frontend attachment upload/transfer is not established. |
| Persisted payment review notes/escalations | Frontend drafts are local-only; no backend payment note/escalation route was found. |
| Authoritative, versioned inspection checklist policy | Frontend checklist interaction exists and backend can record typed observations, but a shared policy/catalog/version contract is not established. Product confirmation is needed before calling this a complete feature. |

## API integration mismatches

`src/lib/api/client.ts` prefixes calls with `VITE_API_BASE_URL` (default `/api/v1`) and can attach a token through the auth hook. That shared transport is not itself proof of a compatible endpoint. The 39 provider call sites are concentrated in four files: auth (12), properties (18), listings (6), and verification (3).

| Area | Frontend request/expectation | FastAPI contract | Mismatch and consequence |
|---|---|---|---|
| Login | `/auth/login`, body `{identifier, password}`, response `Session` | `/auth/login`, body `{email, password}`, response token fields only | Missing `email`; extra `identifier` is forbidden; response has no `user` object. |
| Registration | `/auth/register`, body includes `fullName`, `email`, `phone`, `password`, response `Session` | `/auth/register`, body `{email, password}`, response `{id,email,email_verification_required}` | Extra fields are forbidden and response is not a session. |
| Google sign-in | `/auth/google`, body `{credential}` | `/auth/google`, body `{id_token, nonce?}` | Wrong body property and expected response/session shape. |
| Current identity | `/auth/me` as `Session | null`, then `session.user` | `/auth/me` returns `MeResponse` with `id`, `email`, `status`, `email_verified`, `sign_in_methods` | Wrong DTO; profile/role details require profile and role resolution. `/auth/session` is absent. |
| Refresh/logout | Refresh and logout sent without request body | Both expect `{refresh_token}`; refresh returns token fields; logout returns 204 | Refresh cannot rotate and logout cannot revoke the intended refresh session. |
| Email verification | `/auth/verify` and `/auth/verify/resend` | `/auth/verify-email` takes `{email, code}`; `/auth/resend-verification` takes `{email}` | Both paths and the verification payload differ. |
| Role/onboarding | `/auth/role`, `/auth/onboarding` | No matching identity routes; profile create/update routes exist | Do not connect until onboarding-to-profile creation/update contract and owner mapping are defined. |
| Avatar | `/auth/profile/photo` multipart | `/profiles/me/avatar` | Wrong endpoint and expected response model. |
| Password | UI collects current/new/confirmation | `/auth/password` accepts only new `password` and rejects if password already exists | Cannot implement the displayed “change existing password” operation against this endpoint. |
| Google account state | Frontend has no account link API and its `AuthUser` has no `sign_in_methods` | Link/unlink endpoints accept an ID token and unlink is authenticated; `/auth/me` returns `sign_in_methods` | Add a domain mapping and provider methods; do not infer email or linkage from UI state. |
| Listing search | `/listings`, `q`, `university_id`, `min_price`, `max_price`, `accommodation_types`, `sort`; expects `Paginated<Listing>` | `/search/listings`, `campus_id`, `min_price_kobo`, `max_price_kobo`, `billing_period`, singular `accommodation_type`, `sort_by`; returns scored candidate listings in `SearchPageSchema` | Path, parameter names/units, pagination naming, and item shape differ. |
| Discovery feeds | `/listings/recommended`, `/listings/nearby`, `/listings/recent` | `/search/discovery/{strategy_type}`; supported strategy names include `recommended` and `recently_added` | Two assumed feed paths are absent; no “nearby” route was found. |
| Listing detail | `/listings/{id}` | `/listings/{listing_id}` under the backend housing router; path overlaps after base URL but response DTO differs | Requires adapter/normalization, not a direct `Listing` cast. |
| Property updates | `PATCH /properties/{id}` | `PUT /properties/{property_id}` | Method mismatch. |
| Property extension routes | `/properties/owner/dashboard`, `/properties/owner`, availability, property images, authorized scouts, `/scouts/search`, `/properties/managed` | No matching routes identified; backend uses `/properties/list/mine`, units, listings, and listing media | A large portion of the provider targets absent endpoints. |
| Property images/media | Multipart `files` to `/properties/{id}/images` | Listing media upload under `/listings/{listing_id}/media` with backend media conventions | Path, cardinality, purpose, and output shape differ. |
| Verification evidence | `/verification/evidence` and `/verification/evidence/{id}` | Evidence is case-scoped at `/verification/cases/{case_id}/evidence`; access/review use separate routes | Wrong path and no case ID. Backend form/schema includes `EvidenceType` and case lifecycle rather than the frontend’s standalone evidence DTO. |
| Verification status/state | Frontend `VerificationState` and subject types | Backend `VerificationStatus`, `VerificationTargetType`, `EvidenceReviewStatus`, case history | No explicit status/target adapter or complete transition mapping is present. |
| Booking create | Frontend property/student/amount/availability object | `POST /bookings` expects `listing_id` and `idempotency_key`; amount is a backend snapshot | Different identity/reference and idempotency contract; no active HTTP provider. |
| Money | Frontend amount fields are plain numbers labelled NGN | Backend price/payment schemas use integer `amount_kobo` / `price_amount_kobo` and currency | Unit normalization is required before displaying or submitting any amount; an unverified conversion risks 100× errors. |
| Payment review | Frontend expects `PaymentReviewRecord` wrapping a booking and `PaymentTransaction` | Backend review list has `payment_id`, `booking_id`, parties, `amount_kobo`, `stage`, `next_action`; details are a nested review schema | Separate adapter and status/action mapping required; do not derive completed/refund outcomes from UI labels. |
| Profile | Frontend `AuthUser` combines identity, role, onboarding, owner/scout profile | `/auth/me` is identity-only; `/profiles/me` returns profile-specific DTO | Split identity/profile state and map IDs, profile type, student/scout detail, avatar media references. |
| Safety reporting | Frontend uses user/property/conversation target concepts | Backend `SubjectType` and `ReportCreateRequest` use backend subject/category/subject reference fields | Target/category/body contract must be mapped and validated. |
| Messages/notifications/bookings/reporting | Frontend services select mock providers; API providers do not issue `apiClient` calls | Backend routers and schemas exist | No request/response compatibility can be claimed until real provider implementations and tests exist. |

## Authentication and authorization mismatches

### Roles and route access

- Frontend `UserRole` is `student | owner | scout`. Backend role resolution combines profile-derived Student/Scout with assigned Operations/Admin roles. No backend `OWNER` role exists.
- The frontend `isRoleRouteAllowed()` only restricts student, owner, and scout paths. Unmatched paths are allowed. The admin route modules render admin workspaces directly and do not wrap them in `AppShell`.
- `AdminShell` contains a “Backend authorization required” preview label, but that text is not an access control. The admin paths remain directly renderable in the browser.
- Backend authorization must remain authoritative; adding client-side guards improves UX but cannot replace server checks.

### Identity data and session handling

- Backend `/auth/me` returns account identity and `sign_in_methods`; it does not return frontend `AuthUser` fields such as `fullName`, `phone`, `role`, or onboarding state.
- The frontend `AuthUser` does not model `sign_in_methods`, so account-link state is not derived from actual identity data.
- The frontend API provider holds `currentSession` in module memory. Token injection is wired through `use-auth.tsx`, but the expected session shape is incompatible with backend login/current-user responses.
- Backend access-token identity resolution uses a bearer token. Role/ownership/permissions are checked in application use cases or explicit dependencies; frontend role checks are UX only.

### High-risk backend permission wiring

`modules/security/adapters/api/dependencies.py::require_permission` returns a FastAPI `Depends` object. Three payment-router parameters assign it as `_ = require_permission(...)` rather than adding a `Depends`-annotated parameter or router `dependencies=[...]`:

- `GET /api/v1/payments/disputes/pending` — intended `PAYMENT_REVIEW`; also returns `[]` without reading the dispute repository.
- `POST /api/v1/payments/{payment_id}/release` — intended `PAYMENT_AUTHORIZE_RELEASE`.
- `POST /api/v1/payments/{payment_id}/refund` — intended `PAYMENT_AUTHORIZE_REFUND`.

The release/refund operations are financial mutations. Their use cases/provider constraints must be reviewed as defense in depth, and router authorization must be fixed and regression-tested before any frontend action is enabled.

### Other security/privacy items requiring verification

- The backend specification flags the unauthenticated public profile route as returning student details such as university, budget, and preferences. Review the exact public response and product privacy policy before displaying these fields broadly.
- The generic media metadata/stream behavior needs to be matched to the backend’s authorized-access flow. Do not expose private verification documents or rely on a filename/media ID as authorization.
- The backend specification reports placeholder default JWT/media secrets and production CORS requiring explicit configuration. Confirm deployment configuration without exposing secret values.
- Backend authentication dependency decodes the identity from a bearer token; confirm disabled/suspended account revocation/authorization behavior across protected use cases.
- Payment transaction and identity data are sensitive. Admin screens must enforce backend roles and minimize presentation to information necessary for review.

## UI/UX coverage gaps

- Admin navigation has Issues, Safety, Verification, and Payment Review, but no University/Campus Administration, staff/role management, account management, audit-event viewer, jobs/tasks, or recovery operations UI.
- Existing `/admin/*` workspaces are presentational and disconnected. They should not show mock financial or verification statistics as authoritative. The payment and verification workspaces explicitly use empty/unavailable states; maintain that distinction during integration.
- Applicant-facing verification UI does not yet expose the complete backend case/evidence/review lifecycle, while the admin verification workspace has no records source. Inspection checklist criteria and correction/request-information decisions require confirmation.
- Review notes, issue resolutions, safety notes/enforcement drafts, and payment escalations must clearly distinguish local draft from persisted server action.
- Role-specific property experiences use a frontend Owner role absent from backend. Navigation and permission labels need a consistent product/backend decision.
- Property image and identity-document flows need private-media access, document metadata, accessible missing/unavailable states, and authorized previews; never turn a media ID into a public URL.
- Amounts, dates, status labels, empty/loading/error states, and pagination must be normalized from real backend schemas. Avoid counting mock provider records in admin metrics.

## Recommended implementation priorities

1. **P0 — Fix and test backend authorization before admin financial integration.** Correct all three payment permission dependencies, verify release/refund/dispute use-case authorization, and add tests proving unauthorized and authorized outcomes.
2. **P0 — Decide identity and role contract.** Resolve Owner versus Scout, staff-role acquisition, profile creation, current-user composition, and client route expectations. Add server-backed admin authorization and verify that each `/admin/*` route is inaccessible to ordinary users.
3. **P1 — Agree versioned API DTO mappings.** Record request/response schemas and normalized frontend types for auth, profiles, search/listings, property/media, bookings/money, verification, messaging, notifications, safety, and payment review.
4. **P1 — Complete the identity lifecycle integration.** Map email/password registration and login, OTP verify/resend, token response storage, current identity/profile loading, refresh/logout bodies, Google config/sign-in, link/unlink, and password change/set semantics. Do not connect the current-password UI to the first-password-only endpoint.
5. **P1 — Implement core read/write providers with contract tests.** Start with university reads, listing search/discovery/detail, server-side saved listings, and profiles; then housing/media and booking. Verify response mapping, kobo conversion, error handling, ownership, idempotency, and pagination.
6. **P1 — Integrate verification and safety only after permission/data minimization review.** Match case-level evidence routes, private media access, reviewer permissions, status transitions, inspection schema, and approved product criteria.
7. **P1 — Connect admin operations and payment review read-only first.** Consume authorized summary/list/detail routes; add notes/actions only after backend endpoint support, auditability, authorization, and success/error semantics are specified.
8. **P2 — Decide backend product gaps.** Roommate matching, owner identity, payout account setup, dispute resolution, push delivery, message attachments, property analytics/availability, and payment notes/escalations need explicit product/backend decisions.
9. **P2 — Verify deployment and operational behavior.** Confirm API base/proxy/CORS, OAuth client configuration, payment provider configuration, media storage/access, and error formats without exposing secrets.
10. **Release gate — Run focused contract/auth tests, frontend tests/lint/build, and browser flows against a controlled backend.** Check unauthorized routes, real empty/error states, no accidental mock fallback, no extra financial/API calls, mobile behavior, and preservation of existing product flows.

## Verification record

- Read-only source review and static endpoint enumeration completed.
- Frontend tests, lint, build, browser checks, backend tests, and live requests: **not run for this documentation-only audit**.
- Historical backend test report in the supplied spec: 167 passed, 1 skipped, 1 failed from a 169-test run; the failure is recorded there as an Import Linter boundary issue. It was not rerun here.
- No application source or backend file was modified for this audit.
