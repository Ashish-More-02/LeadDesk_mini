# Backend Plan

> Complete backend setup: framework, database, data layer, validation, auth, and
> endpoints. Stack per [00-overview-and-architecture.md](./00-overview-and-architecture.md):
> **Express + Mongoose + MongoDB Atlas**, CommonJS to match the existing `backend/`.

## 1. Folder structure (as built)

The original draft of this plan proposed a `src/` root with dotted filenames
(`leads.routes.js`). The backend was instead built **flat at `backend/`** with
PascalCase filenames — same modules, same separation of concerns, one less nesting
level. This section reflects what is actually on disk.

```
backend/
├── index.js                       # env, cors, json, routes, error handler, connect → listen
├── config/
│   └── dbConfig.js                # mongoose.connect() helper
├── models/
│   ├── Lead.js                    # Lead schema/model + LEAD_STATUS / BUDGET_RANGES
│   └── User.js                    # User schema/model (email, password, role)
├── middleware/
│   ├── commonMiddleware.js        # checkJWTtoken (Bearer JWT) + requireRole
│   └── errorHandler.js            # notFound + central error → JSON
├── routes/
│   ├── LeadRoutes.js
│   └── AuthRoutes.js
├── controllers/
│   ├── LeadController.js
│   └── AuthController.js
├── utils/
│   ├── validatoin.js              # validateLead / validateStatus / escapeRegex
│   └── seed.js                    # seeds one admin user from env
├── .env.example                   # committed
├── .env                           # gitignored
└── package.json
```

There is no separate `config.js` env module — the handful of env vars are read from
`process.env` at their point of use, after `require("dotenv").config()` in `index.js`
and `utils/seed.js`. There is no separate `app.js`/`server.js` split either; `index.js`
does both, which is proportionate at this size.

## 2. Dependencies

```
express mongoose cors bcryptjs jsonwebtoken dotenv
```

**Not used** (the draft plan listed these as optional/dev — the build deliberately
skipped them):

| Package | Why it was skipped |
|---|---|
| `helmet` | Security headers are nice-to-have for a JSON-only API with no cookies and no browser-rendered HTML. Skipped to keep the dependency list to what the app actually needs. |
| `express-rate-limit` | Login brute-force throttling is a real hardening step, but out of scope for this task. Noted in §9 as a known gap rather than silently omitted. |
| `nodemon` | Replaced by Node's built-in `node --watch`, so there is no dev dependency at all. |

`package.json` scripts:
```json
{
  "scripts": {
    "start": "node index.js",
    "dev": "node --watch index.js",
    "seed": "node utils/seed.js"
  }
}
```

No migration step — Mongoose creates collections on first write and enforces the schema
in the app layer. Run `npm run seed` once after the DB is reachable (and again on deploy
if needed — it's idempotent).

## 3. Environment variables (`.env.example`)

```
PORT=3000
MONGODB_USERNAME=                    # informational; the URI below is what's used
MONGODB_PASSWORD=
MONGODB_URI=mongodb+srv://...        # Atlas connection string (incl. db name)
JWT_SECRET=<long random string>
JWT_EXPIRES_IN=24h
ADMIN_EMAIL=admin@email.com
ADMIN_PASSWORD=<demo password>
CORS_ORIGIN=http://localhost:5173    # comma-separated; prod = Vercel URL
```

`.env.example` is committed with these keys blank; `.env` is gitignored.

Rather than a config module that validates every var up front, `index.js` fails loud in
a different way: it `await`s the Mongo connection **before** `app.listen`, and
`process.exit(1)`s if it fails — so a missing/wrong `MONGODB_URI` never produces a
half-started server. `PORT` and `CORS_ORIGIN` fall back to `3000` / `http://localhost:5173`.

## 4. Mongoose models

### `models/Lead.js`
```js
const LEAD_STATUS = ['NEW', 'CONTACTED', 'CLOSED'];
const BUDGET_RANGES = ['UNDER_1K', 'ONE_TO_5K', 'FIVE_TO_20K', 'OVER_20K'];

const leadSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  email:       { type: String, required: true, trim: true, lowercase: true },
  budgetRange: { type: String, required: true, enum: BUDGET_RANGES },
  message:     { type: String, trim: true, maxlength: 1000, default: '' },
  status:      { type: String, enum: LEAD_STATUS, default: 'NEW', index: true },
}, { timestamps: true });          // adds createdAt / updatedAt
```
Export the model plus the `LEAD_STATUS` / `BUDGET_RANGES` constants so the validation
layer and controllers share one source of truth.

`name` is `minlength: 3` (not the 2 originally drafted) — `utils/validatoin.js` mirrors
that exactly, so the two layers can't disagree and produce a 500 where a 400 belongs.

### `models/User.js`
```js
const USER_ROLES = ['ADMIN', 'USER', 'AGENT'];

const userSchema = new mongoose.Schema({
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },   // always a bcrypt hash, never plaintext
  role:     { type: String, enum: USER_ROLES, default: 'AGENT' },
}, { timestamps: true });
```
The field is named `password` rather than the drafted `passwordHash`; it only ever holds
a bcrypt hash. One `User` model with a `role` field (instead of a separate `AdminUser`)
matches the real admin-vs-agent split and lets us gate features by role later — for now
we seed a single `ADMIN`.

DB connection (`config/dbConfig.js`): `mongoose.connect(process.env.MONGODB_URI)` with a
clear log on success/failure; `index.js` awaits it **before** `app.listen`.

## 5. Seed the admin user (`utils/seed.js`)

- Connect to Mongo.
- Read `ADMIN_EMAIL` / `ADMIN_PASSWORD` — bail out with a message if either is missing.
- `bcrypt.hash(password, 10)`.
- `User.findOne({ email })` → create with `role: 'ADMIN'` if absent, otherwise log
  "user already exists" and skip.
- **Never** store or log the plaintext password; close the connection and exit.

Note this is **create-or-skip**, not upsert: re-running is safe, but changing
`ADMIN_PASSWORD` in `.env` will **not** update an account that already exists. To rotate
the demo password, delete the user in Atlas and re-run `npm run seed`.

## 6. Validation (`utils/validatoin.js`)

Mongoose enforces the schema at the DB layer, but we **also** validate the request up
front with a **small hand-written function** (no validation library) so we return clean,
field-keyed errors — better UX than raw Mongoose errors, and one less dependency. The
same rules are mirrored in the frontend for client-side UX.

```js
// enums imported from models/Lead.js — one source of truth, no drift
const { BUDGET_RANGES, LEAD_STATUS } = require('../models/Lead');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns { valid, data, errors } — errors is a { field: message } map.
function validateLead(body = {}) {
  const errors = {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const budgetRange = body.budgetRange;
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 3 || name.length > 100) errors.name = 'Name must be 3–100 characters';
  if (!EMAIL_RE.test(email) || email.length > 200) errors.email = 'Enter a valid email';
  if (!BUDGET_RANGES.includes(budgetRange)) errors.budgetRange = 'Select a budget range';
  if (message.length > 1000) errors.message = 'Message must be ≤ 1000 characters';

  return {
    valid: Object.keys(errors).length === 0,
    data: { name, email: email.toLowerCase(), budgetRange, message },  // normalized
    errors,
  };
}
```

The controller calls it, and on `!valid` responds `400 { errors }` — a field-keyed map
the form can render directly (e.g. `{ errors: { email: "Enter a valid email" } }`).
Server validation is authoritative — never trust the client.

The same module exports two more helpers:

- **`validateStatus(body)`** — same `{ valid, data, errors }` shape, checks
  `status ∈ LEAD_STATUS`. Used by both `PATCH /api/leads/:id/status` (on the body) and
  `GET /api/leads` (on the `?status=` query, so an unknown value 400s instead of quietly
  returning an empty list that looks like a bug).
- **`escapeRegex(value)`** — escapes regex metacharacters in the `?q=` search term before
  it is interpolated into a `RegExp`. Without it, a query like `a(` throws and `.`
  matches every lead.

## 7. Auth mechanism (the "handled properly" part)

Stateless JWT sent in the `Authorization: Bearer <token>` header. The frontend stores
the token in localStorage (see [00-overview §5](./00-overview-and-architecture.md#5-admin-login--the-approach-answers-your-question)
for the tradeoff). No cookies, no server-side session store.

- **Login** (`POST /api/auth/login`): look up `User` by email → `bcrypt.compare`
  → on success sign a JWT and return it in the JSON body:
  ```js
  const token = jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '2h' },
  );
  res.json({ message: 'signin successful!', token, user: { id, email, role } });
  ```
  Never return the hash. Use a generic "Invalid credentials" `401` for both
  wrong-email and wrong-password (no user enumeration).
- **`checkJWTtoken` middleware** (`middleware/commonMiddleware.js` — this is the
  `requireAuth` of the draft): read the `Authorization` header → require the `Bearer`
  scheme → `jwt.verify(token, JWT_SECRET)` → attach `req.user = { id: payload.sub,
  role: payload.role }` → else `401`. Applied to `GET /api/auth/me`, `GET /api/leads`,
  and `PATCH /api/leads/:id/status`. An expired token and a tampered signature both land
  in the same `catch` and return the same `401 { error: "invalid or expired token" }`.
- **`requireRole(...roles)`**: built and exported alongside it, returns `403` when
  `req.user.role` isn't in the list. **Not applied to any route yet** — both admin
  endpoints are open to `ADMIN` and `AGENT`. It's there because the role already travels
  in the token, so gating (e.g. admin-only delete) later costs one line.
- **`GET /api/auth/me`**: runs `checkJWTtoken`, then re-reads the user from the DB and
  returns `{ user }`. The frontend calls it on app load to confirm a stored token is
  still valid before showing `/admin`. Reading fresh (rather than trusting the token's
  claims) means a deleted or re-roled account can't coast on an old token.
- **Logout**: no endpoint — the frontend just removes the token from localStorage.
  (Stateless tokens can't be server-revoked; short expiry limits the window.)

**CORS:** frontend (Vercel) and API (Render) are different origins, so allow the Vercel
origin: `cors({ origin: CORS_ORIGIN.split(',') })`. No `credentials: true` and no cookie
config needed — the token travels in the `Authorization` header, which CORS permits once
the origin is allowed.

## 8. Endpoints (as built — this is the contract the frontend codes against)

| Method / Path | Auth | Body / Query | Success | Errors |
|---|---|---|---|---|
| `POST /api/leads` | — | lead fields | `201 { message, lead }` | `400 { errors }` |
| `POST /api/auth/login` | — | `{email,password}` | `200 { message, token, user }` | `400` missing field, `401 { error }` invalid |
| `GET /api/auth/me` | Bearer | — | `200 { user }` | `401` |
| `GET /api/leads` | Bearer | `?q=&status=` | `200 { leads, count }` | `400 { errors }` bad status, `401` |
| `PATCH /api/leads/:id/status` | Bearer | `{status}` | `200 { message, lead }` | `400/401/404` |
| `GET /api/health` | — | — | `200 { ok:true }` | — |

Two error shapes, and the difference is deliberate:

- **`{ errors: { field: message } }`** — validation failures. A field-keyed map the form
  renders inline under each input.
- **`{ error: "message" }`** — everything else (401, 403, 404, 409, 413, 500). A single
  string to show as a banner/toast.

`user` is always `{ id, email, role }`. `lead` is the full Mongoose document, including
`_id`, `status`, `createdAt`, `updatedAt`.

**Search (`GET /api/leads`)**: `q` builds a case-insensitive regex matched against
`name` OR `email` via `$or` (metacharacters escaped first); `status` adds an equality
filter when present, and 400s if it isn't a known status. `.sort({ createdAt: -1 })` —
newest first. Both params are optional; no params returns every lead.

**Status update**: validates `status ∈ LEAD_STATUS`, returns the updated document
(`{ new: true, runValidators: true }`), `404` if the id doesn't exist, `400` if the id
isn't a valid ObjectId.

## 9. Cross-cutting concerns

- **Central error handler** (`middleware/errorHandler.js`): Express 5 forwards rejected
  promises from async handlers automatically, so controllers just `throw`. The handler
  logs the real error server-side and maps it to JSON: Mongoose `ValidationError` →
  `400 { errors }` (same field-keyed shape as `validateLead`), `CastError` → `400
  invalid id`, duplicate key → `409`, malformed JSON body → `400`, oversized body →
  `413`, anything else → `500` with a generic message. **No stack traces in responses**;
  a `detail` field is added only when `NODE_ENV !== 'production'`.
- **`notFound`**: unknown paths get JSON `404` instead of Express' default HTML page, so
  the frontend's `res.json()` never blows up on an HTML body.
- **Security middleware**: `cors({ origin: CORS_ORIGIN.split(',') })` and
  `express.json({ limit: '100kb' })`.
  **Known gaps, deliberately out of scope:** no `helmet` (security headers) and no rate
  limit on `/api/auth/login`, so login is not brute-force throttled. Both are one
  `app.use` away if this were going further than a demo.
- **Single Mongoose connection** (`config/dbConfig.js`), established once at startup and
  reused — no reconnect per request.

## 10. Backend build checklist

- [x] Deps, scripts, folder structure above.
- [x] Mongoose connection (`config/dbConfig.js`) + `Lead` / `User` models.
- [x] Seed script → one `ADMIN` user (`npm run seed`).
- [x] Express app: cors + json + health route + notFound + error handler.
- [x] `POST /api/leads` + `validateLead` server-side validation.
- [x] Auth: login (returns `{ token, user }`) / me + `checkJWTtoken` (Bearer).
- [x] `GET /api/leads` (search + filter) + `PATCH .../status`, both protected.
- [x] `.env.example` committed; `.env` gitignored.
- [x] Automated smoke test: routing, auth middleware (missing/malformed/expired/
      wrong-secret tokens), role guard, validators, CORS, error mapping — all passing.
- [ ] Manual test with curl/Postman against live Atlas: happy path + each error path.

### Quick manual verification

```bash
cd backend && npm run seed && npm run dev     # PORT=3000

curl localhost:3000/api/health
curl -X POST localhost:3000/api/leads -H 'Content-Type: application/json' \
  -d '{"name":"Ashish More","email":"a@b.co","budgetRange":"FIVE_TO_20K","message":"hi"}'
curl -X POST localhost:3000/api/leads -H 'Content-Type: application/json' -d '{}'   # 400 { errors }

TOKEN=$(curl -s -X POST localhost:3000/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@email.com","password":"admin@123"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')

curl localhost:3000/api/leads                                   # 401
curl localhost:3000/api/auth/me      -H "Authorization: Bearer $TOKEN"
curl "localhost:3000/api/leads?q=ashish&status=NEW" -H "Authorization: Bearer $TOKEN"
curl -X PATCH localhost:3000/api/leads/<id>/status -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"status":"CONTACTED"}'
```
