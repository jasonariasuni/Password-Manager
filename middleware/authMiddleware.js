const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.replace("Bearer ", "").trim();

  if (!token) {
    return res.status(401).json({ message: "Authentication token required" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "");
    userModel.findUserById(payload.id)
      .then((user) => {
        if (!user) {
          return res.status(401).json({ message: "Invalid token" });
        }
        req.user = user;
        next();
      })
      .catch((err) => {
        console.error(err);
        res.status(500).json({ message: "Unable to verify user" });
      });
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = authMiddleware;
