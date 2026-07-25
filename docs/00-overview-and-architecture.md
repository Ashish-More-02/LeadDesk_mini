# LeadDesk Mini — Overview & Architecture

> Digital Heroes Internship Task (Role 04 — Full Stack). This doc is the top-level
> plan. Read it first, then the three focused plans:
> - [01-backend-plan.md](./01-backend-plan.md)
> - [02-landing-page-plan.md](./02-landing-page-plan.md)
> - [03-admin-plan.md](./03-admin-plan.md)

## 1. What we are building

A small lead-capture product with two sides:

- **Public side** — a landing page with a lead form (name, email, budget range,
  message) with client-side **and** server-side validation.
- **Admin side** — a protected `/admin` view that lists all leads, with search and
  a status toggle (New / Contacted / Closed). Requires a **real login** (Task B).

The task is split across two graded submissions:

| Task | Scope | Big-ticket criteria |
|------|-------|---------------------|
| **A — Build** | Public form + DB + admin list | End-to-end completeness (40), Data modeling & backend (35), UX & validation (25) |
| **B — Secure & ship** | Real auth + deploy + docs | Auth implementation (40), Deployment reliability (30), Docs & Loom walkthrough (30) |

We build A and B in one coherent codebase (auth included from the start) rather than
bolting auth on later.

## 2. Current state of the repo

```
leadDesk_mini/
├── backend/          # bare Node (CommonJS) — index.js just logs "hello world"
│   ├── index.js
│   └── package.json
├── frontend/         # Vite + React 19 + Tailwind 4 — App.jsx renders "hello world"
│   └── src/
│       ├── App.jsx
│       └── components/
│           ├── admin/      # empty — admin UI goes here
│           └── homepage/   # empty — landing page UI goes here
└── docs/             # these plans
```

So: frontend tooling is chosen (React + Tailwind). Backend is a blank slate — we pick
the framework, ORM, and DB.

## 3. Proposed stack (recommended defaults — confirm before building)

| Layer | Choice | Why |
|-------|--------|-----|
| Frontend | **React 19 + Vite + Tailwind 4** | Already scaffolded. |
| Routing | **react-router-dom** | Need `/` (landing) and `/admin` + `/admin/login`. |
| Backend | **Express** (Node, keep CommonJS to match `backend/`) | Minimal, well-known, fast to ship. |
| DB | **MongoDB Atlas (free M0 tier)** | Document DB, free 512MB cluster, no card. |
| ODM | **Mongoose** | Schema, validation, and models over MongoDB. |
| Auth | **JWT in `Authorization: Bearer` header (token in localStorage) + bcrypt password hash** | See §5 — simple, works cleanly cross-origin. |
| Deploy (API) | **Render free tier** | Node service + env vars. |
| Deploy (web) | **Vercel** (or Netlify) | Static Vite build, instant. |

**Confirmed decisions (from §10):** MongoDB/Mongoose, JWT via Bearer header (localStorage), Render. The
plans are written so the DB only touches the backend data layer — the API contract and
the frontend don't change.

## 4. Data model

Two MongoDB collections. Keep it small and clean — data modeling is 35% of Task A.

### `leads` collection (`Lead` model)
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | generated |
| `name` | String | required, 2–100 chars |
| `email` | String | required, valid email |
| `budgetRange` | String (enum) | one of a fixed set (see below) |
| `message` | String | optional, ≤ 1000 chars |
| `status` | String (enum) | `NEW` \| `CONTACTED` \| `CLOSED`, default `NEW` |
| `createdAt` | Date | via `timestamps: true` |
| `updatedAt` | Date | via `timestamps: true` |

`budgetRange` fixed set (drives the dropdown too): `UNDER_1K`, `ONE_TO_5K`,
`FIVE_TO_20K`, `OVER_20K` (display labels live in the frontend). Enums are enforced in
the Mongoose schema.

### `users` collection (`User` model)
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | |
| `email` | String | unique index, lowercased |
| `passwordHash` | String | bcrypt hash — never store plaintext |
| `role` | String (enum) | `ADMIN` \| `AGENT`, default `AGENT` |
| `createdAt` | Date | via `timestamps: true` |

A single `User` model with a `role` field (rather than a separate `AdminUser`) mirrors
how a real contact-center tool separates **admins** from **agents** — better data
modeling and future-proof, at near-zero cost. For this task we seed exactly **one**
`ADMIN` user from env vars (`ADMIN_EMAIL`, `ADMIN_PASSWORD`) via a seed script. No public
signup — this is an internal tool. The signed JWT carries `{ sub, role }`, so features
can later be gated by role (e.g. only `ADMIN` deletes leads) without a schema change.

## 5. Admin login — the approach (answers your question)

**Your question:** should we just create an admin login and show the credentials on
the login page as an info note?

**Recommendation: Yes — build a *real* login, and *also* show demo credentials in an
info box on the login page.** These are not in conflict:

- **"Real"** = the mechanism is production-grade: password is bcrypt-hashed in the DB,
  login verifies it, a signed **JWT** is issued (and the frontend stores it in
  **localStorage**, sending it as an `Authorization: Bearer <token>` header), and
  `/admin` API routes reject requests without a valid token. This is what "not a
  hardcoded string, sessions/tokens handled properly" (40% of Task B) is testing. We do
  **not** compare `password === "admin123"` anywhere.
- **Showing the credentials** on the login page is a *demo convenience*, not a
  security weakness in the mechanism. The task literally requires us to deliver
  "test credentials" so an evaluator can log in. Surfacing them in a dismissible
  "Demo login" info box is the friendliest way to hand them over.

So the info box is fine **because** the underlying auth is real. If the auth were a
hardcoded string, the info box would be the whole (broken) security model — that's the
version we're avoiding.

Guardrails to keep it honest:
- The seeded demo account is the only account and has no destructive powers beyond
  changing lead statuses.
- We still hash the password, still sign/verify the token, still expire it.
- In the README we note that in a real client build the info box would be removed and
  credentials delivered out-of-band.

**On localStorage:** storing the JWT in localStorage is the simplest option and works
cleanly across the Vercel↔Render origins (no cookie/SameSite/CORS-credentials setup). Its
tradeoff is XSS exposure — a script on the page could read the token — which we mitigate
by keeping the token short-lived (`JWT_EXPIRES_IN`) and not rendering untrusted HTML.
We'll note this tradeoff in the README (an httpOnly cookie would be the more hardened
choice for a production app).

### Auth flow (form submission → status change)

```
[Public visitor]                       [Admin]
  fill lead form                         open /admin ── no token in localStorage ──▶ redirect /admin/login
      │                                     │
  POST /api/leads  (server validates)    POST /api/auth/login {email,password}
      │                                     │  verify bcrypt hash
  201 Created, row stored               200 { token, user } ──▶ store token in localStorage
      │                                     │
  "Thanks" confirmation                 GET /api/leads (Authorization: Bearer) ──▶ list + search
                                            │
                                        PATCH /api/leads/:id/status ──▶ New→Contacted→Closed
```

This is the exact flow to record in the Loom walkthrough for Task B.

## 6. API contract (shared by both plans)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| `POST` | `/api/leads` | public | create a lead (server-side validation) |
| `POST` | `/api/auth/login` | public | verify creds, return `{ token, user }` |
| `GET` | `/api/auth/me` | Bearer | who am I? (validates token on app load) |
| `GET` | `/api/leads?q=&status=` | Bearer | list leads, search + filter |
| `PATCH` | `/api/leads/:id/status` | Bearer | change status |
| `GET` | `/api/health` | public | uptime/deploy check |

There's no `/logout` endpoint — with a stateless Bearer token, logout is just the
frontend deleting the token from localStorage.

## 7. Deployment plan (Task B, b)

1. **DB**: create a MongoDB Atlas M0 cluster → DB user → allow Render's IP (or
   `0.0.0.0/0` for the free tier) → copy the connection string → run the seed script
   to create the admin user.
2. **API**: deploy `backend/` to Render. Env: `MONGODB_URI`, `JWT_SECRET`,
   `JWT_EXPIRES_IN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CORS_ORIGIN`.
3. **Web**: deploy `frontend/` to Vercel. Env: `VITE_API_BASE_URL` = the Render URL.
4. **CORS**: `cors({ origin: CORS_ORIGIN.split(',') })` allowing the Vercel origin. No
   `credentials`/cookie config needed — the token rides in the `Authorization` header.
5. **Verify from a fresh browser / incognito** with no local state: landing page
   loads, form submits, `/admin` redirects to login, login works, lead appears, status
   toggles.

## 8. Live-build requirement (both tasks)

Footer credit line on **every public page**: `Built for Digital Heroes Training Task`,
linked to `https://digitalheroesco.com`. Include live URLs + test credentials in the
submission.

## 9. Build order

1. Backend: Mongoose models + DB connection + seed → Express app → leads + auth endpoints.
2. Frontend: router + API client → landing page + form → admin login → admin list.
3. Harden validation both sides, add footer credit, polish UX.
4. Deploy DB → API → web, verify from incognito.
5. README + Loom.

## 10. Decisions — confirmed

- [x] **DB:** MongoDB Atlas + Mongoose.
- [x] **Auth storage:** JWT in localStorage, sent as an `Authorization: Bearer` header.
- [x] **API host:** Render.

Web host (Vercel) is still the assumed default — change if you prefer Netlify.
