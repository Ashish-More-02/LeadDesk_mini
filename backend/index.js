require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { connect } = require("./config/dbConfig");
const AuthRoter = require("./routes/AuthRoutes");
const LeadRouter = require("./routes/LeadRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 4000;

// Frontend and API sit on different origins (Vite dev server / Vercel vs Render),
// so the browser needs these headers before it hands our JSON to JS.
// No `credentials` and no cookie config — the JWT rides in the Authorization
// header, which CORS allows once the origin is allowed.
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));

// parse JSON bodies, with a size cap so a huge payload can't tie up the process
app.use(express.json({ limit: "100kb" }));

// health / uptime check for Render and for the deploy smoke test
app.get("/api/health", (req, res) => {
  res.status(200).json({ ok: true });
});

// login routes
app.use("/api/auth", AuthRoter);

// leads routes
app.use("/api/leads", LeadRouter);

// unknown path -> JSON 404 instead of Express' default HTML page
app.use(notFound);

// last in the chain: anything a controller threw lands here as JSON
app.use(errorHandler);

// Connect to mongodb *before* listening, so the server never accepts a request
// it cannot serve. A failed connection exits instead of half-starting.
connect()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on PORT : ${PORT}`);
    });
  })
  .catch((err) => {
    console.error(`server failed to start : ${err.message}`);
    process.exit(1);
  });
