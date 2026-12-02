▼
Hooks / Services
│
▼
API Client
│
▼
FastAPI REST API
│
▼
Backend Domain Layer

The frontend remains independent of internal backend implementation
details, allowing frontend and backend development to proceed in
parallel.

---

# Quality Standard

Camp Match should feel like a real production product, not an
AI-generated template.

Priorities:

text
Excellent UX >
Reusable architecture >
Responsive design >
API-ready data architecture >
Trust and clarity >
Feature count
`

The objective is not simply to create more screens.

The objective is to create a **coherent, trustworthy, maintainable
student-housing platform**.

---

# Core Product Principle

> Student --- Find a home.\
> Property Owner --- Own, list, verify, and manage a property.\
> House Scout --- Represent and manage authorized properties.

**One platform. Three distinct roles. One consistent Camp Match
experience.**

---

## Project Status

Camp Match is actively under development with a strong emphasis on:

- Product quality
- UI consistency
- Maintainable architecture
- API readiness
- Responsive design
- Accessibility
- Trust and safety

## Google sign-in

Google sign-in defaults to a frontend-only simulation. Set
`VITE_GOOGLE_AUTH_MODE=mock` (the default) to choose one of the sample profiles;
the app does not read browser Google accounts or request Google credentials.
For Google Identity Services, set `VITE_GOOGLE_AUTH_MODE=google`, configure the
public `VITE_GOOGLE_CLIENT_ID`, and set `VITE_USE_MOCK_DATA=false`. The API
provider is prepared for `POST /api/v1/auth/google` to verify a submitted Google
credential and return the standard authentication `Session` response. Never
put a Google client secret in a `VITE_` variable.
