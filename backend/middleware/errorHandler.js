// Anything that reaches here is an unhandled failure. Express 5 forwards rejected
// promises from async handlers automatically, so controllers can just throw.

const notFound = (req, res) => {
  res.status(404).json({ error: `route not found: ${req.method} ${req.originalUrl}` });
};

// eslint-disable-next-line no-unused-vars -- Express identifies error handlers by arity (4 args)
const errorHandler = (err, req, res, next) => {
  console.error(`unhandled error on ${req.method} ${req.originalUrl}:`, err);

  // Mongoose schema validation slipped past our own validator — still return a
  // field-keyed map so the frontend renders it the same way as a 400 from validateLead.
  if (err.name === "ValidationError" && err.errors) {
    const errors = {};
    for (const [field, detail] of Object.entries(err.errors)) {
      errors[field] = detail.message;
    }
    return res.status(400).json({ errors });
  }

  // bad ObjectId in a path param, e.g. PATCH /api/leads/not-an-id/status
  if (err.name === "CastError") {
    return res.status(400).json({ error: "invalid id" });
  }

  // duplicate key on a unique index (users.email)
  if (err.code === 11000) {
    return res.status(409).json({ error: "resource already exists" });
  }

  // express.json() couldn't parse the body — that's the caller's fault, not ours
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "invalid JSON body" });
  }

  // body exceeded the express.json() size limit
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "request body too large" });
  }

  const status = err.status || 500;

  res.status(status).json({
    error: status === 500 ? "something went wrong, please try again" : err.message,
    // stack traces are for our logs, never for the response in production
    ...(process.env.NODE_ENV !== "production" && status === 500
      ? { detail: err.message }
      : {}),
  });
};

module.exports = { notFound, errorHandler };
