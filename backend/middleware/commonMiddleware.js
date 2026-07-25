const jwt = require("jsonwebtoken");

// this middleware will check the jwt token for any request and then we can proceed with the request
const checkJWTtoken = async (req, res, next) => {
  // this will hold the vlaue of auth header
  const header = req.headers.authorization;

  if (!header) {
    return res
      .status(401)
      .json({
        error:
          "Authorization headers not provided, please provide it with JWT token",
      });
  }

  // header contains "Bearer <token_data>"
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "auth token not found !" });
  }

  // verify token using jwt.verify() method
  try {
    const UserPayload = jwt.verify(token, process.env.JWT_SECRET);

    // add the payload to the common 'request' object
    // note : UserPayload will only contain what we have put in token while creating it.
    // currently it holds { sub, role } — see AuthController.signin
    req.user = { id: UserPayload.sub, role: UserPayload.role };
    next();
  } catch (err) {
    // covers a tampered signature and an expired token alike
    return res.status(401).json({ error: "invalid or expired token" });
  }
};

// Guard for role-gated routes. Must run after checkJWTtoken, which sets req.user.
// Not used yet — both admin endpoints are open to ADMIN and AGENT — but the role
// already travels inside the token, so gating a route later costs one line.
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ error: "you do not have permission to perform this action" });
    }
    next();
  };
};

module.exports = {
  checkJWTtoken,
  requireRole,
};
