import { LEAD_STATUS, STATUS_LABELS, STATUS_STYLES } from "../../lib/constants";

// Segmented control: shows the current status and lets the admin set another.
// The parent owns the optimistic update and rollback (see AdminDashboard).
export default function StatusToggle({ leadId, status, onChange, pending }) {
  return (
    <div
      role="group"
      aria-label={`Status for lead ${leadId}`}
      className="inline-flex rounded-lg border border-line p-0.5"
    >
      {LEAD_STATUS.map((option) => {
        const active = option === status;

        return (
          <button
            key={option}
            type="button"
            // pressing the already-active status would be a pointless request
            disabled={active || pending}
            aria-pressed={active}
            onClick={() => onChange(option)}
            className={[
              "rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              active
                ? `ring-1 ring-inset ${STATUS_STYLES[option]}`
                : "text-body/70 hover:bg-surface hover:text-heading",
              pending && !active ? "cursor-not-allowed opacity-50" : "",
              active ? "cursor-default" : "",
            ].join(" ")}
          >
            {STATUS_LABELS[option]}
          </button>
        );
      })}
    </div>
  );
}
