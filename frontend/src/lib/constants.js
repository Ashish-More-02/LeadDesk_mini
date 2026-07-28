// Values here must match the enums in backend/models/Lead.js exactly.
// The backend rejects anything else, so this file is the single place to change
// if the enums ever move.

// value sent to the API -> label shown to the user
export const BUDGET_OPTIONS = [
  { value: "UNDER_1K", label: "Under $1,000" },
  { value: "ONE_TO_5K", label: "$1,000 – $5,000" },
  { value: "FIVE_TO_20K", label: "$5,000 – $20,000" },
  { value: "OVER_20K", label: "$20,000+" },
];

export const BUDGET_LABELS = Object.fromEntries(
  BUDGET_OPTIONS.map((option) => [option.value, option.label]),
);

export const LEAD_STATUS = ["NEW", "CONTACTED", "CLOSED"];

export const STATUS_LABELS = {
  NEW: "New",
  CONTACTED: "Contacted",
  CLOSED: "Closed",
};

// colour-coded so the table is scannable at a glance
export const STATUS_STYLES = {
  NEW: "bg-blue-500/10 text-blue-700 dark:text-blue-300 ring-blue-500/30",
  CONTACTED: "bg-amber-500/10 text-amber-700 dark:text-amber-300 ring-amber-500/30",
  CLOSED: "bg-gray-500/10 text-gray-600 dark:text-gray-400 ring-gray-500/30",
};

// localStorage key holding the JWT
export const TOKEN_KEY = "leaddesk_token";

// Field rules, mirrored from backend/utils/validatoin.js. Client-side validation is
// UX only — the server re-validates and is authoritative.
export const NAME_MIN = 3;
export const NAME_MAX = 100;
export const EMAIL_MAX = 200;
export const MESSAGE_MAX = 1000;
