import LeadRow from "./LeadRow";

const COLUMNS = ["Name", "Email", "Budget", "Message", "Status", "Submitted"];

function Shell({ children }) {
  return (
    <div className="rounded-xl border border-line p-12 text-center">
      {children}
    </div>
  );
}

export default function LeadTable({
  leads,
  loading,
  error,
  filtered,
  pendingId,
  onStatusChange,
  onRetry,
}) {
  if (loading) {
    return (
      <Shell>
        <p role="status">Loading leads…</p>
      </Shell>
    );
  }

  if (error) {
    return (
      <Shell>
        <p role="alert" className="text-red-600 dark:text-red-400">
          {error}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg border border-line px-4 py-2 text-sm font-medium text-heading transition hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Try again
        </button>
      </Shell>
    );
  }

  if (leads.length === 0) {
    // "no results" and "no data at all" are different problems for the user
    return (
      <Shell>
        <p className="font-medium text-heading">
          {filtered ? "No leads match your search" : "No leads yet"}
        </p>
        <p className="mt-2 text-sm">
          {filtered
            ? "Try a different search term or status filter."
            : "Submissions from the landing page will appear here."}
        </p>
      </Shell>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full min-w-[56rem] text-left text-sm">
        <caption className="sr-only">
          Leads, newest first. Use the status buttons to update a lead.
        </caption>
        <thead className="bg-surface/60">
          <tr>
            {COLUMNS.map((column) => (
              <th
                key={column}
                scope="col"
                className="px-4 py-3 font-semibold text-heading"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <LeadRow
              key={lead._id}
              lead={lead}
              pending={pendingId === lead._id}
              onStatusChange={onStatusChange}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
