# LeadDesk Mini

A small lead-capture application with two sides:

- **Public** — a landing page with a lead form (name, email, budget range, message),
  validated on the client for UX and on the server for real.
- **Admin** — a protected view listing every lead, with search, a status filter, and a
  status toggle (New → Contacted → Closed). Behind a real login: bcrypt-hashed password,
  signed JWT, expiring token.

Built for the Digital Heroes internship task (Role 04 — Full Stack).

## Stack

| Layer | Choice |
|---|---|
| Frontend | React 19 + Vite + Tailwind 4 |
| Backend | Express 5 (Node, CommonJS) |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Auth | JWT in an `Authorization: Bearer` header + bcrypt password hashing |
| Deploy | API → Render, web → Vercel |

## Project structure

```
leadDesk_mini/
├── backend/          # Express API — see backend section below
├── frontend/         # Vite + React app
└── docs/             # planning documents (read these first)
    ├── 00-overview-and-architecture.md   # top-level plan, data model, API contract
    ├── 01-backend-plan.md                # backend design, endpoints, auth mechanism
    ├── 02-landing-page-plan.md           # public page + lead form
    └── 03-admin-plan.md                  # admin login + lead table
```

## Current status

- **Backend — done.** All endpoints built, protected, and smoke-tested.
- **Frontend — scaffolded only.** Vite + React + Tailwind are set up; the UI in
  `src/App.jsx` is still a placeholder. Routing, the landing page, and the admin view
  are the next piece of work (see `docs/02-*` and `docs/03-*`).

## Getting started

Requires Node 18+ and a MongoDB Atlas connection string.

### Backend

```bash
cd backend
npm install
cp .env.example .env      # then fill in MONGODB_URI, JWT_SECRET, ADMIN_PASSWORD
npm run seed              # creates the single admin user from ADMIN_EMAIL/ADMIN_PASSWORD
npm run dev               # http://localhost:3000
```

Check it's alive: `curl localhost:3000/api/health` → `{"ok":true}`

### Frontend

```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```

The backend's `CORS_ORIGIN` defaults to `http://localhost:5173`, so the two talk to each
other out of the box in development.

## Environment variables

All backend config lives in `backend/.env` (gitignored — `backend/.env.example` is the
committed template).

| Variable | Purpose |
|---|---|
| `PORT` | API port (default `3000`) |
| `MONGODB_URI` | Atlas connection string, including the database name |
| `JWT_SECRET` | Signing secret for tokens — use a long random string |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `24h` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Read by the seed script to create the one admin account |
| `CORS_ORIGIN` | Comma-separated list of browser origins allowed to call the API |

## API

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/leads` | public | create a lead |
| `POST` | `/api/auth/login` | public | verify credentials, return `{ token, user }` |
| `GET` | `/api/auth/me` | Bearer | validate a stored token on app load |
| `GET` | `/api/leads?q=&status=` | Bearer | list leads, with search and status filter |
| `PATCH` | `/api/leads/:id/status` | Bearer | change a lead's status |
| `GET` | `/api/health` | public | uptime / deploy check |

There is no logout endpoint — with a stateless token, logging out is the frontend
deleting it from localStorage.

Responses use two error shapes:

- `{ errors: { field: message } }` — validation failures, for rendering inline under
  each form input.
- `{ error: "message" }` — everything else (401, 403, 404, 413, 500), for a banner.

Full endpoint detail, including status codes and the search behaviour, is in
[docs/01-backend-plan.md](docs/01-backend-plan.md).

## Auth notes

The login is real, not a hardcoded string comparison: the password is bcrypt-hashed in
the database, login verifies it with `bcrypt.compare`, and a signed JWT with an expiry is
issued. Protected routes reject any request without a valid token. Wrong email and wrong
password return the same generic `401`, so the API can't be used to discover which
emails have accounts.

The token is stored in localStorage on the frontend. That's the simplest option and
works cleanly across the two deployment origins without cookie/SameSite configuration;
the tradeoff is XSS exposure, mitigated by keeping the token short-lived. An httpOnly
cookie would be the more hardened choice for a production app.

Demo credentials are shown in an info box on the login page so the app can be tested.
In a real client build that box would be removed and the credentials handed over
out-of-band.

---