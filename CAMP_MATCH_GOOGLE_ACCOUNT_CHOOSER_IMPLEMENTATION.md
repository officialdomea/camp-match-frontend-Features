# Google Account Chooser — Frontend-Only Implementation

## What it does

The login and registration pages share one Google Identity Services OAuth token
flow. Clicking **Continue with Google** or **Sign up with Google** requests the
`openid email profile` scopes with `prompt: "select_account"`, so Google presents
its account chooser. Popup loading, cancellation, blocked popups, provider
errors, and repeated clicks are handled without changing email/password flows.

The GIS token callback returns an opaque OAuth access token, not a JWT ID token.
The frontend keeps that token in memory and requests the selected account's
basic profile from Google's OpenID Connect userinfo endpoint. It validates the
response fields before creating a browser-only preview session. It does not
decode the opaque access token, send it to Camp Match, or store it.

The selected name, email, Google subject, email-verification claim, and optional
HTTPS profile image populate the existing frontend auth state. The preview
session uses the existing mock authentication provider and browser storage, so
the user can continue through the existing frontend experience. This is not a
Camp Match backend registration, verified Camp Match session, or persistent
server-side login. The Google `email_verified` claim is only used for frontend
preview routing and does not mean Camp Match verified the account.

## Configuration

1. Copy `.env.example` to `.env.local` in the frontend repository root.
2. Set `VITE_GOOGLE_CLIENT_ID` to the public OAuth 2.0 Web client ID from Google
   Cloud Console.
3. Add each local/deployed frontend origin to the OAuth client's authorized
   JavaScript origins.
4. Restart the Vite development server after changing the environment file.

The ID is public browser configuration. Do not put a Google client secret in a
`VITE_` variable or commit `.env.local`. If the ID is missing, the Google
button remains visible; clicking it shows a clear configuration message. The
email/password forms remain available.

## Files changed

- `src/features/auth/components/google-auth-button.tsx` — shared GIS token
  chooser, loading/cancellation/error states, and duplicate-flow protection.
- `src/features/auth/services/google-identity-services.ts` — GIS token-client
  setup with the required `select_account` prompt and script loading.
- `src/features/auth/components/google-sign-in-button.tsx` — shared control
  used by login and registration.
- `src/features/auth/services/google-auth.service.ts` — fetches and validates
  basic profile data from Google's userinfo endpoint, then creates only a local
  preview session.
- `src/features/auth/services/auth.mock-provider.ts` — creates browser-only
  sessions from genuine selected-account profile data.
- `src/features/auth/types/google-auth.ts` — typed Google profile shape.
- `src/routes/login.tsx` and `src/routes/register.tsx` — connect both pages to
  the shared flow while retaining email/password forms.
- `src/routes/select-role.tsx` — displays the selected Google profile and
  clearly labels the experience as frontend-only.
- `src/features/auth/services/auth.provider.ts`,
  `src/features/auth/services/auth.service.ts`,
  `src/features/auth/services/auth.api-provider.ts`, and `src/lib/env.ts` —
  remove the obsolete Google backend/mock-mode path so this flow cannot call a
  Camp Match Google endpoint.
- Removed the fabricated chooser and sample-account code:
  `google-account-selector.tsx`, `google-account-card.tsx`, and
  `auth.config.ts`.
- Added focused tests for the GIS prompt, Google profile parsing, and local
  preview-session behavior; removed the old test for the obsolete Google
  backend request.
- `.env.example` and `README.md` — configuration and behavior documentation.

## Data and backend boundaries

- Google's GIS library and Google's OpenID Connect userinfo endpoint are the
  only Google resources used.
- No request is made to a Camp Match/FastAPI endpoint by this Google flow.
- Google access tokens are not logged or persisted. The local preview session
  stores only profile fields in the existing frontend session state.
- No Google identity data is written to PostgreSQL, and no backend session,
  registration, account linking, or authorization-code exchange is created.
- Email/password login and registration continue to use their existing auth
  service paths.
- `VITE_USE_MOCK_DATA` should remain enabled for the frontend-only auth
  experience. Switching the broader application to API mode is outside this
  preview flow.

## Verification and limitations

- `npx vitest run src/features/auth` — passed: 5 test files, 16 tests.
- Focused ESLint on changed auth components, services, and routes — passed.
- `npm run build` — passed.
- Browser smoke check on `/login` and `/register` confirmed both Google buttons
  remain visible with no client ID, clicking them shows the configuration
  message, and the email/password forms remain available. At 390 px, the
  registration button remained visible and responsive.
- The browser smoke check found no Google GIS script or Camp Match API request
  while the client ID is missing. Unit tests confirm profile retrieval uses
  Google's userinfo endpoint and creates only a local preview session.
- `npx tsc --noEmit` continues to report existing `exactOptionalPropertyTypes`
  errors in admin Issues/Safety files; no errors point to the changed auth
  files.
- A real Google chooser cannot be verified until a valid `VITE_GOOGLE_CLIENT_ID`
  and authorized app origin are configured. No credentials are fabricated.
- The frontend access token and profile are not proof of Camp Match backend
  authentication. Future backend integration requires an agreed, secure
  authentication contract and explicit server-side verification.
