# Admin Side Plan (Protected)

> The admin area at `/admin` — login, lead list, search, and status toggle.
> React + Tailwind 4, protected by the Bearer-JWT auth (token in localStorage) from the
> backend plan.
> Lives in `frontend/src/components/admin/`.
>
> **Status: built.** This doc has been updated to match what shipped — the deltas from
> the original draft are called out inline.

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
| `*` | — | redirect to `/` |

Guarding: `AuthProvider` (React context) calls `GET /api/auth/me` on mount **only if a
token exists in localStorage** — no pointless request for a first-time visitor. A
`RequireAuth` wrapper renders the dashboard if authed, else
`<Navigate to="/admin/login" replace state={{ from }} />`. While `me` is in flight it
renders "Checking your session…" so a logged-in user never sees the login page flash on
refresh. After a successful login the user is sent back to `state.from`, defaulting to
`/admin`.

`AuthProvider` wraps the **whole** app (inside `BrowserRouter`), not just the admin
routes — it costs nothing on the landing page and keeps the tree simple.

## 3. Folder structure

```
frontend/src/components/admin/
├── AdminLogin.jsx        # email + password form → POST /api/auth/login
├── AdminDashboard.jsx    # page: header, search bar, LeadTable, logout, toast
├── LeadTable.jsx         # table + loading / error / empty states
├── LeadRow.jsx           # one lead + StatusToggle
├── StatusToggle.jsx      # New / Contacted / Closed segmented control → PATCH
├── SearchBar.jsx         # search input + status filter
└── auth/
    ├── authContext.js    # createContext (own file — see below)
    ├── AuthProvider.jsx  # context: user, loading, login(), logout()
    ├── useAuth.js        # the consuming hook
    └── RequireAuth.jsx   # route guard
```

> **Delta from draft:** the context and the `useAuth` hook live in their own files rather
> than inside `AuthProvider.jsx`. A `.jsx` file that exports both a component and a
> non-component breaks React Fast Refresh (and trips `eslint-plugin-react-refresh`).

## 4. Login page (`AdminLogin.jsx`)

- Fields: email + password, both required; client-side "required" check only (the server
  does the real check).
- Submit → `login(email, password)` from `AuthProvider` → `POST /api/auth/login`.
- On success: store the returned `token` in localStorage, set `user` in context, and
  navigate to `/admin` (or back to wherever the guard intercepted them).
- On `401`: show the server's generic "Invalid credentials" as-is — it's deliberately the
  same for unknown-email and wrong-password, so the UI must not guess which it was. The
  password field is cleared, the email is kept.
- Submit disabled while pending; an early return blocks double-submit.
- Already-authenticated visitors are redirected straight to `/admin`.

### Demo credentials info box

Rendered below the login form as a distinct panel, showing the email, the password, and
a **Fill demo credentials** button that populates both fields.

**Driven entirely by build-time env vars — no credential appears in source:**

```
VITE_SHOW_DEMO_CREDENTIALS=true      # set to "false" to hide the panel
VITE_DEMO_EMAIL=admin@email.com      # must match backend ADMIN_EMAIL
VITE_DEMO_PASSWORD=…                 # must match backend ADMIN_PASSWORD
```

The panel only renders when the flag is on **and** both values are present, so a
production build hides it by changing one variable.

Why this is fine: the auth mechanism behind it is real (bcrypt-hashed password, signed
expiring token, protected routes). The box is just how we hand evaluators the required
"test credentials." See [00-overview §5](./00-overview-and-architecture.md).

## 5. Dashboard (`AdminDashboard.jsx`)

Layout, top to bottom:
1. **Header**: "Leads" title, signed-in email + role, a "View site" link back to `/`, and
   **Log out** (removes the token from localStorage → clears context → the guard bounces
   to `/admin/login`; no server call, since the token is stateless).
2. **SearchBar**: text input (name/email) + status filter dropdown (All / New /
   Contacted / Closed).
3. **Result count** ("12 leads matching") and a transient toast for status updates.
4. **LeadTable**: columns — Name · Email · Budget · Message (2-line clamp, full text in a
   `title` tooltip) · Status · Submitted. Newest first, from the server.

States: loading, error (with a **Try again** button), and two distinct empty states —
"No leads yet" vs "No leads match your search" — because those are different problems.

### Data fetching
- On mount and whenever search/filter change, call `GET /api/leads?q=<q>&status=<status>`.
- **Debounced** search input (300ms) so we don't fire per keystroke.
- A monotonic request-id ref guards against races: a slow earlier response can't
  overwrite the results of a later one.
- The status filter sends **no `status` param at all** when set to "All" — the backend
  400s on an unrecognised status value, so an empty string must never be sent.
- Server does the actual filtering (see backend plan) — keeps it correct as data grows.

## 6. Status toggle (`StatusToggle.jsx`)

- Segmented control showing New / Contacted / Closed; the active one is disabled (no
  pointless PATCH of the status it already has).
- On change → `PATCH /api/leads/:id/status { status }`.
- **Optimistic update**: the new status renders immediately; on failure the previous
  list is restored and an error toast appears. On success the row is replaced with the
  server's returned `lead` — the server's copy wins over our guess.
- If a status filter is active and the lead no longer matches it, the row is dropped from
  the list, so the view stays consistent with the filter.
- Colour-coded (New = blue, Contacted = amber, Closed = gray) for scannability.

## 7. Auth context (`AuthProvider.jsx`)

State: `{ user, loading }`. The token lives in localStorage under `leaddesk_token` and is
read by `lib/api.js` on demand rather than mirrored into React state — one source of
truth. Methods:

- **session check** → on mount, if a token exists call `GET /api/auth/me` to confirm it's
  still valid; set `user` or clear it. `loading` starts `true` and flips when this
  settles.
- **`login(email, password)`** → `POST /api/auth/login`; on success save `token` and
  `setUser`. Returns `{ ok, error }` so the login page can render the failure.
- **`logout()`** → remove the token, `setUser(null)`.

All admin API calls go through `lib/api.js`, which attaches
`Authorization: Bearer <token>` to calls marked `auth: true`. `AuthProvider` registers
itself via `setUnauthorizedHandler(logout)`, so **any** `401` from a protected call —
typically an expired token mid-session — clears the session and the guard bounces to
login. No component has to handle expiry itself.

> **Delta from draft:** the draft listed `token` in context state. It isn't — keeping the
> token only in localStorage avoids the two copies drifting apart.

## 8. Security posture (what evaluators will check)

- Hitting `/admin` with no/expired/invalid token → redirected to login; hitting the leads
  API directly → `401`.
- Password never leaves the server in plaintext; the token is a **signed, expiring JWT**
  (not a hardcoded string). The frontend never sees a password hash.
- No credentials hardcoded in frontend source — the demo panel reads build-time env vars,
  and shows the **seeded** account's demo creds (matching the submission), not a bypass.
- Logout removes the token from localStorage so it can't be reused from that browser.
- **Known tradeoff (documented in the README):** localStorage tokens are readable by
  JavaScript, so they're XSS-exposed; we limit the blast radius with a short token
  expiry. An httpOnly cookie would be the more hardened choice for production.

## 9. Admin build checklist

- [x] `AuthProvider` + `RequireAuth`; `me` check on load with loading state.
- [x] `/admin/login` form → login → redirect; `401` handling.
- [x] Demo-credentials info box (env-flag controlled).
- [x] Dashboard header + logout.
- [x] `GET /api/leads` list, newest first, empty/loading/error states.
- [x] SearchBar: debounced text + status filter, server-side filtering.
- [x] StatusToggle: optimistic PATCH with rollback + colour coding.
- [x] Global 401 handling for expired tokens.
- [ ] Verified: logged-out `/admin` redirects; logged-in flow works end-to-end from a
      fresh/incognito browser.

## 10. Deployment note

`/admin` and `/admin/login` are client-side routes. A static host will 404 on a hard
refresh of those URLs unless every path is rewritten to `index.html` — on Vercel, add a
`vercel.json` with a catch-all rewrite before deploying.
