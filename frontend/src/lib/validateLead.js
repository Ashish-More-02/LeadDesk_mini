import {
  BUDGET_OPTIONS,
  NAME_MIN,
  NAME_MAX,
  EMAIL_MAX,
  MESSAGE_MAX,
} from "./constants";

// Deliberately the same rules and the same messages as backend/utils/validatoin.js.
// This exists purely so the user gets instant feedback — the server re-validates
// every request and its answer wins. Keeping the messages identical means a field
// error looks the same whether it came from here or from the API.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BUDGET_VALUES = BUDGET_OPTIONS.map((option) => option.value);

// Validates one field at a time so we can check on blur, not just on submit.
export function validateField(field, value) {
  const text = typeof value === "string" ? value.trim() : "";

  switch (field) {
    case "name":
      return text.length < NAME_MIN || text.length > NAME_MAX
        ? `Name must be ${NAME_MIN}-${NAME_MAX} characters`
        : null;
    case "email":
      return !EMAIL_RE.test(text) || text.length > EMAIL_MAX
        ? "Enter a valid email"
        : null;
    case "budgetRange":
      return !BUDGET_VALUES.includes(value) ? "Select a budget range" : null;
    case "message":
      return text.length > MESSAGE_MAX
        ? `Message must be ≤ ${MESSAGE_MAX} characters`
        : null;
    default:
      return null;
  }
}

// Returns a { field: message } map — the same shape the API returns on a 400,
// so the form renders both sources of truth through one code path.
export function validateLead(values) {
  const errors = {};

  for (const field of ["name", "email", "budgetRange", "message"]) {
    const error = validateField(field, values[field]);
    if (error) errors[field] = error;
  }

  return errors;
}
