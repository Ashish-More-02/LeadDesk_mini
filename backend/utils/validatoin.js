// Enums come from the model so the schema and this validator can never drift apart.
const { BUDGET_RANGES, LEAD_STATUS } = require("../models/Lead");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns { valid, data, errors } — errors is a { field: message } map.
function validateLead(body = {}) {
  const errors = {}; // we store all errors in this object here.
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const budgetRange = body.budgetRange;
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 3 || name.length > 100) { 
    errors.name = 'Name must be 3-100 characters';
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    errors.email = 'Enter a valid email';
  }
  if (!BUDGET_RANGES.includes(budgetRange)) {
    errors.budgetRange = 'Select a budget range';
  }
  if (message.length > 1000) {
    errors.message = 'Message must be ≤ 1000 characters';
  }

  // Object.keys(obj) is a static method that return a array of strings containing all the property names
  return {
    valid: Object.keys(errors).length === 0,
    data: { name, email: email.toLowerCase(), budgetRange, message },   // trimmed/normalized values
    errors,
  };
}

// Same { valid, data, errors } shape so controllers handle both validators alike.
function validateStatus(body = {}) {
  const errors = {};
  const status = typeof body.status === 'string' ? body.status.trim() : '';

  if (!LEAD_STATUS.includes(status)) {
    errors.status = `Status must be one of: ${LEAD_STATUS.join(', ')}`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    data: { status },
    errors,
  };
}

// The search term is interpolated into a RegExp, so neutralise regex metacharacters
// first — otherwise a query like "a(" throws and "." matches every lead.
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
  validateLead,
  validateStatus,
  escapeRegex,
}
