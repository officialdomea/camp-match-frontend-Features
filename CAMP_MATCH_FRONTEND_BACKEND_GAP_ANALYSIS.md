# Camp Match Frontend-Backend Gap Analysis

**Audit date:** 2026-12-06
**Scope:** Evidence-based comparison of the supplied backend specification and the frontend repository at this workspace.
**Backend source:** `CAMP_MATCH_BACKEND_FEATURE_SPEC.md` / FastAPI repository inventory supplied with the task.
**Frontend source:** This repository.

## Executive Summary

The frontend contains broad product surfaces and a substantial mock/demo implementation, but it is not currently a working frontend for the documented FastAPI backend.

The primary blockers are:

1. Frontend mock mode is enabled by default (`VITE_USE_MOCK_DATA`, default `"true"`), so normal users receive in-browser mock data rather than the FastAPI API: [env.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/lib/env.ts).
2. Most API provider implementations are placeholders. Authentication has a partially written provider, property/listing providers contain incorrect assumed contracts, and bookings, profiles, messaging, notifications, reporting, and roommate matching are not connected.
3. Frontend DTOs and route concepts diverge from the backend. The largest mismatches are authentication payloads and sessions, `owner` versus backend `SCOUT`, listing and property shapes, booking statuses, kobo versus Naira prices, and local/mock roommate and escrow concepts.
4. The frontend exposes a large set of useful UI surfaces, including student discovery, booking, property management, roommate, messaging, reporting, and verification pages, but several actions are mock-only or display-only.
5. Backend capabilities with no meaningful frontend implementation include operations/admin workflows, university/campus administration, notification APIs, messaging REST/WebSocket, verification review, safety review, payment review, handover, and payout/dispute workflows.

**Overall status:** No feature should be classified as fully frontend-backend compatible until provider paths, DTOs, authentication lifecycle, and backend permissions are implemented and verified end to end.

## Method and Evidence Rules

This audit distinguishes:

- **Implemented on both sides**: both repositories contain a real implementation and the frontend contract is plausibly connected or readily verifiable.
- **Connected but not proven**: code exists, but endpoint/shape/authorization mismatches prevent a compatibility claim.
- **Frontend incomplete**: the UI exists but calls mock providers or has placeholder/unavailable behavior.
- **Backend only**: documented by the backend and no corresponding functioning frontend exists.
- **Frontend only**: implemented or modeled in the frontend without a backend endpoint or module.
- **Missing from both**: absent in both inventories.
- **Verification required**: runtime/OpenAPI confirmation is unavailable in this audit or a backend implementation detail is not evidenced sufficiently.

Visual components, mock providers, localStorage state, and mock compatibility calculations are not counted as working backend integration.

## Backend Features Missing from Frontend

| Backend feature | Backend evidence | Frontend status | Gap and evidence |
|---|---|---|---|
| Account current identity and real refresh/logout | `GET /auth/me`, `POST /auth/refresh`, `POST /auth/logout` | Partially modeled, API provider incomplete | The provider uses `/auth/me`, `/auth/session`, and refresh without a refresh-token body; it also calls logout without the backend `{refresh_token}` body. Evidence: [auth.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/auth/services/auth.api-provider.ts), [client.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/lib/api/client.ts). |
| Email OTP verify/resend | `POST /auth/verify-email`, `POST /auth/resend-verification` | UI exists, provider paths and payloads wrong | Frontend calls `/auth/verify` and `/auth/verify/resend`, which do not exist in the backend contract. Evidence: [auth.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/auth/services/auth.api-provider.ts), [verify.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/routes/verify.tsx). |
| Set/replace password | `POST /auth/password` | Missing | No frontend password-setting API/provider action exists. Profile shell/account settings do not evidence this endpoint. |
| Google link/unlink/config | `POST /auth/google/link`, `POST /auth/google/unlink`, `GET /auth/google/config` | Sign-in only; settings missing | Google button service exists, but no link/unlink/config settings or API calls exist. Evidence: [google-account-card.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/auth/components/google-account-card.tsx), [auth.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/auth/services/auth.api-provider.ts). |
| Profile me/student/scout/public/avatar | `/profiles` and `/profiles/me/*` | UI exists, API provider unavailable | `apiProfileProvider` and auth profile update methods throw or are unconnected. Evidence: [profile.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/profile/services/profile.api-provider.ts), [profile.service.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/profile/services/profile.service.ts). |
| University/campus browse and admin CRUD | Public `/universities` and `/campuses`; permission-gated writes | List UI partially modeled; no campus/admin UI | Listing provider calls `/universities` but not with backend paging/filter contract. No university/campus create/update routes or admin screens exist. |
| Search listings | `GET /search/listings` with campus, kobo price, billing, accommodation, amenities, distance, verification and sort | UI exists, wrong API path and parameters | Frontend calls `/listings` and uses q/area/min_price/max_price/accommodation_types/sort instead of backend `/search/listings` contract. Evidence: [listing.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/listings/services/listing.api-provider.ts), [discover.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/routes/discover.tsx). |
| Discovery feeds | `GET /search/discovery/{recommended/recently_added}` | UI only exposes generic mock/recommended hooks | Frontend calls nonexistent `/listings/recommended`, `/listings/nearby`, and `/listings/recent`. Evidence: [listing.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/listings/services/listing.api-provider.ts). |
| Saved listing server operations | Save, unsave, paginated saved list | Frontend only uses browser localStorage | There is no API provider and no `/saved-listings` calls. Evidence: [use-saved-listings.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/saved/hooks/use-saved-listings.tsx), [saved.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/routes/saved.tsx). |
| Listing media and signed private media | Upload/listing media and local media stream | Upload UI/provider assumptions but wrong contract | Frontend property photo providers use `/properties/{id}/images`, plural `files`, and image review fields; backend uses `/listings/{listing_id}/media` with one `file` multipart upload and no public property-image review contract. |
| Property/unit/listing lifecycle | Create/update/archive property, unit CRUD, listing create/publish | UI exists, many provider routes and shapes are invented | No API parity for property dashboard, scout dashboard, authorized scout, availability or photo operations. The backend requires property units plus listing creation and has no listing update route or generic property list. Evidence: [property.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/properties/services/property.api-provider.ts), [property.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/types/property.ts). |
| Public verification status | `GET /verification-status/{target_type}/{target_id}` | UI has badge components, provider not connected | Frontend verification provider does not call this route. Evidence: [verification.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/verification/services/verification.api-provider.ts). |
| Verification case workflow | Create, submit, evidence, inspect, reviewer decision/revoke | UI foundation and mock provider only | Upload provider posts `/verification/evidence` and uses unconfirmed fields; no case create/submit/inspection/review routes. Evidence: [verification.$role.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/routes/verification.$role.tsx), [verification.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/verification/services/verification.api-provider.ts). |
| Bookings | Holds, mine/property lists, detail, cancel, handover offered/accepted | UI exists, API provider returns `unavailable()` for every operation | Frontend never sends the documented listing-ID and idempotency-key booking body. Evidence: [booking.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/bookings/services/booking.api-provider.ts), [bookings.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/routes/bookings.tsx). |
| Payment initiation and review | `/payments`, webhook server path, transaction review | UI is explicitly backend-required or absent | No real provider implementation, review list/detail/summary UI, or checkout redirect handling exists. Evidence: [booking.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/bookings/services/booking.api-provider.ts), [booking.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/types/booking.ts). |
| Handover and release/refund | Handover offered/accepted; release/refund endpoints | Missing | No release/refund UI or handover UI. The backend also requires follow-up verification before exposing release/refund due to permission wiring concerns. |
| Messaging REST | Conversations, history, send, read | UI exists, API provider unavailable | Frontend types (`PROPERTY_INQUIRY`, `PROPERTY_MANAGEMENT`, `ROOMMATE`) differ from backend `LISTING`/`BOOKING` contexts. Evidence: [messaging.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/messages/services/messaging.api-provider.ts), [messages.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/routes/messages.tsx), [messages.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/types/messages.ts). |
| Messaging WebSocket | `/messaging/ws` with protocol and authorization | Missing | No WebSocket client or reconnect/subscription protocol exists. |
| Notifications | Inbox, unread count, mark read/all, filters/action-required | UI exists, API provider unavailable | Frontend notification types and routes differ substantially from backend category/action records. Evidence: [notification.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/notifications/services/notification.api-provider.ts), [notifications.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/types/notifications.ts). |
| Safety reporting | Submit mine/detail/list | UI exists, API provider unavailable | Frontend report targets are `user|property|conversation`; backend subjects are `LISTING|BOOKING|CONVERSATION`, and payload fields differ. Evidence: [reporting.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/reporting/services/reporting.api-provider.ts), [reporting.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/types/reporting.ts). |
| Safety review and enforcement | Queue/cases/evidence/notes/decisions/enforcement | Missing | Only user-facing report history exists; no reviewer/admin case UI. |
| Admin operations | Overview, issues, audit, accounts, staff, jobs, tasks, recovery | Missing | No admin routes or services exist. |
| Payout accounts | Payout account persistence/provider concepts | Missing | No public frontend or backend payout setup route identified. |

## Frontend Features Missing from Backend

| Frontend feature/concept | Frontend evidence | Backend status | Gap |
|---|---|---|---|
| Separate property owner role | `UserRole = "student" \| "owner" \| "scout"` and owner onboarding/dashboard | **NOT IMPLEMENTED**; backend only student/scout identities plus staff roles | Frontend owner role must be removed or mapped to a scout/authorized-provider concept. Evidence: [auth.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/types/auth.ts), [routing.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/auth/lib/routing.ts), [owner.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/routes/owner.tsx). |
| Owner/scout authorization assignment | Authorized-scout search, ownership grant/revoke and per-property scout permissions | No backend endpoints or dedicated ownership delegation model | The frontend inventoried a feature absent from FastAPI. Evidence: [property.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/properties/services/property.api-provider.ts), [property.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/types/property.ts). |
| Roommate discovery, candidate matching, requests and confirmed matches | Full `/roommates` UI and domain models | **NOT IMPLEMENTED** | Candidate and compatibility UI is frontend-only. A mock compatibility engine exists, but it is not backend functionality. Evidence: [roommate-page.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/roommates/components/roommate-page.tsx), [compatibility.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/roommates/domain/compatibility.ts), [roommate.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/roommates/services/roommate.api-provider.ts). |
| Roommate preferences beyond backend profile fields | Lifestyle, study habits, noise, social preference and notes | Backend only has university, department, budget, accommodation, cleanliness and sleep | Several frontend fields have no backend schema. |
| Frontend booking approvals/rejections | Pending/approved/rejected statuses and approve/reject actions | Backend has hold/cancel/confirm, no general owner approval workflow | The model is inconsistent with backend booking lifecycle. Evidence: [booking.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/types/booking.ts), [booking.mock-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/bookings/services/booking.mock-provider.ts). |
| Escrow UI and escrow lifecycle | Funding, held, release pending, disputed/refunded states | Backend provides fund disposition/ledger concepts but does not name it escrow and no public dispute UI exists | UI uses invented “escrow” semantics and must be relabeled to backend-held funds or confirmed against future public schemas. |
| Property dashboards and analytics | Views, saves, enquiries, booking requests, recent activity | No documented backend analytics/performance endpoints | Frontend summary fields are mock/dashboard-only. Evidence: [property.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/types/property.ts), [managed-properties.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/data/mock/managed-properties.ts). |
| Property photo review workflow | Accepted/pending/review_required/rejected image states | Backend has media upload metadata only, no public photo-review contract | Review state is frontend/mock modeled and must not be shown as backend-authoritative without a contract. |
| Scout directory/authorization UI | Scout search and authorized-scout records | No owner-scout delegation module | Frontend-only concept. |
| Push notifications | Notification UI and mock types | NOT IMPLEMENTED | No push token/provider or frontend push registration exists. |
| Dedicated in-message attachments | Message body and attachments are not modeled | NOT IMPLEMENTED | Text-only backend and frontend. |

## Features Implemented on Both Sides

These are real backend features with corresponding frontend UI or frontend domain/UI surfaces, but most are not fully connected.

| Feature | Backend | Frontend evidence | Integration status |
|---|---|---|---|
| Email/password authentication | Register/login/logout/refresh/me | Login/register pages and auth mock/API providers | **Incomplete/mismatched** |
| Google sign-in | Google sign-in endpoint/config | Google button and auth provider | **Incomplete/mismatched** |
| Student and scout profiles | Profile CRUD and preference endpoints | Student/scout profile components and onboarding | **Incomplete/API unavailable** |
| University list | Public university list | University selector and discover filter | **Incomplete contract mismatch** |
| Listing discovery | Search/discovery/detail/search listing endpoints | Discover/detail UI | **UI present, API mismatch** |
| Property/listing management | Property/unit/listing CRUD subset | Scout/owner property pages and cards | **UI present, API mismatch** |
| Listing saving | Save/unsave/list | Heart/save UI and saved page | **Frontend localStorage only** |
| Student booking hold | Booking endpoints | Booking request/history UI | **API unavailable** |
| Messaging | REST and WebSocket | Messages page, conversation/message UI | **API unavailable** |
| Notifications | Inbox/outbox APIs | Notification tab and badges | **API unavailable** |
| Verification | Cases/evidence/review/public status | Verification UI and evidence components | **API partially assumed; workflow not connected** |
| Safety reports | Report submit/list/mine/detail | Report dialog/history | **API unavailable** |
| Property verification badge/status | Public status | Verification badge/card UI | **Backend contract not called** |

## Features Implemented but Incomplete

| Feature | Evidence | Incomplete aspect |
|---|---|---|
| Authentication | [auth.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/auth/services/auth.api-provider.ts) | Wrong registration/login response assumption, `/auth/session` extra route, refresh request with no body, logout no body, no token persistence or secure refresh storage, no 204-aware clear flow. |
| API 401 retry | [client.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/lib/api/client.ts), [use-auth.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/auth/hooks/use-auth.tsx) | The unauthorized handler refreshes but does not retry the original request and refresh provider is contract-invalid. |
| API HTTP support | [client.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/lib/api/client.ts) | No `PUT` method; property provider uses `PATCH` while backend property update is `PUT`. |
| Listing search/detail | [listing.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/listings/services/listing.api-provider.ts) | Uses nonexistent `/listings` and discovery paths, camelCase DTO, Naira integer instead of kobo object. |
| Listing save state | [use-saved-listings.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/saved/hooks/use-saved-listings.tsx) | Local browser IDs do not synchronize with backend ownership, pagination or is_saved. |
| Properties | [property.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/properties/services/property.api-provider.ts) | Uses invented owner/scout dashboards and photo routes. Backend has mine property list, property/unit/listing operations. |
| Booking | [booking.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/bookings/services/booking.api-provider.ts), [bookings.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/routes/bookings.tsx) | Every API operation is unavailable. Mock lifecycle models approval/escrow rather than hold/payment/handover. |
| Messaging | [messaging.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/messages/services/messaging.api-provider.ts), [messages.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/routes/messages.tsx) | UI and mock provider exist, real REST/WebSocket absent, context DTO mismatch. |
| Notifications | [notification.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/notifications/services/notification.api-provider.ts) | Real API provider throws; frontend action routing is based on generic entity fields. |
| Reporting | [reporting.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/reporting/services/reporting.api-provider.ts), [report-dialog.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/reporting/components/report-dialog.tsx) | UI exists but API unavailable and subject enums differ. |
| Verification | [verification.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/verification/services/verification.api-provider.ts) | Only a generic evidence API is guessed; case workflow and public status are missing. |
| Roommate | [roommate.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/roommates/services/roommate.api-provider.ts) | API provider does not use HTTP, candidate/request methods are empty or rejecting; mock mode is the only working implementation. |
| Profile | [profile.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/profile/services/profile.api-provider.ts) | API methods always throw. Mock role/field data is incomplete relative to backend profile schemas. |
| Safety restriction | [restriction.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/safety/services/restriction.api-provider.ts) | Always returns false; no backend messaging-restriction management contract is currently represented. |

## Features Missing on Both Sides

Based on the supplied backend specification and this frontend repository, no implementation exists for:

- Push notification delivery and push registration.
- Per-message attachments.
- A dedicated property owner role.
- Roommate matching module and pairwise compatibility algorithm.
- Public payout-account setup routes and frontend payout setup.
- Functional dispute creation/review UI and a non-placeholder pending-disputes backend list.
- A complete frontend admin operations surface.
- A complete public/cross-process realtime messaging experience with WebSocket protocol in this frontend.
- Email delivery for general notifications (backend is partial; frontend has no email-preference system).

## API Integration Mismatches

### Authentication and session contract

| Area | Frontend | Backend specification | Severity |
|---|---|---|---|
| Login payload | `identifier`, `password` | `{email,password}` | Critical |
| Register payload | `{fullName,email,phone,password}` | `{email,password}` | Critical |
| Google request | `{credential}` | `{id_token,nonce?}` | Critical |
| Me | `/auth/me`, mapped as `Session` | `/auth/me` returns identity fields, not session/user DTO | Critical |
| Verify | `/auth/verify` | `/auth/verify-email` with `{email,code}` | Critical |
| Resend | `/auth/verify/resend` | `/auth/resend-verification` with `{email}` | Critical |
| Refresh | No body | `{refresh_token}` | Critical |
| Logout | No body | `{refresh_token}` | Critical |
| Session storage | In-memory session in provider plus mock localStorage | Access memory; refresh secure storage recommendation | Verification required |
| Role | Frontend student/owner/scout | Student/scout profile-derived plus operations/admin staff roles | Critical |

### Listing and property contract

| Frontend assumption | Backend contract | Mismatch |
|---|---|---|
| `GET /listings`, `q`, `area`, `min_price`, `max_price`, `accommodation_types`, `sort` | `GET /search/listings`, backend filter names and enums | Endpoint and query mismatch |
| `GET /listings/recommended`, `/nearby`, `/recent` | `/search/discovery/{strategy_type}` | Endpoint mismatch |
| Flat listing: `price`, `pricePeriod`, camelCase | `price: {amount_kobo,currency,period}`, snake/canonical enums | DTO mismatch |
| Property update `PATCH` | Property update `PUT` | HTTP mismatch |
| Property photo routes under `/properties/{id}/images` | `/listings/{listing_id}/media` uses single `file` | Endpoint and multipart mismatch |
| Property availability route | Availability is unit capacity/status effects, no frontend-shaped availability endpoint | Endpoint missing |
| Dashboard/owner/scout APIs | `/properties/list/mine`, property detail/unit/listing operations | Most endpoints missing |

### HTTP client gaps

- [client.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/lib/api/client.ts) has no `PUT`.
- 204 handling works.
- JSON and multipart handling works.
- Errors preserve FastAPI details but do not normalize field arrays or application codes in a backend-specific way.
- Unauthorized handling does not retry the original request and refresh call is contract-invalid.

### Booking/payment contract

The backend booking create body is listing ID plus idempotency key. The frontend sends property ID, requested date, amount and display fields. The backend resolves listing/unit/price and creates a hold; it does not accept this frontend shape.

The frontend status names `pending`, `approved`, `rejected`, `confirmed`, `expired` do not exactly model backend `AWAITING_PAYMENT`, `CONFIRMED`, `CANCELLED`, `EXPIRED`.

Payment frontend types treat escrow as a primary state machine, while backend has payment attempts and fund disposition/release/refund operations. Only initiation and staff transaction-review endpoints are relevant; no public dispute or payout setup contract can justify current UI.

### Messaging and notifications

- Frontend conversation types use property/roommate/booking concepts. Backend contexts are only `LISTING` and `BOOKING`.
- Frontend send uses `body`; backend uses `content` plus `client_message_id`.
- Frontend conversation DTO omits backend counterpart and sequence/cursor fields.
- Frontend notification DTO is generic entity fields; backend uses category, type, target, event count, action/action_required and resolved_at.
- No WebSocket implementation exists.

### Verification and reporting

- Frontend verification evidence uses `kind`, `documentType`, `file`; backend evidence fields are case ID/evidence type/source/capture time plus multipart file.
- Frontend reporting uses a generic UI; backend report schema requires idempotency key/category/description/subject.
- The frontend does not call public verification status or verification case/inspection/review endpoints.

## Authentication and Authorization Mismatches

| Issue | Evidence | Impact |
|---|---|---|
| Owner role has no backend equivalent | [auth.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/types/auth.ts), [policies.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/authorization/domain/policies.ts) | Frontend owner pages and permissions cannot map to backend authorization. |
| Scout is frontend "House scout"; backend scout is property provider | [onboarding.scout.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/routes/onboarding.scout.tsx), backend profile/spec | Terminology is compatible only if scout is implemented as provider, not as a delegated owner employee. |
| Frontend owner/scout route guards are UX-only | [routing.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/auth/lib/routing.ts) | Backend remains authoritative, but frontend must not depend on these guards for security. |
| Frontend canManageProperty recognizes delegated scout assignments | [policies.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/authorization/domain/policies.ts) | No backend owner-scout assignment or scout authorization endpoint exists. |
| Frontend identity verification maps owner/scout/custom subjects | [policies.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/authorization/domain/policies.ts), [types/auth.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/types/auth.ts) | Backend verification targets and public status must replace invented owner/property subject variants. |
| Access tokens are not persisted in secure storage | [auth.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/auth/services/auth.api-provider.ts), [auth.mock-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/auth/services/auth.mock-provider.ts) | The real provider uses only in-memory state and mock localStorage; refresh is not durable. |
| Account status enum mismatch | Frontend `pending_verification|active|suspended`; backend `ACTIVE|SUSPENDED|DISABLED` | Frontend cannot accurately display backend status and has no disabled state. |
| Staff/admin and operations roles absent | Backend security role matrix | No frontend admin/operations UI or role-aware navigation exists. |
| Booking permissions not represented | Backend student/provider/staff ownership rules | Frontend doesn't distinguish student, listing owner/provider, or authorized staff operations. |
| Verification/safety payment permissions not represented | Backend permissions and separation-of-duties | No reviewer, inspector, safety approver or transaction-review UI exists. |

## UI/UX Coverage Gaps

### Existing but missing backend integration

- Auth: login, register, verify, role selection, onboarding, profile editing, Google sign-in.
- Student: dashboard, discover, listing detail, saved page, bookings, roommates, profile, messages, notifications.
- Scout/owner: dashboards, property lists/detail/edit/availability/verification/activity, property creation.
- Reporting: report dialog and report history.

### Missing UI

- Password setting and Google link/unlink.
- University/campus browse and admin CRUD.
- Messaging conversation creation for listing/booking contexts.
- WebSocket live indicator/reconnect/error state.
- Notification category/action filters and mark-all behavior.
- Booking hold countdown, expiry, handover offered/accepted timeline.
- Provider/property booking list and provider cancellation/confirmation.
- Payment checkout callback/result, payment status, transaction review.
- Release/refund/dispute UI (blocked by backend completion).
- Payout account setup.
- Verification case submission/evidence/inspection/reviewer queue.
- Safety reviewer queue/case/evidence/notes/decisions/enforcement.
- Admin overview/issues/audit/accounts/staff/jobs/tasks/recovery.
- Pagination controls for backend paginated resources.
- Canonical 422/409/429 error handling and suspended/hidden listing states.

### UX state mismatches

- Listing detail may render unavailable, unsupported mock fields where backend has listing status/detail and media.
- `Request booking` navigates to a property-based custom flow even though backend operates on listing IDs.
- `You won't be charged yet` is a frontend policy copy, but actual hold/payment lifecycle must come from backend.
- `Escrow` copy/labels imply regulated custody that the backend explicitly does not claim.
- `Messaging arrives in a later phase` is a frontend placeholder; it must not be counted as a working feature.
- Owner/property terminology and UI should be corrected to scout/provider semantics until a backend owner role exists.

## Features Missing on Both Sides

No evidence was found of implementations for:

- Push delivery.
- Message attachments.
- Roommate matching.
- Dedicated owner role.
- Public payout setup route.
- Non-placeholder dispute listing.
- Complete email notification delivery.
- Frontend admin operations.

These are roadmap requirements only when explicitly approved as product features; no implementation should infer or fabricate missing contracts.

## Recommended Implementation Priorities

### P0 - Replace core frontend data source and authentication

1. Set mock mode only as an explicit development/demo mode. Define a real API build mode and require `VITE_API_BASE_URL`.
2. Replace registration/login/refresh/logout/me/Google payloads with the actual backend schemas.
3. Implement access-token memory storage, refresh-token storage appropriate to deployment, refresh once on 401, original-request retry, and 204 logout.
4. Replace frontend account/role enums with backend identity/profile/staff semantics. Remove or quarantine `owner` until a backend owner concept exists.
5. Add robust FastAPI error normalization for 401, 403, 404, 409, 422 and 429.

**Evidence:** [env.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/lib/env.ts), [auth.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/auth/services/auth.api-provider.ts), [client.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/lib/api/client.ts).

### P0 - Add profiles, universities and search contract

1. Implement profile current/create/update/student/scout/avatar APIs.
2. Implement public university/campus reads and add pagination.
3. Replace `/listings` calls with `/search/listings` and `/search/discovery/{strategy_type}`.
4. Add the backend kobo integer/object, NGN, period, listing status, media and is_saved shapes.
5. Implement public verification status and display suspended/hidden states correctly.

**Evidence:** [listing.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/listings/services/listing.api-provider.ts), [profile.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/profile/services/profile.api-provider.ts).

### P1 - Connect saved listings and listing detail

1. Replace localStorage with save/unsave/list API calls.
2. Use listing detail rather than generic property detail.
3. Use listing media/upload contract and signed media-stream behavior.
4. Add pagination and current saved state.

**Evidence:** [use-saved-listings.tsx](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/saved/hooks/use-saved-listings.tsx), [listing detail route](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/routes/listings.$listingId.tsx).

### P1 - Implement scout/property/unit/listing management

1. Map all frontend owner screens to scout/provider semantics or hide owner surfaces until backend support exists.
2. Implement property mine/create/update/archive, unit create/update, listing create/publish/media and property detail.
3. Remove invented photo/image review routes, owner dashboard analytics, scout authorization and availability endpoints unless corresponding backend routes are later added.
4. Add owner/provider booking list and handover offered.

**Evidence:** [property.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/properties/services/property.api-provider.ts), [types/property.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/types/property.ts).

### P1 - Implement bookings and payments

1. Replace frontend booking request DTO/status with listing ID, idempotency key and backend booking statuses.
2. Implement student mine/detail/cancel and provider/property list.
3. Implement payment initiation and hold expiry UI.
4. Implement handover offered/accepted UI.
5. Add transaction review screens for staff only after permission behavior is verified.
6. Add release/refund UI only after backend `_ = require_permission(...)` wiring is corrected.
7. Do not implement disputes/payout UI against placeholder or missing routes.

**Evidence:** [booking.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/bookings/services/booking.api-provider.ts), [booking.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/types/booking.ts).

### P1 - Implement messaging and notifications

1. Implement conversation find/create/list/detail/history/send/read.
2. Align conversation contexts to `LISTING` and `BOOKING`.
3. Send backend `client_message_id` and `content`.
4. Implement unread counts and notification category/action filters.
5. Add WebSocket only after REST is stable, with backend-auth protocol/reconnect rules.

**Evidence:** [messaging.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/messages/services/messaging.api-provider.ts), [notification.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/notifications/services/notification.api-provider.ts).

### P2 - Verification and safety

1. Implement verification case/evidence/submit/mine/status screens.
2. Implement inspection and reviewer operations behind operations/admin permissions.
3. Implement report submit/mine/detail and safety reviewer case workflow.
4. Implement enforcement approval only for admin roles.

**Evidence:** [verification.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/verification/services/verification.api-provider.ts), [reporting.api-provider.ts](/C:/Users/domin/Desktop/camp-match-frontend-Features/src/features/reporting/services/reporting.api-provider.ts).

### P2 - Admin operations

1. Add operations/admin role gating from backend role resolution.
2. Implement overview/issues/audit/account actions/staff role management/jobs/tasks/recovery.
3. Keep operations permissions separate from admin-only broad operations.

No frontend API provider or route currently exists for this area.

### P3 - Backend-dependent features

1. Do not integrate roommate UI as a backend feature until the backend module/endpoints/algorithm exist.
2. Do not expose release/refund/dispute/payout actions until public endpoint and permission contracts are complete.
3. Do not add push or message attachments until backend supports them.
4. Decide whether owner role is a product concept requiring backend implementation, or remove the owner product surface and treat scout as provider.

## Implementation Roadmap

| Phase | Frontend additions/corrections | Backend additions/corrections | Exit criteria |
|---|---|---|---|
| 1. Contract foundation | Real API client, 401 refresh/retry, actual auth DTOs, correct role model | Fix secret/CORS placeholders and confirm auth OpenAPI; fix/confirm refresh and logout schemas | Login/register/me/refresh/logout verified with real backend |
| 2. Discovery and profiles | `/profiles`, `/universities`, `/search`, listing detail/saved | Confirm/create mismatch fixes in documented contract; maintain kobo and pagination conventions | Browse/search/save/detail works for unauthenticated and authenticated users |
| 3. Scout housing management | Scout/property/unit/listing UI/provider | Preserve scout ownership; no owner role or delegation unless explicitly added | Scout can create property/unit/listing/publish/upload and view own list |
| 4. Student booking lifecycle | Booking hold/history/cancel/handover UI | Confirm payment/booking endpoint schemas and permission behavior | End-to-end hold, payment eligibility and handover states work |
| 5. Communication | REST messaging, notifications, WebSocket | Verify context and WebSocket protocol, stable realtime backend | Conversation/send/read/notification/WebSocket behaviors verified |
| 6. Trust operations | Verification/safety/report/review UI | Fix release/refund permissions and confirm safety/verification permissions | User and reviewer workflows enforce backend roles |
| 7. Staff/admin | Staff role gating and admin operations UI | Confirm operations/admin scopes and permission wiring | Admin and operations actions are role-correct |
| 8. Post-MVP gaps | Payout/dispute UI and possibly roommate UI | Implement public payout/dispute and roommate modules | No placeholder or fake feature remains |

## Verification Checklist

Before a feature is marked complete, verify:

- [ ] A real API call exists and uses the exact route.
- [ ] HTTP method and request body match OpenAPI.
- [ ] Response DTO fields match backend JSON exactly.
- [ ] Pagination and 204 behavior are handled.
- [ ] Auth, profile-derived role and staff permission behavior are correct.
- [ ] Ownership and relationship rules are enforced by backend.
- [ ] 401/403/404/409/422/429 states are visible and useful.
- [ ] The UI does not rely on mock/localStorage state as backend truth.
- [ ] Mock mode is explicitly labeled and not default for production.
- [ ] The feature has end-to-end tests against a real or contract fixture.

## Final Classification

**Backend-strong areas:** identity, profile, university/location, housing, search, saved listings, verification, booking, messaging, notifications, safety, admin, and platform reliability.

**Frontend-strong areas:** page architecture and UX shells for discovery, student dashboards, profile/onboarding, bookings, roommates, property management, messaging and reporting.

**Compatibility result:** not currently compatible. The frontend is largely mock/demo-based and its provider contracts are not aligned with FastAPI. The first implementation should prioritize auth, profile, search/saved listings and DTO normalization, followed by scout housing, bookings/payments and messaging. Owner role, roommate matching, payout/dispute, WebSocket and admin operations should remain gated until backend contracts are finalized.
