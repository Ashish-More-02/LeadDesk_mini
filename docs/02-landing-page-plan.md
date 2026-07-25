# Landing Page Plan (Public side)

> The public lead-capture page at `/`. React + Tailwind. Uses `POST /api/leads`.
> Lives in `frontend/src/components/homepage/`.

## 1. Purpose & scoring

This is the public face and the top of the funnel. Task A scores UX & validation (25)
and it's part of end-to-end completeness (40). Goal: a clean, trustworthy one-screen
landing page where submitting the form reliably stores a lead and gives clear feedback.

## 2. Page structure

A single scrollable page, mobile-first, composed of small components:

```
frontend/src/components/homepage/
├── Landing.jsx          # page shell: sections in order + <Footer/>
├── Hero.jsx             # headline, subcopy, hero.png (already in assets), CTA → form
├── LeadForm.jsx         # the form (the important part)
├── FormField.jsx        # reusable labeled input/select/textarea + error slot
├── Benefits.jsx         # optional: 3 value props / social proof (nice-to-have)
└── Footer.jsx           # required Digital Heroes credit line
```

Section order on screen:
1. **Hero** — headline + subcopy + "Get a quote" CTA that scrolls to the form. Reuse
   `src/assets/hero.png`.
2. **Lead form** — the core deliverable.
3. **Benefits** (optional, only if time) — light trust-building.
4. **Footer** — credit line (required).

Routing: `react-router-dom` with `/` → `Landing`. (`/admin` routes live in the admin
plan.)

## 3. The lead form

Fields (match the DB `Lead` model exactly):

| Field | Control | Options / rules |
|-------|---------|-----------------|
| Name | text input | required, 2–100 chars |
| Email | email input | required, valid email format |
| Budget range | select | New/placeholder + 4 options (see below) |
| Message | textarea | optional, ≤ 1000 chars, show counter |

Budget `<select>` — value (sent to API) → label (shown):
- `UNDER_1K` → "Under $1,000"
- `ONE_TO_5K` → "$1,000 – $5,000"
- `FIVE_TO_20K` → "$5,000 – $20,000"
- `OVER_20K` → "$20,000+"

Keep this label→value map in one constant (`homepage/budgetOptions.js`) so it can't
drift from the backend enum.

## 4. Client-side validation (mirrors server rules)

- Validate on **blur** per field and again on **submit**; show inline errors under each
  field via `FormField`'s error slot.
- Rules: name non-empty & 2–100; email matches a sane regex / native `type=email`;
  budget must be one of the 4 (not the placeholder); message ≤ 1000.
- Disable the submit button while a request is in flight; prevent double-submit.
- **Client validation is UX only** — the server re-validates and is authoritative. If
  the server returns `400 { errors }`, map those back onto the fields (server errors
  win over/augment client ones). This proves both layers exist (the task asks for
  both).

Implementation: plain controlled components with a small `useLeadForm` hook (state +
errors + submit), or `react-hook-form` if preferred. No need for a heavy form lib.

## 5. Submission flow & states

```
idle → (submit, client-valid) → submitting → success  → show "Thanks!" panel, reset form
                                          └→ error   → show message, keep field values
```

- **submitting**: button shows spinner/"Sending…", inputs disabled.
- **success (201)**: swap the form for a friendly confirmation ("Thanks — we'll be in
  touch"), offer a "Submit another" reset. This is the visible half of the Loom flow.
- **field errors (400)**: render server errors inline.
- **network/500**: non-blocking banner "Something went wrong, please try again";
  preserve what the user typed.

## 6. API client

`frontend/src/lib/api.js` — thin `fetch` wrapper:
- Base URL from `import.meta.env.VITE_API_BASE_URL`.
- Attaches `Authorization: Bearer <token>` from localStorage when a token is present
  (public lead submit needs none; admin calls rely on it).
- `createLead(payload)` → `POST /api/leads`; returns `{ ok, data, errors }` normalized
  so components don't parse responses themselves.

## 7. Accessibility & polish

- Labels tied to inputs (`htmlFor`/`id`); errors linked via `aria-describedby`.
- Visible focus states; the whole form is keyboard-submittable (Enter).
- Responsive: single column on mobile, comfortable max-width on desktop.
- Honeypot hidden field (optional) to cut basic spam bots.

## 8. Footer credit (required — do not skip)

```jsx
<footer>
  <a href="https://digitalheroesco.com" target="_blank" rel="noreferrer">
    Built for Digital Heroes Training Task
  </a>
</footer>
```
Must be visible on the public landing page.

## 9. Landing page build checklist

- [ ] Router installed, `/` → `Landing`.
- [ ] `api.js` client with `createLead`.
- [ ] `Hero` with existing `hero.png` + CTA scroll-to-form.
- [ ] `LeadForm` + `FormField`, all four fields, budget option map.
- [ ] Client validation (blur + submit) with inline errors.
- [ ] Submit states: submitting / success / error, no double-submit.
- [ ] Server `400` errors mapped back to fields.
- [ ] Footer credit line present.
- [ ] Verified end-to-end: submit → row appears in DB → shows in `/admin`.
