export default function Logo({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-linear-to-br from-accent to-indigo-500 shadow-[0_4px_14px_-2px_var(--accent-border)]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4.5 w-4.5"
          aria-hidden="true"
        >
          {/* stylised inbox / funnel mark */}
          <path
            d="M4 6h16M7 12h10M10 18h4"
            stroke="var(--accent-fg)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="font-heading text-lg font-bold tracking-tight text-heading">
        LeadDesk
      </span>
    </span>
  );
}
