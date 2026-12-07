# Camp Match Backend Endpoint Inventory

**Inventory date:** 2026-12-07
**Backend repository:** `Nsisong5/camp_match`
**Primary evidence:** `src/camp_match/app.py`, module API routers and schemas, plus `CAMP_MATCH_BACKEND_FEATURE_SPEC.md` (dated 2026-12-06).
**Method:** Static AST enumeration of route decorators, then comparison with `app.py` router registration and local/test environment gates. This is not a live OpenAPI document.

## Counts and interpretation

| Category | Operations |
|---|---:|
| All route operations found | 141 |
| HTTP operations | 140 |
| WebSocket operations | 1 |
| Always-registered operations | 135 (134 HTTP, including `/health`, plus 1 WebSocket) |
| Local/test-only operations | 6 HTTP |

The six environment-gated operations are the dev mailbox (1), mock Google token minting (1), and mock payment controls (4). `app.py` registers these only in local/test conditions; the payment mock-control routes additionally require the mock provider. They are not production capabilities.

“Registered” does not mean “runtime-verified.” The source contains one known stub (`GET /api/v1/payments/disputes/pending`) and three payment routes whose intended permission dependency is not actually injected. Other real-provider functionality depends on deployment configuration and external services. No backend test suite or live request was run for this inventory.

### Functional/incomplete/unimplemented count

| Classification | Count | Interpretation |
|---|---:|---|
| Runtime-verified functional route operations in this audit | 0 | No backend server or tests were run. This is a verification count, not a claim that the source has no working handlers. |
| Route declarations with a known defect/incomplete behavior | 3 | Pending disputes is a stub and has ineffective permission wiring; release and refund have ineffective permission wiring. |
| Other route declarations not individually runtime-tested | 138 | These are not counted as “functional”; they are simply not among the three known exceptions identified here. |
| Unimplemented endpoint declarations | N/A | A missing feature has no registered endpoint to count. The documented examples include payout-account setup, roommate matching, message attachments, and an explicit verification request-information operation. |

The backend specification separately lists **33 feature areas**: 25 marked implemented, 4 partial, and 4 not implemented. “Password setting” is one of its implemented rows, but direct source inspection shows the endpoint is first-time set only; a change to an existing password is not implemented. The specification’s historical test report is not a current functional endpoint count.

## Router/module inventory

Endpoint paths below are fully expanded with their `/api/v1` prefixes. Methods, paths, and handler names were extracted from the source; request/response details are summarized in the contract notes after the lists.

### Identity — 12 operations

Source: `modules/identity/adapters/api/router.py`; schema: `modules/identity/adapters/api/schemas.py`.

| Method | Path | Handler |
|---|---|---|
| GET | `/api/v1/auth/google/config` | `get_google_config` |
| GET | `/api/v1/auth/me` | `me` |
| POST | `/api/v1/auth/google` | `google_sign_in` |
| POST | `/api/v1/auth/google/link` | `link_google` |
| POST | `/api/v1/auth/google/unlink` | `unlink_google` |
| POST | `/api/v1/auth/login` | `login` |
| POST | `/api/v1/auth/logout` | `logout` |
| POST | `/api/v1/auth/password` | `set_password` |
| POST | `/api/v1/auth/refresh` | `refresh` |
| POST | `/api/v1/auth/register` | `register` |
| POST | `/api/v1/auth/resend-verification` | `resend_verification` |
| POST | `/api/v1/auth/verify-email` | `verify_email` |

### Profile — 7 operations

Source: `modules/profile/adapters/api/router.py`.

| Method | Path | Handler |
|---|---|---|
| GET | `/api/v1/profiles/me` | `get_current_user_profile` |
| GET | `/api/v1/profiles/{profile_id}` | `get_public_profile` |
| PATCH | `/api/v1/profiles/me` | `update_profile` |
| PATCH | `/api/v1/profiles/me/scout` | `update_scout_profile` |
| PATCH | `/api/v1/profiles/me/student` | `update_student_profile` |
| POST | `/api/v1/profiles/` | `create_profile` |
| POST | `/api/v1/profiles/me/avatar` | `upload_avatar` |

### University and campus — 8 operations

Source: `modules/university_location/adapters/api/router.py`.

| Method | Path | Handler |
|---|---|---|
| GET | `/api/v1/campuses/{campus_id}` | `get_campus` |
| GET | `/api/v1/universities` | `list_universities` |
| GET | `/api/v1/universities/{university_id}` | `get_university` |
| GET | `/api/v1/universities/{university_id}/campuses` | `list_campuses_for_university` |
| PATCH | `/api/v1/campuses/{campus_id}` | `update_campus` |
| PATCH | `/api/v1/universities/{university_id}` | `update_university` |
| POST | `/api/v1/universities` | `create_university` |
| POST | `/api/v1/universities/{university_id}/campuses` | `create_campus` |

University/campus writes declare the `UNIVERSITY_MANAGE` permission dependency. Read access is separate from write authorization.

### Housing, properties, units, and listings — 11 operations

Source: `modules/housing/adapters/api/router.py`.

| Method | Path | Handler |
|---|---|---|
| GET | `/api/v1/listings/{listing_id}` | `get_listing_detail` |
| GET | `/api/v1/properties/list/mine` | `list_my_properties` |
| GET | `/api/v1/properties/{property_id}` | `get_property` |
| POST | `/api/v1/listings` | `create_listing` |
| POST | `/api/v1/listings/{listing_id}/media` | `upload_listing_media` |
| POST | `/api/v1/listings/{listing_id}/publish` | `publish_listing` |
| POST | `/api/v1/properties` | `create_property` |
| POST | `/api/v1/properties/{property_id}/archive` | `archive_property` |
| POST | `/api/v1/properties/{property_id}/units` | `create_unit` |
| PUT | `/api/v1/properties/{property_id}` | `update_property` |
| PUT | `/api/v1/units/{unit_id}` | `update_unit` |

No separate public property-list, owner/scout dashboard, property availability, scout-delegation, or listing-update route was identified in the registered housing router.

### Search and discovery — 2 operations

Source: `modules/search/adapters/api/router.py`.

| Method | Path | Handler |
|---|---|---|
| GET | `/api/v1/search/discovery/{strategy_type}` | `get_discovery_feed` |
| GET | `/api/v1/search/listings` | `search_listings` |

Search permits optional bearer identity for saved-state/personalization; query and response schemas are in `modules/search/adapters/api/schemas.py`.

### Saved listings — 3 operations

Source: `modules/saved_listings/adapters/api/router.py`.

| Method | Path | Handler |
|---|---|---|
| DELETE | `/api/v1/saved-listings/{listing_id}` | `unsave_listing` |
| GET | `/api/v1/saved-listings/` | `list_saved_listings` |
| POST | `/api/v1/saved-listings/{listing_id}` | `save_listing` |

### Media — 2 operations

Source: `modules/media/adapters/api/router.py`.

| Method | Path | Handler |
|---|---|---|
| GET | `/api/v1/media/{media_id}` | `get_media_metadata` |
| GET | `/api/v1/media/{media_id}/stream` | `stream_media` |

Media access must follow the authorization rules in the media use cases. A media identifier or metadata response is not itself permission to expose a private file.

### Verification and inspection — 20 operations

Source: `modules/verification/adapters/api/router.py`. The public verification-status route is registered via a separate router in the same file.

| Method | Path | Handler |
|---|---|---|
| GET | `/api/v1/verification-status/{target_type}/{target_id}` | `get_verification_status` |
| GET | `/api/v1/verification/cases/mine` | `list_my_verification_cases` |
| GET | `/api/v1/verification/cases/{case_id}` | `get_verification_case` |
| GET | `/api/v1/verification/evidence/{evidence_id}/access` | `get_evidence_access` |
| GET | `/api/v1/verification/inspections/mine` | `list_my_inspections` |
| GET | `/api/v1/verification/reviews/pending` | `list_pending_reviews` |
| POST | `/api/v1/verification/cases` | `create_verification_case` |
| POST | `/api/v1/verification/cases/{case_id}/approve` | `approve_verification` |
| POST | `/api/v1/verification/cases/{case_id}/assign-inspector` | `assign_inspector` |
| POST | `/api/v1/verification/cases/{case_id}/evidence` | `add_evidence` |
| POST | `/api/v1/verification/cases/{case_id}/ready-for-decision` | `mark_ready_for_decision` |
| POST | `/api/v1/verification/cases/{case_id}/reject` | `reject_verification` |
| POST | `/api/v1/verification/cases/{case_id}/request-inspection` | `request_inspection` |
| POST | `/api/v1/verification/cases/{case_id}/revoke` | `revoke_verification` |
| POST | `/api/v1/verification/cases/{case_id}/start-review` | `start_review` |
| POST | `/api/v1/verification/cases/{case_id}/submit` | `submit_verification_case` |
| POST | `/api/v1/verification/evidence/{evidence_id}/review` | `review_evidence` |
| POST | `/api/v1/verification/inspections/{inspection_id}/complete` | `complete_inspection` |
| POST | `/api/v1/verification/inspections/{inspection_id}/observations` | `record_observation` |
| POST | `/api/v1/verification/inspections/{inspection_id}/start` | `start_inspection` |

Schemas include case target type/ID, evidence review status/notes, inspector ID, typed checklist observation (`item`, `passed`, optional `notes`), decision reason, and revocation reason. The backend route list does not include an explicit request-information/correction operation.

### Bookings — 8 operations

Source: `modules/booking/adapters/api/router.py`.

| Method | Path | Handler |
|---|---|---|
| GET | `/api/v1/bookings/for-property/{property_id}` | `list_bookings_for_property` |
| GET | `/api/v1/bookings/mine` | `list_my_bookings` |
| GET | `/api/v1/bookings/{booking_id}` | `get_booking` |
| POST | `/api/v1/bookings/` | `create_booking` |
| POST | `/api/v1/bookings/{booking_id}/cancel` | `cancel_booking` |
| POST | `/api/v1/bookings/{booking_id}/confirm` | `confirm_booking` |
| POST | `/api/v1/bookings/{booking_id}/handover/accepted` | `confirm_handover_accepted` |
| POST | `/api/v1/bookings/{booking_id}/handover/offered` | `confirm_handover_offered` |

`CreateBookingSchema` requires `listing_id` and `idempotency_key`. `BookingResponseSchema` includes listing/unit/property references, status, a price snapshot in kobo, expiry and lifecycle timestamps, and closure information.

### Payments — 9 operations

Sources: `modules/payment/adapters/api/router.py`, `review_router.py`, and `webhook_router.py`.

| Method | Path | Handler |
|---|---|---|
| GET | `/api/v1/payments/disputes/pending` | `list_pending_disputes` |
| GET | `/api/v1/payments/review/summary` | `get_transaction_review_summary` |
| GET | `/api/v1/payments/review/transactions` | `list_transaction_reviews` |
| GET | `/api/v1/payments/review/transactions/by-booking/{booking_id}` | `get_transaction_review_by_booking` |
| GET | `/api/v1/payments/review/transactions/{payment_id}` | `get_transaction_review` |
| POST | `/api/v1/payments/` | `initiate_payment` |
| POST | `/api/v1/payments/{payment_id}/refund` | `refund_payment` |
| POST | `/api/v1/payments/{payment_id}/release` | `release_payment` |
| POST | `/api/v1/payments/webhooks/{provider_name}` | `process_webhook` |

Review list filters include stage, next action, needs-action, booking/student/provider IDs, page, and page size. Summary groups counts by stage and next action. Detail includes transaction, parties, listing, booking, funds, release, operations, disputes, attempts, ledger, timeline, and available-action data.

**Known implementation/security status:**

- `GET /api/v1/payments/disputes/pending` currently returns `[]` unconditionally.
- The permission objects intended for pending-dispute review, release, and refund are assigned as `_ = require_permission(...)` defaults, not injected FastAPI dependencies.
- No public payout-account setup route or payment-review notes/escalation route was identified.
- Payment initiation/webhooks/release/refund depend on provider and deployment configuration; source presence alone is not proof of money movement.

### Messaging — 7 operations

Sources: `modules/messaging/adapters/api/router.py` and `ws_router.py`.

| Method | Path | Handler |
|---|---|---|
| GET | `/api/v1/messaging/conversations` | `list_conversations` |
| GET | `/api/v1/messaging/conversations/{conversation_id}` | `get_conversation` |
| GET | `/api/v1/messaging/conversations/{conversation_id}/messages` | `get_message_history` |
| POST | `/api/v1/messaging/conversations` | `find_or_create_conversation` |
| POST | `/api/v1/messaging/conversations/{conversation_id}/messages` | `send_message` |
| POST | `/api/v1/messaging/conversations/{conversation_id}/read` | `mark_conversation_read` |
| WEBSOCKET | `/api/v1/messaging/ws` | `messaging_websocket_endpoint` |

The WebSocket protocol and authorization need a client-side implementation; REST availability does not imply live updates.

### Notifications — 4 operations

Source: `modules/notification/adapters/api/router.py`.

| Method | Path | Handler |
|---|---|---|
| GET | `/api/v1/notifications/` | `list_notifications` |
| GET | `/api/v1/notifications/unread-count` | `get_unread_count` |
| POST | `/api/v1/notifications/read-all` | `mark_all_read` |
| POST | `/api/v1/notifications/{notification_id}/read` | `mark_notification_read` |

This is persisted in-app notification functionality; the specification does not establish push delivery or general notification email delivery.

### Admin operations — 22 operations

Source: `modules/admin_operations/adapters/api/router.py`.

| Method | Path | Handler |
|---|---|---|
| GET | `/api/v1/admin/accounts/{identity_id}` | `get_account` |
| GET | `/api/v1/admin/audit-events` | `list_audit_events` |
| GET | `/api/v1/admin/jobs` | `get_jobs` |
| GET | `/api/v1/admin/operations/issues` | `list_issues` |
| GET | `/api/v1/admin/operations/issues/{issue_id}` | `get_issue` |
| GET | `/api/v1/admin/overview` | `get_overview` |
| GET | `/api/v1/admin/staff` | `list_staff` |
| GET | `/api/v1/admin/staff/role-requests` | `list_staff_role_requests` |
| GET | `/api/v1/admin/tasks` | `get_tasks` |
| POST | `/api/v1/admin/accounts/{identity_id}/disable` | `disable_account` |
| POST | `/api/v1/admin/accounts/{identity_id}/reactivate` | `reactivate_account` |
| POST | `/api/v1/admin/operations/issues` | `create_issue` |
| POST | `/api/v1/admin/operations/issues/{issue_id}/assign` | `assign_issue` |
| POST | `/api/v1/admin/operations/issues/{issue_id}/resolve` | `resolve_issue` |
| POST | `/api/v1/admin/operations/issues/{issue_id}/status` | `change_issue_status` |
| POST | `/api/v1/admin/recovery/notification-events/requeue-dead` | `requeue_dead_notifications` |
| POST | `/api/v1/admin/recovery/platform-events/requeue-dead` | `requeue_dead_platform_events` |
| POST | `/api/v1/admin/recovery/safety-enforcement/requeue-failed` | `requeue_failed_safety` |
| POST | `/api/v1/admin/staff/role-requests/{request_id}/approve` | `approve_staff_role_grant` |
| POST | `/api/v1/admin/staff/role-requests/{request_id}/reject` | `reject_staff_role_grant` |
| POST | `/api/v1/admin/staff/{identity_id}/roles` | `grant_staff_role` |
| POST | `/api/v1/admin/staff/{identity_id}/roles/{role}/revoke` | `revoke_staff_role` |

Handlers receive an authenticated actor identity and delegate role/operation authorization to application use cases. The frontend currently has no admin API provider.

### Trust and safety — 19 operations

Sources: `modules/trust_safety/adapters/api/reporter_router.py` and `review_router.py`.

| Method | Path | Handler |
|---|---|---|
| GET | `/api/v1/safety/reports/mine` | `list_my_reports` |
| GET | `/api/v1/safety/reports/{report_id}` | `get_my_report` |
| GET | `/api/v1/safety/review/cases` | `list_cases` |
| GET | `/api/v1/safety/review/cases/{case_id}` | `get_case` |
| GET | `/api/v1/safety/review/cases/{case_id}/evidence/{evidence_id}` | `view_evidence` |
| GET | `/api/v1/safety/review/cases/{case_id}/history` | `get_case_history` |
| GET | `/api/v1/safety/review/reports` | `list_review_queue` |
| POST | `/api/v1/safety/reports` | `submit_report` |
| POST | `/api/v1/safety/review/cases/{case_id}/assign` | `assign_case` |
| POST | `/api/v1/safety/review/cases/{case_id}/decisions` | `record_decision` |
| POST | `/api/v1/safety/review/cases/{case_id}/enforcement` | `propose_enforcement` |
| POST | `/api/v1/safety/review/cases/{case_id}/notes` | `add_note` |
| POST | `/api/v1/safety/review/cases/{case_id}/reports` | `link_report_to_case` |
| POST | `/api/v1/safety/review/cases/{case_id}/status` | `change_case_status` |
| POST | `/api/v1/safety/review/cases/{case_id}/triage` | `triage_case` |
| POST | `/api/v1/safety/review/enforcement/{action_id}/approve` | `approve_enforcement` |
| POST | `/api/v1/safety/review/enforcement/{action_id}/reject` | `reject_enforcement` |
| POST | `/api/v1/safety/review/enforcement/{action_id}/reverse` | `reverse_enforcement` |
| POST | `/api/v1/safety/review/reports/{report_id}/open-case` | `open_case_from_report` |

Reporter routes are authenticated and user-scoped. Review/decision/enforcement handlers use application-level authorization and separation-of-duties rules.

### Local/test-only endpoints — 6 operations

Sources: `modules/identity/adapters/email/dev_mailbox_router.py`, `modules/identity/adapters/google/mock_minter_router.py`, and `modules/payment/adapters/provider/mock/mock_control_router.py`.

| Method | Path | Handler |
|---|---|---|
| GET | `/api/v1/dev/mailbox` | `get_mailbox_messages` |
| POST | `/api/v1/dev/google-mock/token` | `mint_mock_google_token` |
| GET | `/api/v1/payment-mock-controls/scenarios` | `get_scenarios` |
| GET | `/api/v1/payment-mock-controls/{attempt_id}` | `inspect_attempt` |
| POST | `/api/v1/payment-mock-controls/{attempt_id}/scenario` | `set_mock_scenario` |
| POST | `/api/v1/payment-mock-controls/{attempt_id}/simulate-webhook` | `simulate_webhook` |

These are development/test tooling. They must not be surfaced as production product features.

### Infrastructure — 1 operation

| Method | Path | Handler |
|---|---|---|
| GET | `/health` | `health` |

## Cross-cutting request, response, and authorization notes

- **API base:** routers use `/api/v1`; the frontend `apiClient` default base is also `/api/v1`, but endpoint-relative paths and DTOs still need matching.
- **Bearer identity:** protected operations use `get_current_identity_id` or equivalent. It resolves a bearer identity; application/use-case authorization determines role, ownership, and permission for many domain operations.
- **Special authorization:** university writes declare `UNIVERSITY_MANAGE`; verification and safety use cases enforce review/inspection or case permissions; admin operations delegate to role-aware use cases; payment review delegates authorization to its use cases. Do not infer access solely from the presence of a router.
- **Status codes:** the backend specification documents common 401/403/404/409/422/429 cases. Clients must handle these explicitly rather than treating a rejected operation as success.
- **Pagination:** many list routes use `page` (1-based) and `page_size` (default 20, usually maximum 100). Frontend pagination naming and server totals must be adapted.
- **Financial units:** payment/booking amounts use integer kobo in schemas and review responses. Convert only at a typed boundary and test exact values.
- **Private media:** verification evidence and other private media require authorized access; the media stream access flow must be respected.
- **Current known authorization defect:** the three payment routes identified above require correction and regression tests before frontend actions are connected.

## Frontend integration implication

The full inventory identifies backend routes to integrate, not routes already consumed by the frontend. A current frontend call-site inventory and route-by-route gap analysis is in [CAMP_MATCH_COMPLETE_FRONTEND_BACKEND_INTEGRATION_AUDIT.md](CAMP_MATCH_COMPLETE_FRONTEND_BACKEND_INTEGRATION_AUDIT.md).
