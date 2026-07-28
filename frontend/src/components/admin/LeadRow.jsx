import StatusToggle from "./StatusToggle";
import { BUDGET_LABELS } from "../../lib/constants";

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function LeadRow({ lead, onStatusChange, pending }) {
  return (
    <tr className="border-t border-line align-top">
      <td className="px-4 py-3 font-medium text-heading">{lead.name}</td>

      <td className="px-4 py-3">
        <a
          href={`mailto:${lead.email}`}
          className="rounded underline-offset-4 hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {lead.email}
        </a>
      </td>

      <td className="px-4 py-3 whitespace-nowrap">
        {/* fall back to the raw value if the backend ever adds an enum member
            the frontend doesn't know about yet */}
        {BUDGET_LABELS[lead.budgetRange] || lead.budgetRange}
      </td>

      <td className="max-w-xs px-4 py-3">
        {lead.message ? (
          // truncated in the cell, full text on hover via the native tooltip
          <span className="line-clamp-2 block" title={lead.message}>
            {lead.message}
          </span>
        ) : (
          <span className="text-body/50">—</span>
        )}
      </td>

      <td className="px-4 py-3">
        <StatusToggle
          leadId={lead._id}
          status={lead.status}
          pending={pending}
          onChange={(status) => onStatusChange(lead._id, status)}
        />
      </td>

      <td className="px-4 py-3 whitespace-nowrap text-body/70">
        {formatDate(lead.createdAt)}
      </td>
    </tr>
  );
}
