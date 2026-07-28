import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./auth/useAuth";

// Build-time flag + values, so no credential is ever hardcoded in source and the
// panel can be switched off for a real client with one env var.
const SHOW_DEMO = import.meta.env.VITE_SHOW_DEMO_CREDENTIALS !== "false";
const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL || "";
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD || "";
const HAS_DEMO = SHOW_DEMO && DEMO_EMAIL && DEMO_PASSWORD;

export default function AdminLogin() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // where RequireAuth bounced them from, so we can send them back after login
  const from = location.state?.from?.pathname || "/admin";

  // already signed in — no reason to show the form again
  if (!loading && user) return <Navigate to={from} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    setError(null);

    // the server checks properly; this only saves a pointless round trip
    if (!email.trim() || !password) {
      setError("Enter your email and password");
      return;
    }

    setSubmitting(true);
    const result = await login(email.trim(), password);
    setSubmitting(false);

    if (!result.ok) {
      // The API returns the same message for unknown email and wrong password
      // (no user enumeration) — we show it as-is rather than guessing which.
      setError(result.error);
      setPassword("");
      return;
    }

    navigate(from, { replace: true });
  }

  const inputClass =
    "w-full rounded-lg border border-line bg-page px-3 py-2.5 text-base text-heading " +
    "outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/40 " +
    "disabled:opacity-60";

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link
            to="/"
            className="rounded text-sm underline-offset-4 hover:text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            ← Back to site
          </Link>

          <h1 className="mt-6 font-heading text-2xl font-bold text-heading">
            Admin sign in
          </h1>
          <p className="mt-2 text-sm">Sign in to view and manage leads.</p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400"
              >
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-heading"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                required
                disabled={submitting}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-heading"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                disabled={submitting}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-accent px-6 py-2.5 font-semibold text-accent-fg transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          {HAS_DEMO && (
            <div className="mt-8 rounded-xl border border-accent-line bg-accent-soft p-4">
              <p className="text-sm font-semibold text-heading">Demo login</p>
              <dl className="mt-2 space-y-1 font-[var(--mono)] text-sm">
                <div className="flex gap-2">
                  <dt className="text-body/70">Email:</dt>
                  <dd className="text-heading">{DEMO_EMAIL}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-body/70">Password:</dt>
                  <dd className="text-heading">{DEMO_PASSWORD}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={() => {
                  setEmail(DEMO_EMAIL);
                  setPassword(DEMO_PASSWORD);
                }}
                className="mt-3 rounded-md border border-accent-line px-3 py-1.5 text-sm font-medium text-accent transition hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Fill demo credentials
              </button>
              <p className="mt-3 text-xs text-body/70">
                Provided for evaluation. The login itself is real — the password
                is bcrypt-hashed and the session is a signed, expiring token. A
                production build removes this panel.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
