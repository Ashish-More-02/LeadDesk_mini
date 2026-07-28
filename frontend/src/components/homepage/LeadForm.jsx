import { useState } from "react";
import FormField from "./FormField";
import { createLead } from "../../lib/api";
import { validateLead, validateField } from "../../lib/validateLead";
import { BUDGET_OPTIONS, MESSAGE_MAX } from "../../lib/constants";

const EMPTY = { name: "", email: "", budgetRange: "", message: "" };

const ASSURANCES = [
  "A real person reads every enquiry",
  "No mailing list, no reselling your details",
  "Usually answered within one business day",
];

export default function LeadForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  // only show a field's error once the user has left it, so we don't shout at
  // someone who is still typing their name for the first time
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState("idle"); // idle | submitting | success
  const [banner, setBanner] = useState(null);

  const submitting = status === "submitting";

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setValues((prev) => ({ ...prev, [field]: value }));

    // once a field is showing an error, re-check on every keystroke so the
    // message disappears as soon as it's fixed
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
    }
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, values[field]),
    }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return; // guard against double-submit

    setBanner(null);

    const clientErrors = validateLead(values);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      setTouched({ name: true, email: true, budgetRange: true, message: true });
      // move focus to the first problem so keyboard users aren't stranded
      document.getElementById(Object.keys(clientErrors)[0])?.focus();
      return;
    }

    setStatus("submitting");
    const result = await createLead(values);

    if (result.ok) {
      setStatus("success");
      setValues(EMPTY);
      setErrors({});
      setTouched({});
      return;
    }

    setStatus("idle");

    // The server is authoritative: if it returns field errors, they replace ours.
    if (result.errors) {
      setErrors(result.errors);
      setTouched({ name: true, email: true, budgetRange: true, message: true });
      document.getElementById(Object.keys(result.errors)[0])?.focus();
      return;
    }

    // network failure or 5xx — keep everything the user typed
    setBanner(result.error);
  }

  return (
    <section id="lead-form" className="scroll-mt-24 px-6 py-24">
      <div className="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-[0.85fr_1fr]">
        {/* left rail: the pitch */}
        <div className="lg:sticky lg:top-28">
          <span className="text-sm font-semibold tracking-wide text-accent uppercase">
            Get a quote
          </span>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-heading sm:text-4xl">
            Tell us what you&apos;re building
          </h2>
          <p className="mt-4 text-lg leading-relaxed">
            Four fields is all it takes. We&apos;ll come back with scope,
            timeline, and cost.
          </p>

          <ul className="mt-8 space-y-3.5">
            {ASSURANCES.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-soft text-xs text-accent"
                >
                  ✓
                </span>
                <span className="text-[0.95rem]">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* right: the card */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute -inset-px rounded-[1.4rem] bg-linear-to-b from-accent-line to-transparent opacity-60"
          />

          <div className="relative rounded-[1.4rem] border border-line bg-page p-6 sm:p-9">
            {status === "success" ? (
              <div className="py-8 text-center" role="status">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-linear-to-br from-accent to-indigo-500 text-2xl text-accent-fg shadow-[0_8px_24px_-6px_var(--accent-border)]">
                  ✓
                </div>
                <h3 className="mt-6 font-heading text-2xl font-bold text-heading">
                  Thanks — we&apos;ll be in touch
                </h3>
                <p className="mx-auto mt-3 max-w-sm leading-relaxed">
                  Your details are with us. Expect a reply within one business
                  day.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-7 rounded-xl border border-line px-5 py-2.5 font-medium text-heading transition hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Submit another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {banner && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400"
                  >
                    {banner}
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    id="name"
                    label="Name"
                    required
                    disabled={submitting}
                    placeholder="Ada Lovelace"
                    value={values.name}
                    onChange={handleChange("name")}
                    onBlur={handleBlur("name")}
                    error={touched.name ? errors.name : null}
                  />

                  <FormField
                    id="email"
                    label="Email"
                    type="email"
                    required
                    disabled={submitting}
                    placeholder="you@company.com"
                    value={values.email}
                    onChange={handleChange("email")}
                    onBlur={handleBlur("email")}
                    error={touched.email ? errors.email : null}
                  />
                </div>

                <FormField
                  id="budgetRange"
                  label="Budget range"
                  type="select"
                  required
                  disabled={submitting}
                  placeholder="Select a range…"
                  options={BUDGET_OPTIONS}
                  value={values.budgetRange}
                  onChange={handleChange("budgetRange")}
                  onBlur={handleBlur("budgetRange")}
                  error={touched.budgetRange ? errors.budgetRange : null}
                />

                <FormField
                  id="message"
                  label="Message"
                  type="textarea"
                  disabled={submitting}
                  placeholder="What are you trying to build?"
                  rows={5}
                  maxLength={MESSAGE_MAX}
                  value={values.message}
                  onChange={handleChange("message")}
                  onBlur={handleBlur("message")}
                  error={touched.message ? errors.message : null}
                  hint={`Optional · ${values.message.length}/${MESSAGE_MAX}`}
                />

                {/* Honeypot: invisible to humans, irresistible to naive bots.
                    Hidden from screen readers and skipped by keyboard tabbing. */}
                <div className="absolute left-[-9999px]" aria-hidden="true">
                  <label htmlFor="company-website">Company website</label>
                  <input
                    id="company-website"
                    name="company-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-accent px-6 py-3.5 font-semibold text-accent-fg shadow-[0_8px_24px_-6px_var(--accent-border)] transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Sending…" : "Send enquiry"}
                </button>

                <p className="text-center text-sm text-body/60">
                  We only use your details to reply to this enquiry.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
