# Landing Page Plan (Public side)

> The public lead-capture page at `/`. React + Tailwind 4. Uses `POST /api/leads`.
> Lives in `frontend/src/components/homepage/`.
>
> **Status: built.** This doc has been updated to match what shipped — the deltas from
> the original draft are called out inline.

## 1. Purpose & scoring

This is the public face and the top of the funnel. Task A scores UX & validation (25)
and it's part of end-to-end completeness (40). Goal: a clean, trustworthy one-screen
landing page where submitting the form reliably stores a lead and gives clear feedback.

## 2. Page structure

A single scrollable page, mobile-first, composed of small components:

```
frontend/src/components/homepage/
├── Landing.jsx          # page shell: sections in order
├── Header.jsx           # fixed nav; border + blur fade in on scroll
├── Logo.jsx             # gradient mark + wordmark, shared with the footer
├── Hero.jsx             # badge, headline, subcopy, dual CTA, stat row
├── BackgroundFX.jsx     # decorative CSS grid + colour glows behind the hero
├── DashboardPreview.jsx # rendered mock of the admin leads table (hero visual)
├── LeadForm.jsx         # the form (the important part)
├── FormField.jsx        # reusable labeled input/select/textarea + error slot
├── Benefits.jsx         # "How it works" — 3 numbered steps
├── Faq.jsx              # 4 questions, native <details> accordion
└── Footer.jsx           # required Digital Heroes credit line
```

> **Delta from draft:** the draft reused `src/assets/hero.png` as the hero image. It was
> replaced with `DashboardPreview.jsx` — a mock of the actual leads table built in
> markup. For a lead-capture tool, showing the product beats generic artwork, and it
> costs a few KB of HTML instead of an image request. `hero.png` is no longer imported
> anywhere (the file is still in `assets/`, just unused). `BackgroundFX.jsx` supplies
> the visual interest the photo used to, using only CSS gradients and a masked grid.

Shared modules outside the folder:

```
frontend/src/lib/
├── api.js               # fetch wrapper + every endpoint, one normalized result shape
├── constants.js         # budget/status enums + labels, token key, field limits
└── validateLead.js      # client mirror of the server's validation rules
```

Section order on screen:
1. **Header** — fixed; logo, anchor nav, `Admin` link, and a "Get a quote" button. It's
   transparent over the hero and grows a border + backdrop blur once the page scrolls.
2. **Hero** — status badge, headline with a gradient phrase, subcopy, two CTAs, and a
   three-item stat row, beside the dashboard mockup.
3. **How it works** — three numbered steps.
4. **Lead form** — the core deliverable, on a tinted band so it reads as the focal point.
   Two columns on desktop: the pitch and assurances on the left (sticky), the form card
   on the right.
5. **FAQ** — four questions.
6. **Footer** — credit line (required).

Routing: `react-router-dom` with `/` → `Landing`. (`/admin` routes live in the admin
plan.) Every CTA is a plain `<a href="#lead-form">`; `scroll-behavior: smooth` and
`scroll-padding-top: 6rem` in `index.css` handle the motion and clear the fixed header,
so it works with JS disabled and respects `prefers-reduced-motion`.

## 3. The lead form

Fields (match the DB `Lead` model exactly):

| Field | Control | Options / rules |
|-------|---------|-----------------|
| Name | text input | required, **3–100 chars** |
| Email | email input | required, valid email format, ≤ 200 chars |
| Budget range | select | placeholder + 4 options (see below) |
| Message | textarea | optional, ≤ 1000 chars, live counter |

> **Delta from draft:** name is **3–100**, not 2–100. The backend's Mongoose schema uses
> `minlength: 3`, so a 2-char name would pass the client check and then be rejected by
> the server. Both layers now agree at 3.

Budget `<select>` — value (sent to API) → label (shown):
- `UNDER_1K` → "Under $1,000"
- `ONE_TO_5K` → "$1,000 – $5,000"
- `FIVE_TO_20K` → "$5,000 – $20,000"
- `OVER_20K` → "$20,000+"

This map lives in `lib/constants.js` (not `homepage/budgetOptions.js` as drafted) because
the admin table needs the same labels to render the Budget column. One constant, both
sides, no drift from the backend enum.

## 4. Client-side validation (mirrors server rules)

`lib/validateLead.js` exports `validateField(field, value)` and `validateLead(values)`.
It deliberately uses the **same rules and the same message strings** as
`backend/utils/validatoin.js`, so an error looks identical whether it came from the
client or the API.

- Validate on **blur** per field, and again on **submit**. A field's error is only shown
  once it has been touched — no shouting at someone still typing their name.
- Once a field *is* showing an error, it re-validates on every keystroke so the message
  clears the moment it's fixed.
- Errors render inline under each field via `FormField`'s error slot.
- Disable the submit button while a request is in flight; an early return in the submit
  handler prevents double-submit.
- On a failed submit, focus moves to the first invalid field so keyboard users aren't
  stranded at the bottom of the form.
- **Client validation is UX only** — the server re-validates and is authoritative. On
  `400 { errors }` the server's map **replaces** the client's. This proves both layers
  exist (the task asks for both).

Implementation: plain controlled components with local `useState`. No form library.

## 5. Submission flow & states

```
idle → (submit, client-valid) → submitting → success  → show "Thanks!" panel
                                          └→ error   → show message, keep field values
```

- **submitting**: button reads "Sending…", all inputs disabled.
- **success (201)**: the form is swapped for a confirmation panel ("Thanks — we'll be in
  touch") with a **Submit another** button that resets to a blank form. This is the
  visible half of the Loom flow.
- **field errors (400)**: `result.errors` mapped straight onto the fields.
- **network / 5xx**: a red banner above the form; every typed value is preserved.

## 6. API client (`lib/api.js`)

Thin `fetch` wrapper. Base URL from `import.meta.env.VITE_API_BASE_URL`, falling back to
`http://localhost:3000` so the app still runs if the env var is missing.

Every call returns the **same normalized shape** so components never touch `fetch` or
parse a response themselves:

```js
{ ok, status, data, error, errors }
```

The two error fields mirror the backend's two error shapes and are kept separate:

- **`errors`** → `{ field: message }` — validation failures, rendered inline.
- **`error`** → `"message"` — everything else (401/403/404/413/500), rendered as a banner.

A network failure (API not running) can't produce an HTTP status, so it comes back as
`status: 0` with a human-readable `error` rather than throwing.

Exports: `createLead`, `login`, `getMe`, `getLeads`, `updateLeadStatus`, plus the token
helpers and `setUnauthorizedHandler` used by the admin side.

> **Delta from draft:** the draft had the client attach the Bearer token to every request
> whenever one was present. It's now opt-in per call (`auth: true`), so the public lead
> submit never sends a token it doesn't need.

## 7. Accessibility & polish

- Labels tied to inputs via `htmlFor`/`id`; errors linked with `aria-describedby` and
  announced via `role="alert"`; invalid fields carry `aria-invalid`.
- Visible focus rings on every interactive element (`focus-visible:outline-*`).
- Responsive: single column on mobile, two-column hero and a comfortable max-width on
  desktop.
- Honeypot field (`company-website`) positioned off-screen, `aria-hidden`, `tabIndex={-1}`
  — invisible to humans and screen readers, catches naive bots.
- Dark mode works throughout: the page uses the CSS custom properties already defined in
  `index.css`, exposed to Tailwind via an `@theme inline` block (`bg-page`, `text-heading`,
  `border-line`, `bg-accent`, …). A `--accent-fg` token was added so button text keeps
  contrast against the accent colour in both themes.

## 8. Footer credit (required — do not skip)

```jsx
<a href="https://digitalheroesco.com" target="_blank" rel="noreferrer">
  Built for Digital Heroes Training Task
</a>
```
Visible on the public landing page, in `Footer.jsx`.

## 9. Landing page build checklist

- [x] Router installed, `/` → `Landing`.
- [x] `api.js` client with `createLead`.
- [x] `Hero` with existing `hero.png` + CTA scroll-to-form.
- [x] `LeadForm` + `FormField`, all four fields, budget option map.
- [x] Client validation (blur + submit) with inline errors.
- [x] Submit states: submitting / success / error, no double-submit.
- [x] Server `400` errors mapped back to fields.
- [x] Footer credit line present.
- [ ] Verified end-to-end: submit → row appears in DB → shows in `/admin`.
