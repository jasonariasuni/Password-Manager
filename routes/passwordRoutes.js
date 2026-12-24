const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { addPassword, getPasswordsByUser, deletePassword } = require("../models/passwordModel");
const { encryptPassword, decryptPassword } = require("../utils/encryption");
const { generatePassword } = require("../utils/passwordGenerator");

const router = express.Router();

// everything below needs a logged in user
router.use(authMiddleware);

router.get("/", async (req, res) => {
  const rows = await getPasswordsByUser(req.user.id);

  // swap the encrypted value for the readable one before sending it to its owner
  const passwords = rows.map(({ passwordEncrypted, ...entry }) => ({
    ...entry,
    password: decryptPassword(passwordEncrypted),
  }));
  res.json({ passwords });
});

router.post("/", async (req, res) => {
  const { siteName, siteUrl = "", login = "", password, notes = "" } = req.body || {};

  if (!siteName || !password) {
    return res.status(400).json({ message: "Site name and password are required" });
  }

  const passwordEncrypted = encryptPassword(password);
  const { id } = await addPassword(req.user.id, { siteName, siteUrl, login, passwordEncrypted, notes });
  res.status(201).json({ message: "Password saved", id });
});

router.delete("/:id", async (req, res) => {
  if (!(await deletePassword(req.user.id, req.params.id))) {
    return res.status(404).json({ message: "Password entry not found" });
  }
  res.json({ message: "Password deleted" });
});

router.get("/generate", (req, res) => {
  res.json({ password: generatePassword(req.query.length) });
});

module.exports = router;
