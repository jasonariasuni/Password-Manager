const jwt = require("jsonwebtoken");
const { findUserById } = require("../models/userModel");

// runs before every vault route: checks the token, then loads the user it belongs to
async function authMiddleware(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "").trim();
  if (!token) {
    return res.status(401).json({ message: "Authentication token required" });
  }

  let payload;
  try {
    // verify throws if the token was changed, or is older than 24 hours
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  // the account could have been removed after the token was made
  req.user = await findUserById(payload.id);
  if (!req.user) {
    return res.status(401).json({ message: "Invalid token" });
  }
  next();
}

module.exports = authMiddleware;
