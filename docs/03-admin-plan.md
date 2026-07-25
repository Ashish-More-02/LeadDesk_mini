# Admin Side Plan (Protected)

> The admin area at `/admin` — login, lead list, search, and status toggle.
> React + Tailwind, protected by the Bearer-JWT auth (token in localStorage) from the
> backend plan.
> Lives in `frontend/src/components/admin/`.

## 1. Purpose & scoring

The admin is where a real user works the leads. It's part of Task A completeness (40)
and its login is the heart of Task B (Auth = 40). Two things must be true: (1) you
cannot see leads without logging in, and (2) logging in uses a real credential check,
not a hardcoded string.

## 2. Routes

Using `react-router-dom`:

| Path | Component | Guard |
|------|-----------|-------|
| `/admin/login` | `AdminLogin` | public |
| `/admin` | `AdminDashboard` (lead list) | protected → redirect to `/admin/login` if not authed |

Guarding: an `AuthProvider` (React context) calls `GET /api/auth/me` on mount. A
`RequireAuth` wrapper renders the dashboard if authed, else `<Navigate to="/admin/login" />`.
While `me` is in flight, show a loading state (avoid a login-page flash).

## 3. Folder structure

```
frontend/src/components/admin/
├── AdminLogin.jsx        # email + password form → POST /api/auth/login
├── AdminDashboard.jsx    # page: header, search bar, LeadTable, logout
├── LeadTable.jsx         # table of leads
├── LeadRow.jsx           # one lead + StatusToggle
├── StatusToggle.jsx      # New / Contacted / Closed control → PATCH
├── SearchBar.jsx         # search input + status filter
└── auth/
    ├── AuthProvider.jsx  # context: user, login(), logout(), loading
    └── RequireAuth.jsx   # route guard
```

## 4. Login page (`AdminLogin.jsx`)

- Fields: email + password, both required; client-side "required" check only.
- Submit → `login(email, password)` from `AuthProvider` → `POST /api/auth/login`.
- On success: store the returned `token` in localStorage, set `user` in context, and
  navigate to `/admin`.
- On `401`: show a generic "Invalid email or password" (matches server's non-enumerating
  message).
- Disable submit while pending; no double-submit.

### Demo credentials info box (per the approach in the overview)

Render a small, clearly-labeled note **below** the login form:

```
┌─ Demo login ─────────────────────────────┐
│ Email:    admin@leaddesk.test            │
│ Password: <the demo password>            │
│ (For evaluation. Real builds omit this.) │
└──────────────────────────────────────────┘
```

Why this is fine: the auth mechanism behind it is real (hashed password, signed
expiring token, protected routes). The box is just how we hand evaluators the required
"test credentials." See [00-overview §5](./00-overview-and-architecture.md). Keep it a
static, visually distinct panel — ideally driven by a build-time flag so it's trivial
to hide for a real client.

## 5. Dashboard (`AdminDashboard.jsx`)

Layout, top to bottom:
1. **Header**: "Leads" title, logged-in email, **Logout** button (remove token from
   localStorage → clear context → redirect to `/admin/login`; no server call needed).
2. **SearchBar**: text input (name/email) + status filter dropdown (All / New /
   Contacted / Closed).
3. **LeadTable**: columns — Name · Email · Budget · Message (truncated w/ tooltip) ·
   Status · Submitted (date). Newest first.
4. Empty state ("No leads yet") and loading/error states.

### Data fetching
- On mount and whenever search/filter change, call
  `GET /api/leads?q=<q>&status=<status>`.
- **Debounce** the search input (~300ms) so we don't fire per keystroke.
- Server does the actual filtering (see backend plan) — keeps it correct as data grows.

## 6. Status toggle (`StatusToggle.jsx`)

- Shows current status; lets the admin set New / Contacted / Closed (segmented control
  or dropdown).
- On change → `PATCH /api/leads/:id/status { status }`.
- **Optimistic update**: reflect the new status immediately; on failure roll back and
  show a toast. This is the "status change" end of the Loom walkthrough.
- Color-code statuses (e.g. New = blue, Contacted = amber, Closed = gray) for scannability.

## 7. Auth context (`AuthProvider.jsx`)

State: `{ user, token, loading }`. The token is persisted in localStorage under a key
like `leaddesk_token`. Methods:
- `checkSession()` → on mount, if a token exists in localStorage call `GET /api/auth/me`
  to confirm it's still valid; set `user` or clear it. Runs on mount.
- `login(email, password)` → `POST /api/auth/login`; on success save `token` to
  localStorage and `setUser`.
- `logout()` → remove token from localStorage; `setUser(null)`.

All admin API calls go through the shared `api.js`, which reads the token from
localStorage and sends it as `Authorization: Bearer <token>`. On any `401` from a
protected call, clear the token + `user` → guard bounces to login (handles expired
tokens gracefully).

## 8. Security posture (what evaluators will check)

- Hitting `/admin` or the leads API with no/expired/invalid token → blocked
  (redirect / `401`).
- Password never leaves the server in plaintext; the token is a **signed, expiring JWT**
  (not a hardcoded string).
- No credentials or secrets hardcoded in frontend source (the demo box shows the
  **seeded** account's public-by-design demo creds, matching what's in the submission —
  not a bypass).
- Logout removes the token from localStorage so it can't be reused from that browser.
- **Known tradeoff (documented in the README):** localStorage tokens are readable by
  JavaScript, so they're XSS-exposed; we limit the blast radius with a short token
  expiry. An httpOnly cookie would be the more hardened choice for production.

## 9. Admin build checklist

- [ ] `AuthProvider` + `RequireAuth`; `me` check on load with loading state.
- [ ] `/admin/login` form → login → redirect; `401` handling.
- [ ] Demo-credentials info box (flag-controlled).
- [ ] Dashboard header + logout.
- [ ] `GET /api/leads` list, newest first, empty/loading/error states.
- [ ] SearchBar: debounced text + status filter, server-side filtering.
- [ ] StatusToggle: optimistic PATCH with rollback + color coding.
- [ ] Verified: logged-out `/admin` redirects; logged-in flow works end-to-end from a
      fresh/incognito browser.
