const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { createUser, findUserByEmail } = require("../models/userModel");

const router = express.Router();

// register and login both answer with a signed token and the basic user info
function sendSession(res, { id, name, email }) {
  const token = jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "24h" });
  res.json({ token, user: { id, name, email } });
}

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required" });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }
  if (await findUserByEmail(email)) {
    return res.status(409).json({ message: "Email is already registered" });
  }

  // only the hash is stored. 10 rounds makes guessing slow but login still feels instant
  const passwordHash = await bcrypt.hash(password, 10);
  sendSession(res, await createUser(name, email, passwordHash));
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  // same message for a wrong email and a wrong password, so it doesn't reveal who has an account
  const user = await findUserByEmail(email);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }
  sendSession(res, user);
});

module.exports = router;
