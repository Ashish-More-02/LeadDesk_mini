const express = require("express");
const {
  saveLead,
  getLeads,
  updateLeadStatus,
} = require("../controllers/LeadController");
const { checkJWTtoken } = require("../middleware/commonMiddleware");

const router = express.Router();

// public — the landing page form posts here, no token
router.post("/", saveLead);

// admin only — everything below needs a valid Bearer token
router.get("/", checkJWTtoken, getLeads);
router.patch("/:id/status", checkJWTtoken, updateLeadStatus);

module.exports = router;
