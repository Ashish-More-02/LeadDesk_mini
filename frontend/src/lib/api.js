import { TOKEN_KEY } from "./constants";

// Falls back to the local API so the app still runs if the env var is missing.
const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000"
).replace(/\/$/, "");

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// AuthProvider registers a callback here so an expired token discovered mid-session
// clears auth state and bounces the user to the login page.
let onUnauthorized = null;
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

/**
 * Every response is normalized to the same shape so components never touch
 * `fetch` or parse bodies themselves:
 *   { ok, status, data, error, errors }
 *
 * The API uses two error shapes and we keep them separate:
 *   `errors` -> { field: message }  validation failures, render inline
 *   `error`  -> "message"           everything else, render as a banner
 */
async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // network failure / API not running — never surfaces as an HTTP status
    return {
      ok: false,
      status: 0,
      data: null,
      error: "Can't reach the server. Check your connection and try again.",
      errors: null,
    };
  }

  // a 204 or an HTML error page would blow up .json(), so guard it
  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (response.ok) {
    return { ok: true, status: response.status, data: payload, error: null, errors: null };
  }

  // token expired or was revoked while the admin had the tab open
  if (response.status === 401 && auth && onUnauthorized) {
    onUnauthorized();
  }

  return {
    ok: false,
    status: response.status,
    data: payload,
    errors: payload?.errors ?? null,
    error: payload?.error ?? "Something went wrong, please try again.",
  };
}

// ---- public ----

// POST /api/leads -> 201 { message, lead } | 400 { errors }
export const createLead = (payload) =>
  request("/api/leads", { method: "POST", body: payload });

// POST /api/auth/login -> 200 { message, token, user } | 401 { error }
export const login = (email, password) =>
  request("/api/auth/login", { method: "POST", body: { email, password } });

// ---- protected (Bearer token) ----

// GET /api/auth/me -> 200 { user } | 401
export const getMe = () => request("/api/auth/me", { auth: true });

// GET /api/leads?q=&status= -> 200 { leads, count }
export function getLeads({ q = "", status = "" } = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set("q", q.trim());
  // "" means "all statuses" — the backend 400s on an unknown value, so only
  // send the param when a real status is selected
  if (status) params.set("status", status);

  const query = params.toString();
  return request(`/api/leads${query ? `?${query}` : ""}`, { auth: true });
}

// PATCH /api/leads/:id/status -> 200 { message, lead } | 400/401/404
export const updateLeadStatus = (id, status) =>
  request(`/api/leads/${id}/status`, {
    method: "PATCH",
    body: { status },
    auth: true,
  });
