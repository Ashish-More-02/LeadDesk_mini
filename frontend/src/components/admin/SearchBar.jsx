import { LEAD_STATUS, STATUS_LABELS } from "../../lib/constants";

export default function SearchBar({ q, status, onQueryChange, onStatusChange }) {
  const control =
    "rounded-lg border border-line bg-page px-3 py-2 text-sm text-heading " +
    "outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/40";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label
          htmlFor="search"
          className="mb-1.5 block text-sm font-medium text-heading"
        >
          Search
        </label>
        <input
          id="search"
          type="search"
          placeholder="Name or email…"
          value={q}
          onChange={(event) => onQueryChange(event.target.value)}
          className={`${control} w-full`}
        />
      </div>

      <div className="sm:w-48">
        <label
          htmlFor="status-filter"
          className="mb-1.5 block text-sm font-medium text-heading"
        >
          Status
        </label>
        <select
          id="status-filter"
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          className={`${control} w-full`}
        >
          {/* empty value = don't send the param at all, i.e. every status */}
          <option value="">All statuses</option>
          {LEAD_STATUS.map((option) => (
            <option key={option} value={option}>
              {STATUS_LABELS[option]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
