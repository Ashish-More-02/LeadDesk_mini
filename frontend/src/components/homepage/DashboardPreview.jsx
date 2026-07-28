import { STATUS_LABELS, STATUS_STYLES } from "../../lib/constants";

// A rendered mock of the admin leads table — the hero visual. Showing the actual
// product beats a stock photo, and it's markup rather than a megabyte of JPEG.
// Entirely decorative: aria-hidden so screen readers skip the sample data.
const ROWS = [
  { name: "Priya Raman", email: "priya@northwind.io", budget: "$5k – $20k", status: "NEW" },
  { name: "Marcus Bell", email: "m.bell@arcadia.co", budget: "$20,000+", status: "NEW" },
  { name: "Sofia Lindqvist", email: "sofia@vellum.se", budget: "$1k – $5k", status: "CONTACTED" },
  { name: "Dan Okafor", email: "dan@brightpath.dev", budget: "$5k – $20k", status: "CLOSED" },
];

export default function DashboardPreview() {
  return (
    <div aria-hidden="true" className="relative select-none">
      {/* glow pooling under the card */}
      <div className="absolute -inset-4 rounded-[2rem] bg-linear-to-tr from-accent/20 via-transparent to-indigo-500/20 blur-2xl" />

      <div className="relative overflow-hidden rounded-2xl border border-line bg-page/90 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.35)] backdrop-blur-sm">
        {/* window chrome */}
        <div className="flex items-center gap-2 border-b border-line bg-surface/50 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
          <span className="ml-3 text-xs text-body/60">leaddesk · admin</span>
        </div>

        <div className="p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-heading">Leads</p>
              <p className="text-xs text-body/60">4 new this week</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg border border-line px-2.5 py-1 text-xs text-body/70">
                Search…
              </span>
              <span className="rounded-lg border border-line px-2.5 py-1 text-xs text-body/70">
                All statuses
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            {ROWS.map((row) => (
              <div
                key={row.email}
                className="flex items-center gap-3 rounded-lg border border-transparent px-2 py-2.5 transition hover:border-line hover:bg-surface/40"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                  {row.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-heading">
                    {row.name}
                  </span>
                  <span className="block truncate text-xs text-body/60">
                    {row.email}
                  </span>
                </span>

                <span className="hidden text-xs whitespace-nowrap text-body/70 sm:block">
                  {row.budget}
                </span>

                <span
                  className={`rounded-full px-2 py-0.5 text-[0.7rem] font-medium ring-1 ring-inset whitespace-nowrap ${STATUS_STYLES[row.status]}`}
                >
                  {STATUS_LABELS[row.status]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* floating notification chip */}
      <div className="absolute -bottom-5 -left-4 hidden items-center gap-2.5 rounded-xl border border-line bg-page px-3.5 py-2.5 shadow-[var(--shadow)] sm:flex">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        <span className="text-xs font-medium text-heading">
          New lead captured
        </span>
      </div>
    </div>
  );
}
