# Account Settings Frontend Implementation

## What already existed

- The authenticated account page is `/profile`, rendered with the shared `AppShell` and
  `ProfileShell`. It already contains role-specific profile forms and account email/verification
  details.
- `AuthUser` includes account email and verification state, but it has no Google-link status or
  linked Google identity fields.
- `PasswordField` and `FormField` provide reusable labeled fields, password visibility controls,
  and accessible field-level validation presentation.
- Sign-up validation in `src/routes/register.tsx` requires passwords to be at least eight
  characters. No password-change validation or password update method existed in the auth provider.
- Google sign-in exists in the login flow, including a mock account selector. It does not represent
  linking a Google identity to an existing Camp Match account. No account link/unlink methods or
  Google-link state existed in the frontend types or auth service.
- The gap analysis records backend account-management operations (`POST /auth/password`,
  `POST /auth/google/link`, `POST /auth/google/unlink`, and `GET /auth/google/config`) as missing
  frontend functionality. The current frontend API auth provider has no methods for these actions.

## What was implemented

- Added a shared **Account security** section to the existing profile page, after the role-specific
  profile and report history content. Existing profile navigation and profile editing remain
  unchanged.
- Added a password-change form with current password, new password, and confirmation fields,
  accessible per-field errors, reusable show/hide controls, a minimum copied from sign-up
  validation, submit/loading presentation, and an operation-error presentation hook for later
  provider integration.
- Added required-field and confirmation matching checks. Valid drafts are cleared after submission;
  the page explicitly says no password change was attempted or saved because no frontend operation
  is connected.
- Added typed Google connection states for linked, not linked, and unavailable. The current route
  presents “Connection status unavailable” because no genuine Google-link information exists in
  `AuthUser` or the auth service.
- Added Link and Unlink UI states for future supplied connection data. The linked state offers an
  unlink confirmation step. Confirming only displays that no account changes were made. The
  not-linked state explains that no OAuth flow was started. No account mutation or OAuth flow is
  performed.
- Linked account email is rendered only if a future authorized source supplies it; the current UI
  does not infer a Google identity from the Camp Match email.

## Files created or modified

- `src/features/profile/components/account-security-settings.tsx`
- `src/features/profile/components/change-password-form.tsx`
- `src/features/profile/components/google-account-linking.tsx`
- `src/features/profile/domain/account-security.ts`
- `src/features/profile/domain/account-security.test.ts`
- `src/features/profile/components/profile-shell.tsx`

## Backend dependencies and limitations

- The password-change form does not call an API or change the current session. A confirmed request
  and response contract, provider method, and server-side validation/error semantics are needed
  before enabling actual password updates.
- Google connection status cannot currently be determined from the frontend account model. A real
  link state/config source and link/unlink contracts are required before enabling those operations.
- Google sign-in and the existing mock Google accounts are not reused as account-linking data.
- Frontend validation and UI state do not provide authentication security; backend authorization
  and identity checks remain authoritative.
- No dependencies, API calls, endpoints, or application mock account data were added.

## Tests and verification

- Focused profile/auth tests: `npm exec vitest -- run src/features/profile src/features/auth` —
  **7 test files, 26 tests passed**.
- Targeted ESLint on all changed TypeScript files — **passed**.
- Production build: `npm run build` — **passed**.
- Browser verification on `/profile` confirmed required-field errors, the existing eight-character
  minimum, mismatch validation, password visibility toggles, clearing a valid draft, and an explicit
  no-change message. At 390px, the page had no horizontal overflow.
- Browser checks of temporary, in-memory linked and not-linked component states confirmed the
  unlink confirmation, unchanged linked state after acknowledgement, no-op link feedback, and no
  `/api/v1` requests. These test-only states and identifiers were not saved in application files.
- The temporary browser sign-in session used for the authenticated page check was removed after
  verification.
- The profile page displayed the unavailable Google status and disabled Link control by default.
  No browser console errors were observed during the focused account-settings interactions.

## Outstanding issues

- Password changes and Google linking/unlinking remain UI-only until their backend contracts and
  authorized account data are integrated.
- The current account data cannot distinguish a password-capable account from a Google-only account;
  product/backend confirmation is needed if those account types require different guidance.
