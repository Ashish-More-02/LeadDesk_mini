const express = require("express");
const { signin, me } = require("../controllers/AuthController");
const { checkJWTtoken } = require("../middleware/commonMiddleware");

const router = express.Router();

// signin route - public. This is where a token gets issued, so it cannot require one.
router.post("/login", signin);

// confirms a stored token is still valid on app load - protected.
router.get("/me", checkJWTtoken, me);

module.exports = router;
