import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import SearchBar from "./SearchBar";
import LeadTable from "./LeadTable";
import { useAuth } from "./auth/useAuth";
import { getLeads, updateLeadStatus } from "../../lib/api";

const SEARCH_DEBOUNCE_MS = 300;

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [status, setStatus] = useState("");

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [pendingId, setPendingId] = useState(null);

  // bumped to force a refetch when the user hits "Try again"
  const [reloadKey, setReloadKey] = useState(0);

  // Identifies the newest request so a slow earlier response can't overwrite
  // the results of a later one.
  const requestId = useRef(0);

  // Wait for a pause in typing rather than firing a request per keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(q), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [q]);

  // The server does the filtering, so this stays correct as the data grows.
  useEffect(() => {
    const id = ++requestId.current;

    async function load() {
      setLoading(true);

      const result = await getLeads({ q: debouncedQ, status });
      if (id !== requestId.current) return; // a newer request already won

      if (result.ok) {
        setLeads(result.data.leads);
        setError(null);
      } else {
        // a 401 has already cleared the session; the route guard takes over
        setError(result.error);
        setLeads([]);
      }

      setLoading(false);
    }

    load();
  }, [debouncedQ, status, reloadKey]);

  // auto-dismiss the toast
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleStatusChange = useCallback(
    async (id, nextStatus) => {
      const previous = leads;

      // Optimistic: show the new status immediately, roll back if the API says no.
      setLeads((current) =>
        current.map((lead) =>
          lead._id === id ? { ...lead, status: nextStatus } : lead,
        ),
      );
      setPendingId(id);

      const result = await updateLeadStatus(id, nextStatus);
      setPendingId(null);

      if (!result.ok) {
        setLeads(previous);
        setToast({ type: "error", message: result.error });
        return;
      }

      const updated = result.data.lead;

      setLeads((current) =>
        current
          // trust the server's copy over our optimistic guess
          .map((lead) => (lead._id === id ? updated : lead))
          // a status filter is active and this lead no longer matches it
          .filter((lead) => !status || lead.status === status),
      );

      setToast({ type: "success", message: "Status updated" });
    },
    [leads, status],
  );

  const filtered = Boolean(debouncedQ || status);

  return (
    <div className="min-h-screen bg-page">
      <header className="border-b border-line px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-xl font-bold text-heading">Leads</h1>
            <p className="text-sm text-body/70">
              Signed in as {user?.email}
              {user?.role ? ` · ${user.role}` : ""}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="rounded text-sm underline-offset-4 hover:text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              View site
            </Link>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-heading transition hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <SearchBar
          q={q}
          status={status}
          onQueryChange={setQ}
          onStatusChange={setStatus}
        />

        <div className="mt-4 mb-4 flex items-center justify-between gap-4">
          <p className="text-sm text-body/70" aria-live="polite">
            {loading
              ? "Loading…"
              : `${leads.length} ${leads.length === 1 ? "lead" : "leads"}${
                  filtered ? " matching" : ""
                }`}
          </p>

          {toast && (
            <p
              role="status"
              className={`rounded-lg px-3 py-1.5 text-sm ${
                toast.type === "error"
                  ? "bg-red-500/10 text-red-600 dark:text-red-400"
                  : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              }`}
            >
              {toast.message}
            </p>
          )}
        </div>

        <LeadTable
          leads={leads}
          loading={loading}
          error={error}
          filtered={filtered}
          pendingId={pendingId}
          onStatusChange={handleStatusChange}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      </main>
    </div>
  );
}
