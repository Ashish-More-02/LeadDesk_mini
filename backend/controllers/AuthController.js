const { User } = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// signup route
const signup = async () =>{
  // not required now
}

// signin route - public.
// POST /api/auth/login  { email, password }  ->  200 { token, user }
const signin = async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res
      .status(400)
      .json({ error: "email or password is missing , please try again!" });
  }

  const user = await User.findOne({ email: String(email).trim().toLowerCase() });

  // Same status and same message for "no such email" and "wrong password" —
  // telling them apart would let anyone probe which emails have an account.
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const passwordMatches = await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  // `sub` is the standard JWT claim for "who this token is about".
  // The role rides along so requireRole can gate a route without a DB lookup.
  const token = jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "2h" },
  );

  // never return user.password — not even the hash
  return res.status(200).json({
    message: "signin successful!",
    token: token,
    user: {
      id: user._id,
      email: user.email,
      role: user.role,
    },
  });
};

// GET /api/auth/me - protected.
// The frontend calls this on load to confirm a stored token is still valid before
// rendering /admin. Reads the user fresh from the DB so a deleted or re-roled
// account cannot keep coasting on the claims baked into an old token.
const me = async (req, res) => {
  const user = await User.findById(req.user.id).select("email role");

  if (!user) {
    return res.status(401).json({ error: "user no longer exists" });
  }

  return res.status(200).json({
    user: {
      id: user._id,
      email: user.email,
      role: user.role,
    },
  });
};

module.exports = {
  signin,
  me,
};
