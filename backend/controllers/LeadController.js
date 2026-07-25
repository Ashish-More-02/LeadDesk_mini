const { Leads } = require("../models/Lead");
const {
  validateLead,
  validateStatus,
  escapeRegex,
} = require("../utils/validatoin");

// save the lead from the form in the forntend - public route.
// POST /api/leads  ->  201 { lead }  |  400 { errors }
const saveLead = async (req, res) => {
  // Server validation is authoritative — the frontend mirrors these same rules
  // for UX only, and a request can always arrive without going through the form.
  const { valid, data, errors } = validateLead(req.body);

  if (!valid) {
    // field-keyed map, so the form can drop each message under its own input
    return res.status(400).json({ errors });
  }

  // only the validated/trimmed values reach the DB; `status` defaults to NEW
  const lead = await Leads.create({
    name: data.name,
    email: data.email,
    budgetRange: data.budgetRange,
    message: data.message,
  });

  return res.status(201).json({ message: "Lead saved successfully!", lead });
};

// list every lead for the admin table - protected.
// GET /api/leads?q=&status=  ->  200 { leads, count }
const getLeads = async (req, res) => {
  const { q, status } = req.query;
  const filter = {};

  // `q` matches name OR email, case-insensitively
  if (typeof q === "string" && q.trim()) {
    const term = new RegExp(escapeRegex(q.trim()), "i");
    filter.$or = [{ name: term }, { email: term }];
  }

  // An unknown status would quietly return zero rows and read like a bug,
  // so reject it instead of filtering on it.
  if (typeof status === "string" && status.trim()) {
    const check = validateStatus({ status });
    if (!check.valid) {
      return res.status(400).json({ errors: check.errors });
    }
    filter.status = check.data.status;
  }

  const leads = await Leads.find(filter).sort({ createdAt: -1 });

  return res.status(200).json({ leads, count: leads.length });
};

// move a lead through New -> Contacted -> Closed - protected.
// PATCH /api/leads/:id/status  { status }  ->  200 { lead }
const updateLeadStatus = async (req, res) => {
  const { valid, data, errors } = validateStatus(req.body);

  if (!valid) {
    return res.status(400).json({ errors });
  }

  // a malformed id throws a CastError, which the error handler turns into a 400
  const lead = await Leads.findByIdAndUpdate(
    req.params.id,
    { status: data.status },
    { new: true, runValidators: true }, // `new` returns the updated doc, not the old one
  );

  if (!lead) {
    return res.status(404).json({ error: "lead not found" });
  }

  return res.status(200).json({ message: "status updated!", lead });
};

module.exports = {
  saveLead,
  getLeads,
  updateLeadStatus,
};
